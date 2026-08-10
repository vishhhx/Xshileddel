"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listUserLinkAnalyses = exports.saveLinkAnalysis = exports.RealproductTest = void 0;
const utils_1 = require("../utils");
const puppeteer_1 = __importDefault(require("puppeteer"));
const cheerio = __importStar(require("cheerio"));
const openai_1 = __importDefault(require("openai"));
const linkAnalysis_1 = require("../models/linkAnalysis");
// Initialize OpenAI
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY,
});
/**
 * Custom scraper function using Puppeteer - you can SEE the browser!
 */
async function scrapeUrl(url, headless = false) {
    let browser = null;
    let page = null;
    try {
        console.log("🌐 Opening browser to scrape:", url);
        // Launch browser - set headless: false to SEE it!
        browser = await puppeteer_1.default.launch({
            headless: headless, // false = you can see the browser, true = invisible
            args: [
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-accelerated-2d-canvas",
                "--disable-gpu",
                "--window-size=1920,1080",
            ],
            defaultViewport: {
                width: 1920,
                height: 1080,
            },
        });
        page = await browser.newPage();
        // Set user agent
        await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");
        // Set extra headers
        await page.setExtraHTTPHeaders({
            "Accept-Language": "en-US,en;q=0.9",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        });
        console.log("📄 Navigating to page...");
        // Navigate to the page
        await page.goto(url, {
            waitUntil: "networkidle2",
            timeout: 30000,
        });
        console.log("⏳ Waiting for content to load...");
        // Wait a bit for dynamic content
        await new Promise((resolve) => setTimeout(resolve, 3000));
        // Get page content
        const html = await page.content();
        // Get page title
        const title = await page.title();
        // Extract all links
        const links = await page.evaluate(() => {
            const anchors = Array.from(document.querySelectorAll("a[href]"));
            return anchors.map((a) => a.href);
        });
        console.log("✅ Page loaded successfully");
        console.log(`📊 Found ${links.length} links`);
        // Parse with cheerio for additional extraction
        const $ = cheerio.load(html);
        // Extract meta description
        const metaDescription = $('meta[name="description"]').attr("content") ||
            $('meta[property="og:description"]').attr("content") ||
            "";
        // Extract meta keywords
        const metaKeywords = $('meta[name="keywords"]').attr("content") || "";
        // Extract all text content (clean)
        $("script, style, noscript, iframe").remove();
        const textContent = $("body").text().replace(/\s+/g, " ").trim();
        // Extract price (common patterns)
        let price = null;
        const priceSelectors = [
            'span[class*="price"]',
            'div[class*="price"]',
            'span[id*="price"]',
            ".a-price-whole", // Amazon
            "._30jeq3", // Flipkart
            "span.a-price span.a-offscreen", // Amazon
            "._16Jk6d", // Flipkart price
        ];
        for (const selector of priceSelectors) {
            const priceText = $(selector).first().text().trim();
            if (priceText) {
                const match = priceText.match(/[\d,]+(?:\.\d+)?/);
                if (match) {
                    price = parseFloat(match[0].replace(/,/g, ""));
                    if (price > 0)
                        break;
                }
            }
        }
        // Get security info
        const security = {
            isValid: true,
            protocol: new URL(url).protocol,
        };
        const result = {
            url,
            title,
            metaDescription,
            metaKeywords,
            textContent,
            links: [...new Set(links)], // Remove duplicates
            price,
            WebsiteContent: html,
            security,
            statusCode: 200,
        };
        console.log("✨ Scrape successful:", {
            url,
            title,
            linksCount: links.length,
            hasTextContent: !!textContent,
            price,
        });
        console.log("🔒 Closing browser...");
        return result;
    }
    catch (error) {
        console.error("❌ Scraping failed for", url, ":", error.message);
        throw new Error(`Failed to scrape ${url}: ${error.message}`);
    }
    finally {
        // Always close the browser
        if (page)
            await page.close();
        if (browser)
            await browser.close();
        console.log("✅ Browser closed");
    }
}
/**
 * Use AI to extract the most relevant product URL from search results
 */
