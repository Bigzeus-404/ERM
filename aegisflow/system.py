from aegisflow.triage import AITriageEngine
from aegisflow.sync import IntranetSyncEngine
from aegisflow.intake import OmniChannelIntakeParser
from aegisflow.gis import GISAssetMapper

class AegisFlowSystem:
    """
    Orchestrates the entire AegisFlow threat response ecosystem.
    Integrates Omni-Channel Intake, AI-Assisted Triage, Resilient Intranet Sync, and GIS Mapping.
    """

    def __init__(self, db_path: str = ":memory:"):
        self.triage_engine = AITriageEngine()
        self.sync_engine = IntranetSyncEngine(db_path=db_path)
        self.intake_parser = OmniChannelIntakeParser()
        self.gis_mapper = GISAssetMapper()

    def process_incoming_report(self, raw_payload: dict, mock_network_up: bool = True) -> dict:
        """
        Ingests, validates, triages, saves offline if needed, and maps to corporate assets.
        """
        # Step 1: Intake parsing & verification
        is_valid, parsed_data, reason = self.intake_parser.verify_and_parse(raw_payload)
        if not is_valid:
            return {
                "status": "REJECTED",
                "reason": reason,
                "data": None
            }

        # Step 2: AI Triage & NLP normalized analysis
        raw_text = parsed_data["raw_content"]
        triage_info = self.triage_engine.process_report(raw_text)

        # Step 3: Local/Central Sync management
        report_id = None
        sync_result = None
        if not triage_info["is_anomaly_or_spam"]:
            # Queue the legitimate threat
            report_id = self.sync_engine.queue_offline_report(
                sender_id=parsed_data["sender_identity"],
                raw_report=raw_text
            )
            # Sync immediately based on network status
            sync_result = self.sync_engine.sync_to_central(mock_network_up=mock_network_up)

        # Step 4: Asset Resolution & GIS
        subnet_ip = parsed_data["device_subnet"]
        matched_asset = self.gis_mapper.resolve_subnet_to_physical_asset(subnet_ip)

        return {
            "status": "PROCESSED",
            "report_id": report_id,
            "intake_verification": parsed_data,
            "triage_analysis": triage_info,
            "sync_status": "OFFLINE_QUEUED" if sync_result and not mock_network_up else "SYNCED",
            "asset_context": matched_asset
        }
