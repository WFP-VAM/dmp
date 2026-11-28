# Kobo form config

One config object per Kobo form describes every form-specific field once: its Kobo path, type, whether it is required, its constraint, where it is shown, its section, its label and how reports aggregate it. Everything else (Kobo path maps, table and report columns, report sums, translation keys) is derived from it by the functions in `factories.ts` and `layout.ts`. The metadata, reporter and location fields shared by every form stay in `mapping/keys.ts` (`koboKeys`) for now.

This replaces four hand-maintained copies that drift apart today: `*Dto.ts`, `mapping/*.ts`, the frontend `tablesConfig/*.tsx` and the translation keys. See issue #287.

## Status

| Form     | Config                  | Used by the app                                                        |
| -------- | ----------------------- | ---------------------------------------------------------------------- |
| Flood    | `forms/flood.config.ts` | Kobo path mapping (backend and frontend), validation and report tables |
| Drought  | Pending                 | No                                                                     |
| Incident | Pending                 | No                                                                     |

For flood, `mapping/flood.ts` (`FloodSpecific`, `floodSpecificKeys`) is now derived from the config, and the validation and detailed report tables are built from it by `apps/frontend/utils/formConfigTables.tsx`. `FloodDto.ts` remains, because the backend validates requests with its class-validator decorators.

The tests guard the switch:

- `__tests__/formConfig.spec.ts` checks every Kobo path against a frozen copy of the previous mapping (`fixtures/floodKoboPaths.json`), the fields and optional flags against the non-common fields of `FloodDto.ts`, and the labels against `en.json` and `km.json`.
- `__tests__/layout.spec.ts` checks the tables built from the config against the 11 hand-written tables they replaced (`fixtures/floodTableLayout.json`): columns, order, widths, emphasis and header groups.

## Files

- `types.ts`: `FieldDef`, `FormConfig`. Field types follow XLSForm question types.
- `fieldBuilders.ts`: short-hands for declaring fields. `createFieldBuilders(formType)` returns `count` (an optional, non-negative integer shown in the table and report, labelled `table.FORM.column.KEY`), `group` (puts fields under a header group) and `section`. `field` declares any other field in full.
- `factories.ts`: `buildKoboPathMap`, `buildColumnsBySection`, `getSumKeys`, `buildTranslationKeys`.
- `layout.ts`: `buildSectionLayouts`, one UI-agnostic table layout per section (title group, header groups, columns).
- `validateConfig.ts`: structural checks run in CI (duplicate paths, unknown sections, select fields without choices, visible fields without labels, split header groups...).
- `index.ts`: exports and `FORM_REGISTRY`.

## Declaring fields

Most flood fields are counts, so they fit on one line:

```ts
...section('affected', [
  count('NumVillAff', 'g3/g3_1/NumVillAff', { summary: true }),
  ...group('totalAffected', [
    count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', { summary: true, emphasis: true }),
  ]),
]),
```

The order of the list is the column order. The key union (`FloodSpecificKey`) is inferred from the list, so there is nothing else to keep in sync.

## Adding a field to an existing form

1. Add it to `forms/<form>.config.ts` where its column should appear, with `count(...)` or `field({...})`. Wrap it in `group(...)` to put it under a header group, and pass `width` or `emphasis` to change its column. It then shows up in the validation and report tables, the Kobo path mapping, the report sums and the translation checks.
2. Add the label to `en.json` and `km.json` (tests fail otherwise).
3. Add the koboPath to `FloodDto.ts` (tests fail otherwise).
4. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Next phases

- Enforce `constraint` when editing in the validation tables, replacing hard-coded minimums (see #281).
- Generate the request validation from the config, then delete `FloodDto.ts`.
- Move the shared metadata, reporter and location fields into the config.
- Migrate drought and incident the same way.
