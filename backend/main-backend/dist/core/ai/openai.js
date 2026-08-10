"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeMailWithOpenAIEnhanced = analyzeMailWithOpenAIEnhanced;
const openai_1 = __importDefault(require("openai"));
const config_1 = require("../../config");
function validateOutput(obj) {
    if (!obj || typeof obj !== "object")
        return false;
    const output = obj;
    return (typeof output.gmailMessageId === "string" &&
        ["SCAM", "PHISH", "SPAM", "LEGIT", "SUSPICIOUS"].includes(output.overallClassification ?? "") &&
        typeof output.scamProbability === "number" &&
        typeof output.spamProbability === "number" &&
        typeof output.shortExplanation === "string" &&
        typeof output.detailedExplanation === "string" &&
        Array.isArray(output.linkAnalysis) &&
        Array.isArray(output.importantFields));
}
const clampProbability = (value, fallback = 0) => {
    const numeric = typeof value === "number" ? value : Number(value);
    return Number.isFinite(numeric) ? Math.max(0, Math.min(100, numeric)) : fallback;
};
async function analyzeMailWithOpenAIEnhanced(mailDetails, scrapedLinkInsideMail) {
    if (!config_1.ENV.OPENAI_API_KEY)
        throw new Error("OPENAI_API_KEY is not configured.");
    const prompt = `You are a professional email security analyst and threat investigator.
Determine whether this email is SCAM, PHISH, SPAM, SUSPICIOUS, or LEGIT. Consider sender identity, SPF/DKIM/DMARC, content, urgency, credential or payment requests, attachments, links, redirects, certificates, forms, scripts, and known scam patterns.

Return only valid JSON matching this schema:
{
  "gmailMessageId": "string",
  "overallClassification": "SCAM|PHISH|SPAM|LEGIT|SUSPICIOUS",
  "scamProbability": "number 0-100",
  "spamProbability": "number 0-100",
  "isScam": "boolean",
  "isSpam": "boolean",
  "shortExplanation": "string",
  "detailedExplanation": "string",
  "reasons": ["string"],
  "linkAnalysis": [{ "url": "string", "verdict": "malicious|suspicious|clean", "score": "number 0-100", "notes": ["string"] }],
  "importantFields": ["string"],
  "suggestedActions": ["string"],
  "aiModel": "string",
  "analyzedAt": "ISO timestamp"
}

SCRAPED LINK SNAPSHOT:
${scrapedLinkInsideMail ? JSON.stringify(scrapedLinkInsideMail, null, 2) : "No external links."}

MAIL DETAILS:
${JSON.stringify(mailDetails, null, 2)}`;
    const client = new openai_1.default({ apiKey: config_1.ENV.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
            { role: "system", content: "Return factual email security analysis as JSON only." },
            { role: "user", content: prompt },
        ],
    });
    const raw = completion.choices[0]?.message.content;
    if (!raw)
        throw new Error("OpenAI did not return an analysis result.");
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch (error) {
        throw new Error(`Failed to parse OpenAI JSON output: ${error.message}`);
    }
    const normalized = {
        gmailMessageId: typeof parsed.gmailMessageId === "string" ? parsed.gmailMessageId : mailDetails.id,
        overallClassification: ["SCAM", "PHISH", "SPAM", "LEGIT", "SUSPICIOUS"].includes(String(parsed.overallClassification))
            ? parsed.overallClassification
            : "SUSPICIOUS",
        scamProbability: clampProbability(parsed.scamProbability),
        spamProbability: clampProbability(parsed.spamProbability),
        isScam: typeof parsed.isScam === "boolean" ? parsed.isScam : clampProbability(parsed.scamProbability) > 60,
        isSpam: typeof parsed.isSpam === "boolean" ? parsed.isSpam : clampProbability(parsed.spamProbability) > 60,
        shortExplanation: typeof parsed.shortExplanation === "string" ? parsed.shortExplanation : "No concise explanation provided by the model.",
        detailedExplanation: typeof parsed.detailedExplanation === "string" ? parsed.detailedExplanation : "No detailed explanation provided by the model.",
        reasons: Array.isArray(parsed.reasons) ? parsed.reasons.map(String) : [],
        linkAnalysis: Array.isArray(parsed.linkAnalysis)
            ? parsed.linkAnalysis.map((link) => {
                const item = link;
                return {
                    url: typeof item.url === "string" ? item.url : scrapedLinkInsideMail?.SiteSafetySnapshot.requestedUrl ?? "",
                    verdict: ["malicious", "suspicious", "clean"].includes(String(item.verdict))
                        ? item.verdict
                        : "suspicious",
                    score: clampProbability(item.score, 50),
                    notes: Array.isArray(item.notes) ? item.notes.map(String) : [],
                };
            })
            : [],
        importantFields: Array.isArray(parsed.importantFields) ? parsed.importantFields.map(String) : ["from", "subject", "links", "spfResult"],
        suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions.map(String) : ["Quarantine message", "Block sender", "Report phishing"],
        aiModel: completion.model,
        analyzedAt: typeof parsed.analyzedAt === "string" ? parsed.analyzedAt : new Date().toISOString(),
    };
    if (!validateOutput(normalized))
        throw new Error("Normalized OpenAI output failed validation.");
    return normalized;
}
