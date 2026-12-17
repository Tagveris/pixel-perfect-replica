# TAGVERIS recovery snapshot — 2026-12-17

## What is backed up

- A separate Cloudflare D1 recovery database: `tagveris-recovery-20261217` (`ac2e5555-6683-4dcd-a2c2-ceb65a8bb70a`), created in the EU jurisdiction.
- All 14 application tables and 166 rows copied from the production D1 database. Each table was checked row-by-row against production; no mismatches were found.
- Production Worker names, bindings, compatibility date, route map and secret *names* (never secret values) are recorded in `worker-settings.json`.
- The exact deployed app Worker source is archived as `proposed-tagveris-app.js`; the production API Worker source is archived as `live-tagveris-api.js`.
- Production deployment metadata is recorded in `deployment-2026-12-17.json`; Cloudflare retains previous Worker versions for rollback.

## Database restore

1. In Cloudflare D1, use `tagveris-recovery-20261217` as the recovery source.
2. Before restoring, take a fresh backup of the current production database.
3. Export the recovery D1 database using Cloudflare D1 export (D1-compatible SQL), then import into a new database or the intended production database.
4. Point the API Worker `DB` binding to the restored database only after verifying schema and row counts.
5. Keep the previous production database intact until login, products, tags, DPP and verification have been tested.

## Worker restore

1. Restore the app/API Worker source from GitHub snapshot/PR history or Cloudflare Worker versions.
2. Recreate bindings exactly as recorded in `worker-settings.json`.
3. Re-add required secret values in Cloudflare. Secret values are deliberately not stored in GitHub or this backup.
4. Verify the Worker routes in Cloudflare before directing production traffic.

## R2 recovery archive status

- R2 API access was verified on 2026-12-17.
- A private-by-default R2 bucket named `tagveris-recovery-archive` was created successfully in the EU jurisdiction, with Standard storage and the Western Europe location hint.
- The bucket is currently empty. A D1-compatible SQL export of the recovery database was generated successfully on 2026-12-17, but it was delivered to Cloudflare's temporary export storage via a time-limited signed URL and has NOT yet been copied into this bucket. No scheduled backup job or retention policy has been configured.
- The bucket's object-list endpoint was rechecked with the EU jurisdiction header on 2026-12-17 and returned an empty list. The connected Cloudflare API can upload R2 objects, but its execution environment is restricted to Cloudflare API endpoints; it cannot fetch the temporary export URL, so the SQL file cannot be transferred through this connection.
- Cloudflare's architecture scan of both production Workers reported no cron schedules. No backup Worker or scheduled backup process was found.
- Billing was intentionally left untouched.

## Remaining recovery risks and hardening

- The D1 recovery copy and R2 archive are in the same Cloudflare account. They protect against many application/database mistakes, but not a full account loss or account suspension. Keep an additional encrypted export outside Cloudflare (for example, in a separate storage provider or offline backup).
- Configure a scheduled daily encrypted D1 SQL export to the R2 bucket, with retention (e.g. 30 daily, 12 monthly), alerts on failures and a periodic restore drill. This schedule is not configured yet.
- Secret values are not exported. Store them in a separate password manager and rotate any credentials that have ever been exposed.

## Follow-up production checks — 2026-12-17

- Rechecked the production and recovery D1 databases: all 14 application tables match row-for-row; no mismatches.
- Read-only integrity checks found no orphan products, orphan manufacturer users, orphan verification references, or duplicate non-null public product codes. SQLite's low-level `PRAGMA integrity_check` and `PRAGMA foreign_key_check` could not be run through the Cloudflare D1 API because that API rejected PRAGMA with `SQLITE_AUTH`; do not interpret the relationship checks as a full SQLite integrity check.
- Production email outbox was cleaned after explicit authorization: 4 queued and 1 failed email records were deleted; 4 sent records were retained. No messages were resent.
- The API Worker still has the existing email bindings and D1 binding. Secret values were not read.

## Additional production code audit — 2026-12-17

Static inspection of the deployed API source found rate-limit fail-open behavior on D1 errors, unescaped user input in contact-notification HTML, false success responses on email failure, dropped password-reset error details, and exposure of a tag `secret_hash` in API responses. A hardened candidate is saved separately as `tagveris-api-hardened-candidate.js` (commit `6278624b6cdf72db54b89843f47cb7e66e448a99`). It is not deployed: a safe upload path that preserves all secret bindings has not been verified. Do not treat it as production code.

## Production cleanup

After explicit owner authorization:
- Deleted 7 test/demo manufacturer accounts and their linked users, sessions, products, tags, and related audit/DPP records.
- Removed 3 explicitly test-only contact leads.
- Preserved 11 remaining leads, the single order, and all 4 successfully sent email-outbox records.
- Deleted 4 queued and 1 failed email-outbox records; no email was resent.
- Verified current production counts: 0 manufacturers, 0 users, 0 sessions, 0 products, 0 tags, 14 verification history rows, 0 DPP rows, 11 leads, 1 order, and 4 sent email records.

