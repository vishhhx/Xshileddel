// shopping-site/services/productScraper.ts

import puppeteer, { Browser, Page } from "puppeteer";
import type { ProductData } from "../types/scan";
import {
  launchBrowser,
  newPageWithDefaults,
  parsePriceNumber,
} from "./marketplaceScrapers/_puppeteerHelpers";

/**
 * Scrape product info from a suspicious or unknown e-commerce site
 */
export async function scrapeSuspiciousProduct(
  url: string
): Promise<ProductData | null> {
  const browser: Browser = await launchBrowser();

  try {
    console.log("[Scraper] Launching browser...");
    const page: Page = await newPageWithDefaults(browser);
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

    // Scroll slowly to trigger lazy-load content
    await autoScroll(page);
    await sleep(1000);

    // --- Extract title ---
    const title =
      (await queryText(page, [
        "meta[property='og:title']",
        "title",
        "h1",
        "h2",
      ])) ?? "Unknown Product";

    // --- Extract price ---
    const priceSelectors = [
      "meta[property='product:price:amount']",
      "[itemprop='price']",
      ".price",
      ".amount",
      "span[class*='price']",
      "div[class*='price']",
    ];
    const priceRaw = await queryContent(page, priceSelectors);
    const price = priceRaw ? parsePriceNumber(priceRaw) : NaN;

    // --- Extract image ---
    const image = await queryContent(page, [
      "meta[property='og:image']",
      "img",
    ]);

    // --- Extract description ---
    const description = await queryContent(page, [
      "meta[name='description']",
      "[itemprop='description']",
      ".description",
      "p",
    ]);

    // --- Try JSON-LD structured data as fallback ---
    if ((!priceRaw || isNaN(price)) && (await hasStructuredData(page))) {
      const structured = await extractStructuredData(page);
      if (structured?.price && structured?.name) {
        await browser.close();
        return {
          name: structured.name,
          price: structured.price,
          currency: structured.currency ?? "INR",
          image: structured.image,
          description: structured.description,
          url,
        };
      }
    }

    await browser.close();

    if (!title || !price || isNaN(price)) {
      console.warn(
        "[Scraper] Missing title or price. Likely a dynamic JS site."
      );
      return null;
    }

    return {
      name: title,
      price,
      currency: priceRaw?.includes("₹")
        ? "INR"
        : priceRaw?.includes("$")
        ? "USD"
        : undefined,
      image,
      description,
      url,
    };
  } catch (err) {
    console.error("[Scraper] Error scraping product:", err);
    await browser.close();
    return null;
  }
}

// --------------------
// 🧩 Helper Functions
// --------------------

async function queryText(
  page: Page,
  selectors: string[]
): Promise<string | undefined> {
  for (const sel of selectors) {
    try {
      const val = await page.$eval(
        sel,
        (el: any) => el.textContent?.trim() || undefined
      );
      if (val) return val;
    } catch {}
  }
  return undefined;
}

async function queryContent(
  page: Page,
  selectors: string[]
): Promise<string | undefined> {
  for (const sel of selectors) {
    try {
      const val = await page.$eval(
        sel,
        (el: any) =>
          el.getAttribute("content") || el.textContent?.trim() || undefined
      );
      if (val) return val;
    } catch {}
  }
  return undefined;
}

async function hasStructuredData(page: Page): Promise<boolean> {
  const scripts = await page.$$eval(
    'script[type="application/ld+json"]',
    (nodes) => nodes.length
  );
  return scripts > 0;
}

async function extractStructuredData(page: Page): Promise<any | null> {
  const scripts = await page.$$eval(
    'script[type="application/ld+json"]',
    (nodes) => nodes.map((n) => n.textContent)
  );
  for (const s of scripts) {
    try {
      const json = JSON.parse(s || "{}");
      if (json?.offers?.price) {
        return {
          name: json.name,
          price: Number(json.offers.price),
          currency: json.offers.priceCurrency,
          description: json.description,
          image: json.image,
        };
      }
    } catch {}
  }
  return null;
}

async function autoScroll(page: Page) {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let totalHeight = 0;
      const distance = 200;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;
        if (totalHeight >= scrollHeight - window.innerHeight) {
          clearInterval(timer);
          resolve();
        }
      }, 100);
    });
  });
}

/** Sleep helper to replace deprecated waitForTimeout */
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
