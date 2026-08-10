"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateDEK = generateDEK;
exports.encryptWithDEK = encryptWithDEK;
exports.decryptWithDEK = decryptWithDEK;
const crypto_1 = __importDefault(require("crypto"));
const ALGO = "aes-256-gcm";
const DEK_LENGTH = 32;
const IV_LENGTH = 12;
// Generate a random DEK
function generateDEK() {
    return crypto_1.default.randomBytes(DEK_LENGTH);
}
// Encrypt plaintext with DEK (returns base64 fields)
function encryptWithDEK(dekBuffer, plaintext) {
    const iv = crypto_1.default.randomBytes(IV_LENGTH);
    const cipher = crypto_1.default.createCipheriv(ALGO, dekBuffer, iv, {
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
function decryptWithDEK(dek, encrypted) {
    const { ciphertext, iv, authTag } = encrypted;
    if (dek.length !== 32)
        throw new Error("DEK must be 32 bytes");
    const decipher = crypto_1.default.createDecipheriv(ALGO, dek, Buffer.from(iv, "base64"), { authTagLength: 16 });
    decipher.setAuthTag(Buffer.from(authTag, "base64"));
    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(ciphertext, "base64")),
        decipher.final()
    ]);
    return decrypted.toString("utf8");
}
