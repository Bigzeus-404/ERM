# ERMS - Emergency Response Management System

This document provides a detailed overview of the scaffolded codebase for the ERMS prototype.

## System Architecture

The ERMS is built using a modern full-stack architecture:
- **Frontend**: React.js (Vite) styled with Tailwind CSS.
- **Backend**: Node.js with Express.
- **Database**: PostgreSQL for relational data storage.
- **Real-time**: Socket.io (stubs integrated).
- **Mapping**: Leaflet (OpenStreetMap) for geospatial visualization.

## Directory Structure

### `/server` (Backend)
- `index.js`: Main entry point, sets up Express, Socket.io, and middleware.
- `db/`:
  - `index.js`: Database connection pooling using `pg`.
  - `schema.sql`: PostgreSQL table definitions (`users`, `incidents`, `volunteers`).
  - `seed.sql`: Mock data for development and testing.
- `controllers/`: Business logic for Auth, Incidents, and Volunteers.
- `routes/`: Express router definitions for the API endpoints.
- `middleware/`: Custom middleware, including JWT authentication (`auth.js`).
- `uploads/`: Directory where multimedia reports are stored (using `multer`).

### `/client` (Frontend)
- `src/App.jsx`: Main routing logic using `react-router-dom`.
- `src/context/AuthContext.jsx`: Global state management for user authentication.
- `src/pages/`:
  - `VolunteerLogin.jsx`: Authentication page for volunteers (Login/Sign-up).
  - `VolunteerDashboard.jsx`: Main interface for volunteers, featuring a Leaflet map and a "Dash-bar" for nearby emergencies.
  - `AdminPortal.jsx`: Command center for admins to view analytics and manage (delete) incidents.
- `src/index.css`: Tailwind CSS imports.

## Key Logic Blocks

### 1. Geospatial Query (Nearby Emergencies)
Located in `server/controllers/volunteerController.js`, the `getNearbyIncidents` function uses the Haversine formula to calculate the distance between a volunteer's current coordinates and active incidents directly within the SQL query.

### 2. Authentication Flow
- **Registration**: Volunteers provide email, password, and a "home" location.
- **Security**: Passwords are hashed with `bcrypt`.
- **Session**: Secure access is maintained via JSON Web Tokens (JWT) stored in `localStorage` on the client.

### 3. Volunteer Interaction Loop
Volunteers can:
- **Verify**: Change an incident's status to 'verified'.
- **Respond**: Pair themselves with an incident, changing its status to 'dispatched' and receiving navigation targets.

### 4. Admin Oversight
Admins have access to the `/admin/portal`, where they can view high-level analytics (e.g., total vs. critical incidents) and delete invalid reports.

## How to Run

### Backend
1. `cd server`
2. `npm install`
3. Configure `.env` with your `DATABASE_URL`.
4. `npm start`

### Frontend
1. `cd client`
2. `npm install`
3. `npm run dev`

## Seed Credentials
- **Admin**: `admin@erms.com` / `password123`
- **Volunteer**: `volunteer1@erms.com` / `password123`
