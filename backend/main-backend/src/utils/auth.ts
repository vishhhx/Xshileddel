import { JwtPayload } from "../types";
import { ENV } from "../config/env";
import jwt from "jsonwebtoken";

export class AuthHelper {
  async verifyUser(token: string): Promise<JwtPayload> {
    try {
      if (!ENV.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
      const payload = jwt.verify(token, ENV.JWT_SECRET) as jwt.JwtPayload;
      if (typeof payload.userId !== "string" || typeof payload.email !== "string") {
        throw new Error("Malformed authentication token");
      }
      return {
        userId: payload.userId,
        email: payload.email,
      };
    } catch (error) {
      throw new Error("Invalid or expired token");
    }
  }
}

export const issueAuthToken = (payload: JwtPayload): string => {
  if (!ENV.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: "7d" });
};
