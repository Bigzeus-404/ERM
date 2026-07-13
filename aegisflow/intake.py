import re
from typing import Dict, Optional, Tuple

class OmniChannelIntakeParser:
    """
    Simulates parsing incoming raw threat messages from diverse corporate channels
    (SMS, Chatbots like Slack/Teams, Web Forms, Offline Desktop Alerts, and email streams).
    Enforces the Tiered Verification pipeline to weed out spoofed inputs.
    """

    CHANNEL_SOURCE_RULES = {
        "intranet_web": {"require_auth": True, "trust_score": 1.0},
        "corporate_slack": {"require_auth": True, "trust_score": 0.9},
        "enterprise_sms": {"require_auth": False, "trust_score": 0.5},
        "voip_call_transcript": {"require_auth": False, "trust_score": 0.4}
    }

    def __init__(self):
        pass

    def verify_and_parse(self, raw_payload: Dict) -> Tuple[bool, Optional[Dict], str]:
        """
        Parses the multi-channel input, applies structural normalization, and verifies authenticity.

        Input Payload format:
        {
            "channel": "intranet_web" | "corporate_slack" | "enterprise_sms" | "voip_call_transcript",
            "sender_identity": "employee_username@corp.com" or "+15551234567" (anonymous/unverified),
            "content": "Raw body of the text",
            "device_subnet": "10.15.2.43" (optional LAN subnet tracking)
        }

        Returns:
        (is_valid, parsed_result, explanation)
        """
        channel = raw_payload.get("channel")
        sender = raw_payload.get("sender_identity", "")
        content = raw_payload.get("content", "").strip()
        subnet = raw_payload.get("device_subnet", "unknown")

        if not channel or channel not in self.CHANNEL_SOURCE_RULES:
            return False, None, "Invalid or unsupported channel identifier."

        if not content:
            return False, None, "Report content cannot be blank."

        rule = self.CHANNEL_SOURCE_RULES[channel]

        # Tiered Verification Check 1: SSO Authentication validation
        is_authenticated = False
        if rule["require_auth"]:
            # Check if username belongs to corporate email domain
            if sender and (sender.endswith("@corp.com") or sender.endswith("@enterprise.org")):
                is_authenticated = True
            else:
                return False, None, f"Source channel '{channel}' requires authenticated enterprise domain credentials."
        else:
            # Low-barrier channels can be unauthenticated but carry lower initial trust score
            is_authenticated = False

        # Tiered Verification Check 2: Subnet Sanity Check
        # Internal corporate devices should typically originate from RFC 1918 subnets
        subnet_is_internal = False
        if subnet != "unknown":
            is_internal_ip = (
                subnet.startswith("10.") or
                subnet.startswith("172.16.") or
                subnet.startswith("192.168.")
            )
            if is_internal_ip:
                subnet_is_internal = True

        # Calculate a cumulative source trust rating
        trust_score = rule["trust_score"]
        if is_authenticated:
            trust_score += 0.1
        if subnet_is_internal:
            trust_score += 0.1

        # Clamp score between 0.0 and 1.0
        trust_score = min(1.0, max(0.1, trust_score))

        parsed_data = {
            "channel": channel,
            "sender_identity": sender if is_authenticated else "ANONYMOUS_REPORTER",
            "raw_content": content,
            "device_subnet": subnet,
            "is_source_authenticated": is_authenticated,
            "subnet_is_internal": subnet_is_internal,
            "source_trust_rating": round(trust_score, 2)
        }

        return True, parsed_data, "Verification passed. Source identity and routing verified."
