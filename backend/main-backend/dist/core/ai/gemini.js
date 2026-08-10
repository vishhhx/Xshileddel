"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeMailWithGeminiEnhanced = analyzeMailWithGeminiEnhanced;
const genai_1 = require("@google/genai");
const config_1 = require("../../config");
function extractFirstJson(text) {
    const first = text.indexOf("{");
    if (first === -1)
        return null;
    let depth = 0;
    for (let i = first; i < text.length; i++) {
        const ch = text[i];
        if (ch === "{")
            depth++;
        else if (ch === "}")
            depth--;
        if (depth === 0)
            return text.slice(first, i + 1);
    }
    return null;
}
function validateOutput(obj) {
    if (!obj)
        return false;
    if (typeof obj.gmailMessageId !== "string")
        return false;
    if (!["SCAM", "PHISH", "SPAM", "LEGIT", "SUSPICIOUS"].includes(obj.overallClassification))
        return false;
    if (typeof obj.scamProbability !== "number" ||
        typeof obj.spamProbability !== "number")
        return false;
    if (typeof obj.shortExplanation !== "string")
        return false;
    if (typeof obj.detailedExplanation !== "string")
        return false;
    if (!Array.isArray(obj.linkAnalysis))
        return false;
    if (!Array.isArray(obj.importantFields))
        return false;
    return true;
}
async function analyzeMailWithGeminiEnhanced(mailDetails, scrapedLinkInsideMail) {
    let prompt = `
You are a professional email security analyst and threat investigator. 
You will be given Gmail mail metadata and content.
Task:
- Determine if the email is malicious (scam/phish), spam, suspicious, or legitimate.
- Consider EVERY relevant signal: header auth (SPF/DKIM/DMARC), sender identity vs claimed identity, message context vs sender history, domain mismatch, wording/urgency/requests for money or credentials, attachments, link behavior (redirects, downloads), site certificate validity, forms asking for secrets, obfuscated JS, third-party trackers, and known scam patterns (lottery/gambling, fake offers, invoice fraud, romance, job offer, tech support scams, malware installers, subscription traps, credential harvesters, etc.).
- Output ONLY a single JSON object exactly following this schema (no markdown or extra explanation). Use measured factual language. If unknown, use null or reasonable defaults.
- dont use verdict as PHISH 
Schema:
{
  "gmailMessageId": "string",
  "overallClassification": "SCAM|PHISH|SPAM|LEGIT|SUSPICIOUS",
  "scamProbability": "number 0-100",
  "spamProbability": "number 0-100",
  "isScam": "boolean",
  "isSpam": "boolean",
  "shortExplanation": "string (1-2 sentences, user-facing)",
  "detailedExplanation": "string (detailed step-by-step reasoning with evidence tags [HEADER], [LINK-1], [CONTENT])",
  "reasons": ["array of short evidence bullets (≤140 chars each)"],
  "linkAnalysis": [
    {
      "url": "string",
      "verdict": "malicious|suspicious|clean",///srictly  dont use "PHISH"
      "score": "number 0-100",
      "notes": ["string evidence extracted from snapshot"]
    }
  ],
  "importantFields": ["array of field names to import into DB"],
  "suggestedActions": ["array of short recommended actions for automation and user"],
  "aiModel": "string",
  "analyzedAt": "ISO timestamp"
}
`;
    if (scrapedLinkInsideMail) {
        prompt += `
SCRAPED LINK SNAPSHOT:
${JSON.stringify(scrapedLinkInsideMail, null, 2)}
`;
    }
    else {
        prompt += `\nNote: This email contains no external links.\n`;
    }
    prompt += `
MAIL DETAILS:
${JSON.stringify(mailDetails, null, 2)}
`;
    const client = new genai_1.GoogleGenAI({
        apiKey: config_1.ENV.GEMINI_API_KEY,
    });
    const result = await client.models.generateContent({
        model: "gemini-2.0-flash-exp", // Updated to latest model
        contents: prompt, // Can be string directly, no array needed
        config: {
            temperature: 0.0,
            topP: 0.9,
            maxOutputTokens: 2048, // Increased for detailed analysis
            responseMimeType: "application/json", // IMPORTANT: Forces JSON output
        },
    });
    // FIXED: Proper way to extract text from @google/genai response
    let raw;
    try {
        // According to @google/genai docs, response.text is a direct property
        if (result.text) {
            raw = result.text;
        }
        else {
            // Fallback: log the structure to debug
            console.error("Gemini response structure:", JSON.stringify(result, null, 2));
            throw new Error("Could not extract text from Gemini response - text property missing");
        }
    }
    catch (err) {
        console.error("Error extracting Gemini response:", err);
        throw new Error("Failed to extract text from Gemini API response: " +
            err.message);
    }
    // Rest of your code continues here...
    const jsonText = (() => {
        try {
            JSON.parse(raw);
            return raw;
        }
        catch {
            return extractFirstJson(raw);
        }
    })();
    if (!jsonText)
        throw new Error("Gemini response did not contain parseable JSON.");
    let parsed;
    try {
        parsed = JSON.parse(jsonText);
    }
    catch (err) {
        throw new Error("Failed to parse Gemini JSON output: " + err.message);
    }
    const normalized = {
        gmailMessageId: parsed.gmailMessageId ?? mailDetails.id,
        overallClassification: parsed.overallClassification ?? "SUSPICIOUS",
        scamProbability: typeof parsed.scamProbability === "number"
            ? Math.max(0, Math.min(100, parsed.scamProbability))
            : parsed.scamProbability
                ? Number(parsed.scamProbability) || 0
                : 0,
        spamProbability: typeof parsed.spamProbability === "number"
            ? Math.max(0, Math.min(100, parsed.spamProbability))
            : parsed.spamProbability
                ? Number(parsed.spamProbability) || 0
                : 0,
        isScam: typeof parsed.isScam === "boolean"
            ? parsed.isScam
            : (parsed.scamProbability ?? 0) > 60,
        isSpam: typeof parsed.isSpam === "boolean"
            ? parsed.isSpam
            : (parsed.spamProbability ?? 0) > 60,
        shortExplanation: parsed.shortExplanation ?? "No concise explanation provided by model.",
        detailedExplanation: parsed.detailedExplanation ??
            "No detailed explanation provided by model.",
        reasons: Array.isArray(parsed.reasons)
            ? parsed.reasons
            : parsed.reasons
                ? [String(parsed.reasons)]
                : [],
        linkAnalysis: scrapedLinkInsideMail
            ? Array.isArray(parsed.linkAnalysis)
                ? parsed.linkAnalysis.map((l) => ({
                    url: l.url ?? scrapedLinkInsideMail.SiteSafetySnapshot.requestedUrl,
                    verdict: l.verdict ?? "suspicious",
                    score: typeof l.score === "number"
                        ? Math.max(0, Math.min(100, l.score))
                        : l.score
                            ? Number(l.score) || 50
                            : 50,
                    notes: Array.isArray(l.notes)
                        ? l.notes
                        : l.notes
                            ? [String(l.notes)]
                            : [],
                }))
                : [
                    {
                        url: scrapedLinkInsideMail.SiteSafetySnapshot.requestedUrl,
                        verdict: "suspicious",
                        score: 50,
                        notes: scrapedLinkInsideMail.SiteSafetySnapshot.notes ?? [],
                    },
                ]
            : [],
        importantFields: Array.isArray(parsed.importantFields)
            ? parsed.importantFields
            : ["from", "subject", "links", "spfResult"],
        suggestedActions: Array.isArray(parsed.suggestedActions)
            ? parsed.suggestedActions
            : ["Quarantine message", "Block sender", "Report phishing"],
        aiModel: parsed.aiModel ?? "gemini-1.5-pro",
        analyzedAt: parsed.analyzedAt ?? new Date().toISOString(),
    };
    if (!validateOutput(normalized)) {
        throw new Error("Normalized model output failed validation: " +
            JSON.stringify(normalized, null, 2));
    }
    return normalized;
}
