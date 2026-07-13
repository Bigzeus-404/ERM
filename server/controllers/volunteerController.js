const db = require('../db');

const getNearbyIncidents = async (req, res) => {
  const { lat, lng, radius = 10 } = req.query; // radius in km
  try {
    // Simple Haversine formula for distance calculation in SQL
    const query = `
      SELECT *, (
        6371 * acos (
          cos ( radians($1) )
          * cos( radians( latitude ) )
          * cos( radians( longitude ) - radians($2) )
          + sin ( radians($1) )
          * sin( radians( latitude ) )
        )
      ) AS distance
      FROM incidents
      WHERE status != 'resolved'
      HAVING distance < $3
      ORDER BY distance;
    `;
    // Note: Standard SQL doesn't support HAVING on alias like this without subquery or using full formula,
    // but some DBs like MySQL do. For PG we should use a CTE or subquery.
    const pgQuery = `
      SELECT * FROM (
        SELECT *, (
          6371 * acos (
            cos ( radians($1) )
            * cos( radians( latitude ) )
            * cos( radians( longitude ) - radians($2) )
            + sin ( radians($1) )
            * sin( radians( latitude ) )
          )
        ) AS distance
        FROM incidents
        WHERE status != 'resolved'
      ) AS sub
      WHERE distance < $3
      ORDER BY distance;
    `;
    const result = await db.query(pgQuery, [lat, lng, radius]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const respondToIncident = async (req, res) => {
  const { id } = req.params;
  const volunteerId = req.user.id;
  try {
    await db.query('BEGIN');
    const incidentResult = await db.query('SELECT * FROM incidents WHERE id = $1', [id]);
    const incident = incidentResult.rows[0];

    await db.query(
      "UPDATE volunteers SET is_active = true, assigned_incident_id = $1 WHERE user_id = $2",
      [id, volunteerId]
    );

    await db.query(
      "UPDATE incidents SET status = 'dispatched', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
      [id]
    );

    await db.query('COMMIT');

    // Notify all clients of the status change
    const io = req.app.get('socketio');
    if (io) io.emit('incident_updated', { id, status: 'dispatched' });

    res.json({ message: 'Response registered', navigation: { lat: incident.latitude, lng: incident.longitude } });
  } catch (err) {
    await db.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getNearbyIncidents, respondToIncident };