async function extractProductUrlWithAI(searchPageContent, productTitle, marketplace) {
    try {
        const links = searchPageContent?.links || [];
        if (links.length === 0)
            return null;
        // Filter links by marketplace domain
        const relevantLinks = links.filter((link) => {
            if (marketplace === "amazon") {
                return (link.includes("amazon.") &&
                    (link.includes("/dp/") || link.includes("/gp/product/")));
            }
            else {
                return link.includes("flipkart.com") && link.includes("/p/");
            }
        });
        if (relevantLinks.length === 0)
            return null;
        if (relevantLinks.length === 1)
            return relevantLinks[0];
        // Use AI to find the best matching product URL
        const prompt = `You are a product URL extraction expert. Given a product title and a list of URLs from a search results page, identify the MOST RELEVANT product page URL.

Product Title: "${productTitle}"

Available URLs from ${marketplace} search results:
${relevantLinks
            .slice(0, 20)
            .map((url, i) => `${i + 1}. ${url}`)
            .join("\n")}

Instructions:
1. Choose the URL that best matches the product title
2. Prefer URLs that are actual product pages (not categories, reviews, or collections)
3. For Amazon: prefer /dp/ URLs
4. For Flipkart: prefer /p/itm URLs with pid parameter
5. Return ONLY the complete URL, nothing else

Best matching product URL:`;
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are an expert at identifying correct product URLs from search results. Return only the URL, no explanation.",
                },
                {
                    role: "user",
                    content: prompt,
                },
            ],
            temperature: 0.1,
            max_tokens: 200,
        });
        const extractedUrl = response.choices[0]?.message?.content?.trim();
        if (extractedUrl && relevantLinks.includes(extractedUrl)) {
            return extractedUrl;
        }
        return relevantLinks[0];
    }
    catch (error) {
        console.error(`AI extraction failed for ${marketplace}:`, error);
        const links = searchPageContent?.links || [];
        return (links.find((link) => {
            if (marketplace === "amazon") {
                return link.includes("amazon.") && link.includes("/dp/");
            }
            return link.includes("flipkart.com") && link.includes("/p/itm");
        }) || null);
    }
}
/**
 * Extract title from scraped data
 */
