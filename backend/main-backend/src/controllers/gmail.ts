import { Request, Response } from "express";
import { asyncHandler, ApiError, ApiResponse } from "../utils";
import { AuthModel } from "../models";
import { WhitelistItem } from "../types";
import { EmailAnalysis } from "../models/emailnalysis";

export const addWhitelistItem = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.user;
    const { type, value } = req.body as WhitelistItem;

    if (!userId) throw new ApiError(401, "Unauthorized");
    if (!type || !value) throw new ApiError(400, "Type and value are required");

    const updatedUser = await AuthModel.findOneAndUpdate(
      { userId },
      { $push: { WhitelistItem: { type, value } } },
      { new: true }
    );

    if (!updatedUser) throw new ApiError(404, "User not found");

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedUser.WhitelistItem || [],
          "Whitelist item added"
        )
      );
  }
);

export const removeWhitelistItem = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.user;
    const { value } = req.body;

    if (!userId) throw new ApiError(401, "Unauthorized");
    if (!value) throw new ApiError(400, "Value is required");

    const updatedUser = await AuthModel.findOneAndUpdate(
      { userId },
      { $pull: { WhitelistItem: { value } } },
      { new: true }
    );

    if (!updatedUser) throw new ApiError(404, "User not found");

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedUser.WhitelistItem || [],
          "Whitelist item removed"
        )
      );
  }
);

export const getWhitelistItems = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.user;
    if (!userId) throw new ApiError(401, "Unauthorized");

    const user = await AuthModel.findOne({ userId }).select("WhitelistItem");
    if (!user) throw new ApiError(404, "User not found");

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          user.WhitelistItem || [],
          "Whitelist fetched successfully"
        )
      );
  }
);

export const clearWhitelist = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.user;
    if (!userId) throw new ApiError(401, "Unauthorized");

    const updatedUser = await AuthModel.findOneAndUpdate(
      { userId },
      { $set: { WhitelistItem: [] } },
      { new: true }
    );

    if (!updatedUser) throw new ApiError(404, "User not found");

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          updatedUser.WhitelistItem || [],
          "Whitelist cleared"
        )
      );
  }
);

export const listEmailAnalysis = asyncHandler(
  async (req: Request, res: Response) => {
    const { email } = req.user;
    if (!email) throw new ApiError(401, "Unauthorized");

    const result = await EmailAnalysis.find({
      userEmial: email,
    });
    if (!result || result.length === 0) {
      return res
        .status(404)
        .json(new ApiResponse(404, [], "No email analyses found"));
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          emails: result,
        },
        "Email analyses retrieved successfully"
      )
    );
  }
);

export const EmailAnalysisById = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!id) throw new ApiError(401, "id is required");

    const result = await EmailAnalysis.findOne({ gmailMessageId: id }).sort({
      _id: 1,
    }); // newest first

    if (!result) {
      return res
        .status(404)
        .json(new ApiResponse(404, [], "No email analyses found"));
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          emails: result,
        },
        "Email analyses retrieved successfully"
      )
    );
  }
);
