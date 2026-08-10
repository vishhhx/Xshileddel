"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserById = exports.getUserViaEmail = exports.createAccount = void 0;
const models_1 = require("../../models");
const createAccount = async (userDetails) => {
    return models_1.AuthModel.create({
        ...userDetails,
    });
};
exports.createAccount = createAccount;
const getUserViaEmail = async (email) => {
    return models_1.AuthModel.findOne({
        email: email,
    });
};
exports.getUserViaEmail = getUserViaEmail;
const getUserById = async (userId) => {
    return models_1.AuthModel.findOne({ userId: userId }).select("name email avatarUrl userId services");
};
exports.getUserById = getUserById;
