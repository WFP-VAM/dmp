# Deploying Frontend

The frontend is a static Next.js export hosted on **AWS Amplify Hosting**, one Amplify app per environment (staging, production). The build is defined in [`amplify.yml`](../../../amplify.yml) at the repository root (`appRoot: apps/frontend`).

> The Amplify apps themselves (region, branch, domain, environment variables) are configured in the AWS console, not in this repository. The CDK app in `apps/backend-infrastructure` only deploys the backend.

## Region

All DMP resources must live in **Dublin (`eu-west-1`)**, the official region for WFP services (see #292). Frankfurt (`eu-central-1`) is only used exceptionally for PRISM resources that need to sit next to HDC. Do not create Amplify apps in other regions.

Current state:

| Environment | Backend (CDK, `AWS_REGION` of the GitHub environment) | Frontend (Amplify)   |
| ----------- | ----------------------------------------------------- | -------------------- |
| Production  | `eu-west-1`                                           | `eu-west-1`          |
| Staging     | `eu-central-1`, to move                               | `eu-west-2`, to move |

To move staging, do the backend first, then the frontend, so the API URL and `ALLOWED_HOST` (CORS) are switched only once.

## Environment variables

Set these on the Amplify app (App settings → Environment variables). `amplify.yml` writes every `NEXT_PUBLIC_*` variable to `.env.production`, and `gen_env.sh` turns them into `out/__ENV.js` for runtime use.

| Variable                   | Example (staging)                  |
| -------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://staging-api.dmp.ovio.org` |

Only public values go here: anything prefixed `NEXT_PUBLIC_` ends up in the browser.

## Move the staging backend to Dublin

A CDK stack cannot change region: deploying with a new `AWS_REGION` creates a new stack, and the Frankfurt one stays until it is deleted.

- [ ] **Bootstrap and role.** Run `cdk bootstrap aws://<account>/eu-west-1` if the region is not bootstrapped yet, and check that the role in the `AWS_ROLE_ARN` secret can deploy there.
- [ ] **Secrets Manager.** The stack reads existing secrets by name (`<applicationName>/kobo/token`, the Kobo asset ids, the Telegram token and chat ids). Recreate them in `eu-west-1` with the same names and values.
- [ ] **Log buckets.** Point the `ALB_LOGS_BUCKET_NAME` and `WAF_LOGS_BUCKET_ARN` secrets of the `staging` environment at buckets in `eu-west-1` (a supported logging region in `LoadBalancerSecurity`).
- [ ] **DNS.** The stack creates the A/AAAA records of the API domain. While the Frankfurt stack owns them, the Dublin deploy cannot create them: plan the cut-over (short downtime) or deploy first under another domain.
- [ ] **Region.** Set the `AWS_REGION` variable of the `staging` GitHub environment to `eu-west-1`.
- [ ] **Deploy.** Push to `staging` or re-run _Deploy staging_, and check the stack ARN in the log is `arn:aws:cloudformation:eu-west-1:…`.
- [ ] **Data.** If the staging data matters, restore a snapshot of the Frankfurt Aurora cluster (copied to `eu-west-1`) or dump and restore the database. Otherwise the new database starts empty.
- [ ] **URLs.** If the API URL changes, update `NEXT_PUBLIC_API_BASE_URL` on the staging Amplify app. If the frontend URL changes, update `ALLOWED_HOST` and redeploy.
- [ ] **Verify** login, form search, a form review page and an edit on staging.
- [ ] **Clean up.** Delete the Frankfurt stack, then the resources it retains (final Aurora snapshot, log buckets, secrets) once they are no longer needed.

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
