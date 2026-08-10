import { ApiError, AuthHelper } from "../utils";
import { NextFunction, Request, Response } from "express";
const authHelper = new AuthHelper();

export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authToken = req.cookies?.__session;

    if (!authToken) {
      return res.status(403).json({
        mag: "Not authenticated. Token missing.",
      });
    }
    const decoded = await authHelper.verifyUser(authToken);
    if (!decoded) {
      throw new ApiError(401, "Not authenticated. Invalid token.");
    }
    req.user = decoded;
    next();
  } catch (error) {
    console.log(error);
    res.status(403).json({
      mag: "unatorized",
    });
  }
};
