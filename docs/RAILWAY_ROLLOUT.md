# CodeForge · local demo and Railway rollout

## Local demo on Windows

From the repository root, run `./Start-CodeForge.ps1` in PowerShell. Prerequisites are Python 3.12 with `.venv` installed from `requirements-local.txt`, Node.js 22 with npm and a Windows PostgreSQL installation under Program Files. The first start installs frontend dependencies from the lockfile. The npm cache or network access is needed for missing packages.

The launcher prints the login URL, email and a randomly generated password for this machine. The demo API listens at 127.0.0.1:8100, Next.js at 127.0.0.1:3100 and the dedicated database at 127.0.0.1:55431. State is under `%LOCALAPPDATA%\CodeForgeDemo`. Keep this directory private. Logs are in the same directory. Rerun the command to start missing processes, refresh the frontend copy and seed a missing daily plan. Keep the database directory and credentials together.

The launcher creates a private cluster, verifies the data directory, migrates it and inserts a verified demo account with a library project, a three-task plan and an example graded submission. The frontend forwards same-origin API requests in demo mode. It uses neither the checkout's environment files nor production credentials. The local browser can log in, view the plan and history, switch themes and use the Lab's manual strategy with no internet. The manual response indicates a need for a reviewer. It does not create a submission or award points.

External dependencies include OpenAI for AI-generated plans, coaching and AI reviews, GitHub for commit and Actions checks, SMTP for signup verification and password resets, and Polar for subscription management. The demo uses placeholders for paid services. GitHub checks still require network access. Use local fixtures for integration tests.

## Release gates

The reference is `v1.1.1-academic` at `73510b5` plus the working tree's UI and demo changes. Record the exact candidate commit after visual approval. The observed remote `main` at `b3aafee` is an ancestor. The actual running service revisions, branch bindings, build and start overrides, variable values, database state and availability of staging must be confirmed in Railway. Do not infer them from Git.

* Keep the independent `fix/audit-p0` changes under review. They include production settings validation, pricing, analytics and Polar webhook idempotency. Its migration `b84a9b9d8e4f` is absent from the candidate. If present in the running database, stop and reconcile the branches on a separate reviewed candidate. Never stamp over an unknown revision.
* Confirm the backend service root and Python dependencies. The root Railway file selects Nixpacks and supplies no start command. Validate the actual start command against `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT` in the service shell. The frontend root is `codeforge-frontend` with `npm run start`. Check the active builder, Node version, port, build logs, route health and automatic deploy bindings. The API root reports process health. Use a separate authenticated read test for database readiness.
* Set `NEXT_PUBLIC_API_URL` at build time to the confirmed HTTPS API origin including `/api/v1`. The fallback points to api.codeforgeapp.com. Keep `NEXT_PUBLIC_CODEFORGE_DEMO` unset. Check the actual browser Origin against the allowlist in `app/main.py` and verify OPTIONS plus authenticated requests. A new staging domain needs its own explicit origin before testing. Keep `FRONTEND_URL` aligned with email links and redirects.
* Check backend `ENVIRONMENT=production`, `DEBUG=false`, the private asyncpg `DATABASE_URL`, distinct JWT/email/reset secrets, `CRON_SECRET` and `POLAR_WEBHOOK_SECRET`. Preserve current signing keys across a normal rollout. Check OpenAI key/model, SMTP host/port/username/password/sender and Polar access token, webhook destination and all four product IDs. Check names, presence and behavior without printing values. Never use local demo settings for a hosted service.
* Use an existing isolated staging environment only after verifying cost, service references, separate database and test-only providers. Prevent real emails, payments, production webhooks and scheduled jobs. Confirm local build and tests, then exercise login, Dashboard, Roadmap, Today, task details, manual Lab, submission history and both themes. Test provider operations using sandbox accounts. Avoid automatic promotion.

## Backup and migration rehearsal

1. Obtain read-only access to the confirmed deployment database. Record the PostgreSQL version, migration revision, schema, critical row counts and existing deployment IDs. Inspect the migration graph in the candidate with `alembic heads` and `alembic history`. The candidate head is `90f34c663ad8`. The guarded baseline is for empty local/test databases only. Stop on missing or multiple revision rows, unexpected schema drift or an unknown revision.
2. Confirm backup retention, available capacity, downtime allowance and recovery objectives. Use a verified Railway volume backup and a separate logical backup with an approved private connection. Use libpq service definitions outside the project and a restricted password file. Keep archives encrypted outside the checkout. Use matching PostgreSQL tools, verify each exit code and record the checksum.

   ```powershell
   pg_dump --dbname="service=codeforge_readonly" --format=custom --file="$archive"
   pg_restore --list "$archive"
   Get-FileHash -Algorithm SHA256 -LiteralPath $archive
   pg_restore --exit-on-error --single-transaction --no-owner --no-acl --dbname="service=codeforge_restore_only" "$archive"
   ```

3. The restore target must be a **fresh disposable database** with access restricted to the rehearsal team. Confirm its host, database and account independently before restoring. Keep any real data private. Compare counts, constraints, sequence values and revision. Run candidate migration and `alembic check` only against this restored copy using isolated credentials. Repeat application smoke tests and test the previous version against the resulting schema. Record results and elapsed recovery time.
4. Present the verified results, candidate, outage budget and recovery plan for explicit approval before production writes or deployment. Take a fresh verified backup at cutover. Coordinate writes and background tasks. Apply any required compatible migration once, then deploy the backend and frontend in order. If already at the expected revision with matching schema, no migration is needed. Monitor logins, CORS, errors, task counts and webhook behavior.
5. For a failed rollout, stop further promotion and roll back the affected services to the recorded successful deployments if schema compatibility is verified. Check restored variables and health. For database damage, suspend writes and reconcile all post-backup changes before a separately approved recovery. Verify the recovery on an isolated target before switching traffic. Never use a blind downgrade or overwrite a live database with an old snapshot.

Railway references [Environments](https://docs.railway.com/environments) · [Backups](https://docs.railway.com/volumes/backups) · [Deployment rollback](https://docs.railway.com/deployments/deployment-actions) · [Healthchecks](https://docs.railway.com/deployments/healthchecks)
