import { Document } from "mongoose";

export interface JwtPayload {
  userId: string;
  email: string;
}
export interface Services {
  name: "gmail" | "contacts";
  isConnected: boolean;
}
export interface GmailSettings {
  spamAction: GmailSpamAction | null;
  gmailAccount?: string;
}
export type GmailSpamAction =
  | {
      type: "MOVE_TO_SPAM";
      description: "Automatically move detected spam emails to Gmail Spam folder.";
    }
  | {
      type: "DELETE";
      description: "Automatically delete detected spam emails.";
    }
  | {
      type: "NONE";
      description: "casual workflow";
    };

export interface IAuth extends Document {
  name?: string;
  email?: string;
  isEmailVerified: boolean;
  avatarUrl?: string;
  userId: string;
  services: Services[];
  WhitelistItem: WhitelistItem[];
  gmail: GmailSettings;
}

export interface UserDetails {
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  services: Services[];
  gmail?: GmailSettings;
}

export interface IGoogleConnection {
  userId: string;
  service: "gmail" | "contacts";
  googleId: string;
  googleEmail: string;
  scope: string[];

  // Encrypted refresh token (AES-256-GCM)
  refreshTokenEnc: string; // ciphertext (base64)
  iv: string; // base64 IV
  authTag: string; // base64 auth tag

  // Encrypted DEK (stored securely or from KMS)
  dekEnc?: string;

  tokenType?: string;
  expiryDate?: Date;
  isConnected: boolean;
  connectedAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
  refreshToken: string;
}

export interface WhitelistItem {
  type: "email" | "domain";
  value: string;
}
export interface Attachment {
  filename: string;
  mimeType: string;
  size: number;
  data: string;
}

export interface MailDetails {
  id: string;
  threadId: string;
  historyId: string | null;
  labelIds: string[] | null;
  snippet: string | null;
  internalDate?: string;
  payloadMimeType: string | null;
  from: string | null;
  to: string | null;
  cc: string | null;
  bcc: string | null;
  subject: string | null;
  date: string | null;
  messageId: string | null;
  receivedPath?: string[];
  spfResult?: string | null;
  dkimResult?: string | null;
  dmarcResult?: string | null;
  textBody?: string;
  links: string[];
  attachments: Attachment[];
}
export interface CertificateInfo {
  subjectName?: string;
  issuer?: string;
  validFrom?: number; // epoch seconds
  validTo?: number; // epoch seconds
  protocol?: string; // TLS version (e.g., TLS 1.3)
  raw?: Record<string, any>;
}

export interface SiteSafetySnapshot {
  requestedUrl: string;
  finalUrl: string;
  httpStatus?: number;
  statusText?: string;
  pageTitle?: string;
  metaDescription?: string | null;
  isHttps: boolean;
  hasMixedContent: boolean;
  internalLinkCount: number;
  externalLinkCount: number;
  sampleExternalLinks: string[];
  externalScriptHosts: string[];
  inlineScriptCount: number;
  serverHeader?: string | null;
  contentLength?: number | null;
  certificate?: CertificateInfo | null;
  redirects?: string[];
  fetchedAt: string; // ISO timestamp
  notes?: string[];
}

export interface WebsiteContent {
  url: string;
  title?: string;
  metaDescription?: string;
  metaKeywords?: string;
  textContent: string;
  links: string[];
  security?: SSLInfo | null;
}

export interface SSLInfo {
  subjectName: string;
  issuer: string;
  validFrom: number;
  validTo: number;
  validDaysRemaining: number;
  isValid: boolean;
}

export interface sraping {
  WebsiteContent: WebsiteContent;
  SiteSafetySnapshot: SiteSafetySnapshot;
}
