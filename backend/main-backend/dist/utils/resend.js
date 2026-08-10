"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailerUtil = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_1 = require("../config/env");
class MailerUtil {
    static getTransporter() {
        if (!this.transporter) {
            if (!env_1.ENV.SMTP_HOST || !env_1.ENV.SMTP_USER || !env_1.ENV.SMTP_PASS) {
                throw new Error("Missing SMTP configuration in environment variables");
            }
            this.transporter = nodemailer_1.default.createTransport({
                service: "gmail",
                auth: {
                    user: "xshieldtest1@gmail.com",
                    pass: "xmvg uiox tess kkms",
                },
            });
        }
        return this.transporter;
    }
    static async sendAlert({ subject, message, html, to, gmailMessageId, plainTextOverride, }) {
        const transporter = this.getTransporter();
        if (!to)
            throw new Error("Missing alert recipient email (to)");
        const gmailLink = gmailMessageId
            ? `https://mail.google.com/mail/u/0/#inbox/${gmailMessageId}`
            : null;
        const finalHtml = html ??
            `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color:#222;">
        <h2 style="color: #d9534f; margin-bottom: 8px;">🚨 Alert Notification</h2>
        <p style="margin: 0 0 12px;">${message}</p>
        ${gmailLink
                ? `
          <div style="margin-top: 20px; padding: 12px; border-left: 3px solid #4285f4; background: #f9f9f9;">
            <p style="margin: 0 0 6px; font-weight: bold;">📩 View the related email:</p>
            <a href="${gmailLink}" target="_blank"
              style="display:inline-block; text-decoration:none; background:#4285f4; color:white; padding:8px 14px; border-radius:6px; font-weight:500;">
              Open in Gmail
            </a>
          </div>`
                : ""}
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #ddd;" />
        <small style="color:#888">Sent automatically from <strong>Shield Alert System</strong>.</small>
      </div>
    `;
        const plainText = plainTextOverride ??
            `A potentially risky email was detected.

Sender: {{MAIL_FROM}}
Subject: {{MAIL_SUBJECT}}

Scam Probability: {{SCAM_PROB}}%
Spam Probability: {{SPAM_PROB}}%
Short Summary: ${message}

Suggested Actions:
- (See suggestions in the app)

Stay cautious,
Shield AI
`.trim();
        try {
            await transporter.sendMail({
                from: this.FROM_EMAIL,
                to,
                subject,
                text: plainText,
                html: finalHtml,
            });
            console.log(`✅ Alert email sent to ${to}`);
        }
        catch (error) {
            console.error("❌ Failed to send alert email:", error?.message ?? error);
            throw new Error("Alert email failed to send");
        }
    }
    static async sendErrorAlert(errorMessage, to) {
        await this.sendAlert({
            subject: "🚨 CRITICAL ERROR in Shield System",
            message: errorMessage,
            to,
        });
    }
    static async sendWarningAlert(warningMessage, to) {
        await this.sendAlert({
            subject: "⚠️ Warning Notification",
            message: warningMessage,
            to,
        });
    }
    static async sendInfoAlert(infoMessage, to) {
        await this.sendAlert({
            subject: "ℹ️ Info Update",
            message: infoMessage,
            to,
        });
    }
}
exports.MailerUtil = MailerUtil;
MailerUtil.FROM_EMAIL = "xshieldtest1@gmail.com";
