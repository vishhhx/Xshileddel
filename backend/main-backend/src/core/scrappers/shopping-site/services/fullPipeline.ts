// shopping-site/services/fullPipeline.ts

/**
 * Full AI-based product verification pipeline
 * 1. Detect domain and scrape product
 * 2. Verify price against marketplaces
 * 3. Generate LLM explanation
 */

import type { ProductData } from "../types/scan";
import { verifyProduct } from "./productVerifier";

// Marketplace-specific scrapers
import { scrapeAmazon } from "./marketplaceScrapers/amazon";
import { scrapeFlipkart } from "./marketplaceScrapers/flipkart";
// import { scrapeWalmart } from "./marketplaceScrapers/walmart";

// Generic scraper for unknown sites
import { scrapeSuspiciousProduct } from "./productScraper";

// LLM Explainer
import { runLLMExplanation } from "./llmExplainer";

export interface ProductScanResult {
  url: string;
  product?: ProductData;
  verification?: any;
  explanation?: string;
  error?: string;
  timestamp: string;
}

/**
 * Route URL to the correct scraper
 */
async function scrapeProductByUrl(url: string): Promise<ProductData | null> {
  const hostname = new URL(url).hostname;

  try {
    if (hostname.includes("amazon.in")) {
       await scrapeAmazon(url);
    }
    if (hostname.includes("flipkart.com")) {
       await scrapeFlipkart(url);
    }
    // if (hostname.includes("walmart.com")) {
    //   return await scrapeWalmart(url);
    // }

    // fallback for unknown sites
    return await scrapeSuspiciousProduct(url);
  } catch (err) {
    console.error(`[Scraper] Failed for ${hostname}:`, err);
    return null;
  }
}

/**
 * Orchestrates full product verification process
 */
export async function runFullProductVerification(
  url: string
): Promise<ProductScanResult> {
  console.log(`🧭 [Pipeline] Starting verification for: ${url}`);
  const timestamp = new Date().toISOString();

  try {
    // STEP 1: Scrape product
    const product = await scrapeProductByUrl(url);
    if (!product) throw new Error("Scraping failed — no data extracted.");
    console.log(`✅ [Pipeline] Scraping successful: ${product.name}`);

    // STEP 2: Verify against trusted marketplaces
    const verification = await verifyProduct(product);
    console.log("✅ [Pipeline] Verification complete.");

    // STEP 3: Generate LLM explanation
    const explanation = await runLLMExplanation({
      productName: product.name,
      claimedPrice: product.price,
      anomaly: false,
      verified: verification.verified,
      marketAverage: verification.marketAverage,
    });
    console.log("✅ [Pipeline] LLM explanation generated.");

    return { url, product, verification, explanation, timestamp };
  } catch (err: any) {
    console.error("❌ [Pipeline] Error:", err.message);
    return { url, error: err.message, timestamp };
  }
}
