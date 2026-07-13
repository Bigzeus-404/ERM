# AegisFlow Codebase Documentation

This directory contains the core modular backend components of **AegisFlow**, a resilient enterprise threat and incident reporting simulation engine.

---

## Code Architecture

The architecture is written in highly-portable, clean, object-oriented Python (3.12+), consisting of the following key submodules under the `aegisflow/` package:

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

---

## Execution & Verification

### Running Automated Test Suites
A complete test suite is provided in `test_aegisflow.py` to assert edge cases, NLP categorization accuracy, and synchronization state resilience.

To run the unit tests, use the following standard Python command:
```bash
python3 -m unittest test_aegisflow.py
```

### Manual Inspection & Integration Examples
You can import the modules in your own interactive session or code as follows:

```python
from aegisflow.system import AegisFlowSystem

# Initialize AegisFlow simulation system
system = AegisFlowSystem()

# Simulate a report ingestion payload
report_payload = {
    "channel": "intranet_web",
    "sender_identity": "employee_name@corp.com",
    "content": "I clicked an attachment from an invoice email, and my system has locked up with a weird skull popup!",
    "device_subnet": "10.15.1.10"
}

# Process the incident (simulating WAN network failure / offline status)
result = system.process_incoming_report(report_payload, mock_network_up=False)

print(result["status"])              # Output: PROCESSED
print(result["sync_status"])         # Output: OFFLINE_QUEUED (Buffered safely in local SQLite queue)
print(result["triage_analysis"]["inferred_category"])  # Output: malware_ransomware
print(result["asset_context"]["name"]) # Output: Primary Database Cluster server-room (Resolved from subnet)
```
