# AegisFlow Codebase Documentation

This directory contains the core modular backend components of **AegisFlow**, a resilient enterprise threat and incident reporting simulation engine. To provide maximum enterprise architecture flexibility, AegisFlow is implemented in two of the most popular, standard enterprise development languages: **Python 3** and **Node.js**.

---

## 1. Python Architecture (`aegisflow/`)

The Python codebase is written in highly-portable, clean, object-oriented Python (3.12+), consisting of the following key submodules under the `aegisflow/` package:

1. **`aegisflow/triage.py` (AI-Assisted Triage Engine)**
   - Implements offline NLP categorization using localized cosine-similarity and a bag-of-words presence vectorizer.
   - Detects and filters out "Data Pollution" (spam, low-effort social media noise, and false/empty reports) without requiring third-party cloud-based ML APIs.
   - Automatically translates non-technical employee jargon (e.g., *"weird skull picture"*) into standardized cyber-threat jargon (e.g., `[RANSOMWARE PAYLOAD BANNER]`).

2. **`aegisflow/sync.py` (Resilient Intranet Synchronization)**
   - Simulates offline queuing and peer synchronization during widespread network/WAN grid outages.
   - Uses localized SQLite storage (`local_queue`) to store reports on local devices/servers.
   - Demonstrates a robust `sync_to_central` transaction mechanism that replicates queued tickets to central records (`central_records`) as soon as the intranet backbone becomes accessible.

3. **`aegisflow/intake.py` (Omni-Channel Intake Parser)**
   - Parses incoming threat reports from diverse corporate channels (`intranet_web`, `corporate_slack`, `enterprise_sms`, `voip_call_transcript`).
   - Implements the Tiered Verification pipeline by checking user authentication status (SSO validation) and RFC 1918 corporate IP block origins to compute an initial trust rating.

4. **`aegisflow/gis.py` (GIS & Network Asset Mapper)**
   - Resolves logical corporate subnets to physical corporate campus details (coordinates, floor numbers, server rooms, and device criticality).
   - Generates GeoJSON data formatted for direct integration with an offline-first **Leaflet.js** or Mapbox mapping display.
   - Provides offline map-tile configurations so emergency response teams can navigate without external DNS or internet reachability.

5. **`aegisflow/system.py` (Ecosystem Orchestrator)**
   - Combines all submodules into a unified, high-level workflow engine.
   - Provides a single ingestion entrypoint: `process_incoming_report()`.

### Python Execution & Verification
To run the automated Python unit tests, use the following command:
```bash
python3 -m unittest test_aegisflow.py
```

---

## 2. Node.js Architecture (`js-aegisflow/`)

The Node.js implementation replicates 100% of the Python architecture under the `js-aegisflow/` directory. It uses modern ES6/CommonJS patterns and leverages **built-in high-performance Node APIs** requiring **zero external npm dependencies** (meaning no security supply-chain risks):

1. **`js-aegisflow/triage.js`**
   - Replicates the cosine-similarity NLP classifier, jargon translation dictionary, and regex spam filters.
2. **`js-aegisflow/sync.js`**
   - Implements high-resilience subnet replication using the new built-in, native **`node:sqlite`** (`DatabaseSync`) module introduced in modern Node.js.
3. **`js-aegisflow/intake.js`**
   - Implements multi-channel parser rules and the SSO/subnet Trust Rating engine.
4. **`js-aegisflow/gis.js`**
   - Maps subnets to physical floor rooms and exports GeoJSON strings for physical-to-logical Leaflet visualizations.
5. **`js-aegisflow/system.js`**
   - Integrates and orchestrates the Node.js AegisFlow reporting pipelines.

### Node.js Execution & Verification
To run the automated Node.js unit tests (using the fast, built-in native test runner), run:
```bash
node --test test_aegisflow.js
```

---

## Verification Summary

Both codebases pass all testing assertions perfectly, ensuring that your teams can proceed with development, analysis, and prototyping regardless of their primary backend language.
