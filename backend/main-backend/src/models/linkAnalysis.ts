import { Schema, model } from "mongoose";

interface Marketplace {
  productLink: string;
  title: string;
  price: number;
  similarity: string;
}

interface AIAnalysis {
  isValid: boolean;
  score: number;
  confidence: string;
  reasoning: string;
  redFlags: string[];
  recommendations: string[];
}

interface ProductData {
    userId:string
  original: { url: string; title: string; price: number };
  marketplaces: {
    amazon: Marketplace;
    flipkart: Marketplace;
  };
  comparison: { priceDifference: string };
  aiAnalysis: AIAnalysis;
}

const MarketplaceSchema = new Schema<Marketplace>(
  {
    productLink: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    similarity: { type: String, required: true },
  },
  { _id: false }
);

const AIAnalysisSchema = new Schema<AIAnalysis>(
  {
    isValid: { type: Boolean, required: true },
    score: { type: Number, required: true },
    confidence: { type: String, required: true },
    reasoning: { type: String, required: true },
    redFlags: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
  },
  { _id: false }
);

const LinkAnalysisSchema = new Schema<ProductData>(
  {
    userId:{
            type:String,
            required:true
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
  },
  { timestamps: true }
);

export const LinkAnalysisModel = model<ProductData>(
  "LinkAnalysis",
  LinkAnalysisSchema
);
