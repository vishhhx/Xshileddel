// webscraping/shopping-site/services/marketplaceScrapers/amazon.ts

import type { PriceSource } from "../../types/marketplace";
import puppeteer, { Browser, Page } from "puppeteer";
import {
  launchBrowser,
  newPageWithDefaults,
  parsePriceNumber,
} from "./_puppeteerHelpers";

export async function scrapeAmazon(
  queryOrUrl: string
): Promise<PriceSource | null> {
  const browser: Browser = await launchBrowser();
  try {
    const page: Page = await newPageWithDefaults(browser);

    let productPageUrl = "";
    const isUrl = /^https?:\/\//i.test(queryOrUrl);

    if (isUrl) {
      productPageUrl = queryOrUrl;
      await page.goto(productPageUrl, {
        waitUntil: "networkidle2",
        timeout: 30000,
      });
    } else {
      const domain = "https://www.amazon.in";
      const searchUrl = `${domain}/s?k=${encodeURIComponent(queryOrUrl)}`;
      await page.goto(searchUrl, { waitUntil: "networkidle2", timeout: 30000 });

      const link = await page
        .$eval("a.a-link-normal.s-no-outline", (a: any) => a.href)
        .catch(() => null);
      if (!link) {
        await browser.close();
        return null;
      }

      productPageUrl = link;
      await page.goto(productPageUrl, {
        waitUntil: "networkidle2",
        timeout: 30000,
      });
    }

    await new Promise((resolve) => setTimeout(resolve, 500));

    const title = await page
      .$eval("#productTitle", (el: any) => el.textContent?.trim())
      .catch(() => null);

    const priceRaw =
      (await page
        .$eval("#priceblock_ourprice", (el: any) => el.textContent)
        .catch(() => null)) ||
      (await page
        .$eval("#priceblock_dealprice", (el: any) => el.textContent)
        .catch(() => null)) ||
      (await page
        .$eval("span.a-price > span.a-offscreen", (el: any) => el.textContent)
        .catch(() => null)) ||
      null;

    const image = await page
      .$eval("#landingImage, #imgTagWrapperId img", (img: any) => img.src)
      .catch(() => null);

    const currency =
      priceRaw &&
      (priceRaw.includes("₹")
        ? "INR"
        : priceRaw.includes("$")
        ? "USD"
        : undefined);

    const priceNum = priceRaw ? parsePriceNumber(priceRaw) : NaN;

    if (!priceRaw || Number.isNaN(priceNum)) {
      const ldScripts = await page.$$eval(
        'script[type="application/ld+json"]',
        (nodes) => nodes.map((n) => n.textContent)
      );
      let foundPrice: number | null = null;
      for (const script of ldScripts) {
        try {
          const json = JSON.parse(script || "{}");
          if (json?.offers?.price) {
            const p = Number(json.offers.price);
            if (!isNaN(p)) {
              foundPrice = p;
              break;
            }
          }
        } catch {
          continue;
        }
      }
      if (foundPrice) {
        await browser.close();
        return {
          source: "amazon.in",
          price: foundPrice,
          currency: currency ?? "INR",
          url: productPageUrl,
          title: title ?? undefined,
          image: image ?? undefined,
          rawPriceText: priceRaw ?? undefined,
        };
      }
      await browser.close();
      return null;
    }

    await browser.close();
    return {
      source: "amazon.in",
      price: priceNum,
      currency,
      url: productPageUrl,
      title: title ?? undefined,
      image: image ?? undefined,
      rawPriceText: priceRaw ?? undefined,
    };
  } catch (err) {
    await browser.close();
    throw err;
  }
}
