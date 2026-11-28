# Translations (English / Khmer)

The app is bilingual. Khmer (`km`) is the default locale.

## Where the text lives

| Text                               | File                                                                   | Notes                                                                                                                                                        |
| ---------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI labels, table headers, messages | `translations/en.json`, `translations/km.json`                         | Loaded by `providers/Intl.tsx` with react-intl. Both files must have the same keys.                                                                          |
| Commune names                      | `translations/communes.json` (`en` and `km`)                           | Served under the `commune.<id>` keys.                                                                                                                        |
| Village names                      | `translations/villages.json` (`en` and `km`)                           | Served under the `village.<id>` keys.                                                                                                                        |
| Province and district names        | `province` and `district` sections of `en.json` / `km.json`            |                                                                                                                                                              |
| Telegram notifications             | `apps/backend/src/modules/webhook/mapping.json` and `telegram.ts`      | The backend keeps its own copy of disaster type, province, district and commune names. The message sentences are written in Khmer directly in `telegram.ts`. |
| System title                       | `components/NavBar/NavBarInfo.tsx`, `components/pages/Login/Login.tsx` | Shown in Khmer in both languages, above the English title.                                                                                                   |
| Crash page                         | `components/AppCrashFallback/AppCrashFallback.tsx`                     | English only: it renders outside the translation provider.                                                                                                   |
| Kobo forms                         | KoboToolbox                                                            | Field labels in the data-entry forms are managed in Kobo, not in this repository.                                                                            |

`translations/geodata/*.json` is the source gazetteer the province, district and commune lists were generated from (`translations/readGeodata.js`). It is not loaded by the app.

## Reviewing the Khmer text

1. Export everything to a CSV:

   ```bash
   cd apps/frontend
   node scripts/extract-translations.mjs review.csv            # UI + communes + villages (~17,000 rows)
   node scripts/extract-translations.mjs review.csv --ui-only  # UI only (~900 rows)
   ```

   The file opens in Excel or Google Sheets with Khmer script displayed.

2. Reviewers write the corrected Khmer in the `proposed_km` column, and any remark in `comment`. They leave every other column, and every row they agree with, unchanged. Rows can be filtered or sorted, but not deleted or renamed in the `key` column.

3. Save the file as CSV (UTF-8) and apply it:

   ```bash
   node scripts/apply-translations.mjs review.csv --dry-run  # list the changes
   node scripts/apply-translations.mjs review.csv
   ```

   The script edits the JSON files in place, so the diff only shows the strings that changed. A disaster type, province, district or commune name is also updated in the backend copy (`mapping.json`) so Telegram notifications match the app. Nothing is written if a row has an unknown key, or if a proposed text drops or renames an argument such as `{count}`.

4. Run `pnpm test utils/test/translations.spec.ts` to check that English and Khmer keys still match, no Khmer text is empty, arguments match, and the backend names are in sync.

Text that lives outside the translation files (Telegram sentences, the system title, Kobo labels) is not in the CSV and has to be changed by hand.
