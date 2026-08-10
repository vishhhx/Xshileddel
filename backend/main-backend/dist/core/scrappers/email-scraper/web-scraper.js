"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scrapeSiteSafety = scrapeSiteSafety;
exports.scrapeWebsiteContent = scrapeWebsiteContent;
exports.scrapeAll = scrapeAll;
const puppeteer_1 = __importDefault(require("puppeteer"));
const url_1 = require("url");
const https_1 = __importDefault(require("https"));
const defaultOpts = {
    headless: false,
    timeoutMs: 30000,
    maxExternalLinksSample: 10,
};
/**
 * Scrape website safety details using Puppeteer.
 */
async function scrapeSiteSafety(requestedUrl, opts) {
    const options = { ...defaultOpts, ...(opts || {}) };
    const browser = await puppeteer_1.default.launch({ headless: options.headless });
    const page = await browser.newPage();
    await page.setUserAgent("Shield-SiteSafetyBot/1.0 (+https://shield.ai) Puppeteer");
    const redirects = [];
    const notes = [];
    const resourceUrls = [];
    let mainResponse = null;
    page.on("response", (response) => {
        if (response.request().resourceType() === "document") {
            mainResponse = response;
        }
    });
    page.on("requestfinished", (req) => {
        try {
            resourceUrls.push(req.url());
        }
        catch {
            // ignore
        }
    });
    try {
        const gotoResponse = await page.goto(requestedUrl, {
            waitUntil: ["domcontentloaded", "networkidle2"],
            timeout: options.timeoutMs,
        });
        if (gotoResponse) {
            const chain = gotoResponse.request().redirectChain();
            redirects.push(...chain.map((r) => r.url()));
        }
        const finalUrl = page.url();
        const httpStatus = gotoResponse?.status();
        const statusText = gotoResponse?.statusText();
        const headers = gotoResponse?.headers() || {};
        const serverHeader = headers["server"] || null;
        const contentLength = headers["content-length"] !== undefined
            ? parseInt(headers["content-length"], 10)
            : null;
        const pageTitle = await page.title();
        const metaDescription = (await page
            .$eval('head > meta[name="description"]', (el) => el.getAttribute("content"))
            .catch(() => null)) || null;
        const domInfo = await page.evaluate(() => {
            const anchors = Array.from(document.querySelectorAll("a[href]")).map((a) => a.href);
            const scripts = Array.from(document.querySelectorAll("script"));
            const inlineScriptCount = scripts.filter((s) => !s.src).length;
            const externalScriptSrcs = scripts
                .map((s) => s.src)
                .filter((s) => !!s);
            return { anchors, inlineScriptCount, externalScriptSrcs };
        });
        const parsedFinal = new url_1.URL(finalUrl);
        const origin = parsedFinal.origin;
        let internalLinkCount = 0;
        let externalLinkCount = 0;
        const externalLinksSet = new Set();
        for (const href of domInfo.anchors) {
            try {
                const u = new url_1.URL(href, finalUrl);
                if (u.origin === origin)
                    internalLinkCount++;
                else {
                    externalLinkCount++;
                    externalLinksSet.add(u.href);
                }
            }
            catch {
                // ignore invalid URLs
            }
        }
        const externalScriptHosts = Array.from(new Set(domInfo.externalScriptSrcs
            .map((s) => {
            try {
                return new url_1.URL(s, finalUrl).hostname;
            }
            catch {
                return null;
            }
        })
            .filter(Boolean)));
        const isHttps = finalUrl.toLowerCase().startsWith("https:");
        const hasMixedContent = isHttps
            ? resourceUrls.some((r) => r.toLowerCase().startsWith("http:"))
            : false;
        let certificate = null;
        try {
            const sec = gotoResponse?.securityDetails?.();
            if (sec) {
                certificate = {
                    subjectName: sec.subjectName(),
                    issuer: sec.issuer(),
                    validFrom: sec.validFrom(),
                    validTo: sec.validTo(),
                    protocol: sec.protocol(),
                    raw: {
                        subjectName: sec.subjectName(),
                        issuer: sec.issuer(),
                        validFrom: sec.validFrom(),
                        validTo: sec.validTo(),
                        protocol: sec.protocol(),
                        sanList: sec.subjectAlternativeNames(),
                    },
                };
            }
        }
        catch {
            // ignore
        }
        const snapshot = {
            requestedUrl,
            finalUrl,
            httpStatus,
            statusText,
            pageTitle,
            metaDescription,
            isHttps,
            hasMixedContent,
            internalLinkCount,
            externalLinkCount,
            sampleExternalLinks: Array.from(externalLinksSet).slice(0, options.maxExternalLinksSample),
            externalScriptHosts,
            inlineScriptCount: domInfo.inlineScriptCount,
            serverHeader,
            contentLength,
            certificate,
            redirects: redirects.length ? redirects : undefined,
            fetchedAt: new Date().toISOString(),
            notes: notes.length ? notes : undefined,
        };
        await browser.close();
        return snapshot;
    }
    catch (err) {
        await browser.close();
        throw new Error(`Failed to scrape ${requestedUrl}: ${err instanceof Error ? err.message : String(err)}`);
    }
}
async function getSSLCertificate(url) {
    return new Promise((resolve) => {
        try {
            const { hostname } = new url_1.URL(url);
            const req = https_1.default.request({ host: hostname, port: 443, method: "GET" }, (res) => {
                const socket = res.socket;
                const cert = socket.getPeerCertificate();
                if (!cert || !cert.subject) {
                    resolve(null);
                    return;
                }
                const validFrom = new Date(cert.valid_from).getTime();
                const validTo = new Date(cert.valid_to).getTime();
                const validDaysRemaining = Math.ceil((validTo - Date.now()) / (1000 * 60 * 60 * 24));
                resolve({
                    subjectName: cert.subject.CN || "Unknown",
                    issuer: cert.issuer.O || "Unknown",
                    validFrom,
                    validTo,
                    validDaysRemaining,
                    isValid: Date.now() >= validFrom && Date.now() <= validTo,
                });
            });
            req.on("error", () => resolve(null));
            req.end();
        }
        catch {
            resolve(null);
        }
    });
}
function cleanText(raw) {
    return raw
        .replace(/\s+/g, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&[a-z]+;/gi, "")
        .trim();
}
async function scrapeWebsiteContent(url) {
    let browser = null;
    try {
        browser = await puppeteer_1.default.launch({
            headless: true,
            args: ["--no-sandbox"],
        });
        const page = await browser.newPage();
        await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
            "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        // Extract metadata
        const metadata = await page.evaluate(() => {
            const getMeta = (name) => document
                .querySelector(`meta[name="${name}"]`)
                ?.getAttribute("content") || "";
            return {
                title: document.title || "",
                metaDescription: getMeta("description"),
                metaKeywords: getMeta("keywords"),
            };
        });
        const textContent = await page.evaluate(() => {
            const tagsToIgnore = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "IFRAME"]);
            let visibleText = "";
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
            while (walker.nextNode()) {
                const node = walker.currentNode;
                if (node.parentElement &&
                    !tagsToIgnore.has(node.parentElement.tagName)) {
                    const text = node.textContent?.trim();
                    if (text && text.length > 30)
                        visibleText += text + " ";
                }
            }
            return visibleText;
        });
        const links = await page.evaluate(() => Array.from(document.querySelectorAll("a"))
            .map((a) => a.href)
            .filter((href) => href && href.startsWith("http")));
        const security = await getSSLCertificate(url);
        return {
            url,
            ...metadata,
            textContent: cleanText(textContent).slice(0, 10000), // limit for safety
            links: [...new Set(links)],
            security,
        };
    }
    catch (err) {
        console.error("Scraper error:", err);
        return null;
    }
    finally {
        if (browser)
            await browser.close();
    }
}
async function scrapeAll(url) {
    try {
        const [safetyResult, contentResult] = await Promise.all([
            scrapeSiteSafety(url),
            scrapeWebsiteContent(url),
        ]);
        return {
            SiteSafetySnapshot: safetyResult,
            WebsiteContent: contentResult,
        };
    }
    catch (err) {
        console.error("Error scraping:", err);
        throw err;
    }
}
