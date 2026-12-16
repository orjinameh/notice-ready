import unittest
from datetime import date

from notice_ready.gate import normalize, subtract, subtract_months


class DateMath(unittest.TestCase):
    def test_twelve_months_before_term_end(self):
        self.assertEqual(subtract_months(date(2029, 6, 30), 12), date(2028, 6, 30))

    def test_six_months_before_term_end(self):
        self.assertEqual(subtract_months(date(2029, 6, 30), 6), date(2028, 12, 30))

    def test_day_is_clamped_to_short_month(self):
        self.assertEqual(subtract_months(date(2029, 8, 31), 6), date(2029, 2, 28))

    def test_days(self):
        self.assertEqual(subtract(date(2030, 3, 31), 180, "days"), date(2029, 10, 2))

    def test_unsupported_unit(self):
        with self.assertRaises(ValueError):
            subtract(date(2030, 1, 1), 1, "weeks")


class Normalize(unittest.TestCase):
    def test_typographic_quotes_and_whitespace(self):
        self.assertEqual(normalize("Tenant\u2019s   Notice\n"), "tenant's notice")


if __name__ == "__main__":
    unittest.main()
