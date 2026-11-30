# Kobo form config

`forms/flood.config.ts` declares every flood-specific Kobo field once, in table column order: path, type, constraint, where it shows, header group, label and aggregation. The Kobo path mapping (`mapping/flood.ts`), the validation and report tables (`apps/frontend/utils/formConfigTables.tsx`) and the report sums are derived from it. Shared metadata and location fields stay in `mapping/keys.ts`, and drought and incident are not migrated yet (#287).

Most fields are counts and fit on one line:

```ts
...group('totalAffected', [
  count('NumPeoAff', 'g3/g3_1/g3_2/NumPeoAff', { summary: true, emphasis: true }),
]),
```

## Adding a flood field

1. Add it to `forms/flood.config.ts` where its column should appear, with `count(...)` or `field({...})`.
2. Add its label to `en.json` and `km.json`, and its path to `FloodDto.ts`. Tests fail otherwise.
3. Run `pnpm --filter @wfp-dmp/interfaces test`.

## Next

- Enforce `constraint` when editing in the validation tables (#281).
- Generate `FloodDto.ts` from the config.
- Move the shared fields into the config, then migrate drought and incident.
