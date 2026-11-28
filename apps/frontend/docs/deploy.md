# Deploying Frontend

The frontend is a static Next.js export hosted on **AWS Amplify Hosting**, one Amplify app per environment (staging, production). The build is defined in [`amplify.yml`](../../../amplify.yml) at the repository root (`appRoot: apps/frontend`).

> The Amplify apps themselves (region, branch, domain, environment variables) are configured in the AWS console, not in this repository. The CDK app in `apps/backend-infrastructure` only deploys the backend.

## Region

All DMP resources must live in **Dublin (`eu-west-1`)**, the official region for WFP services (see #292). Frankfurt (`eu-central-1`) is only used exceptionally for PRISM resources that need to sit next to HDC. Do not create Amplify apps in other regions.

## Environment variables

Set these on the Amplify app (App settings → Environment variables). `amplify.yml` writes every `NEXT_PUBLIC_*` variable to `.env.production`, and `gen_env.sh` turns them into `out/__ENV.js` for runtime use.

| Variable                   | Example (staging)                  |
| -------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://staging-api.dmp.ovio.org` |

Only public values go here: anything prefixed `NEXT_PUBLIC_` ends up in the browser.

## Moving an Amplify app to another region

Amplify apps cannot be moved between regions. The app is recreated in the target region and traffic is switched over. This is the procedure used to move staging from London (`eu-west-2`) to Dublin (`eu-west-1`).

1. **Record the current setup.** In the existing app (London), note:
   - the connected repository and branch (`staging`), and the build settings (it should use `amplify.yml` from the repo);
   - all environment variables;
   - the custom domain and subdomains under _Hosting → Custom domains_, if any;
   - redirects/rewrites (the SPA rewrite to `200.html`), access control (basic auth) and notifications.
2. **Create the new app in Dublin.** Switch the console region to _Europe (Ireland) eu-west-1_, then _Create new app → GitHub → WFP-VAM/dmp_, branch `staging`. Tick _My app is a monorepo_ with root `apps/frontend` so Amplify picks up `amplify.yml`.
3. **Copy the configuration.** Re-create the environment variables, rewrites/redirects and access control from step 1. Trigger a build and check the `*.amplifyapp.com` URL loads and can log in.
4. **Allow the new origin on the backend.** The backend only accepts requests from `ALLOWED_HOST` (CORS). If the frontend URL changes (for example while testing on the new `*.amplifyapp.com` domain), update the `ALLOWED_HOST` secret of the `staging` GitHub environment and redeploy the backend (push to `staging` or re-run _Deploy staging_). If the custom domain stays the same, no change is needed after cut-over.
5. **Move the custom domain.** Remove the custom domain from the London app, then add it to the Dublin app (_Hosting → Custom domains_). For a Route 53 zone in the same account Amplify updates the records itself; otherwise update the CNAME/verification records it shows. Wait for the certificate to be issued.
6. **Verify** login, form search, a form review page and an edit on staging.
7. **Clean up.** Disconnect and delete the London app once the Dublin app has served traffic without issues, so it no longer builds on every push to `staging`.

Production follows the same procedure if it is ever found outside `eu-west-1`.

## Other options

A Dockerfile is available in `apps/frontend/devops` for container-based hosting. As it needs the whole monorepo as context, build it from the root with `./apps/frontend/devops/build.sh`.
