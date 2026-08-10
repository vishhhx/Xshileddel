import express, { Router } from "express";
import { isAuthenticated } from "../middleware/auth";
import AdVerificationController from "../controllers/banner";
import { upload } from "../middleware/multer";

const bannerRouter: Router = express.Router();

/**
 * POST /analyse
 * Analyzes an advertisement image for authenticity
 * Requires: authenticated user + image file
 */
bannerRouter.post(
  "/analyse",
  isAuthenticated,
  upload.single("image"),
  (req, res) => AdVerificationController.verifyAdvertisement(req, res)
);

/**
 * GET /health
 * Health check endpoint
 */
bannerRouter.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Banner router is running" });
});

export { bannerRouter };
