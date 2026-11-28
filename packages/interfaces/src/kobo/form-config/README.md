# Kobo form config

One config object per Kobo form describes every field once: its Kobo path, type, whether it is required, its constraint, where it is shown, its section, its label and how reports aggregate it. Everything else (Kobo path maps, required-field checks, table and report columns, translation keys) is derived from it by the functions in `factories.ts`.

This replaces four hand-maintained copies that drift apart today: `*Dto.ts`, `mapping/*.ts`, the frontend `tablesConfig/*.tsx` and the translation keys. See issue #287.

## Status

Phase 1: the configs and their tests only. Nothing in the backend or frontend uses them yet, and the old files are still the source of truth.

| Form     | Config                  | Used by the app |
| -------- | ----------------------- | --------------- |
| Flood    | `forms/flood.config.ts` | Not yet         |
| Drought  | Pending                 | Not yet         |
| Incident | Pending                 | Not yet         |

`__tests__/formConfig.spec.ts` checks that the flood config matches `mapping/flood.ts`, `mapping/keys.ts` and `FloodDto.ts` path for path, including which fields are optional, and that every label exists in `en.json` and `km.json`. Keep those parity tests until the old files are deleted.

## Files

- `types.ts`: `FieldDef`, `FormConfig`. Field types follow XLSForm question types.
- `commonFields.ts`: metadata, reporter and location fields shared by every form. Group names differ per form (`g1`/`g2`, `G1`/`G2`, `group_ve4vz14`/`group_yu9nq00`), so they are built from the form's group names.
- `factories.ts`: `buildKoboPathMap`, `buildKeyByKoboPathMap`, `mapSubmission`, `findMissingRequiredFields`, `buildColumnsBySection`, `aggregateSubmissions`, `buildTranslationKeys`, `checkFormVersion`.
- `validateConfig.ts`: structural checks run in CI (duplicate paths, unknown sections, select fields without choices, visible fields without labels...).
- `index.ts`: exports and `FORM_REGISTRY`.

## Adding a field to an existing form

1. Add the entry to `forms/<form>.config.ts` and its key to the `<Form>SpecificKey` union.
2. Add the label to `en.json` and `km.json` (tests fail otherwise).
3. If the Kobo form was republished, add its `__version__` to `knownVersions`.
4. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Kobo and ODK Central

`koboPath` is the field's path in the XLSForm groups (`g3/g4/TNumDeath`). Kobo returns it as a flat key; ODK Central's OData feed returns the same path nested (`g3.g4.TNumDeath`). `mapSubmission` takes a path reader, `flatPathReader` (default) or `nestedPathReader`, so the same config works for both. Field types and constraints mirror the XLSForm, so configs can later be checked against, or generated from, the form definition exposed by either platform.

## Next phases

2. Backend: use `findMissingRequiredFields` and `mapSubmission` in the webhook and Kobo service instead of the DTOs and mapping.
3. Frontend: build the validation and report tables from `buildColumnsBySection`, and enforce `constraint` when editing (see #281).
4. Delete `FloodDto.ts` / `mapping/flood.ts` once nothing imports them, then migrate drought and incident.
