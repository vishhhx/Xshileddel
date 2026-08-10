"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.linkRouter = void 0;
const express_1 = __importDefault(require("express"));
const link_1 = require("../controllers/link");
const auth_1 = require("../middleware/auth");
const linkRouter = express_1.default.Router();
exports.linkRouter = linkRouter;
linkRouter.post("/simple-analyser", link_1.RealproductTest);
linkRouter.post("/save", auth_1.isAuthenticated, link_1.saveLinkAnalysis);
linkRouter.get("/all", auth_1.isAuthenticated, link_1.listUserLinkAnalyses);
