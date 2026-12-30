"""Check Bread on a shared shopping list. Run with Python 3.10 or later.

These tests discard a return value to model a lost reply. They exercise
sequential SQLite calls only, with no HTTP or PostgreSQL concurrency.
"""

import sqlite3
import unittest


def set_checked(db, actor, key, item, checked):
    """The authenticated actor supplies one stable key per tap, reused on retries."""
    with db:
        db.execute("BEGIN IMMEDIATE")
        # Check current permissions before returning even an old receipt.
        row = db.execute("""
            SELECT revision FROM items JOIN editors USING (list_id)
            WHERE items.id = ? AND editors.actor = ?
        """, (item, actor)).fetchone()
        if row is None:
            raise PermissionError("Cannot edit this item")

        # Each event doubles as the receipt for one actor and one intent.
        receipt = db.execute("""
            SELECT item, checked, revision FROM events WHERE actor = ? AND intent = ?
        """, (actor, key)).fetchone()
        if receipt:
            if receipt[:2] != (item, checked):
                raise ValueError("Intent key reused for a different edit")
            return receipt[2]

        revision = row[0] + 1
        db.execute(
            "UPDATE items SET checked = ?, revision = ? WHERE id = ?",
            (checked, revision, item),
        )
        db.execute(
            "INSERT INTO events VALUES (?, ?, ?, ?, ?)",
            (actor, key, item, checked, revision),
        )
        return revision


class ShoppingList(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.executescript("""
            CREATE TABLE editors (actor TEXT, list_id INTEGER, PRIMARY KEY (actor, list_id));
            CREATE TABLE items (id INTEGER PRIMARY KEY, list_id INTEGER, name TEXT,
                                checked INTEGER, revision INTEGER);
            CREATE TABLE events (actor TEXT, intent TEXT, item INTEGER, checked INTEGER,
                                 revision INTEGER, PRIMARY KEY (actor, intent));
            INSERT INTO editors VALUES ('A', 1), ('B', 1), ('C', 2);
            INSERT INTO items VALUES (1, 1, 'Bread', 0, 0);
        """)

    def assert_bread(self, checked, revision, events):
        row = self.db.execute("SELECT checked, revision FROM items WHERE name = 'Bread'")
        self.assertEqual(row.fetchone(), (checked, revision))
        count, = self.db.execute("SELECT COUNT(*) FROM events").fetchone()
        self.assertEqual(count, events)

    def test_lost_reply_and_double_send(self):
        set_checked(self.db, "A", "tap-1", 1, True)  # The caller misses this reply.
        receipt = set_checked(self.db, "A", "tap-1", 1, True)
        self.assertEqual(receipt, 1)
        self.assert_bread(True, 1, 1)

    def test_same_key_with_different_payload_is_rejected(self):
        set_checked(self.db, "A", "tap-1", 1, True)
        with self.assertRaises(ValueError):
            set_checked(self.db, "A", "tap-1", 1, False)
        self.assert_bread(True, 1, 1)

    def test_keys_belong_to_actors_and_late_retries_preserve_newer_edits(self):
        set_checked(self.db, "A", "tap-1", 1, True)
        set_checked(self.db, "B", "tap-1", 1, False)
        self.assertEqual(set_checked(self.db, "A", "tap-1", 1, True), 1)
        self.assert_bread(False, 2, 2)

    def test_an_editor_of_another_list_cannot_write(self):
        with self.assertRaises(PermissionError):
            set_checked(self.db, "C", "tap-1", 1, True)
        self.assert_bread(False, 0, 0)

    def test_revoked_editors_cannot_replay_receipts(self):
        set_checked(self.db, "A", "tap-1", 1, True)
        with self.db:
            self.db.execute("DELETE FROM editors WHERE actor = 'A'")
        with self.assertRaises(PermissionError):
            set_checked(self.db, "A", "tap-1", 1, True)
        self.assert_bread(True, 1, 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
