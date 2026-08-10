import crypto from "node:crypto";
import { Request, Response } from "express";
import { ENV } from "../config/env";
import { createAccount, getUserViaEmail } from "../services/db";
import { GoogleAuthService } from "../services/googleAuth";
import { issueAuthToken, asyncHandler, ApiError, ApiResponse } from "../utils";

const oauthStateCookie = "google_oauth_state";
const sessionCookie = "__session";
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export const initGoogleOAuth = asyncHandler(async (_req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString("hex");
  const url = new GoogleAuthService().getAuthorizationUrl(state);
  res.cookie(oauthStateCookie, state, { ...cookieOptions, maxAge: 10 * 60 * 1000 });
  return res.status(200).json(new ApiResponse(200, url, "Google sign-in initialized"));
});

export const googleOAuthCallback = asyncHandler(async (req: Request, res: Response) => {
  const code = typeof req.query.code === "string" ? req.query.code : undefined;
  const state = typeof req.query.state === "string" ? req.query.state : undefined;
  const savedState = req.cookies?.[oauthStateCookie];
  res.clearCookie(oauthStateCookie, cookieOptions);

  if (!code || !state || !savedState || state !== savedState) {
    throw new ApiError(400, "Google sign-in request is invalid or expired.");
  }

  const profile = await new GoogleAuthService().getProfile(code);
  if (!profile.verified) throw new ApiError(403, "Your Google email must be verified.");

  let user = await getUserViaEmail(profile.email);
  if (!user) {
    user = await createAccount({
      userId: profile.id,
      email: profile.email,
      name: profile.name.slice(0, 30),
      avatarUrl: profile.avatarUrl,
      services: [],
    });
  }

  const token = issueAuthToken({ userId: user.userId, email: user.email! });
  res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  return res.redirect(`${ENV.FRONTEND_URL}/auth/success`);
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(sessionCookie, cookieOptions);
  return res.status(200).json(new ApiResponse(200, null, "Logged out"));
});
