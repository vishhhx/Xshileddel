"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.issueAuthToken = exports.AuthHelper = void 0;
const env_1 = require("../config/env");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class AuthHelper {
    async verifyUser(token) {
        try {
            if (!env_1.ENV.JWT_SECRET)
                throw new Error("JWT_SECRET is not configured");
            const payload = jsonwebtoken_1.default.verify(token, env_1.ENV.JWT_SECRET);
            if (typeof payload.userId !== "string" || typeof payload.email !== "string") {
                throw new Error("Malformed authentication token");
            }
            return {
                userId: payload.userId,
                email: payload.email,
            };
        }
        catch (error) {
            throw new Error("Invalid or expired token");
        }
    }
}
exports.AuthHelper = AuthHelper;
const issueAuthToken = (payload) => {
    if (!env_1.ENV.JWT_SECRET)
        throw new Error("JWT_SECRET is not configured");
    return jsonwebtoken_1.default.sign(payload, env_1.ENV.JWT_SECRET, { expiresIn: "7d" });
};
exports.issueAuthToken = issueAuthToken;
