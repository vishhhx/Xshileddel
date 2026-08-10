// webscraping/shopping-site/services/marketplaceScrapers/index.ts

import type { PriceSource } from "../../types/marketplace";
import { scrapeAmazon } from "./amazon";
import { scrapeFlipkart } from "./flipkart";
// import { scrapeWalmart } from "./walmart"; // Uncomment when Walmart scraper is ready

/**
 * Scrape product from multiple trusted marketplaces
 * @param queryOrUrl - product name or direct product URL
 */
export async function scrapeTrustedMarketplaces(
  queryOrUrl: string
): Promise<PriceSource[]> {
  const results: PriceSource[] = [];

  // Amazon
  try {
    const amazonResult = await scrapeAmazon(queryOrUrl);
    if (amazonResult) results.push(amazonResult);
  } catch (err) {
    console.error("Amazon scrape failed:", err);
  }

  // Flipkart
  try {
    const flipkartResult = await scrapeFlipkart(queryOrUrl);
    if (flipkartResult) results.push(flipkartResult);
  } catch (err) {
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