function pickTitleFromScrape(scrape) {
    if (!scrape) {
        console.log("Scrape object is null or undefined");
        return null;
    }
    console.log("Scrape object keys:", Object.keys(scrape));
    // Direct title field
    if (scrape.title && typeof scrape.title === "string") {
        const cleaned = scrape.title
            .trim()
            .replace(/\s+/g, " ")
            .replace(/\|.*$/, "")
            .replace(/-.*$/, "")
            .trim();
        if (cleaned.length > 5) {
            console.log("Found title from scrape.title:", cleaned);
            return cleaned;
        }
    }
    // Meta description (sometimes contains product name)
    if (scrape.metaDescription && typeof scrape.metaDescription === "string") {
        const desc = scrape.metaDescription.trim();
        if (desc.length > 10 && desc.length < 200) {
            console.log("Found title from metaDescription:", desc);
            return desc;
        }
    }
    // Extract from textContent
    if (scrape.textContent && typeof scrape.textContent === "string") {
        const lines = scrape.textContent
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
        console.log(`Processing ${lines.length} lines from textContent`);
        if (lines.length > 0) {
            for (let i = 0; i < Math.min(15, lines.length); i++) {
                const line = lines[i];
                if (line.length > 15 &&
                    line.length < 250 &&
                    !line.startsWith("http") &&
                    !line.toLowerCase().includes("login") &&
                    !line.toLowerCase().includes("sign in") &&
                    !line.toLowerCase().includes("cart") &&
                    !line.toLowerCase().includes("wishlist") &&
                    !line.toLowerCase().startsWith("home") &&
                    !line.toLowerCase().startsWith("menu") &&
                    !/^[0-9\s\+\-]+$/.test(line)) {
                    console.log(`Found title from textContent line ${i}:`, line);
                    return line;
                }
            }
        }
    }
    // Fallback to WebsiteContent HTML parsing
    if (scrape.WebsiteContent && typeof scrape.WebsiteContent === "string") {
        console.log("Trying to extract from WebsiteContent HTML");
        const $ = cheerio.load(scrape.WebsiteContent);
        // Try <title> tag
        const titleText = $("title").text().trim();
        if (titleText) {
            const cleaned = titleText
                .replace(/\s+/g, " ")
                .replace(/\|.*$/, "")
                .replace(/-.*$/, "")
                .trim();
            if (cleaned.length > 5) {
                console.log("Found title from <title> tag:", cleaned);
                return cleaned;
            }
        }
        // Try <h1> tag
        const h1Text = $("h1").first().text().trim();
        if (h1Text && h1Text.length > 5) {
            console.log("Found title from <h1> tag:", h1Text);
            return h1Text;
        }
        // Try og:title meta tag
        const ogTitle = $('meta[property="og:title"]').attr("content");
        if (ogTitle && ogTitle.trim().length > 5) {
            console.log("Found title from og:title:", ogTitle.trim());
            return ogTitle.trim();
        }
    }
    console.log("Could not extract title from any source");
    return null;
}
function makeAmazonSearchUrl(query) {
    return `https://www.amazon.in/s?k=${encodeURIComponent(query)}`;
}
function makeFlipkartSearchUrl(query) {
    return `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`;
}
/** Parse price from various formats */
function parsePriceFromAny(value) {
    if (value == null)
        return null;
    if (typeof value === "number")
        return value;
    const s = String(value);
    const cleaned = s.replace(/[^\d.,]/g, "").replace(/,/g, "");
    const n = parseFloat(cleaned);
    return Number.isFinite(n) && n > 0 ? n : null;
}
/** Extract price from scrape object using AI assistance */
async function extractPriceFromScrapeWithAI(scrape) {
    if (!scrape)
        return null;
    // First try direct price field from scraper
    if (scrape.price && scrape.price > 0) {
        return scrape.price;
    }
    // Extract from text content
    const text = scrape.textContent || scrape.WebsiteContent || "";
    if (typeof text === "string") {
        const prices = [];
        const rupeeMatches = text.matchAll(/₹\s?([\d,]+(?:\.\d+)?)/g);
        for (const match of rupeeMatches) {
            const price = parseFloat(match[1].replace(/,/g, ""));
            if (price > 100 && price < 1000000)
                prices.push(price);
        }
        const rsMatches = text.matchAll(/Rs\.?\s?([\d,]+(?:\.\d+)?)/gi);
        for (const match of rsMatches) {
            const price = parseFloat(match[1].replace(/,/g, ""));
            if (price > 100 && price < 1000000)
                prices.push(price);
        }
        if (prices.length > 0) {
            if (prices.length > 3) {
                try {
                    const pricesStr = [...new Set(prices)]
                        .sort((a, b) => b - a)
                        .slice(0, 10)
                        .join(", ");
                    const textSnippet = text.slice(0, 1000);
                    const response = await openai.chat.completions.create({
                        model: "gpt-4o-mini",
                        messages: [
                            {
                                role: "system",
                                content: "You are an expert at identifying product prices from e-commerce pages. Return only the number, no currency symbols or text.",
                            },
                            {
                                role: "user",
                                content: `From this product page text, identify the MAIN PRODUCT PRICE (not MRP, not discounted price labels, just the actual selling price):\n\nFound prices: ${pricesStr}\n\nPage snippet: ${textSnippet}\n\nActual product price (number only):`,
                            },
                        ],
                        temperature: 0.1,
                        max_tokens: 20,
                    });
                    const aiPrice = parseFloat(response.choices[0]?.message?.content?.trim() || "");
                    if (aiPrice && prices.includes(aiPrice)) {
                        return aiPrice;
                    }
                }
                catch (error) {
                    console.error("AI price extraction failed:", error);
                }
            }
            // Fallback: return most common price
            const priceMap = new Map();
            prices.forEach((p) => priceMap.set(p, (priceMap.get(p) || 0) + 1));
            const sorted = Array.from(priceMap.entries()).sort((a, b) => b[1] - a[1]);
            return sorted[0][0];
        }
    }
    return null;
}
/** Token overlap similarity (0..1) */
function tokenOverlapScore(a, b) {
    if (!a || !b)
        return 0;
    const normalize = (s) => s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2);
    const ta = normalize(a);
    const tb = normalize(b);
    if (ta.length === 0 || tb.length === 0)
        return 0;
    const seta = new Set(ta);
    const setb = new Set(tb);
    let inter = 0;
    for (const t of seta) {
        if (setb.has(t))
            inter++;
    }
    const union = new Set([...seta, ...setb]).size;
    return union === 0 ? 0 : inter / union;
}
/**
 * Check if URL is a valid product page
 */
