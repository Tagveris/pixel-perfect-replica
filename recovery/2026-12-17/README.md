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
- Production email outbox currently contains four queued messages and one failed welcome message. The failed message records HTTP 403 from Resend. The API implementation currently makes a single send attempt and records the result; it does not retry queued/failed messages.
- DNS records for the Resend sending subdomain are present (CNAME routing records and the Resend DKIM TXT record). This does not prove that the Resend API key is valid or that the sending domain is verified in the Resend account. Do not retry or replay the queued messages until the 403 cause is confirmed; otherwise the same failure may recur or messages may be duplicated.
- Static inspection of the deployed API source shows that `sendMail` records only the HTTP status (for example, `HTTP 403`) and discards Resend's response body. The next safe diagnostic step is to inspect the Resend account's domain-verification and API-key status, then add bounded, sanitized provider-error logging before attempting a controlled test send.
- The API Worker has an EMAIL_API_KEY secret binding and a Cloudflare Email binding. Secret values were not read. The current archived `sendMail` implementation calls the Resend HTTP API; it does not use the Cloudflare Email binding.
- No production code, DNS, customer records, or queued messages were changed during these checks.


## Resend 403 follow-up — 2026-12-17

- Queried the production `email_outbox` read-only: 4 messages are `sent`, 4 are `queued`, and 1 is `failed` with `HTTP 403`. The queued messages were not retried.
- The deployed source constructs the sender from `env.EMAIL_FROM`, falling back to `TAGVERIS <noreply@send.tagveris.com>`. The live Worker settings list did not show an `EMAIL_FROM` binding, so the fallback is the currently evidenced sender configuration. It sends via `POST https://api.resend.com/emails` and currently discards the response body on non-2xx responses.
- A Resend 403 is not enough to distinguish the cause. Resend's own troubleshooting update says its dashboard exposes the raw response and contextual guidance for 403s; its API-key permissions documentation also supports domain-restricted sending keys. The exact raw error and the configured `EMAIL_FROM` value still need to be checked in the Resend account/dashboard.
- Safe verification sequence: inspect Resend Logs for the failed request and its raw response; confirm the exact From-domain is verified in Resend; confirm the active API key is allowed to send from that exact domain. Do not expose the key or paste it into chat. Only after the cause is fixed should one controlled test email be sent to an authorized test mailbox.
- References: Resend [403 log visibility](https://resend.com/changelog/improved-logs-visibility) and [API key permissions](https://resend.com/changelog/new-api-key-permissions).
- No Resend credentials were read or changed, and no email was sent during this follow-up.

## Additional production code audit — 2026-12-17

The deployed API source was compared with the archived source. The following issues were confirmed by static inspection:

1. **Rate-limit fail-open:** `rateLimit()` returns `true` when the D1 operation errors. This disables throttling during a database fault for login, registration, password reset, chat and public verification. Recommended correction: fail closed for abuse-sensitive endpoints, with explicit monitoring so a D1 outage is visible.
2. **Contact email HTML injection:** `/api/contact-notify` interpolates user-submitted name, email, company and message directly into HTML without escaping. Escape HTML special characters before constructing the message.
3. **Contact endpoint reports false success:** `/api/contact-notify` returns `{ok:true}` even when Resend fails or the message is only queued. Return an explicit delivery result and apply an IP-based rate limit.
4. **Password-reset diagnostics are dropped:** `sendMail()` records only the HTTP status and `sendResetEmail()` does not return the error, while the caller reads `sent.error`. Preserve a bounded, sanitized provider error name/message and return it to the caller; never log API keys or reset tokens.
5. **Tag creation response includes internal hash:** `handleTags()` returns the complete tag row, including `secret_hash`, in the create response. Omit that field from all API responses.

These are source-level findings, not claims that a production patch has been deployed. The API Worker currently has secret bindings and a D1 binding; a production upload must preserve all existing bindings and secrets. No production API deployment was attempted during this audit to avoid accidentally dropping credentials or breaking authentication/email. Billing was not inspected or changed.

The outbox has old queued records from 2026-12-11 and one failed HTTP 403 record; later messages on 2026-12-11, 2026-12-15 and 2026-12-16 show successful sends. Do not replay old queued messages automatically.

## Production cleanup and hardened API candidate

After the owner explicitly authorized removal of test data, the production D1 database was cleaned:

- Deleted all 7 test/demo manufacturer accounts and their linked users, sessions, products, tags, and related audit/DPP records.
- Removed 3 explicitly test-only contact leads.
- Preserved the 11 remaining leads, the single order, and all 4 successfully sent email-outbox records.
- Deleted 4 queued and 1 failed email-outbox records; no email was resent.
- Verified current production counts: 0 manufacturers, 0 users, 0 sessions, 0 products, 0 tags, 14 verification history rows, 0 DPP rows (the last orphaned DPP row was removed), 11 leads, 1 order, and 4 sent email records.

The source-level hardening candidate is saved separately as `tagveris-api-hardened-candidate.js` (latest candidate commit: `6278624b6cdf72db54b89843f47cb7e66e448a99`). It includes fail-closed rate limiting, HTML escaping and throttling for contact notifications, accurate delivery failure responses, bounded Resend error name/message diagnostics, explicit failure when the API key or recipient is missing, propagation of email error status, and removal of `secret_hash` from tag create/revoke responses.

**Not deployed:** the API Worker upload was deliberately not attempted because the connected deployment interface did not provide a verified way to preserve all existing secret bindings. Do not treat the candidate as production code until it has been tested and deployed with the full binding configuration preserved.

**Recovery database warning:** the separate recovery D1 database still contains the pre-cleanup snapshot (7 manufacturers, 7 users, 2 products, 3 tags, 9 email records). The attempted automated resynchronization was blocked, so this recovery database is currently stale and must not be used to restore production without first reconciling it to the cleaned production database.
