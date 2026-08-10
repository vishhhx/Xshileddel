import express, { Router } from "express";
import {
  handleGoogleCallback,
  GoogleConnectInit,
  disconnectGoogle,
  googleOAuthCallback,
} from "../controllers";
import { isAuthenticated } from "../middleware/auth";

const connectRouter: Router = express.Router();
connectRouter.get("/google/init-connect", GoogleConnectInit);
connectRouter.get("/google/callback", (req, res, next) => {
  if (req.cookies?.google_oauth_state) {
    return googleOAuthCallback(req, res, next);
  }

  return isAuthenticated(req, res, () => handleGoogleCallback(req, res, next));
});
connectRouter.delete(
  "/google/disconnect-google",
  isAuthenticated,
  disconnectGoogle
);

export { connectRouter };
