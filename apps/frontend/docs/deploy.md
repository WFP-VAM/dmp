# Deploying Frontend

The frontend is a static Next.js export hosted on **AWS Amplify Hosting** in **Dublin (`eu-west-1`)**, one Amplify app per environment. The build is defined in [`amplify.yml`](../../../amplify.yml) at the repository root (`appRoot: apps/frontend`).

| Environment | Amplify app   | Branch | Domain              | API                                |
| ----------- | ------------- | ------ | ------------------- | ---------------------------------- |
| Production  | `dmp`         | `main` | `dmp.ovio.org`      | `https://api-dmp.ovio.org`         |
| Staging     | `staging-dmp` | `main` | `demo.dmp.ovio.org` | `https://staging-api.dmp.ovio.org` |

> The Amplify apps themselves (branch, domain, environment variables) are configured in the AWS console, not in this repository. The CDK app in `apps/backend-infrastructure` only deploys the backend, also to `eu-west-1`.

## Region

All DMP resources live in **Dublin (`eu-west-1`)**, the official region for WFP services. Do not create DMP resources in other regions.

## Environment variables

Set these on the Amplify app (App settings → Environment variables). `amplify.yml` writes every `NEXT_PUBLIC_*` variable to `.env.production`, and `gen_env.sh` turns them into `out/__ENV.js` for runtime use.

| Variable                   | Example (staging)                  |
| -------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://staging-api.dmp.ovio.org` |

Only public values go here: anything prefixed `NEXT_PUBLIC_` ends up in the browser.

## Other options

A Dockerfile is available in `apps/frontend/devops` for container-based hosting. As it needs the whole monorepo as context, build it from the root with `./apps/frontend/devops/build.sh`.
