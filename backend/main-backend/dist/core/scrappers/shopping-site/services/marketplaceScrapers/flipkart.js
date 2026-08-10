"use strict";
// webscraping/shopping-site/services/marketplaceScrapers/flipkart.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeFlipkart = scrapeFlipkart;
const _puppeteerHelpers_1 = require("./_puppeteerHelpers");
async function scrapeFlipkart(queryOrUrl) {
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
            const domain = "https://www.flipkart.com";
            const searchUrl = `${domain}/search?q=${encodeURIComponent(queryOrUrl)}`;
            await page.goto(searchUrl, { waitUntil: "networkidle2", timeout: 30000 });
            const link = await page
                .$eval("a.s1Q9rs, a.IRpwTa", (a) => a.href)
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
        await new Promise(resolve => setTimeout(resolve, 500));
        const title = await page
            .$eval("span.B_NuCI, span._35KyD6", (el) => el.textContent?.trim())
            .catch(() => null);
        const priceRaw = await page
            .$eval("div._30jeq3, div._16Jk6d", (el) => el.textContent)
            .catch(() => null);
        const priceNum = priceRaw ? (0, _puppeteerHelpers_1.parsePriceNumber)(priceRaw) : NaN;
        const currency = priceRaw && priceRaw.includes("₹") ? "INR" : undefined;
        const image = await page
            .$eval("img._396cs4, img._2r_T1I", (img) => img.src)
            .catch(() => null);
        await browser.close();
        if (!title || !priceNum)
            return null;
        return {
            source: "flipkart.com",
            price: priceNum,
            currency: currency ?? "INR",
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
