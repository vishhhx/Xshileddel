// utils/buildAlertEmailTemplate.ts

interface MailInfo {
  id: string;
  from: string;
  subject: string;
  to?: string;
}

interface ResultInfo {
  scamProbability: number;
  spamProbability: number;
  short: string;
  suggestedActions: string[];
}

export function buildAlertEmailTemplate(mail: MailInfo, result: ResultInfo) {
  // HTML version (for email clients)
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color:#222;">
      <h2 style="color: #d9534f; margin-bottom: 8px;">🚨 Suspicious Email Detected</h2>
      <p style="margin:0 0 12px;">
        A potentially risky email was detected for <strong>${
          mail.to ?? "your account"
        }</strong>.
      </p>

      <div style="padding:12px; border-left:3px solid #f59e0b; background:#fff8e1; border-radius:6px;">
        <p style="margin:0;"><strong>Sender:</strong> ${mail.from}</p>
        <p style="margin:0;"><strong>Subject:</strong> ${mail.subject}</p>
        <p style="margin:0;"><strong>Scam Probability:</strong> ${
          result.scamProbability
        }%</p>
        <p style="margin:0;"><strong>Spam Probability:</strong> ${
          result.spamProbability
        }%</p>
      </div>

      <p style="margin-top:12px;">${result.short}</p>

      ${
        result.suggestedActions?.length
          ? `<div style="margin-top:10px;">
              <strong>Suggested Actions:</strong>
              <ul style="padding-left:18px; margin:6px 0;">
                ${result.suggestedActions.map((a) => `<li>${a}</li>`).join("")}
              </ul>
            </div>`
          : ""
      }

      <div style="margin-top:12px;">
        <a href="https://mail.google.com/mail/u/0/#inbox/${
          mail.id
        }" target="_blank"
          style="display:inline-block; text-decoration:none; background:#4285f4; color:white; padding:8px 12px; border-radius:6px;">
          Open in Gmail
        </a>
      </div>

      <hr style="margin:24px 0; border-top:1px solid #ddd;" />
      <small style="color:#888">Sent by <strong>Shield Alert System</strong></small>
    </div>
  `;

  // Plain text version (for fallback clients)
  const plainText = `A potentially risky email was detected.

Sender: ${mail.from}
Subject: ${mail.subject}

Scam Probability: ${result.scamProbability}%
Spam Probability: ${result.spamProbability}%
Short Summary: ${result.short}

Suggested Actions:
${result.suggestedActions.join("\n")}

Open in Gmail: https://mail.google.com/mail/u/0/#inbox/${mail.id}

Stay cautious,
Shield AI`;

  return { html, plainText };
}
