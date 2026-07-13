const test = require('node:test');
const assert = require('node:assert');
const { AegisFlowSystem } = require('./js-aegisflow/system');
const { AITriageEngine } = require('./js-aegisflow/triage');
const { IntranetSyncEngine } = require('./js-aegisflow/sync');
const { OmniChannelIntakeParser } = require('./js-aegisflow/intake');
const { GISAssetMapper } = require('./js-aegisflow/gis');

test('AegisFlow JS Test Suite', async (t) => {

  await t.test('Triage phishing and translation', () => {
    const engine = new AITriageEngine();
    const rawReport = "Hey, boss asked for gift cards in a strange email with an urgent login link, I think I clicked it!";
    const processed = engine.processReport(rawReport);

    assert.strictEqual(processed.isAnomalyOrSpam, false);
    assert.strictEqual(processed.inferredCategory, "phishing");
    assert.ok(processed.appliedTranslations.includes("Business Email Compromise (BEC) Phishing"));
    assert.strictEqual(processed.recommendedPriority, "HIGH");
  });

  await t.test('Triage malware and ransomware', () => {
    const engine = new AITriageEngine();
    const rawReport = "Oh no, there are funny popups on my screen and a weird skull picture. It says system locked up.";
    const processed = engine.processReport(rawReport);

    assert.strictEqual(processed.inferredCategory, "malware_ransomware");
    assert.strictEqual(processed.recommendedPriority, "CRITICAL");
  });

  await t.test('Anomaly and spam detection', () => {
    const engine = new AITriageEngine();

    // Extremely short text
    const resShort = engine.processReport("hi");
    assert.strictEqual(resShort.isAnomalyOrSpam, true);

    // Explicit spam pattern
    const resSpam = engine.processReport("Get your cheap pharmacy online here! win a free iPad!");
    assert.strictEqual(resSpam.isAnomalyOrSpam, true);

    // Non-security corporate text
    const resUnrelated = engine.processReport("Let's align on the roadmap deliverables for Q3 team meeting.");
    assert.strictEqual(resUnrelated.isAnomalyOrSpam, true);
  });

  await t.test('Omni-channel intake parser rules', () => {
    const parser = new OmniChannelIntakeParser();

    // Valid authenticated intranet form
    const payloadValid = {
      channel: "intranet_web",
      sender_identity: "jules@corp.com",
      content: "I see a suspicious USB drive left in our server room.",
      device_subnet: "10.15.2.44"
    };
    const { isValid, parsedResult } = parser.verifyAndParse(payloadValid);
    assert.strictEqual(isValid, true);
    assert.strictEqual(parsedResult.sender_identity, "jules@corp.com");
    assert.strictEqual(parsedResult.subnet_is_internal, true);
    assert.ok(parsedResult.source_trust_rating >= 0.9);

    // Invalid: missing authenticated domain
    const payloadInvalid = {
      channel: "intranet_web",
      sender_identity: "attacker@external-evil.com",
      content: "Trying to spoof reports"
    };
    const { isValid: isInvalidValid, explanation } = parser.verifyAndParse(payloadInvalid);
    assert.strictEqual(isInvalidValid, false);
    assert.ok(explanation.includes("domain credentials"));
  });

  await t.test('Offline sync resilience', () => {
    const syncEngine = new IntranetSyncEngine(":memory:");

    const id1 = syncEngine.queueOfflineReport("user@corp.com", "Ransomware skull popup!");
    const id2 = syncEngine.queueOfflineReport("user@corp.com", "Strange tailgating at entrance.");
    const id3 = syncEngine.queueOfflineReport("user@corp.com", "Phishing email clicked.");

    assert.strictEqual(syncEngine.getPendingSyncCount(), 3);

    // Sync down
    const resOffline = syncEngine.syncToCentral(false);
    assert.strictEqual(resOffline.failedIds.length, 3);
    assert.strictEqual(resOffline.syncedIds.length, 0);
    assert.strictEqual(syncEngine.getPendingSyncCount(), 3);

    // Sync up
    const resOnline = syncEngine.syncToCentral(true);
    assert.strictEqual(resOnline.syncedIds.length, 3);
    assert.strictEqual(syncEngine.getPendingSyncCount(), 0);

    const records = syncEngine.fetchCentralRecords();
    assert.strictEqual(records.length, 3);
  });

  await t.test('GIS asset mapping resolution', () => {
    const mapper = new GISAssetMapper();

    const resolved = mapper.resolveSubnetToPhysicalAsset("10.15.2.115");
    assert.ok(resolved);
    assert.strictEqual(resolved.asset_id, "HQ-DEV-44");
    assert.strictEqual(resolved.location.floor, 2);

    const geojsonStr = mapper.exportLeafletGeoJSON(["10.15.2.115", "10.15.1.10"]);
    assert.ok(geojsonStr.includes("HQ-DEV-44"));
    assert.ok(geojsonStr.includes("HQ-SRV-01"));
  });

  await t.test('Full integrated flow simulation', () => {
    const system = new AegisFlowSystem(":memory:");
    const payload = {
      channel: "intranet_web",
      sender_identity: "security_officer@corp.com",
      content: "There are critical system popups and blue screen is happening everywhere in the building.",
      device_subnet: "10.15.1.10"
    };

    const result = system.processIncomingReport(payload, false);

    assert.strictEqual(result.status, "PROCESSED");
    assert.strictEqual(result.sync_status, "OFFLINE_QUEUED");
    assert.strictEqual(result.triage_analysis.inferredCategory, "malware_ransomware");
    assert.ok(result.triage_analysis.appliedTranslations.includes("Kernel Panic / System Crash (BSOD)"));
    assert.strictEqual(result.asset_context.asset_id, "HQ-SRV-01");
    assert.strictEqual(result.asset_context.location.room, "301A");
  });

});
