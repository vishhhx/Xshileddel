"use strict";
// webscraping/shopping-site/services/marketplaceScrapers/_puppeteerHelpers.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.launchBrowser = launchBrowser;
exports.newPageWithDefaults = newPageWithDefaults;
exports.parsePriceNumber = parsePriceNumber;
const puppeteer_1 = __importDefault(require("puppeteer"));
/**
 * Launch a Puppeteer browser instance with recommended options.
 * Headless, disables sandbox, stealth flags.
 */
async function launchBrowser() {
    return puppeteer_1.default.launch({
        headless: true, // change to false for debugging
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-blink-features=AutomationControlled",
        ],
        defaultViewport: { width: 1280, height: 800 },
    });
}
/**
 * Create a new page with default settings.
 * Sets viewport and user agent to mimic real browser.
 */
async function newPageWithDefaults(browser) {
    const page = await browser.newPage();
    // Set realistic user agent
    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36");
    await page.setViewport({ width: 1280, height: 800 });
    // Optional: add more stealth headers if needed
    await page.setExtraHTTPHeaders({
        "accept-language": "en-US,en;q=0.9",
    });
    return page;
}
/**
 * Safely parses a price string to a number.
 * Handles "₹1,23,456", "$1,234.56", "1.234,56 €" etc.
 */
function parsePriceNumber(raw) {
    if (!raw)
        return NaN;
    // Remove all non-digit, non-comma, non-dot characters
    let cleaned = raw.replace(/[^\d.,]/g, "");
    const dotIndex = cleaned.lastIndexOf(".");
    const commaIndex = cleaned.lastIndexOf(",");
    let normalized = cleaned;
    if (commaIndex > dotIndex) {
        // e.g., "1.234.567,89" -> "1234567.89"
        normalized = cleaned.replace(/\./g, "").replace(/,/g, ".");
    }
    else {
        // e.g., "1,234,567.89" -> "1234567.89"
        normalized = cleaned.replace(/,/g, "");
    }
    const n = Number(normalized);
    return Number.isFinite(n) ? n : NaN;
}
