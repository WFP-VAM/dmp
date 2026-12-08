/**
 * Extract all UI translations (English + Khmer) into a CSV for review.
 *
 * Usage: node scripts/extract-translations.mjs [output-path] [--ui-only]
 * Default output: translations/en-km-review.csv
 *
 * Reviewers fill in `proposed_km` (and optionally `comment`) and leave every
 * other column untouched. The file is then applied with
 * scripts/apply-translations.mjs. See docs/translations.md.
 *
 * --ui-only leaves out the ~16,000 commune and village names.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { escapeCsv, flattenMessages } from './translation-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const translationsDir = path.join(__dirname, '..', 'translations');

const args = process.argv.slice(2);
const uiOnly = args.includes('--ui-only');
const [outputArg] = args.filter(arg => !arg.startsWith('--'));

const readJson = filename =>
  JSON.parse(readFileSync(path.join(translationsDir, filename), 'utf8'));

const en = flattenMessages(readJson('en.json'));
const km = flattenMessages(readJson('km.json'));

const sections = [{ source: 'ui', en, km }];

if (!uiOnly) {
  const communes = readJson('communes.json');
  const villages = readJson('villages.json');
  sections.push(
    {
      source: 'communes',
      en: flattenMessages({ commune: communes.en ?? {} }),
      km: flattenMessages({ commune: communes.km ?? {} }),
    },
    {
      source: 'villages',
      en: flattenMessages({ village: villages.en ?? {} }),
      km: flattenMessages({ village: villages.km ?? {} }),
    },
  );
}

const rows = [
  ['key', 'en', 'km', 'missing_km', 'source', 'proposed_km', 'comment'].join(
    ',',
  ),
];

for (const { source, en: enMessages, km: kmMessages } of sections) {
  const keys = [
    ...new Set([...Object.keys(enMessages), ...Object.keys(kmMessages)]),
  ].sort();

  for (const key of keys) {
    const enValue = enMessages[key] ?? '';
    const kmValue = kmMessages[key] ?? '';
    const missingKm = kmValue === '' ? 'yes' : 'no';

    rows.push(
      [
        escapeCsv(key),
        escapeCsv(enValue),
        escapeCsv(kmValue),
        missingKm,
        source,
        escapeCsv(''),
        escapeCsv(''),
      ].join(','),
    );
  }
}

const outputPath = outputArg ?? path.join(translationsDir, 'en-km-review.csv');

// The BOM makes Excel open the file as UTF-8 so Khmer script displays.
writeFileSync(outputPath, `\uFEFF${rows.join('\n')}\n`, 'utf8');
console.log(`Wrote ${rows.length - 1} translation rows to ${outputPath}`);
