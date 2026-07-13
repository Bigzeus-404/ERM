# AegisFlow: Resilient Enterprise Cyber-Incident & Threat Reporting System
## System Proposal & Architecture Blueprint

### 1. System Name & Vision Statement
**System Name:** AegisFlow
**Vision Statement:**
*AegisFlow is a highly resilient, enterprise-grade, hybrid cyber-threat reporting and response coordination platform. It is engineered to safeguard critical enterprise infrastructure against sophisticated digital adversaries. By shifting focus from public civilian distress to corporate cyber-emergencies, AegisFlow overcomes traditional security tool failures by enabling ultra-accessible, multi-channel threat reporting for ordinary employees, providing automated AI triage to isolate high-fidelity attacks, and ensuring continuous operations through offline intranet synchronization even during catastrophic public cloud or external internet blackouts.*

---

### 2. High-Level Architecture (Data Flow)
AegisFlow utilizes a hybrid, tiered architecture that connects corporate employees (end-users), incident response engineers, and SOC leadership in a secure, feedback-driven loop.

```
+---------------------------------------------------------------------------------+
|                                 INGESTION LAYER                                 |
|                                                                                 |
|  +--------------------+  +--------------------+  +--------------------+         |
|  | Corporate Employee |  | Intranet Web Portal|  | Local Syslog/Agents|         |
|  | (SMS, Email, Chat) |  |   (Offline Cache)  |  | (LAN Relay Sync)   |         |
|  +---------+----------+  +---------+----------+  +---------+----------+         |
|            |                       |                       |                    |
+------------|-----------------------|-----------------------|--------------------+
             v                       v                       v
+---------------------------------------------------------------------------------+
|                              AEGISFLOW EDGE SENSORS                             |
|          (Local LAN Gateway / Intranet Proxy with SQLite local storage)         |
+------------------------------------+--------------------------------------------+
                                     |
                                     | (Encrypted Intranet Transport / mTLS)
                                     v
+---------------------------------------------------------------------------------+
|                            CENTRAL PROCESSING ENGINE                            |
|                                                                                 |
|  +---------------------------------------------------------------------------+  |
|  |                       Tiered Verification Pipeline                        |  |
|  | - Level 1: Heuristic Check (Deduplication, Domain reputation, Agent Auth) |  |
|  | - Level 2: NLP/ML Triage (Intent analysis, Dialect/Jargon translation)     |  |
|  | - Level 3: Cross-Correlation Engine (Log matching & asset priority)        |  |
|  +-------------------------------------+-------------------------------------+  |
|                                        |                                        |
|                                        v                                        |
|  +---------------------------------------------------------------------------+  |
|  |                          Intranet Sync Engine                             |  |
|  | - Real-time websocket broker (Socket.io) / DB State replication (Postgres) |  |
|  +---------------------------------------------------------------------------+  |
+----------------------------------------+----------------------------------------+
                                         |
                                         v
+---------------------------------------------------------------------------------+
|                               RESPONSE & ACTION                                 |
|                                                                                 |
|  +-------------------------------------+-------------------------------------+  |
|  |          HQ SOC Analyst             |        IR Engineer / Threat Hunter  |  |
|  |   (CISO Dashboard & Playbooks)      |     (Telemetry & Asset Mapper - GIS) |  |
|  +-----------------+-------------------+------------------+------------------+  |
|                    |                                      |                     |
|                    | (SIEM / SOAR / CISA / ISAC APIs)     | (Action: Isolation) |
|                    v                                      v                     |
|         +---------------------+                +---------------------+          |
|         | External Authorities|                | Isolated Target Host|          |
|         +---------------------+                +---------------------+          |
+---------------------------------------------------------------------------------+
```

#### Step-by-Step Data Flow
1. **Initiation (Employee Report):** An employee notices abnormal behavior (e.g., active ransomware banner, strange phishing attempt on corporate intranet, or unauthorized hardware access). They submit a report via their preferred channel: local intranet portal, intranet-connected chat bot, offline desktop widget, or an internal SMS/VoIP gateway.
2. **Local Edge Buffering (Offline Resilience):** If the core corporate network or VPN is disrupted (e.g., WAN outage or active DNS poisoning), local subnet AegisFlow Edge proxies buffer reports locally in a micro-SQLite database.
3. **Internal Intranet Transport:** Once connectivity inside the intranet is confirmed, Edge proxies securely forward buffered reports to the primary AegisFlow cluster using mutually authenticated TLS (mTLS).
4. **AI-Assisted Triage & NLP:** The ingest engine parses the message. A lightweight local LLM/NLP model classifies the report category (e.g., phishing, ransomware, insider threat), strips sensitive personal information (PII) of the reporter, and maps corporate jargon or regional idioms to standard threat taxonomies (such as MITRE ATT&CK).
5. **Tiered Verification:** To filter out false alarms and social media noise:
   - *Tier 1 (Source Verification):* Verifies user identity via internal SSO or checks secure local subnet claims.
   - *Tier 2 (Telemetry Correlation):* Queries internal SIEM/EDR logs for matching timestamps on the reported asset.
   - *Tier 3 (SOC Peer Review):* Automatically clusters similar alerts to avoid duplicate reports of the same incident (e.g., 50 people reporting the same phishing email).
6. **Dynamic GIS/Topology Mapping:** The Incident Response (IR) team visualizes the attack vector on an offline-cached map/network-topology interface showing physical office layout and host asset locations (using Leaflet.js with pre-cached map tiles or SVG-based network blueprints).
7. **Mitigation & External API Dispatch:** The SOC analyst reviews the prioritized ticket and deploys countermeasures. AegisFlow triggers integrations with internal SOAR systems to isolate endpoints and pushes redacted threat intelligence sharing reports to external organizations (e.g., CISA or sectoral ISACs) via encrypted APIs.

