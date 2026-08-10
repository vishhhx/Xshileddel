"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleApi = void 0;
exports.buildWhitelist = buildWhitelist;
const googleapis_1 = require("googleapis");
const env_1 = require("../config/env");
const redis_1 = require("./redis");
class GoogleApi {
    constructor() {
        if (!env_1.ENV.GOOGLE_CLIENT_ID ||
            !env_1.ENV.GOOGLE_CLIENT_SECRET ||
            !env_1.ENV.GOOGLE_REDIRECT_URI) {
            throw new Error("Google API credentials are missing in environment variables.");
        }
        this.oauth2Client = new googleapis_1.google.auth.OAuth2(env_1.ENV.GOOGLE_CLIENT_ID, env_1.ENV.GOOGLE_CLIENT_SECRET, env_1.ENV.GOOGLE_REDIRECT_URI);
    }
    getAuthUrl(scope) {
        return this.oauth2Client.generateAuthUrl({
            access_type: "offline",
            prompt: "consent",
            scope,
        });
    }
    async getTokens(code) {
        const { tokens } = await this.oauth2Client.getToken(code);
        this.oauth2Client.setCredentials(tokens);
        return tokens;
    }
    async setRefreshToken(refreshToken) {
        this.oauth2Client.setCredentials({ refresh_token: refreshToken });
    }
    async getUserInfo() {
        const oauth2 = googleapis_1.google.oauth2({
            auth: this.oauth2Client,
            version: "v2",
        });
        const { data } = await oauth2.userinfo.get();
        return data;
    }
    async watchMails() {
        const gmail = googleapis_1.google.gmail({
            version: "v1",
            auth: this.oauth2Client,
        });
        const res = await gmail.users.watch({
            userId: "me",
            requestBody: {
                topicName: "projects/xshield-504612/topics/gmail-notifications",
                labelIds: ["INBOX"],
            },
        });
        return res.data;
    }
    async stopWatch() {
        const gmail = googleapis_1.google.gmail({ version: "v1", auth: this.oauth2Client });
        return gmail.users.stop({ userId: "me" });
    }
    async ensureLabelExists(labelName) {
        const gmail = googleapis_1.google.gmail({
            version: "v1",
            auth: this.oauth2Client,
        });
        const res = await gmail.users.labels.list({ userId: "me" });
        const labels = res.data.labels || [];
        const existing = labels.find((label) => label.name === labelName);
        if (existing?.id)
            return existing.id;
        const created = await gmail.users.labels.create({
            userId: "me",
            requestBody: {
                name: labelName,
                labelListVisibility: "labelShow",
                messageListVisibility: "show",
            },
        });
        return created.data.id;
    }
    async addLabelToMail(messageId, labelNames) {
        try {
            const gmail = googleapis_1.google.gmail({
                version: "v1",
                auth: this.oauth2Client,
            });
            const labelIds = [];
            for (const name of labelNames) {
                const id = await this.ensureLabelExists(name);
                labelIds.push(id);
            }
            await gmail.users.messages.modify({
                userId: "me",
                id: messageId,
                requestBody: { addLabelIds: labelIds },
            });
            console.log(`✅ Added labels [${labelNames.join(", ")}] to ${messageId}`);
        }
        catch (error) {
            console.error("❌ Error adding labels to mail:", error);
            throw error;
        }
    }
    async removeLabelFromMail(messageId, labelIds) {
        try {
            const gmail = googleapis_1.google.gmail({
                version: "v1",
                auth: this.oauth2Client,
            });
            await gmail.users.messages.modify({
                userId: "me",
                id: messageId,
                requestBody: {
                    removeLabelIds: labelIds,
                },
            });
            console.log(`✅ Removed labels [${labelIds.join(", ")}] from message ${messageId}`);
        }
        catch (error) {
            console.error("❌ Error removing labels from mail:", error);
            throw error;
        }
    }
    async listAllLabels() {
        try {
            const gmail = googleapis_1.google.gmail({
                version: "v1",
                auth: this.oauth2Client,
            });
            const res = await gmail.users.labels.list({ userId: "me" });
            return res.data.labels || [];
        }
        catch (error) {
            console.error("❌ Error listing labels:", error);
            return [];
        }
    }
    async addToSpam(messageId) {
        const gmail = googleapis_1.google.gmail({
            version: "v1",
            auth: this.oauth2Client,
        });
        await gmail.users.messages.modify({
            userId: "me",
            id: messageId,
            requestBody: {
                addLabelIds: ["SPAM"],
                removeLabelIds: ["INBOX"],
            },
        });
    }
    async DelectMail(messageId) {
        const gmail = googleapis_1.google.gmail({
            version: "v1",
            auth: this.oauth2Client,
        });
        await gmail.users.messages.delete({
            userId: "me",
            id: messageId,
        });
    }
    async getFullMails(whitelist) {
        try {
            const gmail = googleapis_1.google.gmail({ version: "v1", auth: this.oauth2Client });
            const maxResults = 1;
            const whiteListMails = buildWhitelist(whitelist);
            console.log(whiteListMails);
            const response = await gmail.users.messages.list({
                userId: "me",
                maxResults,
            });
            if (!response.data.messages || response.data.messages.length === 0) {
                console.log("No emails found.");
                return { mails: [] };
            }
            const allMailDetails = [];
            for (const messageMeta of response.data.messages) {
                const msgId = messageMeta.id;
                const message = await gmail.users.messages.get({
                    userId: "me",
                    id: msgId,
                    format: "full",
                });
                console.log(msgId);
                const data = message.data;
                const redisService = new redis_1.RedisService();
                const mails = await redisService.getMails();
                if (mails.includes(data.id)) {
                    continue;
                }
                console.log(data);
                const payload = data.payload;
                const getHeader = (name) => payload?.headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || null;
                const fromHeader = getHeader("From");
                const subjectHeader = getHeader("Subject");
                const fromNormalized = normalizeEmailFromHeader(fromHeader);
                const senderDomain = fromNormalized
                    ? fromNormalized.split("@")[1]
                    : null;
                const isWhitelisted = isWhitelistedSender(fromHeader, whiteListMails);
                if (isWhitelisted) {
                    console.log(`Skipped whitelisted sender: ${fromHeader}`);
                    continue;
                }
                const textBody = this.extractTextBody(payload);
                if (!textBody || textBody.trim().length === 0) {
                    console.log(`No plain text body for message ${msgId}, skipping.`);
                    continue;
                }
                const links = this.extractLinks(textBody);
                const mailDetails = {
                    id: data.id,
                    threadId: data.threadId,
                    historyId: data.historyId || null,
                    labelIds: data.labelIds || null,
                    snippet: data.snippet || null,
                    internalDate: data.internalDate
                        ? new Date(parseInt(data.internalDate)).toISOString()
                        : undefined,
                    payloadMimeType: payload?.mimeType || null,
                    from: fromHeader,
                    to: getHeader("To"),
                    cc: getHeader("Cc"),
                    bcc: getHeader("Bcc"),
                    subject: subjectHeader,
                    date: getHeader("Date"),
                    messageId: getHeader("Message-ID"),
                    receivedPath: payload?.headers
                        ?.filter((h) => h.name?.toLowerCase() === "received")
                        .map((h) => h.value || ""),
                    spfResult: getHeader("Received-SPF"),
                    dkimResult: getHeader("Authentication-Results")?.match(/dkim=(\w+)/)?.[1] ||
                        null,
                    dmarcResult: getHeader("Authentication-Results")?.match(/dmarc=(\w+)/)?.[1] ||
                        null,
                    textBody,
                    links,
                    attachments: payload?.parts
                        ? await this.extractAttachments(gmail, msgId, payload.parts)
                        : [],
                };
                redisService.addReadMails(data.id);
                allMailDetails.push(mailDetails);
            }
            console.log(`Fetched ${allMailDetails.length} filtered emails.`);
            return { mails: allMailDetails };
        }
        catch (error) {
            console.error("Error fetching full mails:", error.message);
            if (error instanceof Error && "response" in error) {
                console.error("Response data:", error.response?.data);
            }
            return { mails: [] };
        }
    }
    extractTextBody(part) {
        if (!part)
            return "";
        let result = "";
        const processPart = (p) => {
            if (p.mimeType === "text/plain" && p.body?.data) {
                result += Buffer.from(p.body.data, "base64").toString("utf-8");
            }
            else if (p.parts) {
                p.parts.forEach(processPart);
            }
        };
        processPart(part);
        return result.trim();
    }
    extractLinks(text) {
        const urlRegex = /\bhttps?:\/\/[^\s/$.?#].[^\s)"]*/gi;
        return Array.from(new Set(text.match(urlRegex) || []));
    }
    isWhitelisted(sender, whitelist) {
        if (!sender)
            return false;
        const senderEmail = sender.match(/<(.+)>/)?.[1] || sender.trim();
        const senderDomain = senderEmail.split("@")[1]?.toLowerCase();
        return whitelist.some((item) => {
            if (item.type === "email") {
                return item.value.toLowerCase() === senderEmail.toLowerCase();
            }
            if (item.type === "domain") {
                return item.value.toLowerCase() === senderDomain;
            }
            return false;
        });
    }
    async extractAttachments(gmail, msgId, parts = []) {
        const attachments = [];
        for (const p of parts) {
            if (p.filename && p.body?.attachmentId && p.mimeType && p.body.size) {
                const attachmentData = await gmail.users.messages.attachments.get({
                    userId: "me",
                    messageId: msgId,
                    id: p.body.attachmentId,
                });
                attachments.push({
                    filename: p.filename,
                    mimeType: p.mimeType,
                    size: p.body.size,
                    data: attachmentData.data.data || "",
                });
            }
            if (p.parts) {
                const sub = await this.extractAttachments(gmail, msgId, p.parts);
                attachments.push(...sub);
            }
        }
        return attachments;
    }
}
exports.GoogleApi = GoogleApi;
const DEFAULT_SECURE_DOMAINS = [
    { type: "domain", value: "microsoft.com" },
    { type: "domain", value: "outlook.com" },
    { type: "domain", value: "apple.com" },
    { type: "domain", value: "paypal.com" },
    { type: "domain", value: "github.com" },
    { type: "domain", value: "cloudflare.com" },
    { type: "domain", value: "amazon.com" },
    { type: "email", value: "admin@uber.com" },
];
function buildWhitelist(userWhitelist = []) {
    const merged = [...(userWhitelist || []), ...DEFAULT_SECURE_DOMAINS];
    const map = new Map();
    for (const item of merged) {
        map.set(`${item.type}:${item.value.toLowerCase()}`, {
            type: item.type,
            value: item.value.toLowerCase(),
        });
    }
    return Array.from(map.values());
}
const SYSTEM_SENDER_PATTERNS = [
    /no-?reply/i,
    /\bnoreply\b/i,
    /mailer-daemon/i,
    /postmaster/i,
    /bounce/i,
    /\bauto-?reply\b/i,
    /\bauto-?submitted\b/i,
    /do-?not-?reply/i,
    /donotreply/i,
    /no_reply/i,
    /noreply-/i,
    /list-?/i,
    /admin@uber\.com/i,
];
const SYSTEM_SUBJECT_PATTERNS = [
    /verification code/i,
    /one[\s-]?time code/i,
    /\botp\b/i,
    /magic link/i,
    /one[\s-]?time password/i,
    /\bpassword reset\b/i,
    /\bconfirm your email\b/i,
    /\bconfirm account\b/i,
    /\bemail verification\b/i,
    /\bverify your\b/i,
    /token for/i,
    /sign[- ]?in link/i,
    /\bsecurity code\b/i,
    /account activation/i,
    /do not reply/i,
];
function isAutoSubmitted(headers) {
    if (!headers)
        return false;
    const get = (n) => headers.find((h) => (h.name || "").toLowerCase() === n.toLowerCase())
        ?.value || "";
    const auto = (get("Auto-Submitted") || "").toLowerCase();
    const precedence = (get("Precedence") || "").toLowerCase();
    const listUnsub = !!get("List-Unsubscribe");
    const xAuto = (get("X-Auto-Response-Suppress") || "").toLowerCase();
    if (auto && auto !== "no")
        return true;
    if (precedence &&
        (precedence.includes("bulk") ||
            precedence.includes("list") ||
            precedence.includes("junk")))
        return true;
    if (listUnsub)
        return true;
    if (xAuto && xAuto !== "")
        return true;
    return false;
}
function normalizeEmailFromHeader(headerValue) {
    if (!headerValue)
        return null;
    const m = headerValue.match(/<([^>]+)>/);
    const email = (m && m[1]) || headerValue;
    return email.trim().toLowerCase();
}
function isSystemSender(senderHeader, headers) {
    const raw = senderHeader || "";
    const normalized = normalizeEmailFromHeader(raw) || raw.toLowerCase();
    if (SYSTEM_SENDER_PATTERNS.some((rx) => rx.test(raw)))
        return true;
    if (SYSTEM_SENDER_PATTERNS.some((rx) => rx.test(normalized)))
        return true;
    if (isAutoSubmitted(headers))
        return true;
    return false;
}
function isSystemSubject(subject) {
    if (!subject)
        return false;
    return SYSTEM_SUBJECT_PATTERNS.some((rx) => rx.test(subject));
}
function normalizeEmail(email) {
    if (!email)
        return null;
    // extract between <...> if present, otherwise return trimmed value
    const m = email.match(/<([^>]+)>/);
    const raw = (m ? m[1] : email).trim().toLowerCase();
    return raw || null;
}
function extractDomain(email) {
    if (!email)
        return null;
    const parts = email.split("@");
    return parts.length === 2 ? parts[1].toLowerCase() : null;
}
function isWhitelistedSender(fromHeader, whitelist) {
    const fromEmail = normalizeEmail(fromHeader);
    const fromDomain = extractDomain(fromEmail);
    // debug logs (optional)
    // console.log({ fromHeader, fromEmail, fromDomain, whitelist });
    if (!fromEmail)
        return false;
    for (const item of whitelist) {
        const value = item.value.trim().toLowerCase();
        if (item.type === "email") {
            if (fromEmail === value)
                return true;
            continue;
        }
        if (item.type === "domain") {
            // exact domain match
            if (fromDomain === value)
                return true;
            // allow subdomain match: e.g. fromDomain = "sub.example.com" and value = "example.com"
            // if you DON'T want subdomain matching, remove this block.
            if (fromDomain &&
                (fromDomain === value || fromDomain.endsWith("." + value))) {
                return true;
            }
        }
    }
    return false;
}
