"use strict";
// shopping-site/services/fullPipeline.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.runFullProductVerification = runFullProductVerification;
const productVerifier_1 = require("./productVerifier");
// Marketplace-specific scrapers
const amazon_1 = require("./marketplaceScrapers/amazon");
const flipkart_1 = require("./marketplaceScrapers/flipkart");
// import { scrapeWalmart } from "./marketplaceScrapers/walmart";
// Generic scraper for unknown sites
const productScraper_1 = require("./productScraper");
// LLM Explainer
const llmExplainer_1 = require("./llmExplainer");
/**
 * Route URL to the correct scraper
 */
async function scrapeProductByUrl(url) {
    const hostname = new URL(url).hostname;
    try {
        if (hostname.includes("amazon.in")) {
            await (0, amazon_1.scrapeAmazon)(url);
        }
        if (hostname.includes("flipkart.com")) {
            await (0, flipkart_1.scrapeFlipkart)(url);
        }
        // if (hostname.includes("walmart.com")) {
        //   return await scrapeWalmart(url);
        // }
        // fallback for unknown sites
        return await (0, productScraper_1.scrapeSuspiciousProduct)(url);
    }
    catch (err) {
        console.error(`[Scraper] Failed for ${hostname}:`, err);
        return null;
    }
}
/**
 * Orchestrates full product verification process
 */
async function runFullProductVerification(url) {
    console.log(`🧭 [Pipeline] Starting verification for: ${url}`);
    const timestamp = new Date().toISOString();
    try {
        // STEP 1: Scrape product
        const product = await scrapeProductByUrl(url);
        if (!product)
            throw new Error("Scraping failed — no data extracted.");
        console.log(`✅ [Pipeline] Scraping successful: ${product.name}`);
        // STEP 2: Verify against trusted marketplaces
        const verification = await (0, productVerifier_1.verifyProduct)(product);
        console.log("✅ [Pipeline] Verification complete.");
        // STEP 3: Generate LLM explanation
        const explanation = await (0, llmExplainer_1.runLLMExplanation)({
            productName: product.name,
            claimedPrice: product.price,
            anomaly: false,
            verified: verification.verified,
            marketAverage: verification.marketAverage,
        });
        console.log("✅ [Pipeline] LLM explanation generated.");
        return { url, product, verification, explanation, timestamp };
    }
    catch (err) {
        console.error("❌ [Pipeline] Error:", err.message);
        return { url, error: err.message, timestamp };
    }
}
