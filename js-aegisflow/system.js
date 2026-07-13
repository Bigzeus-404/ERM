const { AITriageEngine } = require('./triage');
const { IntranetSyncEngine } = require('./sync');
const { OmniChannelIntakeParser } = require('./intake');
const { GISAssetMapper } = require('./gis');

class AegisFlowSystem {
  constructor(dbPath = ":memory:") {
    this.triageEngine = new AITriageEngine();
    this.syncEngine = new IntranetSyncEngine(dbPath);
    this.intakeParser = new OmniChannelIntakeParser();
    this.gisMapper = new GISAssetMapper();
  }

  processIncomingReport(rawPayload, mockNetworkUp = true) {
    const { isValid, parsedResult, explanation } = this.intakeParser.verifyAndParse(rawPayload);
    if (!isValid) {
      return {
        status: "REJECTED",
        reason: explanation,
        data: null
      };
    }

    const rawText = parsedResult.raw_content;
    const triageInfo = this.triageEngine.processReport(rawText);

    let reportId = null;
    let syncResult = null;

    if (!triageInfo.isAnomalyOrSpam) {
      reportId = this.syncEngine.queueOfflineReport(parsedResult.sender_identity, rawText);
      syncResult = this.syncEngine.syncToCentral(mockNetworkUp);
    }

    const subnetIp = parsedResult.device_subnet;
    const matchedAsset = this.gisMapper.resolveSubnetToPhysicalAsset(subnetIp);

    return {
      status: "PROCESSED",
      report_id: reportId,
      intake_verification: parsedResult,
      triage_analysis: triageInfo,
      sync_status: syncResult && !mockNetworkUp ? "OFFLINE_QUEUED" : "SYNCED",
      asset_context: matchedAsset
    };
  }
}

module.exports = { AegisFlowSystem };
