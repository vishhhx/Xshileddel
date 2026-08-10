"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const express_validator_1 = require("express-validator");
const utils_1 = require("../utils");
const validate = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        const extractedErrors = errors.array().map((err) => ({
            message: err.msg,
        }));
        return next(new utils_1.ApiError(422, "Required fields are missing", extractedErrors));
    }
    next();
};
exports.validate = validate;
