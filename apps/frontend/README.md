# Frontend

## Prerequisites

[Follow the monorepo installation](../../docs/installation.md)

## Documentation

- 🏛️ [Project architecture](./docs/architecture.md)
- 💅 [Design](./docs/design.md)
- 🔒 [Authentication](./docs/authentication.md)
- 🚨 [Linter and Editor Configuration](./docs/linter-editor.md)
- 💃 [Error handling](./docs/error-handling.md)
- ⬆️ [Upgrading Dependencies](./docs/upgrading-dependencies.md)
- ⬆️ [Audit dependencies](./docs/dependency-security-audit.md)
- 🚀 [Deploy](./docs/deploy.md)

## Updating KOBO Tables

If changes have been made to the KOBO forms, you can follow the step by step below to update the DMP tables and reports.

1. Add or change the field in its form config, in [`packages/interfaces/src/kobo/form-config/forms`](../../packages/interfaces/src/kobo/form-config/forms) (`flood.config.ts`, `drought.config.ts` or `incident.config.ts`). The Kobo paths, the DTO types, the validation and report tables, the report sums and the checks on edits are all built from it. See the [form config README](../../packages/interfaces/src/kobo/form-config/README.md).
2. Add the labels to both `translations/en.json` and `translations/km.json`.
3. The summary reports and the flood food needs and threat tables are still written by hand: update them in `components/Report` if the field belongs there.
4. Run `pnpm --filter @wfp-dmp/interfaces test`, which checks the configs and their labels.

To dump every English/Khmer string (UI chrome, communes, villages) into one CSV for translation review:

```sh
pnpm --filter @wfp-dmp/frontend extract-translations
```

Writes `apps/frontend/translations/en-km-review.csv` (`key,en,km,missing_km,source`). Pass an output path as the first argument if needed. The CSV is gitignored (villages make it large).
