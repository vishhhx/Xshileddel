"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bannerRouter = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../middleware/auth");
const banner_1 = __importDefault(require("../controllers/banner"));
const multer_1 = require("../middleware/multer");
const bannerRouter = express_1.default.Router();
exports.bannerRouter = bannerRouter;
/**
 * POST /analyse
 * Analyzes an advertisement image for authenticity
 * Requires: authenticated user + image file
 */
bannerRouter.post("/analyse", auth_1.isAuthenticated, multer_1.upload.single("image"), (req, res) => banner_1.default.verifyAdvertisement(req, res));
/**
 * GET /health
 * Health check endpoint
 */
bannerRouter.get("/health", (req, res) => {
    res.status(200).json({ status: "ok", message: "Banner router is running" });
});
