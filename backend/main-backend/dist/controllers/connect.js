"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentUser = exports.disconnectGoogle = exports.handleGoogleCallback = exports.GoogleConnectInit = void 0;
const utils_1 = require("../utils");
const google_1 = require("../utils/google");
const others_1 = require("../utils/others");
const GoogleConnectionModel_1 = require("../models/GoogleConnectionModel");
const models_1 = require("../models");
const crypto = __importStar(require("crypto"));
const config_1 = require("../config");
exports.GoogleConnectInit = (0, utils_1.asyncHandler)(async (req, res) => {
    const { service } = req.query;
    if (!service) {
        throw new utils_1.ApiError(400, "Missing 'service' query param");
    }
    const scopeMap = {
        gmail: [
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.modify",
            "https://www.googleapis.com/auth/gmail.labels",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile",
        ],
        contacts: [
            "https://www.googleapis.com/auth/contacts.readonly",
            "https://www.googleapis.com/auth/userinfo.email",
        ],
    };
    const selectedScopes = scopeMap[service];
    if (!selectedScopes) {
        throw new utils_1.ApiError(400, `Invalid service name: ${service}`);
    }
    const googleApi = new google_1.GoogleApi();
    const authUrl = googleApi.getAuthUrl(selectedScopes);
    if (!authUrl) {
        throw new utils_1.ApiError(500, "Failed to generate Google OAuth URL");
    }
    return res
        .status(200)
        .json(new utils_1.ApiResponse(200, { authUrl, service }, `Redirect to Google OAuth for ${service}`));
});
const handleGoogleCallback = async (req, res, next) => {
    try {
        const { code } = req.query;
        const { userId } = req.user;
        if (!userId)
            throw new utils_1.ApiError(400, "User ID missing from request context.");
        if (!code || typeof code !== "string")
            throw new utils_1.ApiError(400, "Authorization code is missing or invalid.");
        const googleApi = new google_1.GoogleApi();
        const tokens = await googleApi.getTokens(code);
        if (!tokens.refresh_token)
            throw new utils_1.ApiError(400, "No refresh token returned from Google.");
        const profile = await googleApi.getUserInfo();
        if (!profile?.email || !profile?.id)
            throw new utils_1.ApiError(400, "Failed to retrieve user profile from Google.");
        const dek = (0, others_1.generateDEK)();
        const encrypted = (0, others_1.encryptWithDEK)(dek, tokens.refresh_token);
        const masterKey = Buffer.from(config_1.ENV.MASTER_KEY, "base64");
        if (masterKey.length !== 32)
            throw new utils_1.ApiError(500, "MASTER_KEY must be 32 bytes base64-encoded");
        const dekIv = crypto.randomBytes(12);
        const dekCipher = crypto.createCipheriv("aes-256-gcm", masterKey, dekIv);
        const dekCiphertext = Buffer.concat([
            dekCipher.update(dek),
            dekCipher.final(),
        ]);
        const dekAuthTag = dekCipher.getAuthTag();
        const encryptedDek = {
            ciphertext: dekCiphertext.toString("base64"),
            iv: dekIv.toString("base64"),
            authTag: dekAuthTag.toString("base64"),
        };
        await GoogleConnectionModel_1.GoogleConnectionModel.findOneAndUpdate({ userId, service: "gmail", googleEmail: profile.email }, {
            userId,
            service: "gmail",
            googleId: profile.id,
            googleEmail: profile.email,
            scope: tokens.scope?.split(" ") || [],
            refreshTokenEnc: encrypted.ciphertext,
            iv: encrypted.iv,
            authTag: encrypted.authTag,
            dekEnc: JSON.stringify(encryptedDek),
            tokenType: tokens.token_type,
            expiryDate: tokens.expiry_date
                ? new Date(tokens.expiry_date)
                : undefined,
            isConnected: true,
            connectedAt: new Date(),
            refreshToken: tokens.refresh_token,
        }, { upsert: true, new: true });
        console.log(userId);
        const updatedUser = await models_1.AuthModel.findOneAndUpdate({ userId }, { $addToSet: { services: { name: "gmail", isConnected: true } } }, { new: true });
        if (!updatedUser) {
            console.log(updatedUser);
            throw new utils_1.ApiError(400, "Failed to update user record in DB.");
        }
        const redisService = new utils_1.RedisService();
        await redisService.DeleteUserDetails(userId);
        const watchResponse = await googleApi.watchMails();
        console.log("Gmail watch registered:", watchResponse);
        res.redirect("http://localhost:5173/secure");
    }
    catch (err) {
        console.error("Error in Google OAuth callback:", err);
        next(err);
    }
};
exports.handleGoogleCallback = handleGoogleCallback;
const disconnectGoogle = async (req, res, next) => {
    try {
        const { userId } = req.user;
        if (!userId) {
            throw new utils_1.ApiError(400, "User ID missing from request context.");
        }
        const connection = await GoogleConnectionModel_1.GoogleConnectionModel.findOne({
            userId,
            service: "gmail",
        });
        if (!connection) {
            throw new utils_1.ApiError(404, "No active Gmail connection found for this user.");
        }
        try {
            const googleApi = new google_1.GoogleApi();
            const stopResponse = await googleApi.stopWatch();
            console.log("Gmail watch stopped:", stopResponse);
        }
        catch (err) {
            console.warn("Warning: Failed to stop Gmail watch, continuing cleanup.");
        }
        await GoogleConnectionModel_1.GoogleConnectionModel.deleteOne({
            userId,
            service: "gmail",
        });
        console.log(`Removed Gmail connection for user: ${userId}`);
        await models_1.AuthModel.updateOne({ userId }, { $pull: { services: { name: "gmail" } } });
        const redisService = new utils_1.RedisService();
        await redisService.DeleteUserDetails(userId);
        res.status(200).json({
            message: "Gmail disconnected successfully.",
        });
    }
    catch (err) {
        console.error("Error in Gmail disconnect:", err);
        next(err);
    }
};
exports.disconnectGoogle = disconnectGoogle;
exports.getCurrentUser = (0, utils_1.asyncHandler)(async (req, res) => {
    const redisService = new utils_1.RedisService();
    const { userId } = req.user;
    const details = await redisService.getUserDetails(userId);
    console.log(exports.getCurrentUser);
    if (!details) {
        throw new utils_1.ApiError(404, "User not found");
    }
    return res.json(new utils_1.ApiResponse(200, details));
});
