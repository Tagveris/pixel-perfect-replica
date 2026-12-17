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

## tagveris.eu redirect setup — 2026-12-17

- Created the Cloudflare zone `tagveris.eu` in the same account. Zone ID: `0c34311219268dafd79d4ad54e140d42`. Current status: `pending`.
- Cloudflare assigned nameservers: `fay.ns.cloudflare.com` and `santino.ns.cloudflare.com`. The current registrar is UAB Interneto Vizija; the zone reports the previous nameservers as `ns1.serveriai.lt`, `ns2.serveriai.lt`, `ns3.serveriai.lt`, `ns4.serveriai.lt`.
- Added proxied originless A records for both `tagveris.eu` and `www.tagveris.eu` pointing to `192.0.2.1` (Cloudflare redirect placeholder).
- Created and enabled a Cloudflare 301 redirect ruleset matching both .eu hostnames. It redirects to `https://tagveris.com`, preserving the requested path and query string.
- This configuration is staged only: the .eu zone is pending because the registrar still delegates to the old nameservers. Live traffic is not redirected yet.
- **Before changing nameservers:** inspect and copy every existing DNS record from the current DNS host, especially MX, SPF, DKIM, DMARC and any verification TXT records. The new Cloudflare zone currently has only the two redirect A records; switching nameservers now could interrupt email or other services.
- Final activation requires changing the domain's nameservers at the registrar (Interneto Vizija) to the two Cloudflare nameservers above, but only after all existing non-web DNS records have been migrated. Registrar login is not available through this connection, so that last registrar-side change has not been made.
- After nameserver activation, verify HTTPS certificates and test 301 responses for `/`, a nested path, and query strings on both `.eu` hostnames.
- Canonical site remains `https://tagveris.com`. No billing settings were inspected or changed.
