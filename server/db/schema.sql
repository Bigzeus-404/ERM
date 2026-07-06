-- Enable PostGIS if needed (though we'll use simple lat/lng for this prototype)
-- CREATE EXTENSION IF NOT EXISTS postgis;

DROP TABLE IF EXISTS volunteers CASCADE;
DROP TABLE IF EXISTS incidents CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('citizen', 'volunteer', 'dispatcher', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Incidents Table
CREATE TABLE incidents (
    id SERIAL PRIMARY KEY,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Fire', 'Medical', 'Traffic', 'Security')),
    priority VARCHAR(50) NOT NULL CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    status VARCHAR(50) NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'verified', 'dispatched', 'resolved')),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    description TEXT,
    multimedia_url VARCHAR(255),
    reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Volunteers Table
CREATE TABLE volunteers (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN DEFAULT false,
    home_lat DECIMAL(10, 8),
    home_lng DECIMAL(11, 8),
    current_lat DECIMAL(10, 8),
    current_lng DECIMAL(11, 8),
    assigned_incident_id INTEGER REFERENCES incidents(id) ON DELETE SET NULL
);

-- Index for geographic queries (simulated with standard indexes for now)
CREATE INDEX idx_incidents_lat_lng ON incidents (latitude, longitude);
CREATE INDEX idx_volunteers_lat_lng ON volunteers (current_lat, current_lng);
