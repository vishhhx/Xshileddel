"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuthenticated = void 0;
const utils_1 = require("../utils");
const authHelper = new utils_1.AuthHelper();
const isAuthenticated = async (req, res, next) => {
    try {
        const authToken = req.cookies?.__session;
        if (!authToken) {
            return res.status(403).json({
                mag: "Not authenticated. Token missing.",
            });
        }
        const decoded = await authHelper.verifyUser(authToken);
        if (!decoded) {
            throw new utils_1.ApiError(401, "Not authenticated. Invalid token.");
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        console.log(error);
        res.status(403).json({
            mag: "unatorized",
        });
    }
};
exports.isAuthenticated = isAuthenticated;
