"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.googleOAuthCallback = exports.initGoogleOAuth = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const env_1 = require("../config/env");
const db_1 = require("../services/db");
const googleAuth_1 = require("../services/googleAuth");
const utils_1 = require("../utils");
const oauthStateCookie = "google_oauth_state";
const sessionCookie = "__session";
const cookieOptions = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
};
exports.initGoogleOAuth = (0, utils_1.asyncHandler)(async (_req, res) => {
    const state = node_crypto_1.default.randomBytes(32).toString("hex");
    const url = new googleAuth_1.GoogleAuthService().getAuthorizationUrl(state);
    res.cookie(oauthStateCookie, state, { ...cookieOptions, maxAge: 10 * 60 * 1000 });
    return res.status(200).json(new utils_1.ApiResponse(200, url, "Google sign-in initialized"));
});
exports.googleOAuthCallback = (0, utils_1.asyncHandler)(async (req, res) => {
    const code = typeof req.query.code === "string" ? req.query.code : undefined;
    const state = typeof req.query.state === "string" ? req.query.state : undefined;
    const savedState = req.cookies?.[oauthStateCookie];
    res.clearCookie(oauthStateCookie, cookieOptions);
    if (!code || !state || !savedState || state !== savedState) {
        throw new utils_1.ApiError(400, "Google sign-in request is invalid or expired.");
    }
    const profile = await new googleAuth_1.GoogleAuthService().getProfile(code);
    if (!profile.verified)
        throw new utils_1.ApiError(403, "Your Google email must be verified.");
    let user = await (0, db_1.getUserViaEmail)(profile.email);
    if (!user) {
        user = await (0, db_1.createAccount)({
            userId: profile.id,
            email: profile.email,
            name: profile.name.slice(0, 30),
            avatarUrl: profile.avatarUrl,
            services: [],
        });
    }
    const token = (0, utils_1.issueAuthToken)({ userId: user.userId, email: user.email });
    res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
    return res.redirect(`${env_1.ENV.FRONTEND_URL}/auth/success`);
});
exports.logout = (0, utils_1.asyncHandler)(async (_req, res) => {
    res.clearCookie(sessionCookie, cookieOptions);
    return res.status(200).json(new utils_1.ApiResponse(200, null, "Logged out"));
});
