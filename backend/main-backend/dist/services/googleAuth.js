"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleAuthService = void 0;
const googleapis_1 = require("googleapis");
const env_1 = require("../config/env");
const SCOPES = ["openid", "email", "profile"];
class GoogleAuthService {
    constructor() {
        this.oauth2Client = new googleapis_1.google.auth.OAuth2(env_1.ENV.GOOGLE_CLIENT_ID, env_1.ENV.GOOGLE_CLIENT_SECRET, env_1.ENV.GOOGLE_REDIRECT_URI);
    }
    getAuthorizationUrl(state) {
        return this.oauth2Client.generateAuthUrl({
            access_type: "offline",
            prompt: "consent",
            scope: SCOPES,
            state,
        });
    }
    async getProfile(code) {
        const { tokens } = await this.oauth2Client.getToken(code);
        if (!tokens.access_token)
            throw new Error("Google did not return an access token.");
        this.oauth2Client.setCredentials(tokens);
        const oauth2 = googleapis_1.google.oauth2({ version: "v2", auth: this.oauth2Client });
        const { data } = await oauth2.userinfo.get();
        if (!data.id || !data.email)
            throw new Error("Google did not return a complete profile.");
        return {
            id: data.id,
            email: data.email,
            name: data.name?.trim() || data.email.split("@")[0],
            avatarUrl: data.picture || undefined,
            verified: data.verified_email ?? false,
        };
    }
}
exports.GoogleAuthService = GoogleAuthService;
