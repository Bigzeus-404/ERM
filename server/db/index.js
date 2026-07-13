const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config();

const MOCK_DB_FILE = path.join(__dirname, 'mock_db.json');

// Pre-generate standard hash for password123 to ensure total bcrypt compatibility
const SEED_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

const defaultMockData = {
  users: [
    { id: 1, email: 'admin@erms.com', password_hash: SEED_PASSWORD_HASH, role: 'admin', created_at: new Date() },
    { id: 2, email: 'volunteer1@erms.com', password_hash: SEED_PASSWORD_HASH, role: 'volunteer', created_at: new Date() },
    { id: 3, email: 'volunteer2@erms.com', password_hash: SEED_PASSWORD_HASH, role: 'volunteer', created_at: new Date() },
    { id: 4, email: 'citizen1@example.com', password_hash: SEED_PASSWORD_HASH, role: 'citizen', created_at: new Date() }
  ],
  incidents: [
    { id: 1, category: 'Fire', priority: 'Critical', status: 'reported', latitude: 5.6037, longitude: -0.1870, description: 'Large fire reported at Central Market.', created_at: new Date(Date.now() - 3600000), updated_at: new Date(Date.now() - 3600000) },
    { id: 2, category: 'Medical', priority: 'High', status: 'verified', latitude: 5.6147, longitude: -0.1970, description: 'Accident on Liberation Road, multiple injuries.', created_at: new Date(Date.now() - 7200000), updated_at: new Date(Date.now() - 7200000) },
    { id: 3, category: 'Traffic', priority: 'Low', status: 'reported', latitude: 5.5937, longitude: -0.1770, description: 'Heavy traffic congestion due to broken down vehicle.', created_at: new Date(Date.now() - 10800000), updated_at: new Date(Date.now() - 10800000) },
    { id: 4, category: 'Security', priority: 'Medium', status: 'dispatched', latitude: 5.6237, longitude: -0.1870, description: 'Suspicious activity reported near Independence Square.', created_at: new Date(Date.now() - 14400000), updated_at: new Date(Date.now() - 14400000) }
  ],
  volunteers: [
    { user_id: 2, is_active: true, home_lat: 5.6037, home_lng: -0.1870, current_lat: 5.6040, current_lng: -0.1875, assigned_incident_id: null },
    { user_id: 3, is_active: false, home_lat: 5.6147, home_lng: -0.1970, current_lat: 5.6147, current_lng: -0.1970, assigned_incident_id: null }
  ]
};

// Initialize file if not exists
if (!fs.existsSync(MOCK_DB_FILE)) {
  fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(defaultMockData, null, 2));
}

function loadMockData() {
  try {
    const data = JSON.parse(fs.readFileSync(MOCK_DB_FILE, 'utf8'));
    return data;
  } catch (err) {
    return defaultMockData;
  }
}

function saveMockData(data) {
  try {
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error saving mock database file:', err);
  }
}

// Haversine helper
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// PostgreSQL setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/erms',
  connectionTimeoutMillis: 2000 // fail fast if no postgres is running
});

let useMock = false;

// Probe connection
pool.query('SELECT NOW()')
  .then(() => {
    console.log('🟢 [DB] Connected to live PostgreSQL database successfully.');
  })
  .catch((err) => {
    console.log('🔴 [DB] Live PostgreSQL connection failed or timed out. Falling back to Resilient In-Memory Mock Datastore!');
    useMock = true;
  });

