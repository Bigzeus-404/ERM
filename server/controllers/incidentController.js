const db = require('../db');

const getAllIncidents = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM incidents ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createIncident = async (req, res) => {
  const { category, priority, latitude, longitude, description } = req.body;
  const multimedia_url = req.file ? `/uploads/${req.file.filename}` : req.body.multimedia_url;
  try {
    const result = await db.query(
      'INSERT INTO incidents (category, priority, latitude, longitude, description, multimedia_url, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [category, priority, latitude, longitude, description, multimedia_url, 'reported']
    );

    // Notify all clients of the new incident
    const io = req.app.get('socketio');
    if (io) io.emit('new_incident', result.rows[0]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const verifyIncident = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      "UPDATE incidents SET status = 'verified', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *",
      [id]
    );

    // Notify all clients of the status change
    const io = req.app.get('socketio');
    if (io) io.emit('incident_updated', result.rows[0]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resolveIncident = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      "UPDATE incidents SET status = 'resolved', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *",
      [id]
    );
    // Notify all clients of the resolution
    const io = req.app.get('socketio');
    if (io) io.emit('incident_resolved', result.rows[0]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteIncident = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM incidents WHERE id = $1', [id]);
    const io = req.app.get('socketio');
    if (io) io.emit('incident_deleted', { id });

    res.json({ message: 'Incident deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllIncidents, createIncident, verifyIncident, deleteIncident, resolveIncident };
