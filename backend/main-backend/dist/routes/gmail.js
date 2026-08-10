"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.gmailRouter = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const controllers_1 = require("../controllers");
const gmailRouter = express_1.default.Router();
exports.gmailRouter = gmailRouter;
gmailRouter.get("/whitelist", auth_1.isAuthenticated, controllers_1.getWhitelistItems);
gmailRouter.post("/whitelist/add", auth_1.isAuthenticated, controllers_1.addWhitelistItem);
gmailRouter.post("/whitelist/remove", auth_1.isAuthenticated, controllers_1.removeWhitelistItem);
gmailRouter.post("/whitelist/clear", auth_1.isAuthenticated, controllers_1.clearWhitelist);
gmailRouter.get("/list-email-anaylisis", auth_1.isAuthenticated, controllers_1.listEmailAnalysis);
gmailRouter.get("/email-analysis/:id", auth_1.isAuthenticated, controllers_1.EmailAnalysisById);
