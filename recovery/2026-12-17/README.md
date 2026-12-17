# TAGVERIS recovery snapshot — 2026-12-17

## What is backed up

- A separate Cloudflare D1 recovery database: `tagveris-recovery-20261217` (`ac2e5555-6683-4dcd-a2c2-ceb65a8bb70a`), created in the EU jurisdiction.
- All 14 application tables and 166 rows copied from the production D1 database. Each table's row count was checked after copying.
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

## Current limitations and next hardening step

- R2 is currently disabled on this Cloudflare account. An independent SQL backup file in object storage could not yet be created.
- The D1 recovery copy is in the same Cloudflare account, so it protects against application/database mistakes but not a full account loss.
- Enable R2 and configure a private EU bucket (or provide another private off-account storage destination) to keep encrypted, dated SQL exports outside the live database.
- Add a scheduled daily export plus retention (e.g. 30 daily, 12 monthly) and a periodic restore drill.
- Secret values are not exported. Store them in a separate password manager and rotate any credentials that have ever been exposed.
