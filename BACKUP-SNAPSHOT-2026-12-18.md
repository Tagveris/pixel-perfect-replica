# TAGVERIS preview backup snapshot — 2026-12-18

This branch is a Git recovery point for the preview-auth work.

- Source branch: `feature/connect-auth-api-preview`
- Snapshot branch: `backup/2026-12-18-preview-fixes`
- Compared with `main`: 14 commits ahead, 0 behind at snapshot creation.
- Changed files relative to `main`:
  - `src/lib/auth-api.ts`
  - `src/lib/auth-api.test.ts`
  - `wrangler.preview.jsonc`
- Preview Worker: `tagveris-preview`
- Preview D1: `tagveris-preview-db` (separate from production)
- Uploaded Worker version: `b8ffe629-7e40-474f-8c59-930b0dcc7677`
- Build ID: `b9df2300-45b2-4ec1-83ed-44354319be42`
- Build result: success; Worker upload completed.
- Version Preview URL: `https://b8ffe629-tagveris-preview.meinoroz14gem.workers.dev`

## Scope and limitations

This is a source-code snapshot only. It is not a D1 export, R2 archive, secrets backup, or verified restore point. The preview URL has not yet passed an external HTTP/browser smoke test. Production Worker, production D1, production secrets, routes, and DNS were not changed.

Do not use this snapshot as evidence that PR #12 backup automation or PR #13 admin-auth hardening has been merged or deployed.
