"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listenToEmail = void 0;
const node_path_1 = __importDefault(require("node:path"));
const config_1 = require("../../config");
const pubsub_1 = require("@google-cloud/pubsub");
const models_1 = require("../../models");
const GoogleConnectionModel_1 = require("../../models/GoogleConnectionModel");
const google_1 = require("../../utils/google");
const web_scraper_1 = require("../scrappers/email-scraper/web-scraper");
const openai_1 = require("../ai/openai");
const resend_1 = require("../../utils/resend");
const buildAlertEmailTemplate_1 = require("../../utils/buildAlertEmailTemplate");
const emailnalysis_1 = require("../../models/emailnalysis");
const keyPath = node_path_1.default.join(__dirname, "../../keys/xshiled-21b80dac8be6.json");
const pubSubClient = new pubsub_1.PubSub({
    projectId: config_1.ENV.GCP_PROJECT_ID,
    keyFilename: keyPath,
});
const listenToEmail = () => {
    try {
        const subscriptionName = "projects/xshield-504612/subscriptions/gmail-notifications-sub";
        const subscription = pubSubClient.subscription(subscriptionName);
        subscription.on("message", async (message) => {
            try {
                const rawData = message.data.toString();
                console.log(`Received Gmail push notification: ${rawData}`);
                const payload = JSON.parse(rawData);
                const { emailAddress, historyId } = payload;
                if (!emailAddress || !historyId) {
                    console.warn(" Missing emailAddress or historyId in payload");
                    message.ack();
                    return;
                }
                console.log(` Processing Gmail notification for ${emailAddress}, historyId: ${historyId}`);
                const userDetails = await models_1.AuthModel.findOne({
                    email: emailAddress,
                }).select("WhitelistItem");
                const userwhitelist = userDetails?.WhitelistItem;
                const gConnection = await GoogleConnectionModel_1.GoogleConnectionModel.findOne({
                    googleEmail: emailAddress,
                }).select("refreshTokenEnc iv authTag dekEnc refreshToken");
                if (!gConnection) {
                    console.error(` No Google connection found for ${emailAddress}`);
                    message.ack();
                    return;
                }
                const googleApi = new google_1.GoogleApi();
                const refreshToken = gConnection.refreshToken;
                console.log(refreshToken);
                googleApi.setRefreshToken(refreshToken);
                const whiteListMails = [...(userwhitelist || [])];
                const { mails } = await googleApi.getFullMails(whiteListMails);
                console.log(mails);
                let scrapedLinks;
                mails.forEach(async (mail) => {
                    console.log(mail.links);
                    if (mail.links[0]) {
                        const res = await (0, web_scraper_1.scrapeAll)(mail.links[0]);
                        scrapedLinks = res;
                    }
                    const result = await (0, openai_1.analyzeMailWithOpenAIEnhanced)(mail, scrapedLinks);
                    console.log(result);
                    const labels = ["Scaned"];
                    if (result.scamProbability > 50 || result.spamProbability > 50) {
                        if (result.scamProbability > 50 || result.spamProbability > 50) {
                            labels.push(result.overallClassification);
                            const res = await models_1.AuthModel.findOne({
                                email: emailAddress,
                            });
                            if (!res) {
                                console.log("no user found");
                                return;
                            }
                            const spaActionType = res.gmail.spamAction?.type;
                            if (spaActionType === "MOVE_TO_SPAM") {
                                await googleApi.addToSpam(mail.id);
                            }
                            else if (spaActionType === "DELETE") {
                                await googleApi.DelectMail(mail.id);
                            }
                            else {
                                const { html, plainText } = (0, buildAlertEmailTemplate_1.buildAlertEmailTemplate)({
                                    id: result.gmailMessageId,
                                    from: mail.from,
                                    subject: mail.subject,
                                    to: emailAddress,
                                }, {
                                    scamProbability: result.scamProbability,
                                    spamProbability: result.spamProbability,
                                    short: result.shortExplanation,
                                    suggestedActions: result.suggestedActions || [],
                                });
                                await resend_1.MailerUtil.sendAlert({
                                    subject: `⚠️ Suspicious Email — ${mail.subject}`,
                                    message: result.shortExplanation,
                                    html,
                                    to: mail.to || "security@yourdomain.com",
                                    gmailMessageId: mail.id,
                                    plainTextOverride: plainText,
                                });
                            }
                            await emailnalysis_1.EmailAnalysis.create({
                                userEmial: emailAddress,
                                gmailMessageId: result.gmailMessageId,
                                classification: {
                                    overall: result.overallClassification,
                                    scamProbability: result.scamProbability,
                                    spamProbability: result.spamProbability,
                                    isScam: result.isScam,
                                    isSpam: result.isSpam,
                                },
                                explanation: {
                                    short: result.shortExplanation,
                                    detailed: result.detailedExplanation,
                                    reasons: result.reasons || [],
                                },
                                linkAnalysis: result.linkAnalysis?.map((link) => ({
                                    url: link.url,
                                    verdict: link.verdict,
                                    score: link.score,
                                    notes: link.notes || [],
                                })) || [],
                                suggestedActions: result.suggestedActions || [],
                                meta: {
                                    aiModel: result.aiModel,
                                    analyzedAt: result.analyzedAt
                                        ? new Date(result.analyzedAt)
                                        : new Date(),
                                },
                                emailMeta: {
                                    from: mail.from,
                                    to: mail.to,
                                    subject: mail.subject,
                                    date: mail.date ? new Date(mail.date) : new Date(),
                                    messageId: mail.id,
                                },
                            });
                        }
                    }
                    await googleApi.addLabelToMail(result.gmailMessageId, labels);
                });
                message.ack();
            }
            catch (err) {
                console.error(" Error processing Gmail push notification:", err);
            }
        });
        subscription.on("error", (err) => {
            console.error("Pub/Sub subscription error:", err);
        });
        console.log(` Listening for Gmail push notifications on ${subscriptionName}`);
    }
    catch (err) {
        console.error(" Failed to initialize Gmail listener:", err);
    }
};
exports.listenToEmail = listenToEmail;