function isProductUrl(url) {
    if (url.includes("amazon.") &&
        (url.includes("/dp/") || url.includes("/gp/product/"))) {
        return true;
    }
    if (url.includes("flipkart.com") && url.includes("/p/itm")) {
        return true;
    }
    return false;
}
/**
 * Main handler
 */
exports.RealproductTest = (0, utils_1.asyncHandler)(async (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: "Missing `url` in body" });
    }
    try {
        // 1. Scrape original URL
        console.log("Scraping original URL:", url);
        const productScrap = await scrapeUrl(url);
        // Debug: Log the scrape result structure
        console.log("Scrape result type:", typeof productScrap);
        console.log("Scrape result keys:", productScrap ? Object.keys(productScrap) : "null");
        const originalTitle = pickTitleFromScrape(productScrap) || "";
        console.log("Extracted Original Title:", originalTitle);
        const looksLikeProduct = isProductUrl(url);
        if (!originalTitle) {
            return res.status(400).json({
                error: "Could not extract product title from URL",
                suggestion: "Please provide a valid product page URL",
                debug: {
                    scrapedData: {
                        hasTitle: !!productScrap?.title,
                        hasTextContent: !!productScrap?.textContent,
                        hasWebsiteContent: !!productScrap?.WebsiteContent,
                        availableKeys: productScrap ? Object.keys(productScrap) : [],
                        titleValue: productScrap?.title || "not found",
                        textContentPreview: productScrap?.textContent
                            ? productScrap.textContent.substring(0, 200)
                            : "not found",
                    },
                },
            });
        }
        // 2. Build marketplace search URLs
        const query = originalTitle;
        const amazonSearchUrl = makeAmazonSearchUrl(query);
        const flipkartSearchUrl = makeFlipkartSearchUrl(query);
        console.log("Searching Amazon:", amazonSearchUrl);
        console.log("Searching Flipkart:", flipkartSearchUrl);
        // 3. Scrape search pages
        const [amazonSearchScrape, flipkartSearchScrape] = await Promise.all([
            scrapeUrl(amazonSearchUrl).catch((e) => {
                console.error("Amazon search failed:", e.message);
                return null;
            }),
            scrapeUrl(flipkartSearchUrl).catch((e) => {
                console.error("Flipkart search failed:", e.message);
                return null;
            }),
        ]);
        // 4. Use AI to extract best product URLs from search results
        console.log("Using AI to extract product URLs...");
        const [amazonProductLink, flipkartProductLink] = await Promise.all([
            extractProductUrlWithAI(amazonSearchScrape, originalTitle, "amazon"),
            extractProductUrlWithAI(flipkartSearchScrape, originalTitle, "flipkart"),
        ]);
        console.log("Amazon Product Link (AI):", amazonProductLink);
        console.log("Flipkart Product Link (AI):", flipkartProductLink);
        // 5. Scrape product pages
        const [amazonProductScrape, flipkartProductScrape] = await Promise.all([
            amazonProductLink
                ? scrapeUrl(amazonProductLink).catch((e) => {
                    console.error("Amazon product scrape failed:", e.message);
                    return null;
                })
                : Promise.resolve(null),
            flipkartProductLink
                ? scrapeUrl(flipkartProductLink).catch((e) => {
                    console.error("Flipkart product scrape failed:", e.message);
                    return null;
                })
                : Promise.resolve(null),
        ]);
        // 6. Extract prices and titles (with AI assistance for prices)
        console.log("Extracting prices with AI...");
        const [originalPrice, amazonPrice, flipkartPrice] = await Promise.all([
            extractPriceFromScrapeWithAI(productScrap),
            extractPriceFromScrapeWithAI(amazonProductScrape),
            extractPriceFromScrapeWithAI(flipkartProductScrape),
        ]);
        const amazonTitle = pickTitleFromScrape(amazonProductScrape) || "";
        const flipkartTitle = pickTitleFromScrape(flipkartProductScrape) || "";
        console.log("Prices - Original:", originalPrice, "Amazon:", amazonPrice, "Flipkart:", flipkartPrice);
        // 7. Calculate similarities
        const simAmazon = tokenOverlapScore(originalTitle, amazonTitle);
        const simFlipkart = tokenOverlapScore(originalTitle, flipkartTitle);
        console.log("Similarities - Amazon:", simAmazon.toFixed(2), "Flipkart:", simFlipkart.toFixed(2));
        // 8. Validate product
        const titleSimilarityThreshold = 0.25;
        const maxSimilarity = Math.max(simAmazon, simFlipkart);
        const isValidByTitle = maxSimilarity >= titleSimilarityThreshold;
        const isValidByPrice = (() => {
            if (originalPrice == null)
                return false;
            const candidates = [amazonPrice, flipkartPrice].filter((p) => p != null);
            if (candidates.length === 0)
                return false;
            for (const p of candidates) {
                const ratio = originalPrice / p;
                if (ratio >= 0.5 && ratio <= 1.5)
                    return true;
            }
            return false;
        })();
        // 9. Use AI to generate detailed verdict
        console.log("Generating AI verdict...");
        let aiVerdict = null;
        try {
            const verdictPrompt = `You are a product validation expert. Analyze if the given URL is a valid product page based on the following data:

**Original URL:** ${url}
**Original Product Title:** ${originalTitle}
**Original Price:** ${originalPrice ? `₹${originalPrice}` : "Not found"}

**Marketplace Comparison:**

Amazon:
- Product Link: ${amazonProductLink || "Not found"}
- Product Title: ${amazonTitle || "Not found"}
- Price: ${amazonPrice ? `₹${amazonPrice}` : "Not found"}
- Title Similarity: ${(simAmazon * 100).toFixed(1)}%

Flipkart:
- Product Link: ${flipkartProductLink || "Not found"}
- Product Title: ${flipkartTitle || "Not found"}
- Price: ${flipkartPrice ? `₹${flipkartPrice}` : "Not found"}
- Title Similarity: ${(simFlipkart * 100).toFixed(1)}%

**Analysis Criteria:**
1. Is the URL structure valid for a product page?
2. Does the title match products found on Amazon/Flipkart?
3. Is the price reasonable compared to marketplace prices?
4. Are there any red flags (e.g., fake site, scam, extremely low prices)?

**Provide a detailed verdict in JSON format:**
{
  "isValid": true/false,
  "confidence": "high/medium/low",
  "score": 0-100,
  "reasoning": "Detailed explanation of why this URL is valid or invalid",
  "redFlags": ["list of any concerns or red flags"],
  "recommendations": ["suggestions for the user"]
}

Be thorough and consider all factors. If prices don't match, explain possible reasons (different variant, seller, discount, etc.).`;
            const aiResponse = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert product validator with deep knowledge of e-commerce platforms. Provide detailed, accurate analysis in JSON format.",
                    },
                    {
                        role: "user",
                        content: verdictPrompt,
                    },
                ],
                temperature: 0.3,
                max_tokens: 800,
                response_format: { type: "json_object" },
            });
            const aiContent = aiResponse.choices[0]?.message?.content;
            if (aiContent) {
                aiVerdict = JSON.parse(aiContent);
            }
        }
        catch (error) {
            console.error("AI verdict generation failed:", error);
        }
        // Fallback verdict if AI fails
        const fallbackVerdict = {
            validUrl: looksLikeProduct && (isValidByTitle || isValidByPrice),
            reason: !looksLikeProduct
                ? "URL does not match product page patterns"
                : isValidByTitle
                    ? `Title similarity (${(maxSimilarity * 100).toFixed(1)}%) matches marketplace products`
                    : isValidByPrice
                        ? "Price within expected range compared to marketplaces"
                        : "No good title or price match found with marketplace products",
            confidence: maxSimilarity > 0.5 ? "high" : maxSimilarity > 0.3 ? "medium" : "low",
        };
        // 10. Build response
        const priceComparison = {
            originalPrice,
            amazonPrice,
            flipkartPrice,
            amazonLink: amazonProductLink,
            flipkartLink: flipkartProductLink,
            amazonSimilarity: simAmazon.toFixed(2),
            flipkartSimilarity: simFlipkart.toFixed(2),
            priceDifference: originalPrice && amazonPrice
                ? `${((Math.abs(originalPrice - amazonPrice) / amazonPrice) *
                    100).toFixed(1)}% vs Amazon`
                : originalPrice && flipkartPrice
                    ? `${((Math.abs(originalPrice - flipkartPrice) / flipkartPrice) *
                        100).toFixed(1)}% vs Flipkart`
                    : "N/A",
        };
        return res.status(200).json({
            original: {
                url,
                title: originalTitle,
                price: originalPrice,
            },
            marketplaces: {
                amazon: {
                    searchUrl: amazonSearchUrl,
                    productLink: amazonProductLink,
                    title: amazonTitle,
                    price: amazonPrice,
                    similarity: simAmazon.toFixed(2),
                },
                flipkart: {
                    searchUrl: flipkartSearchUrl,
                    productLink: flipkartProductLink,
                    title: flipkartTitle,
                    price: flipkartPrice,
                    similarity: simFlipkart.toFixed(2),
                },
            },
            comparison: priceComparison,
            verdict: aiVerdict || fallbackVerdict,
            aiAnalysis: aiVerdict
                ? {
                    isValid: aiVerdict.isValid,
                    score: aiVerdict.score,
                    confidence: aiVerdict.confidence,
                    reasoning: aiVerdict.reasoning,
                    redFlags: aiVerdict.redFlags || [],
                    recommendations: aiVerdict.recommendations || [],
                }
                : null,
        });
    }
    catch (error) {
        console.error("RealproductTest error:", error);
        return res.status(500).json({
            error: error?.message ?? "Internal server error",
            details: process.env.NODE_ENV === "development" ? error.stack : undefined,
        });
    }
});
// ...........................................................................................................................
exports.saveLinkAnalysis = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user; // assuming user id comes from auth middleware
    const data = req.body;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const newAnalysis = new linkAnalysis_1.LinkAnalysisModel({
            userId,
            ...data,
            user: userId, // add user reference if your schema supports it
        });
        const savedAnalysis = await newAnalysis.save();
        return res.status(201).json(savedAnalysis);
    }
    catch (error) {
        console.error("Error saving link analysis:", error);
        return res.status(500).json({ message: "Failed to save link analysis" });
    }
});
// ------------------- LIST LINK ANALYSIS BY USER -------------------
exports.listUserLinkAnalyses = (0, utils_1.asyncHandler)(async (req, res) => {
    const { userId } = req.user;
    if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const analyses = await linkAnalysis_1.LinkAnalysisModel.find({ userId: userId }).sort({
            createdAt: -1,
        });
        return res.status(200).json(analyses);
    }
    catch (error) {
        console.error("Error fetching user link analyses:", error);
        return res.status(500).json({ message: "Failed to fetch link analyses" });
    }
});
