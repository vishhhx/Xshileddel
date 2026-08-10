import crypto from "crypto";

const ALGO = "aes-256-gcm";
const DEK_LENGTH = 32;
const IV_LENGTH = 12;

// Type for encrypted output
export interface EncryptedData {
  ciphertext: string; // base64
  iv: string; // base64
  authTag: string; // base64
}

// Generate a random DEK
export function generateDEK(): Buffer {
  return crypto.randomBytes(DEK_LENGTH);
}

// Encrypt plaintext with DEK (returns base64 fields)
export function encryptWithDEK(
  dekBuffer: Buffer,
  plaintext: string
): EncryptedData {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, dekBuffer, iv, {
    authTagLength: 16,
  });
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: ciphertext.toString("base64"),
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
  };
}

// Decrypt ciphertext with DEK
export function decryptWithDEK(dek: Buffer, encrypted: { ciphertext: string; iv: string; authTag: string }) {
  const { ciphertext, iv, authTag } = encrypted;

  if (dek.length !== 32) throw new Error("DEK must be 32 bytes");

  const decipher = crypto.createDecipheriv(
    ALGO,
    dek,
    Buffer.from(iv, "base64"),
    { authTagLength: 16 }
  );

  decipher.setAuthTag(Buffer.from(authTag, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, "base64")),
    decipher.final()
  ]);

  return decrypted.toString("utf8");
}