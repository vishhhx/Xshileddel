"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModel = void 0;
const mongoose_1 = require("mongoose");
const serviceSchema = new mongoose_1.Schema({
    name: {
        type: String,
        enum: ["gmail", "contacts"],
        required: true,
    },
    isConnected: {
        type: Boolean,
        default: false,
    },
}, { _id: false });
const WhitelistItemSchema = new mongoose_1.Schema({
    type: {
        type: String,
        enum: ["domain", "email"],
        required: true,
    },
    value: {
        type: String,
        required: true,
    },
});
const GmailSpamActionSchema = new mongoose_1.Schema({
    type: {
        type: String,
        enum: ["MOVE_TO_SPAM", "DELETE", "NONE"],
        default: "NONE",
    },
    description: {
        type: String,
        default: "casual workflow",
    },
}, { _id: false });
const GmailSettingsSchema = new mongoose_1.Schema({
    spamAction: {
        type: GmailSpamActionSchema,
        default: {
            description: "casual workflow",
            type: "NONE",
        },
    },
}, { _id: false });
const authSchema = new mongoose_1.Schema({
    name: {
        type: String,
        trim: true,
        minlength: [3, "Name must be at least 3 characters long"],
        maxlength: [30, "Name must be at most 30 characters long"],
        lowercase: true,
        index: true,
    },
    email: {
        type: String,
        trim: true,
        unique: true,
        sparse: true,
        index: true,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    avatarUrl: {
        type: String,
        index: true,
        sparse: true,
    },
    userId: {
        type: String,
        required: true,
    },
    services: [serviceSchema],
    WhitelistItem: [WhitelistItemSchema],
    gmail: GmailSettingsSchema,
}, {
    timestamps: true,
});
exports.AuthModel = (0, mongoose_1.model)("Auth", authSchema);
