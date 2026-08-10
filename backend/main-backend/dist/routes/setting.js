"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.settingRouter = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const setting_1 = require("../controllers/setting");
const settingRouter = express_1.default.Router();
exports.settingRouter = settingRouter;
settingRouter.post("/gmail/update", auth_1.isAuthenticated, setting_1.updateSpamAction);
