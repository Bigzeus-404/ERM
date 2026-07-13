const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');

class IntranetSyncEngine {
  /**
   * Simulates AegisFlow's Resilient Intranet Synchronization pipeline inside standard Node.js.
   */
  constructor(dbPath = ":memory:") {
    this.dbPath = dbPath;
    this.db = new DatabaseSync(dbPath);
    this._initDb();
  }

  _initDb() {
    // Edge Node Database Table (Stores locally queued offline reports)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS local_queue (
        id TEXT PRIMARY KEY,
        sender_id TEXT,
        raw_report TEXT,
        timestamp INTEGER,
        status TEXT, -- 'PENDING', 'SYNCED'
        retry_count INTEGER DEFAULT 0
      )
    `);

    // Central Central Database Table (Mocking central repository)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS central_records (
        id TEXT PRIMARY KEY,
        sender_id TEXT,
        raw_report TEXT,
        timestamp INTEGER,
        synced_at INTEGER
      )
    `);
  }

  queueOfflineReport(senderId, rawReport) {
    const reportId = crypto.randomUUID();
    const stmt = this.db.prepare(`
      INSERT INTO local_queue (id, sender_id, raw_report, timestamp, status)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(reportId, senderId, rawReport, Math.floor(Date.now() / 1000), 'PENDING');
    return reportId;
  }

  getPendingSyncCount() {
    const stmt = this.db.prepare("SELECT COUNT(*) as cnt FROM local_queue WHERE status = 'PENDING'");
    const res = stmt.get();
    return res ? res.cnt : 0;
  }

  syncToCentral(mockNetworkUp = true) {
    const results = { syncedIds: [], failedIds: [] };

    if (!mockNetworkUp) {
      const stmt = this.db.prepare("SELECT id FROM local_queue WHERE status = 'PENDING'");
      const rows = stmt.all();
      results.failedIds = rows.map(r => r.id);
      return results;
    }

    const selectStmt = this.db.prepare("SELECT id, sender_id, raw_report, timestamp FROM local_queue WHERE status = 'PENDING'");
    const pendingItems = selectStmt.all();

    const insertStmt = this.db.prepare(`
      INSERT INTO central_records (id, sender_id, raw_report, timestamp, synced_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    const updateSuccessStmt = this.db.prepare(`
      UPDATE local_queue SET status = 'SYNCED' WHERE id = ?
    `);
    const updateFailStmt = this.db.prepare(`
      UPDATE local_queue SET retry_count = retry_count + 1 WHERE id = ?
    `);

    for (const item of pendingItems) {
      try {
        insertStmt.run(item.id, item.sender_id, item.raw_report, item.timestamp, Math.floor(Date.now() / 1000));
        updateSuccessStmt.run(item.id);
        results.syncedIds.push(item.id);
      } catch (err) {
        updateFailStmt.run(item.id);
        results.failedIds.push(item.id);
      }
    }

    return results;
  }

  fetchCentralRecords() {
    const stmt = this.db.prepare("SELECT id, sender_id, raw_report, timestamp, synced_at FROM central_records");
    return stmt.all().map(row => ({
      id: row.id,
      sender_id: row.sender_id,
      raw_report: row.raw_report,
      timestamp: row.timestamp,
      synced_at: row.synced_at
    }));
  }

  close() {
    // node:sqlite doesn't have an explicit close in early versions, but we don't need it for in-memory db.
  }
}

module.exports = { IntranetSyncEngine };
