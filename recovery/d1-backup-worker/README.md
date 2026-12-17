# TAGVERIS D1 backup Worker

This is an isolated Cloudflare Worker + Workflow for scheduled exports of the production D1 database into the existing private EU R2 bucket `tagveris-recovery-archive`.

## Safety model

- The Worker has no D1 write binding and never runs SQL against production.
- It requests a D1 SQL export through Cloudflare's D1 export API and stores the resulting dump in R2.
- R2 objects are encrypted at rest by Cloudflare (AES-256) and in transit over TLS. The bucket must remain private.
- Each backup is timestamped and has a JSON manifest with the D1 bookmark, size, R2 ETag, and SHA-256 checksum. The Worker reads the stored object back and verifies the bytes before recording success. The Worker enforces a 64 MiB maximum while streaming the signed export response, cancelling the download as soon as the limit is exceeded so a missing or inaccurate Content-Length header cannot cause unbounded buffering. Raise this limit only after reviewing the Worker's memory budget and adding a tested streaming-to-R2 implementation.
- Cloudflare documents that an active D1 export can block other database requests. The scheduled export is therefore set for 03:00 UTC; confirm the maintenance window and observe production latency before enabling it.
- Retention defaults to 90 days and only deletes objects under this database's backup prefix.
- A failed export, upload, or verification fails the Workflow. An optional `ALERT_WEBHOOK_URL` secret can receive failure notifications.
- This project does not create, migrate, or overwrite any D1 database. Restore testing is a separate, explicit operation against a dedicated recovery database.

## Before deployment

1. Confirm the R2 bucket `tagveris-recovery-archive` is private and in the EU jurisdiction.
2. Set `ACCOUNT_ID` and `DATABASE_ID` in the Worker variables. Use the production D1 ID only after staging validation.
3. Create a dedicated Cloudflare API token with the `D1 Write` permission required by the D1 export endpoint and save it as the Worker secret `D1_REST_API_TOKEN`. Never commit the token. Do not reuse this Worker token for restore verification.
4. Optionally add `ALERT_WEBHOOK_URL` as a secret.
5. Bind the existing R2 bucket as `BACKUP_BUCKET`.
6. First deploy against an isolated test D1 database and verify the SQL dump, manifest, checksum, retention behavior, and restore procedure.
7. Do not enable the production schedule until a restore into a separate recovery D1 database has been completed and verified.


## Restore drill (manual, isolated database only)

Do not run this against `tagveris-db` or any database bound to a production Worker. Create a separate D1 database named `tagveris-recovery-drill` first and verify its database ID in the Cloudflare dashboard.

1. List backup objects and choose a SQL object (not its `.manifest.json`) under `d1/<production-database-id>/`.
2. Download it from the private EU bucket:

   ```sh
   npx wrangler r2 object get tagveris-recovery-archive/<SQL_OBJECT_KEY> --remote --jurisdiction eu --file=./tagveris-restore-drill.sql
   ```

3. Download the matching manifest and confirm the database ID, timestamp, byte size, and SHA-256. Verify the local file hash matches the manifest before importing:

   ```sh
   npx wrangler r2 object get tagveris-recovery-archive/<SQL_OBJECT_KEY>.manifest.json --remote --jurisdiction eu --file=./tagveris-restore-drill.manifest.json
   sha256sum ./tagveris-restore-drill.sql
   ```

4. Restore only into the isolated recovery database:

   ```sh
   npx wrangler d1 execute tagveris-recovery-drill --remote --file=./tagveris-restore-drill.sql
   ```

5. Verify that the expected application tables exist:

   ```sh
   npx wrangler d1 execute tagveris-recovery-drill --remote --command "SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
   ```

6. Compare the table names, table/index/view/trigger identities, and per-table row counts automatically against the SQL dump. The verifier refuses production and the known stale recovery DB, and only accepts a dedicated EU database whose name begins `tagveris-recovery-drill`:

   ```sh
   export CLOUDFLARE_ACCOUNT_ID='<account-id>'
   export CLOUDFLARE_API_TOKEN='<operator token with D1 Metadata Read and D1 Read>'
   python3 recovery/d1-backup-worker/scripts/verify_restore.py --sql-file ./tagveris-restore-drill.sql --database-id '<new-recovery-drill-database-id>'
   ```

   The script loads the dump into an in-memory local SQLite database, compares schema-object identities and table names, then checks each table's row count using a separate read-only D1 query. It exits non-zero on any mismatch. Record the SQL dump hash, manifest bookmark, verifier JSON output, restore date, and operator in the recovery drill record. Investigate every mismatch before declaring the drill successful.
7. Keep the recovery database isolated and delete it only after the drill has been reviewed and the evidence retained. Never point production Worker bindings at it.

The repository includes a verifier that automates schema-object, table-name, and per-table row-count comparison, but it does not automate creating the recovery database or importing the SQL dump. An operator must perform those isolated restore steps and retain the evidence. Until a drill has actually been completed and recorded, the backup system is not considered production-ready.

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
