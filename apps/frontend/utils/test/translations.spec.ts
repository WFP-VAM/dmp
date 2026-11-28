import { flattenMessages } from 'services/intl';
import communes from 'translations/communes.json';
import en from 'translations/en.json';
import km from 'translations/km.json';

import backendMapping from '../../../backend/src/modules/webhook/mapping.json';

const enMessages = flattenMessages(en);
const kmMessages = flattenMessages(km);

// Names of the ICU arguments in a message, e.g. "{count, plural, ...}" -> ["count"]
const messageArguments = (message: string): string[] =>
  Array.from(
    new Set(
      Array.from(message.matchAll(/\{\s*([A-Za-z_]\w*)\s*[,}]/g), m => m[1]),
    ),
  ).sort();

describe('translations', () => {
  it('has the same keys in English and Khmer', () => {
    const enKeys = Object.keys(enMessages).sort();
    const kmKeys = Object.keys(kmMessages).sort();

    expect(kmKeys.filter(key => !(key in enMessages))).toEqual([]);
    expect(enKeys.filter(key => !(key in kmMessages))).toEqual([]);
  });

  it('has a Khmer text for every non-empty English text', () => {
    const missing = Object.entries(enMessages)
      .filter(([, text]) => text.trim() !== '')
      .filter(
        ([key]) =>
          ((kmMessages[key] as string | undefined) ?? '').trim() === '',
      )
      .map(([key]) => key);

    expect(missing).toEqual([]);
  });

  it('uses the same ICU arguments in English and Khmer', () => {
    const mismatches = Object.entries(enMessages)
      .filter(([key]) => key in kmMessages)
      .filter(
        ([key, text]) =>
          messageArguments(text).join() !==
          messageArguments(kmMessages[key]).join(),
      )
      .map(([key]) => key);

    expect(mismatches).toEqual([]);
  });

  // The backend keeps its own copy of these names for Telegram notifications.
  const syncedSections: [string, Record<string, string>][] = [
    ['disasters', km.disasters],
    ['province', km.province],
    ['district', km.district],
    ['commune', communes.km],
  ];

  it.each(syncedSections)(
    'keeps the backend %s names in sync with the frontend',
    (section, frontendNames) => {
      const backendNames = (
        backendMapping as Record<string, Record<string, string>>
      )[section];
      const different = Object.keys(backendNames).filter(
        key => key in frontendNames && frontendNames[key] !== backendNames[key],
      );

      expect(different).toEqual([]);
    },
  );
});
