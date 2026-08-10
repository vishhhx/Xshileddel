"use strict";
// webscraping/shopping-site/services/marketplaceScrapers/index.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeTrustedMarketplaces = scrapeTrustedMarketplaces;
const amazon_1 = require("./amazon");
const flipkart_1 = require("./flipkart");
// import { scrapeWalmart } from "./walmart"; // Uncomment when Walmart scraper is ready
/**
 * Scrape product from multiple trusted marketplaces
 * @param queryOrUrl - product name or direct product URL
 */
async function scrapeTrustedMarketplaces(queryOrUrl) {
    const results = [];
    // Amazon
    try {
        const amazonResult = await (0, amazon_1.scrapeAmazon)(queryOrUrl);
        if (amazonResult)
            results.push(amazonResult);
    }
    catch (err) {
        console.error("Amazon scrape failed:", err);
    }
    // Flipkart
    try {
        const flipkartResult = await (0, flipkart_1.scrapeFlipkart)(queryOrUrl);
        if (flipkartResult)
            results.push(flipkartResult);
    }
    catch (err) {
        console.error("Flipkart scrape failed:", err);
    }
    // Walmart
    // try {
    //   const walmartResult = await scrapeWalmart(queryOrUrl);
    //   if (walmartResult) results.push(walmartResult);
    // } catch (err) {
    //   console.error("Walmart scrape failed:", err);
    // }
    return results;
}
