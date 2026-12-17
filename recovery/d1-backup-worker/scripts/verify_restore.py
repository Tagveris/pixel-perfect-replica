#!/usr/bin/env python3
"""Compare table names and row counts in a D1 SQL dump with an isolated D1 restore."""

from __future__ import annotations

import argparse
import json
import os
import sqlite3
import sys
import urllib.error
import urllib.request
from pathlib import Path


API_BASE = "https://api.cloudflare.com/client/v4"
PRODUCTION_DATABASE_IDS = {"5a538838-50fb-4697-8313-e6b0290ac320"}
STALE_RECOVERY_DATABASE_IDS = {"ac2e5555-6683-4dcd-a2c2-ceb65a8bb70a"}


def api_request(url: str, token: str, method: str = "GET", body: dict | None = None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            payload = json.loads(response.read())
    except urllib.error.HTTPError as error:
        raise RuntimeError(f"Cloudflare API returned HTTP {error.code}") from error
    if not payload.get("success"):
        messages = "; ".join(item.get("message", "") for item in payload.get("errors", []))
        raise RuntimeError(f"Cloudflare API request failed: {messages or 'unknown error'}")
    return payload.get("result")


def quote_identifier(value: str) -> str:
    return '"' + value.replace('"', '""') + '"'


def local_table_counts(sql_file: Path) -> dict[str, int]:
    with sqlite3.connect(":memory:") as connection:
        connection.executescript(sql_file.read_text(encoding="utf-8"))
        tables = connection.execute(
            "SELECT name FROM sqlite_schema "
            "WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != '_cf_KV' "
            "ORDER BY name"
        ).fetchall()
        return {
            name: connection.execute(
                f"SELECT COUNT(*) FROM {quote_identifier(name)}"
            ).fetchone()[0]
            for (name,) in tables
        }



def local_schema_objects(sql_file: Path) -> list[tuple[str, str, str]]:
    with sqlite3.connect(":memory:") as connection:
        connection.executescript(sql_file.read_text(encoding="utf-8"))
        rows = connection.execute(
            "SELECT type, name, tbl_name FROM sqlite_schema "
            "WHERE type IN ('table', 'index', 'view', 'trigger') "
            "AND name NOT LIKE 'sqlite_%' AND name != '_cf_KV' "
            "ORDER BY type, name, tbl_name"
        ).fetchall()
        return [(str(kind), str(name), str(table)) for kind, name, table in rows]


def remote_schema_objects(
    account_id: str, database_id: str, token: str
) -> list[tuple[str, str, str]]:
    url = f"{API_BASE}/accounts/{account_id}/d1/database/{database_id}/query"
    result = api_request(
        url,
        token,
        method="POST",
        body={
            "sql": "SELECT type, name, tbl_name FROM sqlite_schema "
            "WHERE type IN ('table', 'index', 'view', 'trigger') "
            "AND name NOT LIKE 'sqlite_%' AND name != '_cf_KV' "
            "ORDER BY type, name, tbl_name"
        },
    )
    if not isinstance(result, list) or not result or not result[0].get("success"):
        raise RuntimeError("Could not read the restored D1 schema objects")
    return [
        (str(row["type"]), str(row["name"]), str(row["tbl_name"]))
        for row in result[0].get("results", [])
    ]


def compare_schema_objects(
    dump_objects: list[tuple[str, str, str]],
    restored_objects: list[tuple[str, str, str]],
) -> dict[str, object]:
    dump_set = set(dump_objects)
    restored_set = set(restored_objects)
    return {
        "missing_schema_objects": [list(item) for item in sorted(dump_set - restored_set)],
        "unexpected_schema_objects": [list(item) for item in sorted(restored_set - dump_set)],
    }

def remote_table_names(account_id: str, database_id: str, token: str) -> list[str]:
    url = f"{API_BASE}/accounts/{account_id}/d1/database/{database_id}/query"
    result = api_request(
        url,
        token,
        method="POST",
        body={
            "sql": "SELECT name FROM sqlite_schema "
            "WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != '_cf_KV' "
            "ORDER BY name"
        },
    )
    if not isinstance(result, list) or not result or not result[0].get("success"):
        raise RuntimeError("Could not read the restored D1 table list")
    return [row["name"] for row in result[0].get("results", [])]


def remote_table_counts(
    account_id: str, database_id: str, token: str, table_names: list[str]
) -> dict[str, int]:
    url = f"{API_BASE}/accounts/{account_id}/d1/database/{database_id}/query"
    counts: dict[str, int] = {}
    # The D1 REST query endpoint accepts one SQL statement per request.
    # Query tables individually instead of sending an unsupported batch payload.
    for name in sorted(table_names):
        result = api_request(
            url,
            token,
            method="POST",
            body={"sql": f"SELECT COUNT(*) AS row_count FROM {quote_identifier(name)}"},
        )
        if not isinstance(result, list) or not result or not result[0].get("success"):
            raise RuntimeError(f"Could not count rows in restored table {name}")
        rows = result[0].get("results", [])
        if not rows:
            raise RuntimeError(f"D1 returned no row count for restored table {name}")
        counts[name] = int(rows[0]["row_count"])
    return counts

def compare_table_counts(
    dump_counts: dict[str, int],
    restored_counts: dict[str, int],
    schema_comparison: dict[str, object] | None = None,
) -> dict[str, object]:
    missing = sorted(set(dump_counts) - set(restored_counts))
    extra = sorted(set(restored_counts) - set(dump_counts))
    mismatches = {
        table: {"dump": dump_counts[table], "restored": restored_counts[table]}
        for table in sorted(set(dump_counts) & set(restored_counts))
        if dump_counts[table] != restored_counts[table]
    }
    schema = schema_comparison or {
        "missing_schema_objects": [],
        "unexpected_schema_objects": [],
    }
    schema_ok = not schema["missing_schema_objects"] and not schema["unexpected_schema_objects"]
    return {
        "missing_tables": missing,
        "unexpected_tables": extra,
        "row_count_mismatches": mismatches,
        **schema,
        "verified": not missing and not extra and not mismatches and schema_ok,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sql-file", required=True, type=Path)
    parser.add_argument("--database-id", required=True)
    args = parser.parse_args()

    account_id = os.environ.get("CLOUDFLARE_ACCOUNT_ID")
    token = os.environ.get("CLOUDFLARE_API_TOKEN")
    if not account_id or not token:
        parser.error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN")
    if not args.sql_file.is_file():
        parser.error(f"SQL file not found: {args.sql_file}")
    if args.database_id in PRODUCTION_DATABASE_IDS:
        parser.error("Refusing to query the production D1 database")
    if args.database_id in STALE_RECOVERY_DATABASE_IDS:
        parser.error("Refusing to use the known stale pre-cleanup recovery database")

    metadata = api_request(
        f"{API_BASE}/accounts/{account_id}/d1/database/{args.database_id}", token
    )
    name = metadata.get("name", "")
    jurisdiction = metadata.get("jurisdiction")
    if not name.startswith("tagveris-recovery-drill") or jurisdiction != "eu":
        parser.error(
            "Target must be a dedicated EU database named "
            "'tagveris-recovery-drill*'; no other database will be checked"
        )

    local_counts = local_table_counts(args.sql_file)
    schema_comparison = compare_schema_objects(
        local_schema_objects(args.sql_file),
        remote_schema_objects(account_id, args.database_id, token),
    )
    remote_names = remote_table_names(account_id, args.database_id, token)
    # Query only tables that exist in the restored database. Querying the
    # union would fail before the report could identify missing/extra tables.
    remote_counts = remote_table_counts(
        account_id, args.database_id, token, sorted(remote_names)
    )

    comparison = compare_table_counts(local_counts, remote_counts, schema_comparison)

    report = {
        "database": name,
        "database_id": args.database_id,
        "jurisdiction": jurisdiction,
        "tables_in_dump": len(local_counts),
        "tables_in_restore": len(remote_counts),
        **comparison,
    }
    print(json.dumps(report, indent=2))
    return 0 if report["verified"] else 1


if __name__ == "__main__":
    sys.exit(main())
