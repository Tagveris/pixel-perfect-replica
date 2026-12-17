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
- The first 10 GB-month of Standard storage, first 1 million Class A requests and first 10 million Class B requests are included monthly; usage above those allowances is billable. Egress is free. Check current Cloudflare R2 pricing before increasing backup volume or request frequency.
- Billing profile and subscription status could not be independently verified through the connected API because the connection lacks Billing Read permission. The successful R2 bucket API response proves the R2 API is reachable, not that the payment method is valid or invoices are paid.

## Remaining recovery risks and hardening

- The D1 recovery copy and R2 archive are in the same Cloudflare account. They protect against many application/database mistakes, but not a full account loss or account suspension. Keep an additional encrypted export outside Cloudflare (for example, in a separate storage provider or offline backup).
- Configure a scheduled daily encrypted D1 SQL export to the R2 bucket, with retention (e.g. 30 daily, 12 monthly), alerts on failures and a periodic restore drill. This schedule is not configured yet.
- Secret values are not exported. Store them in a separate password manager and rotate any credentials that have ever been exposed.
