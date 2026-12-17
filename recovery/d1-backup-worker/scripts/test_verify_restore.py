"""Unit tests for the D1 restore verifier's deterministic comparison logic."""

import unittest

from verify_restore import compare_table_counts, quote_identifier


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

    def test_identifier_quotes_are_escaped(self):
        self.assertEqual(quote_identifier('odd"name'), '"odd""name"')


if __name__ == "__main__":
    unittest.main()
