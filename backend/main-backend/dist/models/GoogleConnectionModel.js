"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleConnectionModel = void 0;
const mongoose_1 = require("mongoose");
const googleConnectionSchema = new mongoose_1.Schema({
    userId: { type: String, required: true, index: true },
    service: { type: String, enum: ["gmail", "contacts"], required: true },
    googleId: { type: String, required: true },
    googleEmail: { type: String, required: true },
    scope: [{ type: String }],
    // AES-256-GCM fields
    refreshTokenEnc: { type: String, required: true }, // ciphertext
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    // DEK field (can be encrypted with master key)
    dekEnc: { type: String },
    tokenType: { type: String },
    expiryDate: { type: Date },
    isConnected: { type: Boolean, default: true },
    connectedAt: { type: Date, default: Date.now },
    refreshToken: {
        type: String
    }
}, { timestamps: true });
exports.GoogleConnectionModel = (0, mongoose_1.model)("GoogleConnection", googleConnectionSchema);
