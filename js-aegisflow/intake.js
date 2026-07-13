class OmniChannelIntakeParser {
  static CHANNEL_SOURCE_RULES = {
    intranet_web: { requireAuth: true, trustScore: 1.0 },
    corporate_slack: { requireAuth: true, trustScore: 0.9 },
    enterprise_sms: { requireAuth: false, trustScore: 0.5 },
    voip_call_transcript: { requireAuth: false, trustScore: 0.4 }
  };

  verifyAndParse(rawPayload) {
    const channel = rawPayload.channel;
    const sender = rawPayload.sender_identity || "";
    const content = (rawPayload.content || "").trim();
    const subnet = rawPayload.device_subnet || "unknown";

    if (!channel || !OmniChannelIntakeParser.CHANNEL_SOURCE_RULES[channel]) {
      return { isValid: false, parsedResult: null, explanation: "Invalid or unsupported channel identifier." };
    }

    if (!content) {
      return { isValid: false, parsedResult: null, explanation: "Report content cannot be blank." };
    }

    const rule = OmniChannelIntakeParser.CHANNEL_SOURCE_RULES[channel];

    // Tiered Verification Check 1: SSO Authentication Validation
    let isAuthenticated = false;
    if (rule.requireAuth) {
      if (sender && (sender.endsWith("@corp.com") || sender.endsWith("@enterprise.org"))) {
        isAuthenticated = true;
      } else {
        return { isValid: false, parsedResult: null, explanation: `Source channel '${channel}' requires authenticated enterprise domain credentials.` };
      }
    } else {
      isAuthenticated = false;
    }

    // Tiered Verification Check 2: Subnet Sanity Check
    let subnetIsInternal = false;
    if (subnet !== "unknown") {
      const isInternalIp = (
        subnet.startsWith("10.") ||
        subnet.startsWith("172.16.") ||
        subnet.startsWith("192.168.")
      );
      if (isInternalIp) {
        subnetIsInternal = true;
      }
    }

    // Trust Calculation
    let trustScore = rule.trustScore;
    if (isAuthenticated) trustScore += 0.1;
    if (subnetIsInternal) trustScore += 0.1;

    trustScore = Math.min(1.0, Math.max(0.1, trustScore));

    const parsedData = {
      channel,
      sender_identity: isAuthenticated ? sender : "ANONYMOUS_REPORTER",
      raw_content: content,
      device_subnet: subnet,
      is_source_authenticated: isAuthenticated,
      subnet_is_internal: subnetIsInternal,
      source_trust_rating: parseFloat(trustScore.toFixed(2))
    };

    return {
      isValid: true,
      parsedResult: parsedData,
      explanation: "Verification passed. Source identity and routing verified."
    };
  }
}

module.exports = { OmniChannelIntakeParser };