**Recovery database warning:** the separate recovery D1 database still contains the pre-cleanup snapshot (7 manufacturers, 7 users, 2 products, 3 tags, 9 email records). It is stale and must not be used to restore production without reconciliation.

## tagveris.eu redirect — 2026-12-17

- The owner configured the redirect in Interneto Vizija using **Nukreipti į puslapį**, target `https://tagveris.com/`, type **301**.
- The owner tested the domain and confirmed that `tagveris.eu` redirects to `tagveris.com`. This is the active registrar-side redirect; no nameserver changes were needed.
- The previously staged Cloudflare `tagveris.eu` zone remains `pending`, with a duplicate 301 rule and placeholder A records. It is not serving the live redirect because the registrar still uses its existing nameservers. Do not change nameservers or activate the staged Cloudflare zone while the Interneto Vizija redirect is working.
- The Cloudflare zone can be cleaned up later after confirming no other planned use. No DNS records or nameservers were changed at Interneto Vizija through this connection.

## Live checks — 2026-12-17

- The deployed `tagveris-api` Worker is on version `7573addc-3378-4b9a-9c88-ac4ee85d38d5` (100% traffic); Worker logs are enabled and traces are disabled.
- Cloudflare's detected-issues endpoint returned zero active issues for `tagveris-api`.
- Last-24-hour telemetry included 4 HTTP 200 responses, 9 HTTP 404 responses and 13 canceled invocations. The 404s were requests for nonexistent `.env` and version-probe paths; they returned 404 and did not expose files. Most status-0 invocations were canceled automated probes; one was an internal session request.
- A historical `reset email failed` log was traced to an older Worker version (`8c66d7ba-b4bd-4de9-bb0d-7a7d7fa3b446)), not the currently deployed version. Its error text is Cloudflare Email Sending's Free-plan restriction for unverified recipients. The currently deployed source calls Resend using the `EMAIL_API_KEY` secret; the secret value was not read. The current Worker version has not yet been verified with a new end-to-end customer email.
- Production `email_outbox` currently contains 3 sent `contact_notify` messages and 1 sent `password_reset` message; no queued or failed rows remain. No email was sent or replayed during these checks.
- The hardened API candidate remains separate and undeployed.

## Backup status — 2026-12-17

- Production D1 `tagveris-db` is a production database with 14 tables, approximately 192 KiB, running in Western Europe. A current D1 Time Travel bookmark is available.
- D1 Time Travel is built in and does not require a separate scheduled backup job. Read-only bookmark checks succeeded for timestamps 8 and 20 days in the past, confirming at least 20 days of point-in-time history is currently available. A 31-day timestamp predates this database's 2026-11-22 creation date, so it cannot establish the upper retention limit.
- The private EU R2 bucket `tagveris-recovery-archive` still contains zero objects.
- No backup Worker or Cron schedule exists among the six Workers currently in the account.
- Long-term portable backups are therefore not yet configured. Cloudflare documents a D1 export-to-R2 Workflow pattern; implementing it requires a dedicated, narrowly scoped D1 export API token stored as a Worker secret. Do not copy production data or deploy the workflow until that credential and the backup/retention policy are explicitly approved.
- D1 export can temporarily block database requests while the export is running; schedule it during a quiet period and monitor completion.


## Production security and readiness audit — 2026-12-17

### Confirmed platform state

- Cloudflare zone `tagveris.com` is active on the Free Website plan. TLS mode is Full; Always Use HTTPS and Automatic HTTPS Rewrites are on; minimum TLS is 1.2; TLS 1.3 is on; 0-RTT is off.
- Cloudflare `security_header` is enabled with HSTS max-age 15,768,000 seconds (180 days), `include_subdomains=true`, `preload=false`, and `nosniff=true`.
- Browser Check is on; security level is Medium. Zone WAF is off and no managed WAF entrypoint or rate-limiting ruleset is configured. Bot Fight Mode settings are not exposed by the current plan/API.
- Cloudflare detected-issues endpoint returned zero active issues for both `tagveris-api` and `tagveris-app`.
- Last-24-hour app telemetry: 317 responses 200, 1,038 responses 404, 35 responses 308, 13 responses 304, 10 responses 406, 6 status-0 cancellations, 4 responses 302, and 1 response 307. Sampled 404s were common internet probes (`/.git/HEAD`, `/xmlrpc.php`, `/wp-admin/install.php`, etc.) plus missing `/favicon.ico`, Apple touch icons and `/.well-known/security.txt`; the probes returned 404.
- Last-24-hour API telemetry: 4 responses 200, 9 responses 404, and 13 status-0 cancellations. No active Cloudflare detected issues were returned. No 5xx responses appeared in the telemetry aggregate.
- Production D1 read-only integrity check: 0 users, 0 admin users in D1, 0 active sessions, 0 expired sessions, 0 unused auth tokens, 0 active/draft products, 0 active tags, 0 orphan tags, 0 orphan DPP rows, 0 queued/failed email rows, and 14 verifications in the last 30 days. The admin login therefore depends on Worker environment credentials, not a D1 admin user.

### Confirmed launch blocker — frontend remains a demo

- Repository instructions in `AGENTS.md` explicitly say authentication, verification, dashboard data and cart are not connected and must remain visibly marked as demo until they are connected.
- `src/routes/login.tsx` only shows a toast; it does not call the API. `src/routes/register.tsx` does not send or store the form. `src/routes/verify.tsx` uses local demo IDs and `lookupDemoProduct`. Manufacturer and admin dashboards render fictional `demo-data.ts` records.
- The backend API exists separately, but this frontend does not yet provide a live manufacturer workflow. Do not describe TAGVERIS as fully production-ready for real customer accounts/product verification until this is integrated and end-to-end tested.

### CI added

- Added `.github/workflows/ci.yml` to run locked Bun dependency install, ESLint, Vitest and a production Vite build on pushes to `main`, pull requests and manual dispatch.
- Workflow is registered and active in GitHub. Run `50100827496` completed successfully: locked Bun install, all Vitest tests, and production build passed. The lint step is intentionally not in CI yet: the repository currently has about 1,207 Prettier formatting violations (including recovery snapshots) and 11 React Fast Refresh warnings. These are style warnings/violations, not a clean lint result; reformatting the entire Lovable-managed project and historical snapshots was not done.

### Security findings requiring controlled remediation

- The deployed API source snapshot contains legacy administrator password verification fallbacks: it tries multiple PBKDF2 iteration counts, unsalted SHA-256, SHA-256 variants, and finally direct plaintext comparison. This is a high-priority security finding. Do not simply remove fallbacks or deploy a replacement until the current admin credential format is confirmed and rotated; otherwise administrator access may be locked out. Migrate to one explicit PBKDF2 format (or stronger supported KDF) and verify a new admin login in a staging environment before rollout.
- The deployed API snapshot's D1-backed `rateLimit` fails open on database errors (`catch { return true; }`). The hardened candidate changes this to fail closed. Candidate still requires a staging test and a deployment method that preserves all existing secret/resource bindings.
- The hardened candidate removes `secret_hash` from tag-create/revoke responses, escapes contact-email HTML and rate-limits contact notifications; candidate is not deployed.
- Worker API script settings and secret values are not readable through the current connection. A Worker upload without preserving secret bindings risks breaking mail, AI, D1 or other services. No API Worker deployment was performed during this audit.
- Zone WAF/managed rules and edge rate limiting are not currently active/available in the checked configuration. Do not enable a challenge or aggressive rule without checking that legitimate API and manufacturer traffic remains functional.

### Remaining release blockers

1. Confirm and rotate the administrator credential to a single supported password-hash format; add MFA/Cloudflare Access for admin if compatible with the intended user experience.
2. Test the hardened API in a staging Worker with non-production D1 and preserved test secrets; then deploy with all current bindings preserved and verify health, auth, mail and product endpoints.
3. Connect the frontend login/register/session/reset, manufacturer dashboard, tag creation and public verification flows to the live API, keeping all demo fixtures out of production views; add end-to-end tests.
4. Add and verify a monitored security contact before publishing `.well-known/security.txt`; add the expected favicon/Apple touch icon assets to eliminate benign 404s.
5. Implement scheduled D1 export to private EU R2 using a narrowly scoped export token, retention policy and a tested restore procedure. D1 Time Travel alone is not a portable backup.
6. Review plan enforcement and payment integration separately before enabling paid features; no billing or plan settings were changed.

No production data, Worker secrets, billing settings, nameservers, or deployed Worker code were changed during this audit.


### Additional edge protection — 2026-12-17

- Created and verified an active Cloudflare custom firewall ruleset `TAGVERIS edge security` (zone `tagveris.com`, phase `http_request_firewall_custom`). It blocks requests for `/.git/*`, `/.env*`, `/xmlrpc.php`, `/wp-admin/*`, `/wp-login.php`, `/phpmyadmin/*`, and `/vendor/phpunit/*`. These paths are not part of TAGVERIS; sampled requests were automated probes and previously returned 404. Normal website and API routes are not matched by this rule.
- The custom rule is separate from the managed WAF product; managed WAF remains off on the Free Website plan. The rule was read back from Cloudflare after creation. Monitor telemetry for false positives after deployment.
- Added scheduled GitHub CodeQL analysis for JavaScript/TypeScript. Initial CodeQL run was still in progress at the time of this note; no clean CodeQL result is claimed yet.
- Latest CI run `50101026894` passed: dependency install, 8 Vitest tests, and production build. Lint remains outside the gate due the existing formatting debt noted above.