const mockQuery = async (text, params = []) => {
  const dbData = loadMockData();
  const normalizedText = text.replace(/\s+/g, ' ').trim().toLowerCase();

  // 1. SELECT u.*, v.home_lat, v.home_lng FROM users u LEFT JOIN volunteers v ON u.id = v.user_id WHERE u.email = $1
  if (normalizedText.includes('from users u left join volunteers v')) {
    const email = params[0];
    const user = dbData.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { rows: [] };
    const volunteer = dbData.volunteers.find(v => v.user_id === user.id) || {};
    return {
      rows: [{
        ...user,
        home_lat: volunteer.home_lat || null,
        home_lng: volunteer.home_lng || null
      }]
    };
  }

  // 2. INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role
  if (normalizedText.includes('insert into users')) {
    const [email, password_hash, role] = params;
    const newId = dbData.users.length > 0 ? Math.max(...dbData.users.map(u => u.id)) + 1 : 1;
    const newUser = { id: newId, email, password_hash, role, created_at: new Date() };
    dbData.users.push(newUser);
    saveMockData(dbData);
    return { rows: [{ id: newUser.id, email: newUser.email, role: newUser.role }] };
  }

  // 3. INSERT INTO volunteers (user_id, home_lat, home_lng, current_lat, current_lng) VALUES ($1, $2, $3, $2, $3)
  if (normalizedText.includes('insert into volunteers')) {
    const [user_id, home_lat, home_lng] = params;
    const newVol = {
      user_id,
      is_active: false,
      home_lat: parseFloat(home_lat),
      home_lng: parseFloat(home_lng),
      current_lat: parseFloat(home_lat),
      current_lng: parseFloat(home_lng),
      assigned_incident_id: null
    };
    dbData.volunteers.push(newVol);
    saveMockData(dbData);
    return { rows: [newVol] };
  }

  // 4. SELECT * FROM incidents ORDER BY created_at DESC
  if (normalizedText.includes('select * from incidents') && normalizedText.includes('order by created_at desc')) {
    const sortedIncidents = [...dbData.incidents].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows: sortedIncidents };
  }

  // 5. SELECT * FROM incidents WHERE id = $1
  if (normalizedText.includes('select * from incidents where id =') || (normalizedText.includes('select * from incidents') && params.length === 1)) {
    const id = parseInt(params[0]);
    const incident = dbData.incidents.find(inc => inc.id === id);
    return { rows: incident ? [incident] : [] };
  }

  // 6. INSERT INTO incidents (category, priority, latitude, longitude, description, multimedia_url, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
  if (normalizedText.includes('insert into incidents')) {
    const [category, priority, latitude, longitude, description, multimedia_url, status] = params;
    const newId = dbData.incidents.length > 0 ? Math.max(...dbData.incidents.map(i => i.id)) + 1 : 1;
    const newIncident = {
      id: newId,
      category,
      priority,
      status: status || 'reported',
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description,
      multimedia_url: multimedia_url || null,
      reporter_id: null,
      created_at: new Date(),
      updated_at: new Date()
    };
    dbData.incidents.push(newIncident);
    saveMockData(dbData);
    return { rows: [newIncident] };
  }

  // 7. UPDATE incidents SET status = 'verified', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *
  if (normalizedText.includes('update incidents set status = \'verified\'')) {
    const id = parseInt(params[0]);
    const idx = dbData.incidents.findIndex(i => i.id === id);
    if (idx !== -1) {
      dbData.incidents[idx].status = 'verified';
      dbData.incidents[idx].updated_at = new Date();
      saveMockData(dbData);
      return { rows: [dbData.incidents[idx]] };
    }
    return { rows: [] };
  }

  // 8. UPDATE incidents SET status = 'resolved', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *
  if (normalizedText.includes('update incidents set status = \'resolved\'')) {
    const id = parseInt(params[0]);
    const idx = dbData.incidents.findIndex(i => i.id === id);
    if (idx !== -1) {
      dbData.incidents[idx].status = 'resolved';
      dbData.incidents[idx].updated_at = new Date();
      saveMockData(dbData);
      return { rows: [dbData.incidents[idx]] };
    }
    return { rows: [] };
  }

  // 9. UPDATE incidents SET status = 'dispatched', updated_at = CURRENT_TIMESTAMP WHERE id = $1
  if (normalizedText.includes('update incidents set status = \'dispatched\'')) {
    const id = parseInt(params[0]);
    const idx = dbData.incidents.findIndex(i => i.id === id);
    if (idx !== -1) {
      dbData.incidents[idx].status = 'dispatched';
      dbData.incidents[idx].updated_at = new Date();
      saveMockData(dbData);
      return { rows: [dbData.incidents[idx]] };
    }
    return { rows: [] };
  }

  // 10. DELETE FROM incidents WHERE id = $1
  if (normalizedText.includes('delete from incidents')) {
    const id = parseInt(params[0]);
    dbData.incidents = dbData.incidents.filter(i => i.id !== id);
    saveMockData(dbData);
    return { rows: [], rowCount: 1 };
  }

  // 11. UPDATE volunteers SET is_active = true, assigned_incident_id = $1 WHERE user_id = $2
  if (normalizedText.includes('update volunteers set is_active = true')) {
    const [incidentId, volunteerId] = params;
    const idx = dbData.volunteers.findIndex(v => v.user_id === parseInt(volunteerId));
    if (idx !== -1) {
      dbData.volunteers[idx].is_active = true;
      dbData.volunteers[idx].assigned_incident_id = parseInt(incidentId);
      saveMockData(dbData);
      return { rows: [dbData.volunteers[idx]] };
    }
    return { rows: [] };
  }

  // 12. Nearby incidents with Haversine formula
  // SELECT * FROM ( SELECT *, ( 6371 * acos (...) ) AS distance FROM incidents WHERE status != 'resolved' ) AS sub WHERE distance < $3 ORDER BY distance
  if (normalizedText.includes('6371 * acos') || normalizedText.includes('distance')) {
    const lat = parseFloat(params[0]);
    const lng = parseFloat(params[1]);
    const radius = parseFloat(params[2] || 10);

    const matchIncidents = dbData.incidents
      .filter(inc => inc.status !== 'resolved')
      .map(inc => {
        const distance = calculateDistance(lat, lng, inc.latitude, inc.longitude);
        return { ...inc, distance };
      })
      .filter(inc => inc.distance < radius)
      .sort((a, b) => a.distance - b.distance);

    return { rows: matchIncidents };
  }

  // 13. Transaction queries
  if (normalizedText === 'begin' || normalizedText === 'commit' || normalizedText === 'rollback') {
    return { rows: [] };
  }

  console.log('⚠️ [DB] Unmatched Mock query pattern:', text);
  return { rows: [] };
};

const query = async (text, params) => {
  if (useMock) {
    return mockQuery(text, params);
  }
  try {
    return await pool.query(text, params);
  } catch (err) {
    console.error('🔴 [DB] PostgreSQL query failed, switching dynamically to Mock Datastore:', err.message);
    useMock = true;
    return mockQuery(text, params);
  }
};

module.exports = {
  query,
  pool,
  isMock: () => useMock
};
