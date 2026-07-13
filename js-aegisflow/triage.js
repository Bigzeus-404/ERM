/**
 * AI-Assisted Triage & NLP Processing Engine for AegisFlow (Node.js edition).
 * Features:
 * - Auto-categorization using a lightweight cosine-similarity/TF-IDF vectorizer.
 * - Anomaly / Fake Report detection (flags reports lacking specific threat indicators).
 * - Jargon and Dialect Translation.
 */

class AITriageEngine {
  static CATEGORIES = {
    phishing: [
      "email", "link", "clicked", "inbox", "password", "reset", "urgent", "login",
      "gift", "card", "bank", "verification", "spoof", "sender", "bonus",
      "phishing", "bec", "compromise", "harvest", "identity", "stole"
    ],
    malware_ransomware: [
      "slow", "wallpaper", "files", "encrypted", "bitcoin", "locked", "skull",
      "extension", "changed", "exe", "virus", "ransom", "downloaded", "popups",
      "ransomware", "adware", "payload", "banner", "encryption", "executable", "activity"
    ],
    insider_threat: [
      "usb", "downloading", "files", "shoulder", "surfing", "exfiltrating",
      "unauthorized", "camera", "photographing", "screen", "printing", "sensitive", "docs", "leaving", "company"
    ],
    denial_of_service: [
      "cannot", "reach", "timeout", "offline", "slow", "response", "down",
      "server", "unresponsive", "ddos", "network", "lag", "packet", "loss",
      "dos", "exfiltration", "congestion"
    ],
    unauthorized_access: [
      "badge", "tailgating", "unlocked", "workstation", "stranger", "server", "room",
      "failed", "login", "ssh", "attempt", "mfa", "prompt", "spam", "new", "admin", "added",
      "bombing", "fatigue", "breach"
    ]
  };

  static JARGON_DICTIONARY = {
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
  };

  static SPAM_PATTERNS = [
    /win a free iPad/i,
    /cheap pharmacy/i,
    /singles in your area/i,
    /test report please ignore/i,
    /just checking if this works/i,
    /hello world/i
  ];

  constructor() {
    this.vocabulary = new Set();
    for (const keywords of Object.values(AITriageEngine.CATEGORIES)) {
      for (const kw of keywords) {
        const tokens = this._tokenize(kw);
        for (const t of tokens) {
          this.vocabulary.add(t);
        }
      }
    }
    this.vocabList = Array.from(this.vocabulary).sort();
  }

  _tokenize(text) {
    if (!text) return [];
    return text.toLowerCase().match(/\b\w+\b/g) || [];
  }

  _getVector(tokens) {
    const vector = new Array(this.vocabList.length).fill(0.0);
    for (const token of tokens) {
      const idx = this.vocabList.indexOf(token);
      if (idx !== -1) {
        vector[idx] += 1.0;
      }
    }
    return vector;
  }

  _cosineSimilarity(vecA, vecB) {
    let dotProduct = 0.0;
    let magA = 0.0;
    let magB = 0.0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      magA += vecA[i] * vecA[i];
      magB += vecB[i] * vecB[i];
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) {
      return 0.0;
    }
    return dotProduct / (magA * magB);
  }

  translateJargon(text) {
    let translatedText = text;
    const translationsApplied = [];

    for (const [jargon, standard] of Object.entries(AITriageEngine.JARGON_DICTIONARY)) {
      const regex = new RegExp(jargon.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'gi');
      if (regex.test(translatedText)) {
        translatedText = translatedText.replace(regex, `[${standard.toUpperCase()}]`);
        translationsApplied.push(standard);
      }
    }
    return { translatedText, translationsApplied };
  }

  detectAnomalyOrSpam(text) {
    const tokens = this._tokenize(text);

    // Rule 1: Too short
    if (tokens.length < 3) {
      return { isAnomaly: true, reason: "Report length is too short to be actionable (Potential Noise)." };
    }

    // Rule 2: Explicit spam patterns
    for (const pattern of AITriageEngine.SPAM_PATTERNS) {
      if (pattern.test(text)) {
        return { isAnomaly: true, reason: `Spam pattern detected matching: '${pattern.source}'.` };
      }
    }

    // Rule 3: Zero vocabulary matches
    const vector = this._getVector(tokens);
    const sum = vector.reduce((acc, val) => acc + val, 0.0);
    if (sum === 0) {
      return { isAnomaly: true, reason: "No threat indicators or cyber-security relevant terms matched." };
    }

    return { isAnomaly: false, reason: "Legitimate cyber threat report profile." };
  }

  categorizeReport(text) {
    const tokens = this._tokenize(text);
    const reportVector = this._getVector(tokens);

    let bestCategory = "general_incident";
    let bestScore = 0.0;

    for (const [category, keywords] of Object.entries(AITriageEngine.CATEGORIES)) {
      const kwTokens = [];
      for (const kw of keywords) {
        kwTokens.push(...this._tokenize(kw));
      }
      const categoryVector = this._getVector(kwTokens);
      const similarity = this._cosineSimilarity(reportVector, categoryVector);

      if (similarity > bestScore) {
        bestScore = similarity;
        bestCategory = category;
      }
    }

    if (bestScore < 0.1) {
      bestCategory = "unclassified_anomaly";
      bestScore = 0.1;
    }

    return { category: bestCategory, confidenceScore: parseFloat(bestScore.toFixed(3)) };
  }

  processReport(rawReport) {
    const { isAnomaly, reason } = this.detectAnomalyOrSpam(rawReport);
    const { translatedText, translationsApplied } = this.translateJargon(rawReport);
    const { category, confidenceScore } = this.categorizeReport(translatedText);

    let recommendedPriority = "LOW";
    if (["malware_ransomware", "unauthorized_access"].includes(category) && confidenceScore > 0.4) {
      recommendedPriority = "CRITICAL";
    } else if (["phishing", "denial_of_service"].includes(category) && confidenceScore > 0.3) {
      recommendedPriority = "HIGH";
    } else if (confidenceScore > 0.2) {
      recommendedPriority = "MEDIUM";
    }

    return {
      isAnomalyOrSpam: isAnomaly,
      anomalyReason: isAnomaly ? reason : null,
      normalizedText: translatedText,
      appliedTranslations: translationsApplied,
      inferredCategory: category,
      confidenceScore: confidenceScore,
      recommendedPriority: recommendedPriority
    };
  }
}

module.exports = { AITriageEngine };
