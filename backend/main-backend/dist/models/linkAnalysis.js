"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LinkAnalysisModel = void 0;
const mongoose_1 = require("mongoose");
const MarketplaceSchema = new mongoose_1.Schema({
    productLink: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    similarity: { type: String, required: true },
}, { _id: false });
const AIAnalysisSchema = new mongoose_1.Schema({
    isValid: { type: Boolean, required: true },
    score: { type: Number, required: true },
    confidence: { type: String, required: true },
    reasoning: { type: String, required: true },
    redFlags: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
}, { _id: false });
const LinkAnalysisSchema = new mongoose_1.Schema({
    userId: {
        type: String,
        required: true
    },
    original: {
        url: { type: String, required: true },
        title: { type: String, required: true },
        price: { type: Number, required: true },
    },
    marketplaces: {
        amazon: { type: MarketplaceSchema, required: true },
        flipkart: { type: MarketplaceSchema, required: true },
    },
    comparison: {
        priceDifference: { type: String, required: true },
    },
    aiAnalysis: { type: AIAnalysisSchema, required: true },
}, { timestamps: true });
exports.LinkAnalysisModel = (0, mongoose_1.model)("LinkAnalysis", LinkAnalysisSchema);
