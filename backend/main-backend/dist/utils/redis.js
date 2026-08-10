"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const config_1 = require("../config");
const db_1 = require("../services/db");
class RedisService {
    constructor() {
        this.defaultExpiration = 5000;
        this.client = (0, config_1.getClient)();
    }
    async addUserSocket(userId, socketId) {
        try {
            await this.client.sAdd(`socket:${userId}`, socketId);
        }
        catch (error) {
            throw new Error(`Error adding socket for user ${userId}: ${error}`);
        }
    }
    async getUserSockets(userId) {
        try {
            return await this.client.sMembers(`socket:${userId}`);
        }
        catch (error) {
            throw new Error(`Error getting sockets for user ${userId}: ${error}`);
        }
    }
    async removeUserSocket(userId, socketId) {
        try {
            await this.client.sRem(`socket:${userId}`, socketId);
        }
        catch (error) {
            throw new Error(`Error removing socket for user ${userId}: ${error}`);
        }
    }
    async setRefreshToken(userId, refreshToken) {
        try {
            await this.client.del(`refreshToken:${userId}`);
            await this.client.set(`refreshToken:${userId}`, refreshToken);
        }
        catch (error) {
            throw new Error(`Error setting refresh token for user ${userId}: ${error}`);
        }
    }
    async getRefreshToken(userId) {
        try {
            return await this.client.get(`refreshToken:${userId}`);
        }
        catch (error) {
            throw new Error(`Error getting refresh token for user ${userId}: ${error}`);
        }
    }
    async setUserDetails(userId, data, expirationSeconds = this.defaultExpiration) {
        try {
            await this.client.set(`userDetails:${userId}`, JSON.stringify(data), {
                expiration: {
                    type: "EX",
                    value: this.defaultExpiration,
                },
            });
        }
        catch (error) {
            throw new Error(`Error setting user details for ${userId}: ${error}`);
        }
    }
    async DeleteUserDetails(userId) {
        try {
            await this.client.del(`userDetails:${userId}`);
        }
        catch (error) {
            throw new Error(`Error setting user details for ${userId}: ${error}`);
        }
    }
    async addReadMails(mailId) {
        try {
            const res = await this.client.get("readmails");
            const parsedMails = res ? JSON.parse(res) : [];
            if (!parsedMails.includes(mailId)) {
                parsedMails.push(mailId);
                await this.client.set("readmails", JSON.stringify(parsedMails));
            }
        }
        catch (error) {
            console.error("Error adding read mail:", error);
        }
    }
    async getMails() {
        try {
            const res = await this.client.get("readmails");
            return res ? JSON.parse(res) : [];
        }
        catch (error) {
            console.error("Error fetching read mails:", error);
            return [];
        }
    }
    async clearMails() {
        try {
            await this.client.del("readmails");
        }
        catch (error) {
            console.error("Error clearing read mails:", error);
        }
    }
    async getUserDetails(userId) {
        try {
            const user = `userDetails:${userId}`;
            const cached = await this.client.get(user);
            if (cached) {
                return JSON.parse(cached);
            }
            const userFromDb = await (0, db_1.getUserById)(userId);
            if (!userFromDb)
                return null;
            const userDetails = {
                userId: userFromDb.userId,
                name: userFromDb.name,
                email: userFromDb.email,
                avatarUrl: userFromDb.avatarUrl,
                services: userFromDb.services,
                gmail: userFromDb.gmail ?? {
                    spamAction: {
                        description: "casual workflow",
                        type: "NONE",
                    },
                },
            };
            console.log(userDetails);
            await this.setUserDetails(userId, userDetails);
            return userDetails;
        }
        catch (error) {
            throw new Error(`Error getting user details for ${userId}: ${error}`);
        }
    }
}
exports.RedisService = RedisService;
