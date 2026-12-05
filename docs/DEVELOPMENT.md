# Local development setup (Windows)

## Prerequisites

Install Node.js 22 LTS, Git, and pnpm 10. Open PowerShell in the project directory after cloning.

## 1. Clone and install

```powershell
git clone https://github.com/lewismoronya-del/project-04-neighborhood-investment-app.git
cd project-04-neighborhood-investment-app
corepack enable
pnpm install
```

## 2. Create the D1 database

Authenticate Wrangler with your Cloudflare account:

```powershell
pnpm --filter @project-04/api exec wrangler login
pnpm --filter @project-04/api exec wrangler d1 create project-04-db
```

Copy the returned database ID into `workers/api/wrangler.toml`, replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`.

## 3. Configure local Worker secrets

Copy the template:

```powershell
Copy-Item workers/api/.dev.vars.example workers/api/.dev.vars
```

Generate two separate random secrets:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Use one value for `BETTER_AUTH_SECRET` and a different value for `AUTH_SCHEMA_BOOTSTRAP_SECRET` in `workers/api/.dev.vars`. Keep these local values out of GitHub.

Keep the local URLs as:
- `BETTER_AUTH_URL=http://localhost:8787`
- `WEB_ORIGIN=http://localhost:5173`

## 4. Start the API

In a PowerShell terminal:

```powershell
pnpm dev:api
```

The Worker runs at http://localhost:8787.

## 5. Initialise Better Auth's D1 schema

In a second PowerShell terminal, replace the example secret with the value you placed in `AUTH_SCHEMA_BOOTSTRAP_SECRET`:

```powershell
$headers = @{ "x-bootstrap-secret" = "PASTE_YOUR_LOCAL_BOOTSTRAP_SECRET" }
Invoke-RestMethod -Method Post -Uri "http://localhost:8787/api/v1/dev/bootstrap-auth-schema" -Headers $headers
```

This endpoint requires both `APP_ENV=development` and `ALLOW_AUTH_SCHEMA_BOOTSTRAP=true` from your local `.dev.vars`; it returns 404 unless both conditions hold. It uses Better Auth's official D1-compatible programmatic migration mechanism. Do not enable this flag or expose the bootstrap secret in production.

## 6. Apply application migrations

After Better Auth's `user`, `session`, `account`, and `verification` tables have been created:

```powershell
pnpm --filter @project-04/api exec wrangler d1 migrations apply project-04-db --local
```

The application migrations create user profiles, market data, watchlists, paper-trading accounts and ledger, portfolio, education, and system tables.

## 7. Seed synthetic NSE fixtures

```powershell
pnpm --filter @project-04/api exec wrangler d1 execute project-04-db --local --file=../../database/seeds/0001_test_nse_fixtures.sql
```

The seed contains real company identifiers but synthetic test prices. Every quote is tagged `SIMULATED` and comes from a `TEST` source. These values are not official NSE prices.

## 8. Start the frontend

In another PowerShell terminal:

```powershell
pnpm dev:web
```

Open http://localhost:5173, create a test account, sign out, and sign back in. The API must be running and the local D1 schema must be initialised.

Alternatively, create throwaway test accounts through Better Auth using the script. Use your own local test passwords and never commit them:

```powershell
$env:PROJECT04_TEST_USERS = '[{"name":"Test One","email":"test1@example.com","password":"Choose-A-Local-Test-Password-1!"},{"name":"Test Two","email":"test2@example.com","password":"Choose-A-Local-Test-Password-2!"}]'
pnpm seed:test-users
Remove-Item Env:PROJECT04_TEST_USERS
```


## 9. Health check and tests

Open http://localhost:8787/api/v1/health. A successful D1 connection should report `database: "connected"`.

Then run:

```powershell
pnpm typecheck
pnpm build
pnpm test
```

## Notes

- Local `.dev.vars` and all real secrets are ignored by Git.
- Local D1 and remote D1 are separate environments. These instructions apply to local development only.
- Do not run production migrations or use remote D1 until local schema, auth, and data checks pass.
- Never connect real-money deposits or brokerage execution to this MVP.
