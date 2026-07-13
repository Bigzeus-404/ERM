# SYSTEM_DESIGN.md
# CrisisSync: Next-Gen Hybrid Emergency & Mesh-Resilient Crisis Management Network

---

## 1. System Name & Vision Statement

### **System Name**: CrisisSync™
### **Vision Statement**
During major disasters, standard telecom grids fail, civilian reporting becomes noisy and polluted, and responders are blinded by lack of data. **CrisisSync** is a next-generation, open-source, hybrid emergency incident-management network designed to ensure **zero-grid communication resilience**, **near-zero civilian learning curve**, and **automated high-confidence triage**. By integrating Bluetooth/Wi-Fi Direct edge-mesh networking with AI-driven tiered verification, CrisisSync bridges the critical gap between crowdsourced reporting and official legacy emergency services, keeping communities connected and emergency dispatchers informed even when the world goes offline.

---

## 2. High-Level Architecture (Data Flow)

The CrisisSync architecture is structured as a **Hybrid Peer-to-Peer & Centralized Cloud** network. It supports active internet routing when grids are online, and automatically falls back to an offline local mesh network during grid outages.

### **The Step-by-Step Reporting & Deployment Flow**

```
 [ Civilian / Reporter ]
         │ (Web App, SMS, WhatsApp, voice, or Offline Bluetooth Mesh)
         ▼
 ┌────────────────────────────────────────────────────────┐
 │            OMNI-CHANNEL INTAKE & EDGE HUB               │
 │ - Translates dialect/local terms using Local NLP       │
 │ - Caches locally using SQLite / IndexDB (offline)      │
 └────────────────────────────────────────────────────────┘
         │
         ▼ (Synchronizes when online OR hops via Bluetooth mesh to active gateway node)
 ┌────────────────────────────────────────────────────────┐
 │                AI TRIAGE & ANOMALY FILTER              │
 │ - Auto-categorizes incident (Fire, Medical, Traffic)   │
 │ - Filters out social media noise/fake reports (AI score)│
 └────────────────────────────────────────────────────────┘
         │
         ▼ (Tiered Verification Engine)
 ┌────────────────────────────────────────────────────────┐
 │             TIERED VERIFICATION ENGINE                 │
 │ - Unverified: Citizen reported                         │
 │ - Verified: Nearby Volunteer/Trusted Witness confirms  │
 └────────────────────────────────────────────────────────┘
         │
         ▼ (WebSocket / Push Update)
 ┌────────────────────────────────────────────────────────┐
 │               HQ DISPATCHER CONTROL PORTAL             │
 │ - Real-time Leaflet Map of incidents and volunteers     │
 │ - Action panel to dispatch nearest responder            │
 └────────────────────────────────────────────────────────┘
         │
         ▼ (Assigned & Dispatched)
 ┌────────────────────────────────────────────────────────┐
 │               FIELD RESPONDER NAVIGATION               │
 │ - Offline-cached Leaflet OSM navigation                │
 │ - Turn-by-turn guidance to incident zone               │
 └────────────────────────────────────────────────────────┘
```

1. **Intake**: A civilian reports an incident via the intuitive UI, SMS, or offline mesh.
2. **Local Edge Sync**: If there is no internet, the incident is cached locally and advertised via P2P Bluetooth/Wi-Fi Direct.
3. **P2P Mesh Hop**: Responders or other users passing by act as "data mules," picking up the encrypted report and carrying it until they are in range of a node with internet access or direct satellite link.
4. **AI-Assisted Triage**: Incoming reports are processed via lightweight natural language processing (NLP) to classify categories (Fire, Medical, Traffic, Security), assess priority (Low, Medium, High, Critical), and flag potential fake reports by examining geographic clusters and language consistency.
5. **Tiered Verification**:
   - Status **Reported**: Initial unverified state.
   - Status **Verified**: Verified by trusted nearby volunteers or multiple overlapping independent citizen reports.
   - Status **Dispatched**: Dispatcher or Volunteer assigns responder to go.
   - Status **Resolved**: Marked complete after response.
6. **Command Dispatch**: The HQ Dispatcher reviews verified critical incidents on their Leaflet dashboard, clicks dispatch, and matches the incident with the nearest volunteer.

---

## 3. Recommended Tech Stack

