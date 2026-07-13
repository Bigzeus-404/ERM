# CrisisSync: Next-Gen Hybrid Emergency & Mesh-Resilient Crisis Management Network

Welcome to **CrisisSync**, a comprehensive prototype for a hybrid crisis management system that guarantees offline resilience, eliminates data pollution, and ensures universal accessibility.

---

## 📖 System Architecture & Proposal

For the full detailed systems architecture blueprint, including our visions, tiered verification engine, recommended tech stack, offline edge/mesh routing topology, and security/privacy protocols, please refer to:
👉 **[SYSTEM_DESIGN.md](./SYSTEM_DESIGN.md)**

---

## 🚀 Key Features

1. **Omni-Channel Intake (Civilian Intake)**: Zero-learning-curve reporting dashboard with automatic AI-assisted triage category and priority prediction.
2. **Offline-First Resilience**: An interactive **CrisisSync Innovation & Mesh Simulator Page** demonstrating:
   - *Bluetooth/Wi-Fi Direct Mesh Node Routing* simulations.
   - *AI NLP Language Dialect Triage Engine* simulations.
   - *Offline local caching and syncing* simulations.
3. **Tiered Verification**: Filters out data pollution by moving reports through state progression: `reported` ➡️ `verified` (by nearby volunteers) ➡️ `dispatched` (responder responding) ➡️ `resolved`.
4. **Geospatial Proximity Match**: Filters emergencies in real-time within a 10km radius of the volunteer's registered home location using the Haversine formula.
5. **Universal Admin Command Hub**: Complete analytics center with real-time status counts, interactive incident map, and dynamic data tables for dispatchers.

---

## 🖥️ The 5 Attractive Pages Included

Our web application features 5 beautiful, highly interactive, simple-language pages:
1. **Civilian Intake Page (`/`)**: Tap-to-report interface with instant AI triage preview.
2. **Volunteer & Admin Login Page (`/volunteer/login`)**: Secure authenticated dual portal with role selection.
3. **Volunteer Dashboard (`/volunteer/dashboard`)**: Map-driven dashboard with a Leaflet map and "Dash-bar" showing nearby incidents within a 10km radius.
4. **HQ Admin Portal (`/admin/portal`)**: High-fidelity central command visualization with priority metrics and live incident list deletion/resolution actions.
5. **Innovation & Mesh Hub (`/mesh-hub`)**: Dynamic interactive simulations showing Edge Bluetooth mesh networking, local database offline sync, and NLP dialect translation.

---

## 🛠️ Quick Start & Running Guide

### 📂 Prerequisites
- **Node.js** (v18+)
- **NPM**

### 📦 Installation

To install all dependencies for both backend and frontend, run the following commands:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 🗄️ Database Setup (Relational Fallback)
CrisisSync utilizes a **Dual-Mode Resilient Database**. It is pre-configured with a PostgreSQL connector in `server/db/index.js`.

💡 **Zero-Grid Out-of-the-Box Fallback**: If a live PostgreSQL instance is not connected or available, the system **automatically falls back to a robust in-memory JSON database seeded with the standard mock data**. This ensures 100% functionality and zero crashes, allowing anyone to test, run, and review the code instantly!

### 🏃‍♂️ Running the Servers

To start the CrisisSync prototype:

#### 1. Start the Backend server (Express & Socket.io)
```bash
cd server
npm start
```
*Runs on port `5000`.*

#### 2. Start the Frontend server (Vite & React)
```bash
cd client
npm run dev
```
*Runs on port `5173`.*

---

## 🔑 Default Seed Credentials for Review
- **Admin Command Portal**: `admin@erms.com` / `password123`
- **Field Volunteer Portal**: `volunteer1@erms.com` / `password123`
- **Field Volunteer Portal (Active)**: `volunteer2@erms.com` / `password123`
