import path from "node:path";
import { ENV } from "../../config";
import { PubSub, Message } from "@google-cloud/pubsub";
import { AuthModel } from "../../models";
import { GoogleConnectionModel } from "../../models/GoogleConnectionModel";
import { GoogleApi } from "../../utils/google";
import { MailDetails, sraping, WhitelistItem } from "../../types";
import { scrapeAll } from "../scrappers/email-scraper/web-scraper";
import { analyzeMailWithOpenAIEnhanced } from "../ai/openai";
import { MailerUtil } from "../../utils/resend";
import { buildAlertEmailTemplate } from "../../utils/buildAlertEmailTemplate";
import { EmailAnalysis } from "../../models/emailnalysis";
const keyPath = path.join(__dirname, "../../keys/xshiled-21b80dac8be6.json");
const pubSubClient = new PubSub({
  projectId: ENV.GCP_PROJECT_ID,
  keyFilename: keyPath,
});
interface GmailPushNotificationPayload {
  emailAddress: string;
  historyId: string;
}

export const listenToEmail = (): void => {
  try {
    const subscriptionName =
      "projects/xshield-504612/subscriptions/gmail-notifications-sub";
    const subscription = pubSubClient.subscription(subscriptionName);
    subscription.on("message", async (message: Message) => {
      try {
        const rawData = message.data.toString();
        console.log(`Received Gmail push notification: ${rawData}`);
        const payload: GmailPushNotificationPayload = JSON.parse(rawData);
        const { emailAddress, historyId } = payload;
        if (!emailAddress || !historyId) {
          console.warn(" Missing emailAddress or historyId in payload");
          message.ack();
          return;
        }
        console.log(
          ` Processing Gmail notification for ${emailAddress}, historyId: ${historyId}`,
        );
        const userDetails = await AuthModel.findOne({
          email: emailAddress,
        }).select("WhitelistItem");
        const userwhitelist = userDetails?.WhitelistItem;
        const gConnection = await GoogleConnectionModel.findOne({
          googleEmail: emailAddress,
        }).select("refreshTokenEnc iv authTag dekEnc refreshToken");
        if (!gConnection) {
          console.error(` No Google connection found for ${emailAddress}`);
          message.ack();
          return;
        }
        const googleApi = new GoogleApi();
        const refreshToken = gConnection.refreshToken;
        console.log(refreshToken);
        googleApi.setRefreshToken(refreshToken);
        const whiteListMails: WhitelistItem[] = [...(userwhitelist || [])];

        const { mails } = await googleApi.getFullMails(whiteListMails);
        console.log(mails);
        let scrapedLinks: sraping;
        mails.forEach(async (mail) => {
          console.log(mail.links);
          if (mail.links[0]) {
            const res: sraping = await scrapeAll(mail.links[0]);
            scrapedLinks = res;
          }
          const result = await analyzeMailWithOpenAIEnhanced(
            mail,
            scrapedLinks,
          );
          console.log(result);

          type Label =
            | "SCAM"
            | "PHISH"
            | "SPAM"
            | "LEGIT"
            | "SUSPICIOUS"
            | "Scaned";
          const labels: Label[] = ["Scaned"];

          const isFlagged =
            result.scamProbability > 50 || result.spamProbability > 50;

          if (isFlagged) {
            labels.push(result.overallClassification);

            const userAuth = await AuthModel.findOne({ email: emailAddress });

            if (!userAuth) {
              console.log("no user found");
            } else {
              const spaActionType = userAuth.gmail.spamAction?.type;

              if (spaActionType === "MOVE_TO_SPAM") {
                await googleApi.addToSpam(mail.id);
              } else if (spaActionType === "DELETE") {
                await googleApi.DelectMail(mail.id);
              } else {
                const { html, plainText } = buildAlertEmailTemplate(
                  {
                    id: result.gmailMessageId,
                    from: mail.from!,
                    subject: mail.subject!,
                    to: emailAddress!,
                  },
                  {
                    scamProbability: result.scamProbability,
                    spamProbability: result.spamProbability,
                    short: result.shortExplanation,
                    suggestedActions: result.suggestedActions || [],
                  },
                );

                await MailerUtil.sendAlert({
                  subject: `⚠️ Suspicious Email — ${mail.subject}`,
                  message: result.shortExplanation,
                  html,
                  to: mail.to || "security@yourdomain.com",
                  gmailMessageId: mail.id,
                  plainTextOverride: plainText,
                });
              }
            }
          }

  
          await EmailAnalysis.create({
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

            linkAnalysis:
              result.linkAnalysis?.map((link: any) => ({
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

          await googleApi.addLabelToMail(result.gmailMessageId, labels);
        });

        message.ack();
      } catch (err) {
        console.error(" Error processing Gmail push notification:", err);
      }
    });

    subscription.on("error", (err) => {
      console.error("Pub/Sub subscription error:", err);
    });

    console.log(
      ` Listening for Gmail push notifications on ${subscriptionName}`,
    );
  } catch (err) {
    console.error(" Failed to initialize Gmail listener:", err);
  }
};
