"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailAnalysisById = exports.listEmailAnalysis = exports.clearWhitelist = exports.getWhitelistItems = exports.removeWhitelistItem = exports.addWhitelistItem = void 0;
const utils_1 = require("../utils");
const models_1 = require("../models");
const emailnalysis_1 = require("../models/emailnalysis");
exports.addWhitelistItem = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    const { type, value } = req.body;
    if (!userId)
        throw new utils_1.ApiError(401, "Unauthorized");
    if (!type || !value)
        throw new utils_1.ApiError(400, "Type and value are required");
    const updatedUser = await models_1.AuthModel.findOneAndUpdate({ userId }, { $push: { WhitelistItem: { type, value } } }, { new: true });
    if (!updatedUser)
        throw new utils_1.ApiError(404, "User not found");
    return res
        .status(200)
        .json(new utils_1.ApiResponse(200, updatedUser.WhitelistItem || [], "Whitelist item added"));
});
exports.removeWhitelistItem = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    const { value } = req.body;
    if (!userId)
        throw new utils_1.ApiError(401, "Unauthorized");
    if (!value)
        throw new utils_1.ApiError(400, "Value is required");
    const updatedUser = await models_1.AuthModel.findOneAndUpdate({ userId }, { $pull: { WhitelistItem: { value } } }, { new: true });
    if (!updatedUser)
        throw new utils_1.ApiError(404, "User not found");
    return res
        .status(200)
        .json(new utils_1.ApiResponse(200, updatedUser.WhitelistItem || [], "Whitelist item removed"));
});
exports.getWhitelistItems = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    if (!userId)
        throw new utils_1.ApiError(401, "Unauthorized");
    const user = await models_1.AuthModel.findOne({ userId }).select("WhitelistItem");
    if (!user)
        throw new utils_1.ApiError(404, "User not found");
    return res
        .status(200)
        .json(new utils_1.ApiResponse(200, user.WhitelistItem || [], "Whitelist fetched successfully"));
});
exports.clearWhitelist = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    if (!userId)
        throw new utils_1.ApiError(401, "Unauthorized");
    const updatedUser = await models_1.AuthModel.findOneAndUpdate({ userId }, { $set: { WhitelistItem: [] } }, { new: true });
    if (!updatedUser)
        throw new utils_1.ApiError(404, "User not found");
    return res
        .status(200)
        .json(new utils_1.ApiResponse(200, updatedUser.WhitelistItem || [], "Whitelist cleared"));
});
exports.listEmailAnalysis = (0, utils_1.asyncHandler)(async (req, res) => {
    const { email } = req.user;
    if (!email)
        throw new utils_1.ApiError(401, "Unauthorized");
    const result = await emailnalysis_1.EmailAnalysis.find({
        userEmial: email,
    });
    if (!result || result.length === 0) {
        return res
            .status(404)
            .json(new utils_1.ApiResponse(404, [], "No email analyses found"));
    }
    return res.status(200).json(new utils_1.ApiResponse(200, {
        emails: result,
    }, "Email analyses retrieved successfully"));
});
exports.EmailAnalysisById = (0, utils_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    if (!id)
        throw new utils_1.ApiError(401, "id is required");
    const result = await emailnalysis_1.EmailAnalysis.findOne({ gmailMessageId: id }).sort({
        _id: 1,
    }); // newest first
    if (!result) {
        return res
            .status(404)
            .json(new utils_1.ApiResponse(404, [], "No email analyses found"));
    }
    return res.status(200).json(new utils_1.ApiResponse(200, {
        emails: result,
    }, "Email analyses retrieved successfully"));
});
