"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSpamAction = void 0;
const utils_1 = require("../utils");
const models_1 = require("../models");
exports.updateSpamAction = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    const { spamAction } = req.body;
    if (!userId)
        throw new utils_1.ApiError(400, "User ID missing.");
    if (!spamAction ||
        !["MOVE_TO_SPAM", "DELETE", "NONE"].includes(spamAction.type)) {
        throw new utils_1.ApiError(400, "Invalid spamAction.");
    }
    console.log("Updating spamAction:", spamAction);
    // Update the nested gmail.spamAction
    const updated = await models_1.AuthModel.findOneAndUpdate({ userId }, { "gmail.spamAction": spamAction }, { upsert: true, new: true });
    console.log("Updated user:", updated);
    res.json(updated);
});
