"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const rest_1 = require("../utils/rest");
const errorHandler = (err, req, res, next) => {
    if (err instanceof rest_1.ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            errors: err.errors || [],
            data: null,
        });
    }
    console.error("Unhandled error:", err);
    return res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : "Internal Server Error",
        errors: [],
        data: null,
    });
};
exports.errorHandler = errorHandler;
