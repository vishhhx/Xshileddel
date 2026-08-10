"use strict";
// webscraping/shopping-site/services/marketplaceScrapers/amazon.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeAmazon = scrapeAmazon;
const _puppeteerHelpers_1 = require("./_puppeteerHelpers");
async function scrapeAmazon(queryOrUrl) {
    const browser = await (0, _puppeteerHelpers_1.launchBrowser)();
    try {
        const page = await (0, _puppeteerHelpers_1.newPageWithDefaults)(browser);
        let productPageUrl = "";
        const isUrl = /^https?:\/\//i.test(queryOrUrl);
        if (isUrl) {
            productPageUrl = queryOrUrl;
            await page.goto(productPageUrl, {
                waitUntil: "networkidle2",
                timeout: 30000,
            });
        }
        else {
            const domain = "https://www.amazon.in";
            const searchUrl = `${domain}/s?k=${encodeURIComponent(queryOrUrl)}`;
            await page.goto(searchUrl, { waitUntil: "networkidle2", timeout: 30000 });
            const link = await page
                .$eval("a.a-link-normal.s-no-outline", (a) => a.href)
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
            .$eval("#productTitle", (el) => el.textContent?.trim())
            .catch(() => null);
        const priceRaw = (await page
            .$eval("#priceblock_ourprice", (el) => el.textContent)
            .catch(() => null)) ||
            (await page
                .$eval("#priceblock_dealprice", (el) => el.textContent)
                .catch(() => null)) ||
            (await page
                .$eval("span.a-price > span.a-offscreen", (el) => el.textContent)
                .catch(() => null)) ||
            null;
        const image = await page
            .$eval("#landingImage, #imgTagWrapperId img", (img) => img.src)
            .catch(() => null);
        const currency = priceRaw &&
            (priceRaw.includes("₹")
                ? "INR"
                : priceRaw.includes("$")
                    ? "USD"
                    : undefined);
        const priceNum = priceRaw ? (0, _puppeteerHelpers_1.parsePriceNumber)(priceRaw) : NaN;
        if (!priceRaw || Number.isNaN(priceNum)) {
            const ldScripts = await page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((n) => n.textContent));
            let foundPrice = null;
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
                }
                catch {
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
    }
    catch (err) {
        await browser.close();
        throw err;
    }
}
