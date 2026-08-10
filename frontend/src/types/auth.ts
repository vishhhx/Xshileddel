export interface Service {
  name: "gmail" | "contacts";
  isConnected: boolean;
}

export interface User {
  userId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  services: Service[];
}

export interface AuthState {
  isAuthenticated: boolean;
  authData: User | null;
}
export interface LinkAnalysis {
  url: string;
  verdict: "clean" | "suspicious" | "phishing";
  score: number;
  notes: string[];
}

export interface Classification {
  overall: "LEGIT" | "SCAM" | "SPAM" | "SUSPICIOUS";
  scamProbability: number;
  spamProbability: number;
  isScam: boolean;
  isSpam: boolean;
}

export interface Explanation {
  short: string;
  detailed: string;
  reasons: string[];
}

export interface EmailMeta {
  from?: string;
  to?: string;
  subject?: string;
  date?: Date;
  messageId?: string;
}

export interface EmailAnalysisDoc extends Document {
  gmailMessageId: string;
  classification: Classification;
  explanation: Explanation;
  linkAnalysis: LinkAnalysis[];
  suggestedActions: string[];
  meta: {
    aiModel: string;
    analyzedAt: Date;
  };
  emailMeta: EmailMeta;
  createdAt: Date;
  updatedAt: Date;
}

export type PlanId = "free" | "pro" | "enterprise";

export interface PlanFeature {
  key: string;
  label: string;
  included: boolean;
  limit?: number | null;
  comingSoon?: boolean;
}

export interface Plan {
  id: PlanId;
  name: string;
  priceMonthly: number;
  description: string;
  ctaLabel: string;
  features: PlanFeature[];
  isCustom?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Basic",
    priceMonthly: 0,
    description: "Scan up to 10 links and detect scam sites instantly.",
    ctaLabel: "Get Started Free",
    features: [
      {
        key: "link_scans",
        label: "Link scans per month — 10",
        included: true,
        limit: 10,
      },
      {
        key: "scam_detection",
        label: "Fake site detection (ML powered)",
        included: true,
      },
      {
        key: "price_compare",
        label: "Marketplace comparison (Amazon, Flipkart)",
        included: true,
      },
      { key: "vault", label: "Secure Vault", included: true },
      { key: "dashboard", label: "Dashboard & scan history", included: true },
    ],
  },
  {
    id: "pro",
    name: "Advanced",
    priceMonthly: 19,
    description: "Deeper detection and priority scanning with rich previews.",
    ctaLabel: "Upgrade to Pro",
    features: [
      {
        key: "link_scans",
        label: "Link scans per month — 500",
        included: true,
        limit: 500,
      },
      {
        key: "deep_detection",
        label: "Deep ML-based detection",
        included: true,
      },
      {
        key: "why_explanation",
        label: "Explain why a link is unsafe",
        included: true,
      },
      { key: "banners", label: "Auto banners & previews", included: true },
      { key: "priority_scan", label: "Priority scan speed", included: true },
      {
        key: "email_protection",
        label: "Email protection (coming soon)",
        included: false,
        comingSoon: true,
      },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceMonthly: 0,
    description: "For teams and organizations needing advanced protection.",
    ctaLabel: "Contact Sales",
    isCustom: true,
    features: [
      {
        key: "email_protection",
        label: "Full email scanning (Gmail, Outlook)",
        included: false,
        comingSoon: true,
      },
      {
        key: "team_dashboard",
        label: "Team & analytics dashboard",
        included: false,
        comingSoon: true,
      },
      {
        key: "intel",
        label: "Threat intelligence integrations",
        included: false,
        comingSoon: true,
      },
      {
        key: "private_model",
        label: "Private ML model hosting",
        included: false,
        comingSoon: true,
      },
    ],
  },
];
