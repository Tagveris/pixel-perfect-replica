"""Unit tests for the D1 restore verifier's deterministic comparison logic."""

import unittest
from unittest.mock import patch

from verify_restore import (
    compare_schema_objects,
    compare_table_counts,
    quote_identifier,
    remote_table_counts,
)


class CompareTableCountsTests(unittest.TestCase):
    def test_identical_tables_and_counts_pass(self):
        result = compare_table_counts({"users": 3, "products": 8}, {"users": 3, "products": 8})
        self.assertEqual(result["missing_tables"], [])
        self.assertEqual(result["unexpected_tables"], [])
        self.assertEqual(result["row_count_mismatches"], {})
        self.assertTrue(result["verified"])

    def test_missing_table_is_reported(self):
        result = compare_table_counts({"users": 3, "products": 8}, {"users": 3})
        self.assertEqual(result["missing_tables"], ["products"])
        self.assertFalse(result["verified"])

    def test_unexpected_table_is_reported(self):
        result = compare_table_counts({"users": 3}, {"users": 3, "debug": 1})
        self.assertEqual(result["unexpected_tables"], ["debug"])
        self.assertFalse(result["verified"])

    def test_row_count_mismatch_is_reported(self):
        result = compare_table_counts({"users": 3}, {"users": 4})
        self.assertEqual(result["row_count_mismatches"], {"users": {"dump": 3, "restored": 4}})
        self.assertFalse(result["verified"])

    def test_empty_dump_and_restore_match(self):
        result = compare_table_counts({}, {})
        self.assertTrue(result["verified"])

    @patch("verify_restore.api_request")
    def test_remote_counts_use_one_supported_query_per_table(self, api_request):
        api_request.side_effect = [
            [{"success": True, "results": [{"row_count": 2}]}],
            [{"success": True, "results": [{"row_count": 5}]}],
        ]
        counts = remote_table_counts("account", "database", "token", ["users", "products"])
        self.assertEqual(counts, {"products": 2, "users": 5})
        self.assertEqual(api_request.call_count, 2)
        for call in api_request.call_args_list:
            self.assertEqual(call.kwargs["method"], "POST")
            self.assertIn("sql", call.kwargs["body"])
            self.assertNotIn("batch", call.kwargs["body"])

    def test_missing_and_unexpected_schema_objects_are_reported(self):
        result = compare_schema_objects(
            [("table", "users", "users"), ("index", "idx_users_email", "users")],
            [("table", "users", "users"), ("view", "active_users", "active_users")],
        )
        self.assertEqual(result["missing_schema_objects"], [["index", "idx_users_email", "users"]])
        self.assertEqual(result["unexpected_schema_objects"], [["view", "active_users", "active_users"]])

    def test_schema_mismatch_prevents_restore_verification(self):
        result = compare_table_counts(
            {"users": 3},
            {"users": 3},
            {
                "missing_schema_objects": [["index", "idx_users_email", "users"]],
                "unexpected_schema_objects": [],
            },
        )
        self.assertFalse(result["verified"])

    def test_identifier_quotes_are_escaped(self):
        self.assertEqual(quote_identifier('odd"name'), '"odd""name"')


if __name__ == "__main__":
    unittest.main()
