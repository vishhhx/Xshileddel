import { Schema, model } from "mongoose";
import {
  GmailSettings,
  GmailSpamAction,
  IAuth,
  Services,
  WhitelistItem,
} from "../types";

const serviceSchema = new Schema<Services>(
  {
    name: {
      type: String,
      enum: ["gmail", "contacts"],
      required: true,
    },
    isConnected: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);
const WhitelistItemSchema = new Schema<WhitelistItem>({
  type: {
    type: String,
    enum: ["domain", "email"],
    required: true,
  },
  value: {
    type: String,
    required: true,
  },
});
const GmailSpamActionSchema = new Schema<GmailSpamAction>(
  {
    type: {
      type: String,
      enum: ["MOVE_TO_SPAM", "DELETE", "NONE"],
      default: "NONE",
    },
    description: {
      type: String,
      default: "casual workflow",
    },
  },
  { _id: false }
);

const GmailSettingsSchema = new Schema<GmailSettings>(
  {
    spamAction: {
      type: GmailSpamActionSchema,
      default: {
        description: "casual workflow",
        type: "NONE",
      },
    },
  },
  { _id: false }
);

const authSchema = new Schema<IAuth>(
  {
    name: {
      type: String,
      trim: true,
      minlength: [3, "Name must be at least 3 characters long"],
      maxlength: [30, "Name must be at most 30 characters long"],
      lowercase: true,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    avatarUrl: {
      type: String,
      index: true,
      sparse: true,
    },
    userId: {
      type: String,
      required: true,
    },
    services: [serviceSchema],
    WhitelistItem: [WhitelistItemSchema],
    gmail: GmailSettingsSchema,
  },
  {
    timestamps: true,
  }
);

export const AuthModel = model<IAuth>("Auth", authSchema);
