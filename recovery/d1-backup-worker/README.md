# TAGVERIS D1 backup Worker

This is an isolated Cloudflare Worker + Workflow for scheduled exports of the production D1 database into the existing private EU R2 bucket `tagveris-recovery-archive`.

## Safety model

- The Worker has no D1 write binding and never runs SQL against production.
- It requests a D1 SQL export through Cloudflare's D1 export API and stores the resulting dump in R2.
- R2 objects are encrypted at rest by Cloudflare (AES-256) and in transit over TLS. The bucket must remain private.
- Each backup is timestamped and has a JSON manifest with the D1 bookmark, size, R2 ETag, and SHA-256 checksum. The Worker reads the stored object back and verifies the bytes before recording success. The initial implementation intentionally rejects exports larger than 64 MiB rather than risking Worker memory exhaustion; raise this limit only after implementing and testing streaming checksums.
- Cloudflare documents that an active D1 export can block other database requests. The scheduled export is therefore set for 03:00 UTC; confirm the maintenance window and observe production latency before enabling it.
- Retention defaults to 90 days and only deletes objects under this database's backup prefix.
- A failed export, upload, or verification fails the Workflow. An optional `ALERT_WEBHOOK_URL` secret can receive failure notifications.
- This project does not create, migrate, or overwrite any D1 database. Restore testing is a separate, explicit operation against a dedicated recovery database.

## Before deployment

1. Confirm the R2 bucket `tagveris-recovery-archive` is private and in the EU jurisdiction.
2. Set `ACCOUNT_ID` and `DATABASE_ID` in the Worker variables. Use the production D1 ID only after staging validation.
3. Create a dedicated Cloudflare API token with the `D1 Write` permission required by the D1 export endpoint and save it as the Worker secret `D1_REST_API_TOKEN`. Never commit the token.
4. Optionally add `ALERT_WEBHOOK_URL` as a secret.
5. Bind the existing R2 bucket as `BACKUP_BUCKET`.
6. First deploy against an isolated test D1 database and verify the SQL dump, manifest, checksum, retention behavior, and restore procedure.
7. Do not enable the production schedule until a restore into a separate recovery D1 database has been completed and verified.

## Local checks

From the repository root:

```sh
bun run test
```

Deploy only after the above prerequisites and staging restore test:

```sh
npx wrangler deploy --config recovery/d1-backup-worker/wrangler.jsonc
```

The schedule is 03:00 UTC daily. This source branch does not deploy or enable the Worker.
