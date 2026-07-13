import unittest
from aegisflow.triage import AITriageEngine
from aegisflow.sync import IntranetSyncEngine
from aegisflow.intake import OmniChannelIntakeParser
from aegisflow.gis import GISAssetMapper
from aegisflow.system import AegisFlowSystem

class TestAegisFlow(unittest.TestCase):

    def setUp(self):
        self.system = AegisFlowSystem(":memory:")

    def test_triage_phishing_and_translation(self):
        # A raw report with corporate jargon / non-technical phrasing
        raw_report = "Hey, boss asked for gift cards in a strange email with an urgent login link, I think I clicked it!"

        # Expected behavior:
        # 1. Translate "boss asked for gift cards" to "Business Email Compromise (BEC) Phishing"
        # 2. Categorize as "phishing"
        # 3. High recommended priority

        processed = self.system.triage_engine.process_report(raw_report)
        self.assertFalse(processed["is_anomaly_or_spam"])
        self.assertEqual(processed["inferred_category"], "phishing")
        self.assertIn("Business Email Compromise (BEC) Phishing", processed["applied_translations"])
        self.assertEqual(processed["recommended_priority"], "HIGH")

    def test_triage_malware_ransomware(self):
        raw_report = "Oh no, there are funny popups on my screen and a weird skull picture. It says system locked up."
        processed = self.system.triage_engine.process_report(raw_report)
        self.assertEqual(processed["inferred_category"], "malware_ransomware")
        self.assertEqual(processed["recommended_priority"], "CRITICAL")

    def test_anomaly_and_spam_detection(self):
        # Extremely short text should be rejected/flagged as anomaly
        short_report = "hi"
        res_short = self.system.triage_engine.process_report(short_report)
        self.assertTrue(res_short["is_anomaly_or_spam"])

        # Spam/Phishing-ad pattern
        spam_report = "Get your cheap pharmacy online here! win a free iPad!"
        res_spam = self.system.triage_engine.process_report(spam_report)
        self.assertTrue(res_spam["is_anomaly_or_spam"])

        # Totally unrelated corporate talk
        unrelated = "Let's align on the roadmap deliverables for Q3 team meeting."
        res_unrelated = self.system.triage_engine.process_report(unrelated)
        self.assertTrue(res_unrelated["is_anomaly_or_spam"])

    def test_omni_channel_intake_rules(self):
        # Valid authenticated intranet form
        payload_valid = {
            "channel": "intranet_web",
            "sender_identity": "jules@corp.com",
            "content": "I see a suspicious USB drive left in our server room.",
            "device_subnet": "10.15.2.44"
        }
        is_valid, parsed, reason = self.system.intake_parser.verify_and_parse(payload_valid)
        self.assertTrue(is_valid)
        self.assertEqual(parsed["sender_identity"], "jules@corp.com")
        self.assertTrue(parsed["subnet_is_internal"])
        self.assertGreaterEqual(parsed["source_trust_rating"], 0.9)

        # Invalid: Intranet web without proper corporate domain credentials
        payload_invalid_domain = {
            "channel": "intranet_web",
            "sender_identity": "attacker@external-evil.com",
            "content": "Trying to spoof reports"
        }
        is_valid, _, reason = self.system.intake_parser.verify_and_parse(payload_invalid_domain)
        self.assertFalse(is_valid)
        self.assertIn("domain credentials", reason)

    def test_offline_sync_resilience(self):
        sync_engine = IntranetSyncEngine(":memory:")

        # Ingest 3 reports while network is down
        id1 = sync_engine.queue_offline_report("user@corp.com", "Ransomware skull popup!")
        id2 = sync_engine.queue_offline_report("user@corp.com", "Strange tailgating at entrance.")
        id3 = sync_engine.queue_offline_report("user@corp.com", "Phishing email clicked.")

        self.assertEqual(sync_engine.get_pending_sync_count(), 3)

        # Attempt sync while network remains down
        res_offline = sync_engine.sync_to_central(mock_network_up=False)
        self.assertEqual(len(res_offline["failed_ids"]), 3)
        self.assertEqual(len(res_offline["synced_ids"]), 0)
        self.assertEqual(sync_engine.get_pending_sync_count(), 3)

        # Network back up: sync succeeds
        res_online = sync_engine.sync_to_central(mock_network_up=True)
        self.assertEqual(len(res_online["synced_ids"]), 3)
        self.assertEqual(sync_engine.get_pending_sync_count(), 0)

        # Verify items are in central storage
        central_records = sync_engine.fetch_central_records()
        self.assertEqual(len(central_records), 3)

    def test_gis_asset_mapping(self):
        mapper = GISAssetMapper()
        # IP inside the same 10.15.2.x subnet as HQ-DEV-44
        resolved = mapper.resolve_subnet_to_physical_asset("10.15.2.115")
        self.assertIsNotNone(resolved)
        self.assertEqual(resolved["asset_id"], "HQ-DEV-44")
        self.assertEqual(resolved["location"]["floor"], 2)

        # Generate leaflet GeoJSON
        geojson_str = mapper.export_leaflet_geojson(["10.15.2.115", "10.15.1.10"])
        self.assertIn("HQ-DEV-44", geojson_str)
        self.assertIn("HQ-SRV-01", geojson_str)

    def test_full_integrated_flow(self):
        # Process a high-priority incident via intranet web while network is down
        payload = {
            "channel": "intranet_web",
            "sender_identity": "security_officer@corp.com",
            "content": "There are critical system popups and blue screen is happening everywhere in the building.",
            "device_subnet": "10.15.1.10"
        }

        # Network is currently unreachable
        result = self.system.process_incoming_report(payload, mock_network_up=False)

        self.assertEqual(result["status"], "PROCESSED")
        self.assertEqual(result["sync_status"], "OFFLINE_QUEUED")
        self.assertEqual(result["triage_analysis"]["inferred_category"], "malware_ransomware")
        self.assertIn("Kernel Panic / System Crash (BSOD)", result["triage_analysis"]["applied_translations"])
        self.assertEqual(result["asset_context"]["asset_id"], "HQ-SRV-01")
        self.assertEqual(result["asset_context"]["location"]["room"], "301A")

if __name__ == "__main__":
    unittest.main()
