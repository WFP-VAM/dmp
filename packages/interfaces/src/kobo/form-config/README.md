# Kobo form config

`forms/flood.config.ts` declares every flood-specific Kobo field once, in table column order: path, type, constraint, where it shows, header group, label and aggregation. The Kobo path mapping (`mapping/flood.ts`), the validation and report tables (`apps/frontend/utils/formConfigTables.tsx`), the report sums, the `FloodDto` type and the validation of flood edits are derived from it. Shared metadata and location fields stay in `mapping/keys.ts`, and drought and incident are not migrated yet (#287).

Most fields are counts and fit on one line:

```ts
...group('totalAffected', [
  count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', { summary: true, emphasis: true }),
]),
```

## Adding a flood field

1. Add it to `forms/flood.config.ts` where its column should appear, with `count(...)` or `field({...})`.
2. Add its label to `en.json` and `km.json`. Tests fail otherwise.
3. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Validation

`checkFieldValue` checks one answer against its field: type, choices (`allowedValues`) and `constraint`. It drives:

- the validation tables, where a cell stays in edit mode until its value is valid (`apps/frontend/utils/fieldInput.tsx`);
- the flood number input and batch edit;
- `PATCH /kobo/form/FLOOD/:id`, where `validateAnswers` returns 400 for an undeclared path or an invalid answer.

`forms/flood.submission.ts` declares the reporter and location questions, which the common header shows, and derives `FloodDto` from all flood fields.

## Next

- Move the shared fields into the config, then migrate drought and incident.
