# Tagveris operations handoff — 2026-12-18

This file is the durable handoff for continuing work without repeating discovery or making risky production changes. It is intentionally stored on the backup branch, not the deployment branch.

## Repository and branches
- Repository: `Tagveris/pixel-perfect-replica`
- Working feature branch: `feature/connect-auth-api-preview`
- Backup branch: `backup/2026-12-18-preview-fixes`
- PR #16: https://github.com/Tagveris/pixel-perfect-replica/pull/16 (draft; not merged)
- PR #13: admin auth hardening (draft; not merged)
- Last previously recorded feature-branch commit: `dc03c4015790f1f2932948342155a364419e0d86`. Confirm branch head before rebasing or writing code.
- Do not overwrite or reset the backup branch.
- User explicitly does not want repetitive status polling. Do not poll queued Cloudflare builds unless asked.

## Cloudflare account and zone
- Account ID: `dac77589a64af79f1b19989aca6b4cc5`
- Zone: `tagveris.com`
- Zone ID: `3b3e81c877b36bfadc0b58e7754a8f2e`

## Production and preview architecture
Production:
- Frontend Worker: `tagveris-app`
- API Worker: `tagveris-api`
- API route: `tagveris.com/api/*`
- Production D1: `tagveris-db`, ID `5a538838-50fb-4697-8313-e6b0290ac320`

Preview (keep isolated from production):
- Frontend Worker: `tagveris-preview`
- Frontend URL: https://preview.tagveris.com
- workers.dev URL: https://tagveris-preview.meinoroz14gem.workers.dev
- API Worker: `tagveris-api-preview`
- API URL: https://api-preview.tagveris.com
- Preview D1: `tagveris-preview-db`, ID `8e99093c-c119-4aa6-9c95-37e52eb95421`
- Preview API CORS allows `https://preview.tagveris.com`.
- Never point preview at production D1 or modify production data as part of preview work.

## Current verified Cloudflare security and performance configuration

### Response header Transform Rule
- Phase: `http_response_headers_transform`
- Ruleset ID: `5d1c4bef8c994b8d841e79a3a7b40f82`
- Rule ID: `469bc2bdb9f34b78ba2309de82c26cc8`
- Ref: `tagveris_csp_report_only`
- Enabled; version 2 at last verification.
- Active headers:
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Content-Security-Policy-Report-Only`: default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'
- CSP is report-only and does NOT block requests. Do not enforce until real browser reports and required origins have been reviewed.

### Other zone settings verified from Cloudflare API on 2026-12-18
- Early Hints: `on`.
- HSTS: enabled, max-age `31536000` (1 year), includeSubDomains true, preload false, nosniff true.
- Always Use HTTPS: `on`.
- DNSSEC was enabled through Cloudflare API on 2026-12-18, but status is currently `pending` until the DS record is added at registrar Name SRS AB. DS:
  `tagveris.com. 3600 IN DS 2371 13 2 086B08B5E7C9C1E2FB1A55C9EDE48071AEC387D8C40C8CE5C89BABE986A80728`
  Fields: key tag 2371; algorithm 13; digest type 2; digest SHA-256 above. After registrar entry propagates, verify Cloudflare DNSSEC status becomes active. Do not disable DNSSEC or change nameservers during this step.

### Worker observability
- Production Workers `tagveris-app` and `tagveris-api`: observability enabled; traces enabled with 10% head sampling; query strings redacted.
- Logs were enabled with 100% head sampling and persistence/invocation logs.
- Do not claim log contents or runtime trace delivery were tested; configuration enablement was confirmed.

### R2 / Logpush
- Created R2 bucket `tagveris-logs` on 2026-12-18.
- Location: EEUR; jurisdiction: EU; storage class: Standard.
- An additional pre-existing EU bucket `tagveris-recovery-archive` was found during the jurisdiction-scoped listing (created 2026-12-17). It was not modified; keep it separate from the new log destination unless its purpose/retention is confirmed.
- No Logpush jobs existed at initial inspection.
- Workers trace dataset is `workers_trace_events`.
- Logpush to R2 requires an R2 API token scoped to this bucket. Generate it in Cloudflare Dashboard > R2 > Manage R2 API Tokens; choose write permission scoped only to `tagveris-logs`. The secret is shown once. Do not put credentials in Git, chat, source code, or public config.
- After the owner provides credentials through a secure supported secret flow, create Logpush job to R2 with a daily `{DATE}` path. Suggested fields: Event, EventTimestampMs, Outcome, Exceptions, Logs, ScriptName. Verify job status and actual objects arriving before claiming long-term retention works.
- No lifecycle expiration was configured. Confirm desired retention/cost before adding automatic deletion. R2 storage and operations may incur charges.

## DNSSEC registrar action required
At Name SRS AB, add the DS record above for `tagveris.com`. Cloudflare API returned DNSSEC status `pending`; it is not yet fully active until registrar publishes DS. Recheck after propagation.

## Worker Builds / frontend preview blocker
- Cloudflare build trigger UUID: `16780d32-df28-40bc-990a-b15f36de89d7`
- External script ID: `99c9fa451bd342f0b46bb71f31e52da5`
- Branch: `feature/connect-auth-api-preview`
- Build command: `bun run build`
- Deploy command: `npx wrangler deploy --config wrangler.preview.jsonc`
- `VITE_API_BASE_URL=https://api-preview.tagveris.com`
- Latest previously recorded build ID: `fc90f243-43f6-4ff7-b00b-0e6cb58d5a9a`, stuck queued. Multiple builds had been queued; deployment was NOT confirmed.
- Cloudflare feedback submission ID: `39111ef7-6d27-4412-8dbd-68ea0b8fdfd8`, concerning runner scheduling/GitHub repo authorization.
- GitHub repo connection previously showed `grant_id: null`; possible auth issue, not proven root cause.
- Do not claim preview frontend is deployed or operational until a successful deployment and runtime test.

