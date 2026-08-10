import { Request, Response } from "express";
import { asyncHandler } from "../utils";
import { scrapeAll } from "../core/scrappers/email-scraper/web-scraper";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface WebsiteContent {
  url: string;
  title?: string;
  metaDescription?: string;
  metaKeywords?: string;
  textContent: string;
  links: string[];
  security?: SSLInfo | null;
}

interface SiteSafetySnapshot {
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
  fetchedAt: string;
  notes?: string[];
}

interface CertificateInfo {
  subjectName?: string;
  issuer?: string;
  validFrom?: number;
  validTo?: number;
  protocol?: string;
  raw?: Record<string, any>;
}

interface SSLInfo {
  // Define based on your actual implementation
  [key: string]: any;
}

interface Scraping {
  WebsiteContent: WebsiteContent;
  SiteSafetySnapshot: SiteSafetySnapshot;
}

interface SafetyAnalysis {
  isSafe: boolean;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  overallScore: number; // 0-100
  summary: string;
  detailedAnalysis: {
    securityIssues: string[];
    positiveIndicators: string[];
    warnings: string[];
    recommendations: string[];
  };
  technicalDetails: {
    httpsStatus: string;
    certificateValidity: string;
    mixedContentIssues: string;
    externalDependencies: string;
    redirectionAnalysis: string;
  };
  aiInsights: string;
  trustScore: {
    security: number;
    legitimacy: number;
    privacy: number;
    overall: number;
  };
}

// Helper function to analyze certificate
const analyzeCertificate = (cert?: CertificateInfo | null): {
  isValid: boolean;
  issues: string[];
  details: string;
} => {
  if (!cert) {
    return {
      isValid: false,
      issues: ["No SSL certificate found"],
      details: "The website does not have a valid SSL/TLS certificate.",
    };
  }

  const issues: string[] = [];
  const now = Date.now() / 1000;

  if (cert.validFrom && now < cert.validFrom) {
    issues.push("Certificate is not yet valid");
  }

  if (cert.validTo && now > cert.validTo) {
    issues.push("Certificate has expired");
  }

  if (cert.validTo) {
    const daysUntilExpiry = (cert.validTo - now) / (60 * 60 * 24);
    if (daysUntilExpiry < 30 && daysUntilExpiry > 0) {
      issues.push(`Certificate expires soon (in ${Math.floor(daysUntilExpiry)} days)`);
    }
  }

  const validFromDate = cert.validFrom
    ? new Date(cert.validFrom * 1000).toLocaleDateString()
    : "Unknown";
  const validToDate = cert.validTo
    ? new Date(cert.validTo * 1000).toLocaleDateString()
    : "Unknown";

  return {
    isValid: issues.length === 0,
    issues,
    details: `Certificate issued by ${cert.issuer || "Unknown"} for ${
      cert.subjectName || "Unknown"
    }. Valid from ${validFromDate} to ${validToDate}. Protocol: ${cert.protocol || "Unknown"}`,
  };
};

