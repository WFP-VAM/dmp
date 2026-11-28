# Kobo form config

One config object per Kobo form describes every field once: its Kobo path, type, whether it is required, its constraint, where it is shown, its section, its label and how reports aggregate it. Everything else (Kobo path maps, required-field checks, table and report columns, translation keys) is derived from it by the functions in `factories.ts` and `layout.ts`.

This replaces four hand-maintained copies that drift apart today: `*Dto.ts`, `mapping/*.ts`, the frontend `tablesConfig/*.tsx` and the translation keys. See issue #287.

## Status

| Form     | Config                  | Used by the app                                                        |
| -------- | ----------------------- | ---------------------------------------------------------------------- |
| Flood    | `forms/flood.config.ts` | Kobo path mapping (backend and frontend), validation and report tables |
| Drought  | Pending                 | No                                                                     |
| Incident | Pending                 | No                                                                     |

For flood, `mapping/flood.ts` (`FloodSpecific`, `floodSpecificKeys`) is now derived from the config, and the validation and detailed report tables are built from it by `apps/frontend/utils/formConfigTables.tsx`. `FloodDto.ts` remains, because the backend validates requests with its class-validator decorators.

The tests guard the switch:

- `__tests__/formConfig.spec.ts` checks every Kobo path against a frozen copy of the previous mapping (`fixtures/floodKoboPaths.json`), the fields and optional flags against `FloodDto.ts`, and the labels against `en.json` and `km.json`.
- `__tests__/layout.spec.ts` checks the tables built from the config against the 11 hand-written tables they replaced (`fixtures/floodTableLayout.json`): columns, order, widths, emphasis and header groups.

## Files

- `types.ts`: `FieldDef`, `FormConfig`. Field types follow XLSForm question types.
- `commonFields.ts`: metadata, reporter and location fields shared by every form. Group names differ per form (`g1`/`g2`, `G1`/`G2`, `group_ve4vz14`/`group_yu9nq00`), so they are built from the form's group names.
- `factories.ts`: `buildKoboPathMap`, `buildKeyByKoboPathMap`, `mapSubmission`, `findMissingRequiredFields`, `buildColumnsBySection`, `aggregateSubmissions`, `buildTranslationKeys`, `checkFormVersion`.
- `layout.ts`: `buildSectionLayouts`, one UI-agnostic table layout per section (title group, header groups, columns).
- `validateConfig.ts`: structural checks run in CI (duplicate paths, unknown sections, select fields without choices, visible fields without labels...).
- `index.ts`: exports and `FORM_REGISTRY`.

## Adding a field to an existing form

1. Add the entry to `forms/<form>.config.ts` and its key to the `<Form>SpecificKey` union. Put it where its column should appear; set `group` and `display` to place it under a header group or change its width. It then shows up in the validation and report tables, the Kobo path mapping and the translation checks.
2. Add the label to `en.json` and `km.json` (tests fail otherwise).
3. If the Kobo form was republished, add its `__version__` to `knownVersions`.
4. Add the koboPath to `FloodDto.ts` (tests fail otherwise).
5. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Kobo and ODK Central

`koboPath` is the field's path in the XLSForm groups (`g3/g4/TNumDeath`). Kobo returns it as a flat key; ODK Central's OData feed returns the same path nested (`g3.g4.TNumDeath`). `mapSubmission` takes a path reader, `flatPathReader` (default) or `nestedPathReader`, so the same config works for both. Field types and constraints mirror the XLSForm, so configs can later be checked against, or generated from, the form definition exposed by either platform.

## Next phases

- Enforce `constraint` when editing in the validation tables, replacing hard-coded minimums (see #281).
- Generate the request validation from the config, then delete `FloodDto.ts`.
- Migrate drought and incident the same way.
