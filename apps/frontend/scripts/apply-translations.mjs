/**
 * Apply a reviewed translation CSV (made by extract-translations.mjs) to the
 * Khmer translation files.
 *
 * Usage: node scripts/apply-translations.mjs <reviewed.csv> [--dry-run]
 *
 * For every row whose `proposed_km` is filled in and differs from the current
 * Khmer text, the value is written to:
 *   - translations/km.json             (source "ui")
 *   - translations/communes.json (km)  (source "communes")
 *   - translations/villages.json (km)  (source "villages")
 * and, for disaster types, provinces, districts and communes, also to the
 * backend copy used by Telegram notifications
 * (apps/backend/src/modules/webhook/mapping.json), so both stay in sync.
 *
 * Files are edited in place, so key order and formatting are kept and the git
 * diff only shows the changed strings. Nothing is written if any row has an
 * error (unknown key, or ICU arguments such as {count} that do not match the
 * English text).
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  flattenMessages,
  locateStringValues,
  messageArguments,
  parseCsv,
  replaceStringValues,
} from './translation-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const translationsDir = path.join(__dirname, '..', 'translations');
const backendMappingPath = path.join(
  __dirname,
  '..',
  '..',
  'backend',
  'src',
  'modules',
  'webhook',
  'mapping.json',
);

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [csvPath] = args.filter(arg => !arg.startsWith('--'));

if (csvPath === undefined) {
  console.error(
    'Usage: node scripts/apply-translations.mjs <reviewed.csv> [--dry-run]',
  );
  process.exit(2);
}

const files = {
  ui: { file: path.join(translationsDir, 'km.json'), toPath: key => key },
  communes: {
    file: path.join(translationsDir, 'communes.json'),
    toPath: key => key.replace(/^commune\./, 'km.'),
  },
  villages: {
    file: path.join(translationsDir, 'villages.json'),
    toPath: key => key.replace(/^village\./, 'km.'),
  },
  backend: { file: backendMappingPath, toPath: key => key },
};

const texts = Object.fromEntries(
  Object.entries(files).map(([name, { file }]) => [
    name,
    readFileSync(file, 'utf8'),
  ]),
);
const spans = Object.fromEntries(
  Object.entries(texts).map(([name, text]) => [name, locateStringValues(text)]),
);

const readJson = filename =>
  JSON.parse(readFileSync(path.join(translationsDir, filename), 'utf8'));
const english = {
  ui: flattenMessages(readJson('en.json')),
  communes: flattenMessages({ commune: readJson('communes.json').en ?? {} }),
  villages: flattenMessages({ village: readJson('villages.json').en ?? {} }),
};

const rows = parseCsv(readFileSync(csvPath, 'utf8'));
if (rows.length > 0 && !('proposed_km' in rows[0])) {
  console.error(
    `${csvPath} has no "proposed_km" column. Export a fresh review file with scripts/extract-translations.mjs.`,
  );
  process.exit(2);
}

const updates = { ui: {}, communes: {}, villages: {}, backend: {} };
const errors = [];
const changes = [];

rows.forEach((row, index) => {
  const line = index + 2; // header is line 1
  const proposed = (row.proposed_km ?? '').trim();
  if (proposed === '') {
    return;
  }

  const source = row.source || 'ui';
  const target = files[source];
  if (target === undefined || source === 'backend') {
    errors.push(`line ${line}: unknown source "${row.source}"`);

    return;
  }

  const jsonPath = target.toPath(row.key);
  const span = spans[source].get(jsonPath);
  if (span === undefined) {
    errors.push(
      `line ${line}: key "${row.key}" does not exist in ${path.basename(
        target.file,
      )}`,
    );

    return;
  }

  const current = JSON.parse(texts[source].slice(span.start, span.end));
  if (proposed === current) {
    return;
  }

  const englishText = english[source][row.key] ?? '';
  const expected = messageArguments(englishText).join(', ');
  const actual = messageArguments(proposed).join(', ');
  if (englishText !== '' && expected !== actual) {
    errors.push(
      `line ${line}: "${row.key}" must use the arguments {${expected}} like the English text, found {${actual}}`,
    );

    return;
  }

  updates[source][jsonPath] = proposed;
  changes.push({ key: row.key, from: current, to: proposed });

  if (/^(disasters|province|district|commune)\./.test(row.key)) {
    if (spans.backend.has(row.key)) {
      updates.backend[row.key] = proposed;
    }
  }
});

if (errors.length > 0) {
  console.error(`Nothing was written. ${errors.length} problem(s) to fix:`);
  errors.forEach(error => console.error(`  ${error}`));
  process.exit(1);
}

changes.forEach(({ key, from, to }) =>
  console.log(`${key}\n  - ${from}\n  + ${to}`),
);

for (const [name, fileUpdates] of Object.entries(updates)) {
  const count = Object.keys(fileUpdates).length;
  if (count === 0) {
    continue;
  }

  const { file } = files[name];
  console.log(
    `${
      dryRun ? 'Would update' : 'Updated'
    } ${count} string(s) in ${path.relative(process.cwd(), file)}`,
  );
  if (!dryRun) {
    writeFileSync(file, replaceStringValues(texts[name], fileUpdates), 'utf8');
  }
}

if (changes.length === 0) {
  console.log('No changes: every proposed_km is empty or already applied.');
}
