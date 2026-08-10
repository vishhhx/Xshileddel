"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailAnalysis = void 0;
const mongoose_1 = require("mongoose");
const EmailAnalysisSchema = new mongoose_1.Schema({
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
}, { timestamps: true });
exports.EmailAnalysis = (0, mongoose_1.model)("EmailAnalysis", EmailAnalysisSchema);
