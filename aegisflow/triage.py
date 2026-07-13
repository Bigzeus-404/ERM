import re
from typing import Dict, List, Tuple

class AITriageEngine:
    """
    AI-Assisted Triage & NLP Processing Engine for AegisFlow.
    Features:
    - Auto-categorization using a lightweight cosine-similarity/TF-IDF vectorizer (pure Python, offline).
    - Anomaly / Fake Report detection (flags reports that lack specific threat indicators or look like social media noise/spam).
    - Jargon and Dialect Translation (translates local employee terms and non-technical phrasing to standard security terminology).
    """

    CATEGORIES = {
        "phishing": [
            "email", "link", "clicked", "inbox", "password reset", "urgent login",
            "gift card", "bank", "verification", "spoof", "sender", "bonus",
            "phishing", "bec", "compromise", "harvest", "identity", "stole"
        ],
        "malware_ransomware": [
            "slow", "wallpaper", "files encrypted", "bitcoin", "locked", "skull",
            "extension changed", "exe", "virus", "ransom", "downloaded", "popups",
            "ransomware", "adware", "payload", "banner", "encryption", "executable", "activity"
        ],
        "insider_threat": [
            "usb", "downloading all files", "shoulder surfing", "exfiltrating",
            "unauthorized camera", "photographing screen", "printing sensitive docs", "leaving company"
        ],
        "denial_of_service": [
            "cannot reach", "timeout", "offline", "slow response", "down",
            "server unresponsive", "ddos", "network lag", "packet loss",
            "dos", "exfiltration", "congestion"
        ],
        "unauthorized_access": [
            "badge", "tailgating", "unlocked workstation", "stranger in server room",
            "failed login", "ssh attempt", "mfa prompt spam", "new admin added",
            "mfa", "bombing", "prompt", "fatigue", "breach"
        ]
    }

    JARGON_DICTIONARY = {
        "blue screen": "Kernel Panic / System Crash (BSOD)",
        "bsod": "Kernel Panic / System Crash (BSOD)",
        "weird skull picture": "Ransomware Payload Banner",
        "funny popups": "Adware / Rogue Executable Activity",
        "boss asked for gift cards": "Business Email Compromise (BEC) Phishing",
        "mfa fatigue": "Multi-Factor Authentication (MFA) Prompt Bombing",
        "tailgating": "Physical Tailgating Security Breach",
        "stole my login": "Credential Harvest / Identity Theft",
        "slow internet": "Potential Network Denial of Service (DoS) or Exfiltration congestion",
        "system locked up": "Potential Ransomware Encryption or OS Crash"
    }

    SPAM_PATTERNS = [
        r"win a free iPad", r"cheap pharmacy", r"singles in your area",
        r"test report please ignore", r"just checking if this works", r"hello world"
    ]

    def __init__(self):
        # Build vocabulary from categories to support TF-IDF-like similarity matching
        self.vocabulary = set()
        for keywords in self.CATEGORIES.values():
            for kw in keywords:
                # Add single words to vocabulary to support split tokens
                self.vocabulary.update(re.findall(r'\b\w+\b', kw.lower()))
        self.vocab_list = sorted(list(self.vocabulary))

    def _tokenize(self, text: str) -> List[str]:
        """Cleans and tokenizes text to lowercase alphanumeric words."""
        return re.findall(r'\b\w+\b', text.lower())

    def _get_vector(self, tokens: List[str]) -> List[float]:
        """Creates a simple bag-of-words presence vector based on the vocabulary."""
        vector = [0.0] * len(self.vocab_list)
        for token in tokens:
            if token in self.vocabulary:
                idx = self.vocab_list.index(token)
                vector[idx] += 1.0
        return vector

    def _cosine_similarity(self, vec_a: List[float], vec_b: List[float]) -> float:
        """Calculates cosine similarity between two vectors."""
        dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
        mag_a = sum(a * a for a in vec_a) ** 0.5
        mag_b = sum(b * b for b in vec_b) ** 0.5
        if mag_a == 0 or mag_b == 0:
            return 0.0
        return dot_product / (mag_a * mag_b)

    def translate_jargon(self, text: str) -> Tuple[str, List[str]]:
        """
        Translates informal employee descriptions/jargon into standardized security terminology.
        Returns the translated text and a list of translations applied.
        """
        translated_text = text
        translations_applied = []
        for jargon, standard in self.JARGON_DICTIONARY.items():
            pattern = re.compile(re.escape(jargon), re.IGNORECASE)
            if pattern.search(translated_text):
                translated_text = pattern.sub(f"[{standard.upper()}]", translated_text)
                translations_applied.append(standard)
        return translated_text, translations_applied

    def detect_anomaly_or_spam(self, text: str) -> Tuple[bool, str]:
        """
        Flags whether a report is an anomaly (fake, spam, or high social media noise).
        Returns (is_anomaly, reason).
        """
        tokens = self._tokenize(text)

        # Rule 1: Empty or extremely short report
        if len(tokens) < 3:
            return True, "Report length is too short to be actionable (Potential Noise)."

        # Rule 2: Explicit spam pattern matching
        for pattern in self.SPAM_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                return True, f"Spam pattern detected matching: '{pattern}'."

        # Rule 3: Zero security-related terms in vocabulary
        vector = self._get_vector(tokens)
        if sum(vector) == 0:
            return True, "No threat indicators or cyber-security relevant terms matched."

        return False, "Legitimate cyber threat report profile."

    def categorize_report(self, text: str) -> Tuple[str, float]:
        """
        Auto-categorizes the incoming report based on keywords similarity.
        Returns (category, confidence_score).
        """
        tokens = self._tokenize(text)
        report_vector = self._get_vector(tokens)

        best_category = "general_incident"
        best_score = 0.0

        for category, keywords in self.CATEGORIES.items():
            # Standardize multi-word keywords by tokenizing them for correct matching
            kw_tokens = []
            for kw in keywords:
                kw_tokens.extend(self._tokenize(kw))
            category_vector = self._get_vector(kw_tokens)
            similarity = self._cosine_similarity(report_vector, category_vector)
            if similarity > best_score:
                best_score = similarity
                best_category = category

        # Fallback if similarity is extremely low
        if best_score < 0.1:
            best_category = "unclassified_anomaly"
            best_score = 0.1

        return best_category, round(best_score, 3)

    def process_report(self, raw_report: str) -> Dict:
        """
        Runs the complete NLP Triage pipeline on a raw text report.
        """
        is_spam, spam_reason = self.detect_anomaly_or_spam(raw_report)
        translated_text, translations = self.translate_jargon(raw_report)
        category, confidence = self.categorize_report(translated_text)

        # Risk assessment heuristics
        priority = "LOW"
        if category in ["malware_ransomware", "unauthorized_access"] and confidence > 0.4:
            priority = "CRITICAL"
        elif category in ["phishing", "denial_of_service"] and confidence > 0.3:
            priority = "HIGH"
        elif confidence > 0.2:
            priority = "MEDIUM"

        return {
            "is_anomaly_or_spam": is_spam,
            "anomaly_reason": spam_reason if is_spam else None,
            "normalized_text": translated_text,
            "applied_translations": translations,
            "inferred_category": category,
            "confidence_score": confidence,
            "recommended_priority": priority
        }
