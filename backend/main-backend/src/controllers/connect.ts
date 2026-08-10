import { NextFunction, Request, Response } from "express";
import { ApiError, ApiResponse, asyncHandler, RedisService } from "../utils";
import { GoogleApi } from "../utils/google";
import { getUserViaEmail } from "../services/db";
import { encryptWithDEK, generateDEK } from "../utils/others";
import { GoogleConnectionModel } from "../models/GoogleConnectionModel";
import { AuthModel } from "../models";
import { UserDetails } from "../types";
import * as crypto from "crypto";
import { ENV } from "../config";

export const GoogleConnectInit = asyncHandler(
  async (req: Request, res: Response) => {
    const { service } = req.query;
    if (!service) {
      throw new ApiError(400, "Missing 'service' query param");
    }
    const scopeMap: Record<string, string[]> = {
      gmail: [
        "https://www.googleapis.com/auth/gmail.readonly",
        "https://www.googleapis.com/auth/gmail.modify",
        "https://www.googleapis.com/auth/gmail.labels",
        "https://www.googleapis.com/auth/userinfo.email",
        "https://www.googleapis.com/auth/userinfo.profile",
      ],

      contacts: [
        "https://www.googleapis.com/auth/contacts.readonly",
        "https://www.googleapis.com/auth/userinfo.email",
      ],
    };
    const selectedScopes = scopeMap[service as string];
    if (!selectedScopes) {
      throw new ApiError(400, `Invalid service name: ${service}`);
    }
    const googleApi = new GoogleApi();
    const authUrl = googleApi.getAuthUrl(selectedScopes);
    if (!authUrl) {
      throw new ApiError(500, "Failed to generate Google OAuth URL");
    }
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { authUrl, service },
          `Redirect to Google OAuth for ${service}`
        )
      );
  }
);

export const handleGoogleCallback = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { code } = req.query;
    const { userId } = req.user;

    if (!userId)
      throw new ApiError(400, "User ID missing from request context.");
    if (!code || typeof code !== "string")
      throw new ApiError(400, "Authorization code is missing or invalid.");

    const googleApi = new GoogleApi();
    const tokens = await googleApi.getTokens(code);

    if (!tokens.refresh_token)
      throw new ApiError(400, "No refresh token returned from Google.");

    const profile = await googleApi.getUserInfo();
    if (!profile?.email || !profile?.id)
      throw new ApiError(400, "Failed to retrieve user profile from Google.");

    const dek = generateDEK();

    const encrypted = encryptWithDEK(dek, tokens.refresh_token);

    const masterKey = Buffer.from(ENV.MASTER_KEY!, "base64");
    if (masterKey.length !== 32)
      throw new ApiError(500, "MASTER_KEY must be 32 bytes base64-encoded");

    const dekIv = crypto.randomBytes(12);
    const dekCipher = crypto.createCipheriv("aes-256-gcm", masterKey, dekIv);

    const dekCiphertext = Buffer.concat([
      dekCipher.update(dek),
      dekCipher.final(),
    ]);
    const dekAuthTag = dekCipher.getAuthTag();

    const encryptedDek = {
      ciphertext: dekCiphertext.toString("base64"),
      iv: dekIv.toString("base64"),
      authTag: dekAuthTag.toString("base64"),
    };

    await GoogleConnectionModel.findOneAndUpdate(
      { userId, service: "gmail", googleEmail: profile.email },
      {
        userId,
        service: "gmail",
        googleId: profile.id,
        googleEmail: profile.email,
        scope: tokens.scope?.split(" ") || [],

        refreshTokenEnc: encrypted.ciphertext,
        iv: encrypted.iv,
        authTag: encrypted.authTag,

        dekEnc: JSON.stringify(encryptedDek),

        tokenType: tokens.token_type,
        expiryDate: tokens.expiry_date
          ? new Date(tokens.expiry_date)
          : undefined,
        isConnected: true,
        connectedAt: new Date(),
        refreshToken: tokens.refresh_token,
      },
      { upsert: true, new: true }
    );

    console.log(userId);
    const updatedUser = await AuthModel.findOneAndUpdate(
      { userId },
      { $addToSet: { services: { name: "gmail", isConnected: true } } },
      { new: true }
    );

    if (!updatedUser) {
      console.log(updatedUser);
      throw new ApiError(400, "Failed to update user record in DB.");
    }

    const redisService = new RedisService();
    await redisService.DeleteUserDetails(userId);

    const watchResponse = await googleApi.watchMails();
    console.log("Gmail watch registered:", watchResponse);

    res.redirect("http://localhost:5173/secure");
  } catch (err) {
    console.error("Error in Google OAuth callback:", err);
    next(err);
  }
};

export const disconnectGoogle = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.user as { userId: string };

    if (!userId) {
      throw new ApiError(400, "User ID missing from request context.");
    }

    const connection = await GoogleConnectionModel.findOne({
      userId,
      service: "gmail",
    });

    if (!connection) {
      throw new ApiError(
        404,
        "No active Gmail connection found for this user."
      );
    }

    try {
      const googleApi = new GoogleApi();
      const stopResponse = await googleApi.stopWatch();
      console.log("Gmail watch stopped:", stopResponse);
    } catch (err) {
      console.warn("Warning: Failed to stop Gmail watch, continuing cleanup.");
    }

    await GoogleConnectionModel.deleteOne({
      userId,
      service: "gmail",
    });
    console.log(`Removed Gmail connection for user: ${userId}`);

    await AuthModel.updateOne(
      { userId },
      { $pull: { services: { name: "gmail" } } }
    );
    const redisService = new RedisService();
    await redisService.DeleteUserDetails(userId);

    res.status(200).json({
      message: "Gmail disconnected successfully.",
    });
  } catch (err) {
    console.error("Error in Gmail disconnect:", err);
    next(err);
  }
};

export const getCurrentUser = asyncHandler(
  async (req: Request, res: Response) => {
    const redisService = new RedisService();
    const { userId } = req.user;
    const details: UserDetails | null = await redisService.getUserDetails(
      userId
    );
    console.log(getCurrentUser);
    if (!details) {
      throw new ApiError(404, "User not found");
    }
    return res.json(new ApiResponse(200, details));
  }
);
