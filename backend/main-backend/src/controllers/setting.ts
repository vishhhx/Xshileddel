import { Request, Response } from "express";
import { ApiError, asyncHandler } from "../utils";
import { AuthModel } from "../models";

export const updateSpamAction = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.user;
    const { spamAction } = req.body;

    if (!userId) throw new ApiError(400, "User ID missing.");
    if (
      !spamAction ||
      !["MOVE_TO_SPAM", "DELETE", "NONE"].includes(spamAction.type)
    ) {
      throw new ApiError(400, "Invalid spamAction.");
    }

    console.log("Updating spamAction:", spamAction);

    // Update the nested gmail.spamAction
    const updated = await AuthModel.findOneAndUpdate(
      { userId },
      { "gmail.spamAction": spamAction },
      { upsert: true, new: true }
    );

    console.log("Updated user:", updated);

    res.json(updated);
  }
);
