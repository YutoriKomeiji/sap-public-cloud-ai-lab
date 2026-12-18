"""Negative checks for the runner's result parsing."""
import unittest
from verify_labs import checked_count

class RunnerTests(unittest.TestCase):
    def test_empty(self):
        with self.assertRaises(AssertionError):
            checked_count("", "", "lines", 1)

    def test_duplicate(self):
        with self.assertRaises(AssertionError):
            checked_count("PASS x\nPASS x\n", "", "lines", 2)

    def test_false_and_truthy_non_boolean(self):
        for value in ("false", "1"):
            with self.subTest(value=value), self.assertRaises(AssertionError):
                checked_count('{"x":'+value+'}', "", "booleans", 1)

    def test_wrong_summary(self):
        with self.assertRaises(AssertionError):
            checked_count('[{"id":"a","pass":true}]\n1/2 PASS', "", "rows-count-last", 1)

    def test_valid(self):
        self.assertEqual(checked_count("PASS a\nPASS b\n", "", "lines", 2),2)

if __name__ == "__main__":
    unittest.main()
