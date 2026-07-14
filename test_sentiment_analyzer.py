import unittest
import os
import sqlite3
from database import (
    init_db, register_user, verify_user, reset_password,
    get_all_users, update_user_role, delete_user, DB_FILE
)
from sentiment import analyze_headlines_sentiment, get_sentiment_classification, fetch_ticker_news

class TestStockCryptoAnalyzer(unittest.TestCase):
    def setUp(self):
        # Use a separate database for unit tests or clear existing DB
        if os.path.exists(DB_FILE):
            try:
                os.remove(DB_FILE)
            except OSError:
                pass
        init_db()

    def tearDown(self):
        if os.path.exists(DB_FILE):
            try:
                os.remove(DB_FILE)
            except OSError:
                pass

    def test_database_initialization_and_admin_seeding(self):
        # Admin should be seeded automatically
        admin_user = verify_user("admin", "adminpassword")
        self.assertIsNotNone(admin_user)
        self.assertEqual(admin_user["username"], "admin")
        self.assertEqual(admin_user["role"], "admin")

    def test_user_registration_and_authentication(self):
        # Register standard user
        reg_success = register_user("johndoe", "john@example.com", "securepass")
        self.assertTrue(reg_success)

        # Duplicate registration should fail
        duplicate_success = register_user("johndoe", "john_other@example.com", "otherpass")
        self.assertFalse(duplicate_success)

        # Verify password correctly
        authed_user = verify_user("johndoe", "securepass")
        self.assertIsNotNone(authed_user)
        self.assertEqual(authed_user["username"], "johndoe")
        self.assertEqual(authed_user["role"], "user")

        # Wrong password should fail
        failed_auth = verify_user("johndoe", "wrongpass")
        self.assertIsNone(failed_auth)

    def test_password_reset(self):
        register_user("janedoe", "jane@example.com", "initialpass")

        # Correct verification and reset
        reset_success = reset_password("janedoe", "jane@example.com", "newsecurepass")
        self.assertTrue(reset_success)

        # Old password should no longer work
        self.assertIsNone(verify_user("janedoe", "initialpass"))

        # New password should work
        self.assertIsNotNone(verify_user("janedoe", "newsecurepass"))

        # Invalid username/email combo should fail
        invalid_reset = reset_password("janedoe", "wrong@example.com", "someotherpass")
        self.assertFalse(invalid_reset)

    def test_admin_functions_and_constraints(self):
        # Register a couple of standard users
        register_user("user1", "user1@example.com", "pass1")
        register_user("user2", "user2@example.com", "pass2")

        all_users = get_all_users()
        # Admin seeded + user1 + user2 = 3 users
        self.assertEqual(len(all_users), 3)

        user1_record = [u for u in all_users if u["username"] == "user1"][0]
        self.assertEqual(user1_record["role"], "user")

        # Promote user1
        promote_success, msg = update_user_role(user1_record["id"], "admin")
        self.assertTrue(promote_success)

        # Verify role change
        all_users = get_all_users()
        user1_record_new = [u for u in all_users if u["username"] == "user1"][0]
        self.assertEqual(user1_record_new["role"], "admin")

        # Demote user1
        demote_success, msg = update_user_role(user1_record["id"], "user")
        self.assertTrue(demote_success)

        # Constraint: Demoting the last remaining admin should fail
        admin_record = [u for u in all_users if u["username"] == "admin"][0]
        demote_fail, msg = update_user_role(admin_record["id"], "user")
        self.assertFalse(demote_fail)
        self.assertIn("Cannot demote the last remaining admin", msg)

        # Delete user2
        user2_record = [u for u in all_users if u["username"] == "user2"][0]
        delete_success, msg = delete_user(user2_record["id"])
        self.assertTrue(delete_success)

        # Confirm deleted
        all_users_after_delete = get_all_users()
        self.assertEqual(len(all_users_after_delete), 2)

        # Constraint: Deleting the last remaining admin should fail
        delete_fail, msg = delete_user(admin_record["id"])
        self.assertFalse(delete_fail)
        self.assertIn("Cannot delete the last remaining admin user", msg)

    def test_sentiment_and_news_analysis(self):
        # Test VADER thresholds
        self.assertEqual(get_sentiment_classification(0.10), "Positive")
        self.assertEqual(get_sentiment_classification(-0.15), "Negative")
        self.assertEqual(get_sentiment_classification(0.01), "Neutral")

        # Mock list analysis
        headlines = [
            "Market surges as investor interest hits all-time highs", # Highly positive
            "Disastrous decline in performance leads to panic selling", # Highly negative
            "Stock remains flat in sideways trading week" # Neutral
        ]
        results, avg, mood = analyze_headlines_sentiment(headlines)
        self.assertEqual(len(results), 3)
        self.assertTrue(-1.0 <= avg <= 1.0)
        self.assertIn(mood, ["Positive", "Negative", "Neutral"])

        # Fetch News Fallback
        fallback_headlines = fetch_ticker_news("BTC-USD")
        self.assertTrue(len(fallback_headlines) > 0)
        # Verify ticker is included in generated news templates
        self.assertTrue(any("BTC-USD" in h for h in fallback_headlines))

if __name__ == "__main__":
    unittest.main()
