import express, { Router } from "express";
import { isAuthenticated } from "../middleware/auth";
import { getCurrentUser, googleOAuthCallback, initGoogleOAuth, logout } from "../controllers";

const authRouter: Router = express.Router();
authRouter.get("/google", initGoogleOAuth);
authRouter.get("/google/callback", googleOAuthCallback);
authRouter.post("/logout", logout);
authRouter.get("/me",isAuthenticated,getCurrentUser)
export { authRouter };
