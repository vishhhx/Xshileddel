"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENV = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.ENV = {
    PORT: process.env.PORT || "5000",
    REDIS_URL: process.env.REDIS_URL,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
    MONGODB_URL: process.env.MONGODB_URL,
    GCP_PROJECT_ID: process.env.GCP_PROJECT_ID,
    PUBSUB_SUBSCRIPTION: process.env.PUBSUB_SUBSCRIPTION,
    PUBSUB_TOPIC: process.env.PUBSUB_TOPIC,
    MASTER_KEY: process.env.MASTER_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    SMTP_PASS: process.env.SMTP_USER,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_HOST: process.env.SMTP_HOST,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY
};
