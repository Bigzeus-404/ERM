import time
import uuid
import sqlite3
from typing import Dict, List, Optional

class IntranetSyncEngine:
    """
    Simulates AegisFlow's Resilient Intranet Synchronization pipeline.

    In corporate cyber-incident scenarios, public WAN/Internet may be compromised or cut off.
    AegisFlow Edge agents run local micro-SQLite buffers, which synchronize to local subnet
    relay servers using LAN-only transport. The subnet relays then sync with the central SQL
    database once the backbone database is reachable.
    """

    def __init__(self, db_path: str = ":memory:"):
        self.db_path = db_path
        # Use a single connection to support :memory: databases correctly
        self.conn = sqlite3.connect(self.db_path)
        self._init_db()

    def _init_db(self):
        """Initializes the database schema representing local edge queue and central store."""
        cursor = self.conn.cursor()
        # Edge Node Database Table (Stores locally queued offline reports)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS local_queue (
                id TEXT PRIMARY KEY,
                sender_id TEXT,
                raw_report TEXT,
                timestamp INTEGER,
                status TEXT, -- 'PENDING', 'SYNCED'
                retry_count INTEGER DEFAULT 0
            )
        """)
        # Central Central Database Table (Mocking central repository)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS central_records (
                id TEXT PRIMARY KEY,
                sender_id TEXT,
                raw_report TEXT,
                timestamp INTEGER,
                synced_at INTEGER
            )
        """)
        self.conn.commit()

    def queue_offline_report(self, sender_id: str, raw_report: str) -> str:
        """Saves a report locally to the Edge SQLite buffer when the intranet or central database is unreachable."""
        report_id = str(uuid.uuid4())
        cursor = self.conn.cursor()
        cursor.execute(
            "INSERT INTO local_queue (id, sender_id, raw_report, timestamp, status) VALUES (?, ?, ?, ?, ?)",
            (report_id, sender_id, raw_report, int(time.time()), 'PENDING')
        )
        self.conn.commit()
        return report_id

    def get_pending_sync_count(self) -> int:
        """Returns the number of locally queued, unsynced reports."""
        cursor = self.conn.cursor()
        cursor.execute("SELECT COUNT(*) FROM local_queue WHERE status = 'PENDING'")
        return cursor.fetchone()[0]

    def sync_to_central(self, mock_network_up: bool = True) -> Dict[str, List[str]]:
        """
        Attempts to push queued reports to the central server database.
        Returns a dictionary showing successfully synced and failed IDs.
        """
        results = {"synced_ids": [], "failed_ids": []}

        if not mock_network_up:
            # Network/Intranet is down, reports remain safely buffered
            cursor = self.conn.cursor()
            cursor.execute("SELECT id FROM local_queue WHERE status = 'PENDING'")
            results["failed_ids"] = [row[0] for row in cursor.fetchall()]
            return results

        # If network is healthy, pull pending local items and insert them into Central Records
        cursor = self.conn.cursor()
        cursor.execute("SELECT id, sender_id, raw_report, timestamp FROM local_queue WHERE status = 'PENDING'")
        pending_items = cursor.fetchall()

        for item in pending_items:
            report_id, sender_id, raw_report, timestamp = item
            try:
                # Ingest into Central store
                cursor.execute(
                    "INSERT INTO central_records (id, sender_id, raw_report, timestamp, synced_at) VALUES (?, ?, ?, ?, ?)",
                    (report_id, sender_id, raw_report, timestamp, int(time.time()))
                )
                # Mark as SYNCED locally to clear queue space
                cursor.execute(
                    "UPDATE local_queue SET status = 'SYNCED' WHERE id = ?",
                    (report_id,)
                )
                results["synced_ids"].append(report_id)
            except sqlite3.Error:
                # Increment retry counter on database error
                cursor.execute(
                    "UPDATE local_queue SET retry_count = retry_count + 1 WHERE id = ?",
                    (report_id,)
                )
                results["failed_ids"].append(report_id)
        self.conn.commit()

        return results

    def fetch_central_records(self) -> List[Dict]:
        """Utility method to inspect current central storage state."""
        cursor = self.conn.cursor()
        cursor.execute("SELECT id, sender_id, raw_report, timestamp, synced_at FROM central_records")
        rows = cursor.fetchall()
        return [
            {
                "id": row[0],
                "sender_id": row[1],
                "raw_report": row[2],
                "timestamp": row[3],
                "synced_at": row[4]
            }
            for row in rows
        ]

    def close(self):
        """Close connection if active."""
        self.conn.close()