---

### 3. Recommended Tech Stack
To ensure speed, extreme reliability, and offline/on-premise deployment capability, AegisFlow avoids dependency on public cloud SaaS and uses standard, highly-portable open-source components.

* **Backend & Triage Processing:**
  - **Language:** Python (3.12+) or Node.js (v22+). Complete, fully functional implementations of both languages have been developed and verified in this codebase.
  - **Framework:** FastAPI (Python) or Express (Node.js) for high-performance, low-latency API handling.
  - **Machine Learning / NLP:** Hugging Face `transformers` (using small, quantized on-premise models like `distilbert-base-uncased` for classification and translation) or spaCy for local, low-latency processing without external internet access. For zero-dependency offline simulation, custom high-performance vector-similarity logic is provided natively in both languages.
* **Storage & Sync Engine:**
  - **Main Database:** PostgreSQL (with TimescaleDB extension for time-series log analysis) deployed in high-availability intranet clusters.
  - **Local/Edge Buffering:** SQLite (lightweight, zero-administration, perfect for local machine agents and offline LAN sync nodes).
  - **Cache & Real-time Messaging:** Redis for pub-sub queuing and Socket.io for immediate server-to-client notifications.
* **Frontend Dashboard:**
  - **Framework:** React.js bundled via Vite, styled using Tailwind CSS.
  - **Offline Mapping / Asset Visualization:** Leaflet.js with custom local map tile layers (PNG files served directly via corporate intranet web servers).
* **Communication & Protocols:**
  - **Local Transport:** mTLS (mutually authenticated TLS 1.3) using private internal PKI (Active Directory Certificate Services or HashiCorp Vault).
  - **Offline Local Subnet Sync:** Simple LAN Service Discovery (mDNS/DNS-SD) to locate offline AegisFlow Edge relay servers within corporate subnets.

---

### 4. UI/UX Strategy
Because crisis situations evoke high stress, the UI must match the specific cognitive load and goals of each user role.

#### A. Corporate Employee (Reporter)
* **Design Philosophy:** Minimalist, high-contrast, distraction-free. Zero learning curve.
* **Key Components:**
  - **"Single-Button" Threat Report:** A highly visible widget on the intranet browser home screen. One-click access to report suspicious system behavior.
  - **Dynamic Progressive Disclosure:** Only asks for crucial details step-by-step (e.g., "What did you see? [Pop-up, File, Slow system, Other]").
  - **Offline Indicator:** Clear visual state (e.g., a green checkmark or yellow warning) showing that the report has been successfully recorded in the *Local Outbox* and will auto-sync once the intranet is accessible.
  - **Conversational AI Ingest:** Supports raw text description. The user can type, "I clicked a weird link in an email about a bonus and my desktop wallpaper changed to a skull," and the interface will handle translation to a structured threat report.

#### B. Incident Response (IR) Engineer / Threat Hunter (Field Responder)
* **Design Philosophy:** Command-line friendly, dense data representation, rapid filtering, and physical-to-logical context mapping.
* **Key Components:**
  - **Subnet/Asset Topology Map:** Visualizes network assets and active threats on a Leaflet-driven map of corporate offices and server rooms. Hotspots light up red when suspicious traffic is reported.
  - **Playbook HUD (Heads-Up Display):** Displays dynamic SOPs (Standard Operating Procedures) in real-time based on the threat type (e.g., "Step 1: Check host firewall, Step 2: Revoke AD credentials").
  - **Local Terminal Integration:** Quick-copy command line snippets (`ssh`, `powershell` isolation scripts) mapped specifically to the reported assets.

#### C. SOC Analyst & CISO (HQ Dispatcher)
* **Design Philosophy:** Aggregate dashboard, threat intelligence scoring, SLA monitors, and outbound communication control.
* **Key Components:**
  - **Priority Threat Queue:** Auto-sorted by ML triage confidence and asset criticality (e.g., CEO laptop or Main Database server is prioritized over a non-critical printer).
  - **Deduplication Cluster View:** Visually groups 100 separate phishing reports into a single parent ticket to prevent SOC fatigue.
  - **"Red Button" External Dispatch:** A secure gatekeeper button to dispatch sanitized threat reports to external security entities (CISA, ISAC, or parent company SOC) with a single click.

---

### 5. Security & Privacy Protocols
Operating within corporate environments requires strict protection of sensitive system data, and protecting reporters from unfair retaliation or identifying whistleblowers.

* **Reporter Privacy & Whistleblower Protection:**
  - **Anonymous Threat Reporting Mode:** Allows users to submit threat reports without linking their Active Directory identity. AegisFlow strips metadata (IP address, MAC address, username) at the Edge ingestion point, generating an anonymous tracking token instead.
* **E2E Data Encryption:**
  - **Data-in-Transit:** Enforced mTLS on all connections. External standard web traffic is restricted.
  - **Data-at-Rest:** SQLite Edge databases are encrypted using SQLCipher with keys derived from local machine certificates. The central PostgreSQL database uses transparent data encryption (TDE) and strict access controls.
* **Data Sanitization & Redaction:**
  - An automated pre-processor strips proprietary codebase snippets, database credentials, and personal employee identifiers (PII/PHI) before exporting reports to external threat-sharing APIs.
* **Role-Based Access Control (RBAC):**
  - Analysts can view threat content, but only authorized IR managers can trigger endpoint isolations or access de-anonymization tokens (when forensic analysis requires identifying compromised users).
* **Audit Logging:**
  - Immutable audit logs of all actions taken (such as viewing a report, dismissing a ticket, or exporting logs) are written to a write-once-read-many (WORM) ledger inside the intranet.