// AI-powered analysis function
const analyzeWithAI = async (scrapedData: Scraping): Promise<string> => {
  const { WebsiteContent, SiteSafetySnapshot } = scrapedData;

  const prompt = `You are a cybersecurity expert analyzing a website for safety and legitimacy. Provide a detailed security assessment.

Website Data:
- URL: ${WebsiteContent.url}
- Title: ${WebsiteContent.title || "N/A"}
- HTTPS: ${SiteSafetySnapshot.isHttps ? "Yes" : "No"}
- HTTP Status: ${SiteSafetySnapshot.httpStatus || "N/A"}
- Has Mixed Content: ${SiteSafetySnapshot.hasMixedContent ? "Yes" : "No"}
- Certificate: ${SiteSafetySnapshot.certificate ? "Present" : "Missing"}
- External Links: ${SiteSafetySnapshot.externalLinkCount}
- External Scripts: ${SiteSafetySnapshot.externalScriptHosts.length}
- Script Hosts: ${SiteSafetySnapshot.externalScriptHosts.join(", ") || "None"}
- Redirects: ${SiteSafetySnapshot.redirects?.length || 0}
- Meta Description: ${WebsiteContent.metaDescription || "N/A"}

Analyze this website for:
1. Phishing indicators
2. Malicious patterns
3. Trustworthiness signals
4. Privacy concerns
5. Security vulnerabilities

Provide a concise analysis (3-4 paragraphs) focusing on key security concerns and trust indicators.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a cybersecurity expert specializing in website safety analysis, phishing detection, and threat assessment.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
      max_tokens: 800,
    });

    return completion.choices[0]?.message?.content || "AI analysis unavailable";
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return "AI analysis could not be completed due to an error.";
  }
};

// Main safety analysis function
const performSafetyAnalysis = async (
  scrapedData: Scraping
): Promise<SafetyAnalysis> => {
  const { WebsiteContent, SiteSafetySnapshot } = scrapedData;

  const securityIssues: string[] = [];
  const positiveIndicators: string[] = [];
  const warnings: string[] = [];
  const recommendations: string[] = [];

  let securityScore = 100;
  let legitimacyScore = 100;
  let privacyScore = 100;

  // HTTPS Analysis
  if (!SiteSafetySnapshot.isHttps) {
    securityIssues.push("Website does not use HTTPS encryption");
    securityScore -= 30;
    recommendations.push("Avoid entering sensitive information on this site");
  } else {
    positiveIndicators.push("Website uses HTTPS encryption");
  }

  // Mixed Content Check
  if (SiteSafetySnapshot.hasMixedContent) {
    securityIssues.push("Mixed content detected (HTTP resources on HTTPS page)");
    securityScore -= 15;
    warnings.push("Some resources are loaded insecurely");
  }

  // Certificate Analysis
  const certAnalysis = analyzeCertificate(SiteSafetySnapshot.certificate);
  if (!certAnalysis.isValid) {
    securityIssues.push(...certAnalysis.issues);
    securityScore -= 25;
  } else {
    positiveIndicators.push("Valid SSL/TLS certificate");
  }

  // HTTP Status Check
  if (SiteSafetySnapshot.httpStatus && SiteSafetySnapshot.httpStatus >= 400) {
    warnings.push(`HTTP ${SiteSafetySnapshot.httpStatus} error detected`);
    legitimacyScore -= 20;
  }

  // Redirect Analysis
  if (SiteSafetySnapshot.redirects && SiteSafetySnapshot.redirects.length > 2) {
    warnings.push(`Multiple redirects detected (${SiteSafetySnapshot.redirects.length})`);
    legitimacyScore -= 10;
  }

  // External Scripts Analysis
  if (SiteSafetySnapshot.externalScriptHosts.length > 10) {
    warnings.push(
      `High number of external script sources (${SiteSafetySnapshot.externalScriptHosts.length})`
    );
    privacyScore -= 15;
  }

  // Suspicious domain patterns
  const suspiciousPatterns = /paypal|amazon|google|microsoft|apple|bank|secure|login|verify|account|update/i;
  const urlDomain = new URL(SiteSafetySnapshot.finalUrl).hostname;
  
  if (suspiciousPatterns.test(urlDomain) && !urlDomain.includes(".com")) {
    securityIssues.push("Domain name contains suspicious keywords that may indicate phishing");
    legitimacyScore -= 40;
    recommendations.push("This may be a phishing attempt. Verify the domain carefully");
  }

  // External Link Analysis
  if (SiteSafetySnapshot.externalLinkCount > 50) {
    warnings.push("High number of external links detected");
    legitimacyScore -= 5;
  }

  // AI Analysis
  const aiInsights = await analyzeWithAI(scrapedData);

  // Calculate overall scores
  const overallScore = Math.round(
    (securityScore + legitimacyScore + privacyScore) / 3
  );

  // Determine risk level
  let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  if (overallScore >= 80) riskLevel = "LOW";
  else if (overallScore >= 60) riskLevel = "MEDIUM";
  else if (overallScore >= 40) riskLevel = "HIGH";
  else riskLevel = "CRITICAL";

  const isSafe = overallScore >= 70 && securityIssues.length < 2;

  // Generate summary
  const summary = isSafe
    ? `The website appears to be relatively safe with a security score of ${overallScore}/100. ${positiveIndicators.length} positive security indicators were found.`
    : `Security concerns detected with a score of ${overallScore}/100. ${securityIssues.length} security issues identified. Exercise caution when interacting with this website.`;

  return {
    isSafe,
    riskLevel,
    overallScore,
    summary,
    detailedAnalysis: {
      securityIssues,
      positiveIndicators,
      warnings,
      recommendations: [
        ...recommendations,
        ...(overallScore < 70
          ? ["Verify the website's authenticity before sharing personal information"]
          : []),
        ...(securityIssues.length > 0
          ? ["Consider using additional security measures like VPN or antivirus"]
          : []),
      ],
    },
    technicalDetails: {
      httpsStatus: SiteSafetySnapshot.isHttps
        ? "✓ Secure (HTTPS)"
        : "✗ Insecure (HTTP)",
      certificateValidity: certAnalysis.details,
      mixedContentIssues: SiteSafetySnapshot.hasMixedContent
        ? "Mixed content detected - security compromised"
        : "No mixed content issues",
      externalDependencies: `${SiteSafetySnapshot.externalScriptHosts.length} external script sources, ${SiteSafetySnapshot.externalLinkCount} external links`,
      redirectionAnalysis:
        SiteSafetySnapshot.redirects && SiteSafetySnapshot.redirects.length > 0
          ? `${SiteSafetySnapshot.redirects.length} redirect(s): ${SiteSafetySnapshot.redirects.join(" → ")}`
          : "Direct access, no redirects",
    },
    aiInsights,
    trustScore: {
      security: Math.max(0, securityScore),
      legitimacy: Math.max(0, legitimacyScore),
      privacy: Math.max(0, privacyScore),
      overall: overallScore,
    },
  };
};

// Main controller
const verifyurl= asyncHandler(async (req: Request, res: Response) => {
  const { url } = req.body;

  // Validate URL
  if (!url) {
    return res.status(400).json({
      success: false,
      error: "URL is required",
    });
  }

  try {
    // Validate URL format
    new URL(url);
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: "Invalid URL format",
    });
  }

  try {
    // Scrape the website
    const scrapedData = await scrapeAll(url);

    // Perform AI-powered safety analysis
    const safetyAnalysis = await performSafetyAnalysis(scrapedData);

    // Return comprehensive response
    return res.status(200).json({
      success: true,
      data: {
        url: scrapedData.WebsiteContent.url,
        scrapedAt: scrapedData.SiteSafetySnapshot.fetchedAt,
        websiteInfo: {
          title: scrapedData.WebsiteContent.title,
          description: scrapedData.WebsiteContent.metaDescription,
          finalUrl: scrapedData.SiteSafetySnapshot.finalUrl,
        },
        safetyAnalysis,
        rawData: {
          websiteContent: scrapedData.WebsiteContent,
          safetySnapshot: scrapedData.SiteSafetySnapshot,
        },
      },
    });
  } catch (error: any) {
    console.error("Error verifying email/website:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to analyze website",
      message: error.message || "An unexpected error occurred",
    });
  }
});

export { verifyurl };