CrisisSync is built with simplicity, cross-platform speed, and data durability in mind.

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend UI** | **React.js + Vite** | Ultra-lightweight, rapid builds, single-page app (SPA) performance. |
| **Styling** | **Tailwind CSS** | Responsive utility-first design ensuring maximum usability across mobile and desktop. |
| **Backend API** | **Node.js (Express)** | Non-blocking event-driven architecture, ideal for handling real-time WebSockets and JSON payloads. |
| **Database (Central)** | **PostgreSQL** | Relational integrity with PostGIS for high-performance geospatial queries and location tracking. |
| **Database (Edge Client)** | **IndexedDB / SQLite** | Offline local caching on citizen/responder devices for seamless offline operation. |
| **Real-time Engine** | **Socket.io** | Two-way WebSocket connections for live notifications to dispatchers and volunteers. |
| **Geospatial Mapping** | **Leaflet.js + OpenStreetMap** | Open-source mapping with local tiled tile-caching capabilities, avoiding costly proprietary Google Maps APIs. |
| **Mesh Networking** | **WebRTC / Bluetooth LE (Web Bluetooth API)** | Peer-to-peer browser-based communication protocols to route alerts offline. |
| **AI Translation & Triage** | **Local Transformers (ONNX Runtime) / Claude API** | Lightweight client-side NLP translation and triage classification. |

---

## 4. UI/UX Strategy (The 5 Core Interactive Pages)

The user interface of CrisisSync is structured into five distinct, highly responsive pages, each with a highly specialized purpose:

1. **Civilian Emergency Reporting Intake Page (Home)**
   - **Audience**: Civilians/Citizens in distress.
   - **UX Design**: Extreme near-zero learning curve. Bold, tap-to-select emergency categories (Fire, Medical, Traffic, Security) with simple descriptive language. Large input field, auto-fetching geolocation, and offline submission cues. Include AI-Assisted Triage simulator showing how the system auto-analyzes the text to extract priority and category.

2. **Volunteer & Admin Login Portal**
   - **Audience**: Volunteers and Incident Dispatchers.
   - **UX Design**: Clean, modern dual login/sign-up forms with tab selectors. Displays security cues (e.g. End-to-end encryption keys and HIPAA-compliant privacy warnings).

3. **Field Responder/Volunteer Dashboard**
   - **Audience**: Trusted Field Responders & Community Volunteers.
   - **UX Design**: Mobile-first map-driven screen. Integrated interactive Leaflet Map displaying the volunteer's registered 'home' location and active 'nearby' emergencies within a 10km radius. Feature clear tap-to-verify and tap-to-respond controls.

4. **HQ Command & Dispatch Portal (Admin Portal)**
   - **Audience**: Emergency Dispatchers & Crisis Admins.
   - **UX Design**: Large-screen visual telemetry center. Displays real-time counts, interactive map of all incidents, a dynamic data table, and analytics charts. Includes capabilities to delete spam reports and mark incidents as resolved.

5. **CrisisSync Innovation & Mesh Simulator Page**
   - **Audience**: General Public, NGOs, and Engineers.
   - **UX Design**: Highly attractive, educational interactive page displaying System Name, Vision, High-Level Architecture, Tech Stack, Security Protocols, and **interactive real-time simulators** for:
     - **Bluetooth/Wi-Fi Direct Mesh Node Routing** (visualizing packet hopping during a cellular grid failure).
     - **AI NLP Language Triage Engine** (instantly translates regional dialects to structured priority).
     - **Offline Sync & Database Resilience** (simulating offline client-side caching using browser IndexedDB and syncing back to central PostgreSQL when connectivity is restored).

---

## 5. Security & Privacy Protocols

To protect vulnerable populations in distress and secure responder networks, CrisisSync implements multi-level security protocols:

* **End-to-End Encryption (E2EE)**: All P2P mesh packets are encrypted with AES-GCM-256 before being broadcast over Bluetooth/Wi-Fi Direct. Only authorized volunteer gateways and HQ can decrypt them.
* **Geographical Privacy (Fuzzy Coordinates)**: Civilian exact locations are generalized using k-anonymity (fuzzy coordinates) for standard public displays to prevent targeting of vulnerable minorities or sensitive zones.
* **Metadata Stripping**: Media uploads have EXIF GPS, device signatures, and timestamp metadata stripped automatically upon receipt to prevent target profiling.
* **Role-Based Access Control (RBAC)**: Strict separation of citizen, volunteer, and admin capabilities backed by JWT signature verification.

---

## 6. How CrisisSync Fixes Flaws of Legacy Systems

| Legacy Flaw | Existing Platforms (Ushahidi, Everbridge) | CrisisSync Resilient Solution |
| :--- | :--- | :--- |
| **Data Pollution & False Reports** | High noise ratio; lack of structured verification delays response. | **Tiered Verification**: Merges AI anomaly scores with nearby physical volunteer verification to authenticate. |
| **Grid Dependability** | Complete failure during power/cellular network blackouts. | **Offline Mesh Networking**: Uses P2P Bluetooth routing and offline client caching to synchronize over active gateway hops. |
| **High Learning Curve** | Complex forms and non-localized terminology prevent rapid reporting. | **Simple Intake UI + Dialect NLP**: Ultra-simple visual tap form with native local dialect translation for instant triage. |
