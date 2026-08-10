import { Schema, model, Document } from "mongoose";

export interface LinkAnalysis {
  url: string;
  verdict: "clean" | "suspicious" | "phishing" | "PHISH";
  score: number;
  notes: string[];
}

export interface Classification {
  overall: "LEGIT" | "SCAM" | "SPAM" | "SUSPICIOUS";
  scamProbability: number;
  spamProbability: number;
  isScam: boolean;
  isSpam: boolean;
}

export interface Explanation {
  short: string;
  detailed: string;
  reasons: string[];
}

export interface EmailMeta {
  from?: string;
  to?: string;
  subject?: string;
  date?: Date;
  messageId?: string;
}

export interface EmailAnalysisDoc extends Document {
  userEmial: string;
  gmailMessageId: string;
  classification: Classification;
  explanation: Explanation;
  linkAnalysis: LinkAnalysis[];
  suggestedActions: string[];
  meta: {
    aiModel: string;
    analyzedAt: Date;
  };
  emailMeta: EmailMeta;
  createdAt: Date;
  updatedAt: Date;
}

const EmailAnalysisSchema = new Schema<EmailAnalysisDoc>(
  {
    userEmial: {
      type: String,
      required: true,
    },
    gmailMessageId: { type: String, required: true, unique: true },
    classification: {
      overall: {
        type: String,
        enum: ["LEGIT", "SCAM", "SPAM", "SUSPICIOUS"],
        required: true,
      },
      scamProbability: Number,
      spamProbability: Number,
      isScam: Boolean,
      isSpam: Boolean,
    },
    explanation: {
      short: String,
      detailed: String,
      reasons: [String],
    },
    linkAnalysis: [
      {
        url: String,
        verdict: { type: String },
        score: Number,
        notes: [String],
      },
    ],
    suggestedActions: [String],
    meta: {
      aiModel: String,
      analyzedAt: Date,
    },
    emailMeta: {
      from: String,
      to: String,
      subject: String,
      date: Date,
      messageId: String,
    },
  },
  { timestamps: true }
);

export const EmailAnalysis = model<EmailAnalysisDoc>(
  "EmailAnalysis",
  EmailAnalysisSchema
);
