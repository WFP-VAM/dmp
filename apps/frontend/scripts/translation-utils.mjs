/**
 * Helpers shared by the translation review scripts
 * (extract-translations.mjs and apply-translations.mjs).
 */

export const flattenMessages = (nestedMessages, prefix = '') =>
  Object.keys(nestedMessages).reduce((messages, key) => {
    const value = nestedMessages[key];
    const prefixedKey = prefix !== '' ? `${prefix}.${key}` : key;

    if (typeof value === 'string') {
      messages[prefixedKey] = value;
    } else {
      Object.assign(messages, flattenMessages(value, prefixedKey));
    }

    return messages;
  }, {});

/**
 * Names of the ICU arguments used in a message, e.g.
 * "{count, plural, one {# record} other {# records}} found" -> ["count"].
 */
export const messageArguments = message =>
  [
    ...new Set(
      [...String(message).matchAll(/\{\s*([A-Za-z_]\w*)\s*[,}]/g)].map(
        m => m[1],
      ),
    ),
  ].sort();

export const escapeCsv = value =>
  `"${String(value ?? '')
    .replace(/"/g, '""')
    .replace(/\r?\n/g, ' ')}"`;

/**
 * Minimal RFC 4180 CSV parser (quoted fields, escaped quotes, CRLF).
 * Returns an array of objects keyed by the header row.
 */
export const parseCsv = text => {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const input = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (inQuotes) {
      if (char === '"' && input[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [header = [], ...body] = rows.filter(
    r => !(r.length === 1 && r[0] === ''),
  );
  const columns = header.map(column => column.trim());

  return body.map(values =>
    Object.fromEntries(
      columns.map((column, index) => [column, values[index] ?? '']),
    ),
  );
};

/**
 * Finds every string value in a JSON document and returns a Map from its
 * dotted path (same format as flattenMessages) to the [start, end) offsets of
 * the quoted literal in the text.
 *
 * Used to edit translation files in place: rewriting them with
 * JSON.stringify would reorder numeric keys ("01", "0102"...) and reformat
 * the files, producing unreadable diffs.
 */
export const locateStringValues = text => {
  const spans = new Map();
  let i = 0;

  const skipWhitespace = () => {
    while (/\s/.test(text[i] ?? '')) {
      i++;
    }
  };

  const readString = () => {
    const start = i;
    i++; // opening quote
    while (text[i] !== '"') {
      if (text[i] === '\\') {
        i++;
      }
      i++;
      if (i >= text.length) {
        throw new Error('Unterminated string in JSON');
      }
    }
    i++; // closing quote

    return { start, end: i, value: JSON.parse(text.slice(start, i)) };
  };

  const readValue = path => {
    skipWhitespace();
    const char = text[i];

    if (char === '{') {
      i++;
      skipWhitespace();
      if (text[i] === '}') {
        i++;

        return;
      }
      for (;;) {
        skipWhitespace();
        const key = readString().value;
        skipWhitespace();
        i++; // colon
        readValue(path === '' ? key : `${path}.${key}`);
        skipWhitespace();
        if (text[i] === ',') {
          i++;
        } else {
          i++; // closing brace

          return;
        }
      }
    }

    if (char === '[') {
      i++;
      let index = 0;
      skipWhitespace();
      if (text[i] === ']') {
        i++;

        return;
      }
      for (;;) {
        readValue(`${path}.${index++}`);
        skipWhitespace();
        if (text[i] === ',') {
          i++;
        } else {
          i++;

          return;
        }
      }
    }

    if (char === '"') {
      const { start, end } = readString();
      spans.set(path, { start, end });

      return;
    }

    // number, true, false, null
    while (i < text.length && !/[\s,}\]]/.test(text[i])) {
      i++;
    }
  };

  readValue('');

  return spans;
};

/**
 * Replaces string values in a JSON text, keeping formatting and key order.
 * `updates` maps dotted paths to new values. Throws if a path has no string
 * value in the document (new keys must be added by hand, next to their
 * English counterpart).
 */
export const replaceStringValues = (text, updates) => {
  const spans = locateStringValues(text);
  const edits = Object.entries(updates).map(([path, value]) => {
    const span = spans.get(path);
    if (span === undefined) {
      throw new Error(`No string value at "${path}"`);
    }

    return { ...span, literal: JSON.stringify(value) };
  });

  return edits
    .sort((a, b) => b.start - a.start)
    .reduce(
      (result, { start, end, literal }) =>
        result.slice(0, start) + literal + result.slice(end),
      text,
    );
};
