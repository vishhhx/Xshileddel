import { Schema, model } from "mongoose";
import { IGoogleConnection } from "../types";

const googleConnectionSchema = new Schema<IGoogleConnection>(
  {
    userId: { type: String, required: true, index: true },
    service: { type: String, enum: ["gmail", "contacts"], required: true },
    googleId: { type: String, required: true },
    googleEmail: { type: String, required: true },
    scope: [{ type: String }],

    // AES-256-GCM fields
    refreshTokenEnc: { type: String, required: true }, // ciphertext
    iv: { type: String, required: true },
    authTag: { type: String, required: true },

    // DEK field (can be encrypted with master key)
    dekEnc: { type: String },

    tokenType: { type: String },
    expiryDate: { type: Date },
    isConnected: { type: Boolean, default: true },
    connectedAt: { type: Date, default: Date.now },
    refreshToken:{
      type:String
    }
  },
  { timestamps: true }
);

export const GoogleConnectionModel = model<IGoogleConnection>(
  "GoogleConnection",
  googleConnectionSchema
);