## API and auth notes
Preview API `tagveris-api-preview` has routes for:
- Auth register/login/logout/session
- Products GET/POST and PATCH by ID
- Tags POST
- Public verification `/api/verify` and `/api/verify/:code`
- Admin overview, manufacturers, products, tags, activity, audit, and manufacturer PATCH.
- Password hashing PBKDF2-HMAC-SHA256, 600k iterations; opaque D1-backed sessions and secure HttpOnly cookie.
- Manufacturers pending approval; product writes draft/pending approval.
- QR/NFC registration requires `TAG_SECRET_PEPPER`; product code alone is not proof of tag authenticity.
- Admin auth needs preview-specific secrets and credentials. Do not assume production secrets exist in preview.
- Preview API deployment occurred previously, but runtime end-to-end testing was not confirmed.

## D1 / product catalogue
- Preview D1 had 15 tables in the prior review; exact row counts not confirmed here.
- Empty product catalogue is expected before real manufacturers register and upload products. Do not seed fake customers/products.
- Intended flow: manufacturer registers -> admin approves -> manufacturer creates products -> product passport records -> tags -> public verification.
- Prior schema review found UNIQUE indexes on `products.public_code` and `product_tags.tag_uid`, plus indexes `idx_products_manufacturer`, `idx_products_status`, `idx_tags_product`, `idx_verifications_product`, `idx_verifications_created`. Do not add duplicate indexes without query-plan evidence.
- `email_outbox` requires investigation: queued rows were observed, `sent_at` absent in the schema reviewed. Verify actual delivery mechanism and status transitions before modifying.

## Remaining work / do not assume completed
1. Add DNSSEC DS record at Name SRS AB; verify status becomes active.
2. Generate scoped R2 API token and create/verify Logpush job to `tagveris-logs`.
3. CSP: review real browser violations before switching from Report-Only to enforced.
4. Turnstile: integrate frontend widget and mandatory server-side Siteverify in registration; configure preview and production secrets separately.
5. Caching: inspect actual HTML/API responses; never cache personalized/authenticated responses or private API data.
6. Self-host Google Fonts only after including licensed font files and adjusting CSS.
7. Reduce JS payload with route-level lazy loading and verify production bundle output.
8. Add `/.well-known/security.txt` only after a real security contact address is supplied.
9. Add dynamic Product JSON-LD only when public product detail pages and real product data exist.
10. Investigate `email_outbox` delivery and retries.
11. Verify preview frontend build/deploy blocker; avoid repeated queued-build polling.

## Safety / collaboration rules
- Production DB and Workers are live resources. Do not run destructive migrations or alter production data without explicit confirmation.
- Keep preview resources isolated from production.
- Never commit secrets, API keys, passwords, session secrets, or R2 credentials.
- No fake product/manufacturer data.
- No claiming a deployment, test, or runtime behavior succeeded unless the tool/test output confirms it.
- User prefers concrete implementation and precise blockers, not repeated check loops or status-only updates.
