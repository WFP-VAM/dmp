# Kobo form config

`forms/<form>.config.ts` (flood, drought, incident) declares every form-specific Kobo field once, in table column order: path, type, constraint, where it shows, header group, label and aggregation. Derived from it:

- the Kobo path mappings (`mapping/<form>.ts`);
- the validation and report tables (`apps/frontend/utils/formConfigTables.tsx`);
- the report sums and per-choice counts;
- the `FloodDto`, `DroughtDto` and `IncidentDto` types;
- the validation of form edits.

Most fields are counts and fit on one line:

```ts
...group('totalAffected', [
  count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', { summary: true, emphasis: true }),
]),
```

Nested header groups are nested `group` calls (`plantation/crops`). A field can be laid out differently in the detailed report with `report: { width, group }`. A select field with `aggregate: 'countByChoice'` gets one report column per choice, `<key>_<choice>`, labelled `table.<FORM>.column.<key>_<choice>`.

The summary report tables, and the flood report's food needs and threat tables, are still hand-written.

## Adding a field

1. Add it to `forms/<form>.config.ts` where its column should appear, with `count(...)` or `field({...})`.
2. Add its label to `en.json` and `km.json`. Tests fail otherwise.
3. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Validation

`checkFieldValue` checks one answer against its field: type, choices (`allowedValues`) and `constraint`. It drives:

- the validation tables, where a cell stays in edit mode until its value is valid (`apps/frontend/utils/fieldInput.tsx`);
- the flood number input and batch edit;
- `PATCH /kobo/form/<FORM>/:id`, where `validateAnswers` returns 400 for an undeclared path or an invalid answer.

`forms/<form>.submission.ts` adds the reporter and location questions (`forms/shared.submission.ts`), which the common header shows, and derives the form's DTO from all its fields.

## Parity with the code it replaced

`__tests__/fixtures` freezes the hand-written path mappings and DTO answers, and `apps/frontend/utils/test/fixtures/legacyTables.json` the hand-written drought and incident tables. Tests check the configs still produce them. Once the configs are trusted, these fixtures can go.

## Next

- Move the shared fields into the configs.
