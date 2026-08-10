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
const tesseract_js_1 = __importDefault(require("tesseract.js"));
const jsqr_1 = __importDefault(require("jsqr"));
const canvas_1 = require("canvas");
const axios_1 = __importDefault(require("axios"));
const cheerio = __importStar(require("cheerio"));
const openai_1 = __importDefault(require("openai"));
const puppeteer_1 = __importDefault(require("puppeteer"));
// Global browser instance
let browserInstance = null;
// Get or create browser instance
async function getBrowser() {
    if (!browserInstance) {
        browserInstance = await puppeteer_1.default.launch({
            headless: false,
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });
    }
    return browserInstance;
}
// Initialize OpenAI client
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY,
});
class AdVerificationController {
    // Main controller method
    static async verifyAdvertisement(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "No image file uploaded",
                });
            }
            console.log("Processing image for verification...");
            const analysisResults = {
                imageText: null,
                qrData: null,
                websiteData: null,
                verificationScore: 0,
                flags: [],
                isGenuine: false,
                confidence: "Low",
                recommendations: [],
            };
            // Step 1: Extract text from image using OCR
            analysisResults.imageText = await this.extractTextFromImage(req.file.buffer);
            // Step 2: Detect and decode QR code
            analysisResults.qrData = await this.scanQRCode(req.file.buffer);
            // Step 3: If QR code found, scrape the website
            if (analysisResults.qrData?.url) {
                analysisResults.websiteData = await this.scrapeWebsite(analysisResults.qrData.url);
            }
            // Step 4: Use ChatGPT for AI-powered analysis
            analysisResults.aiAnalysis = await this.analyzeWithChatGPT(analysisResults);
            // Step 5: Analyze and verify authenticity
            const verification = await this.analyzeAuthenticity(analysisResults);
            // Step 6: Generate comprehensive report
            const report = this.generateVerificationReport({
                ...analysisResults,
                ...verification,
            });
            return res.status(200).json({
                success: true,
                data: report,
            });
        }
        catch (error) {
            console.error("Error in ad verification:", error);
            return res.status(500).json({
                success: false,
                message: "Error processing image",
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    }
    // Extract text from image using Tesseract OCR
    static async extractTextFromImage(imageBuffer) {
        try {
            console.log("Extracting text from image...");
            const result = (await tesseract_js_1.default.recognize(imageBuffer, "eng", {
                logger: (m) => console.log(m),
            }));
            const pageData = result.data;
            const words = [];
            if (pageData && pageData.words && Array.isArray(pageData.words)) {
                words.push(...pageData.words.map((w) => ({
                    text: w.text,
                    confidence: w.confidence,
                })));
            }
            let blocks = 0;
            if (pageData && pageData.blocks && Array.isArray(pageData.blocks)) {
                blocks = pageData.blocks.length;
            }
            const extractedText = pageData.text || "";
            // Extract URLs from the banner text
            const urlRegex = /https?:\/\/[^\s\)]+|www\.[^\s\)]+|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\/[^\s\)]*/g;
            const urlsInBanner = extractedText.match(urlRegex) || [];
            console.log(`Found ${urlsInBanner.length} URLs in banner text`);
            if (urlsInBanner.length > 0) {
                console.log("URLs found in banner:", urlsInBanner);
                // Open URLs found in banner
                await this.openLinksInBrowser(urlsInBanner, 10);
            }
            return {
                text: extractedText,
                confidence: pageData.confidence || 0,
                words: words,
                blocks: blocks,
                detectedLanguages: pageData.text ? ["English"] : [],
            };
        }
        catch (error) {
            console.error("OCR Error:", error);
            return {
                text: "",
                confidence: 0,
                words: [],
                blocks: 0,
                detectedLanguages: [],
            };
        }
    }
    // Scan for QR code in image
    static async scanQRCode(imageBuffer) {
        try {
            console.log("Scanning for QR code...");
            const image = await (0, canvas_1.loadImage)(imageBuffer);
            const canvas = (0, canvas_1.createCanvas)(image.width, image.height);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(image, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = (0, jsqr_1.default)(imageData.data, imageData.width, imageData.height);
            if (code) {
                const isURL = this.isValidURL(code.data);
                return {
                    found: true,
                    data: code.data,
                    url: isURL ? code.data : null,
                    location: code.location,
                    isValidURL: isURL,
                };
            }
            return { found: false, data: null, url: null, isValidURL: false };
        }
        catch (error) {
            console.error("QR Scan Error:", error);
            return {
                found: false,
                data: null,
                url: null,
                isValidURL: false,
                error: error instanceof Error ? error.message : "Unknown error",
            };
        }
    }
    // Scrape website from QR code URL
    static async scrapeWebsite(url) {
        try {
            console.log("Scraping website:", url);
            const response = await axios_1.default.get(url, {
                timeout: 10000,
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
                maxRedirects: 5,
            });
            const $ = cheerio.load(response.data);
            // Extract all links and convert relative URLs to absolute
            const allLinks = $("a[href]")
                .map((i, el) => {
                const href = $(el).attr("href");
                if (!href)
                    return null;
                // Convert relative URLs to absolute
                try {
                    const absoluteUrl = new URL(href, url).href;
                    return absoluteUrl;
                }
                catch {
                    return null;
                }
            })
                .get()
                .filter((link) => link !== null)
                .slice(0, 50);
            console.log(`Extracted ${allLinks.length} links from website`);
            console.log("Links found:", allLinks);
            // Open links in browser (up to 5 links, delay between opens)
            const openedLinks = await this.openLinksInBrowser(allLinks, 5);
            const websiteData = {
                url: url,
                finalURL: response.request?.res?.responseUrl || url,
                statusCode: response.status,
                title: $("title").text().trim(),
                metaDescription: $('meta[name="description"]').attr("content") || "",
                metaKeywords: $('meta[name="keywords"]').attr("content") || "",
                headings: {
                    h1: $("h1")
                        .map((i, el) => $(el).text().trim())
                        .get(),
                    h2: $("h2")
                        .map((i, el) => $(el).text().trim())
                        .get(),
                },
                bodyText: $("body")
                    .text()
                    .replace(/\s+/g, " ")
                    .trim()
                    .substring(0, 5000),
                links: allLinks,
                images: $("img[src]")
                    .map((i, el) => $(el).attr("src"))
                    .get()
                    .slice(0, 20),
                scripts: $("script[src]")
                    .map((i, el) => $(el).attr("src"))
                    .get()
                    .slice(0, 20),
                contactInfo: this.extractContactInfo($),
                socialMedia: this.extractSocialMedia($),
                hasSSL: url.startsWith("https://"),
                domain: new URL(url).hostname,
                hasPrivacyPolicy: $('a[href*="privacy"]').length > 0,
                hasTerms: $('a[href*="terms"]').length > 0,
                hasCookiePolicy: $('a[href*="cookie"]').length > 0,
                accessible: true,
                openedLinks: openedLinks,
            };
            return websiteData;
        }
        catch (error) {
            console.error("Scraping Error:", error);
            return {
                url: url,
                error: error instanceof Error ? error.message : "Unknown error",
                statusCode: axios_1.default.isAxiosError(error) ? error.response?.status : 0,
                accessible: false,
            };
        }
    }
    // Open links in browser with delay
    static async openLinksInBrowser(links, maxLinks = 5) {
        const openedLinks = [];
        // Filter and limit links
        const validLinks = links
            .filter((link) => this.isValidURL(link) && !link.includes("javascript"))
            .slice(0, maxLinks);
        console.log(`Opening ${validLinks.length} links in browser...`);
        for (const link of validLinks) {
            try {
                // Open each link with a 2-second delay
                await open(link);
                openedLinks.push({ url: link, opened: true });
                console.log(`Opened: ${link}`);
                // Wait 2 seconds before opening next link
                await new Promise((resolve) => setTimeout(resolve, 2000));
            }
            catch (error) {
                console.error(`Failed to open ${link}:`, error);
                openedLinks.push({
                    url: link,
                    opened: false,
                    error: error instanceof Error ? error.message : "Unknown error",
                });
            }
        }
        return openedLinks;
    }
    // AI-powered analysis using ChatGPT
    static async analyzeWithChatGPT(data) {
        try {
            console.log("Analyzing with ChatGPT...");
            const prompt = `You are an expert at detecting fraudulent advertisements and scams. Analyze the following information extracted from an advertisement image:

**Extracted Text from Image:**
${data.imageText?.text || "No text detected"}

**QR Code Information:**
${data.qrData?.found
                ? `QR Code found: ${data.qrData.data}`
                : "No QR code detected"}

**Website Information (if available):**
${data.websiteData
                ? `
- URL: ${data.websiteData.url}
- Title: ${data.websiteData.title}
- Has SSL: ${data.websiteData.hasSSL}
- Has Privacy Policy: ${data.websiteData.hasPrivacyPolicy}
- Has Terms: ${data.websiteData.hasTerms}
- Domain: ${data.websiteData.domain}
- Body Text Preview: ${data.websiteData.bodyText?.substring(0, 500)}
`
                : "No website data available"}

Please provide a comprehensive analysis in JSON format with the following structure:
{
  "summary": "Brief summary of your findings",
  "scamProbability": <number 0-100>,
  "detectedTactics": ["list of scam tactics detected"],
  "reasoning": "Detailed explanation of why this is or isn't a scam",
  "urgencyScore": <number 0-10 indicating urgency/pressure tactics>
}

Focus on detecting:
- False urgency tactics
- Too-good-to-be-true offers
- Suspicious language patterns
- Lack of legitimate contact information
- Unverifiable claims
- Pressure tactics
- Grammar and professionalism issues`;
            const completion = await openai.chat.completions.create({
                model: "gpt-4",
                messages: [
                    {
                        role: "system",
                        content: "You are an expert fraud detection AI specializing in identifying scam advertisements. Provide detailed, accurate analysis in JSON format only.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.3,
                max_tokens: 1000,
            });
            const responseText = completion.choices[0]?.message?.content || "{}";
            const analysis = JSON.parse(responseText);
            return analysis;
        }
        catch (error) {
            console.error("ChatGPT Analysis Error:", error);
            return {
                summary: "AI analysis unavailable",
                scamProbability: 50,
                detectedTactics: [],
                reasoning: "Unable to perform AI analysis",
                urgencyScore: 0,
            };
        }
    }
    // Analyze authenticity based on all collected data
    static async analyzeAuthenticity(data) {
        const flags = [];
        let score = 50;
        const redFlags = [];
        const greenFlags = [];
        if (data.aiAnalysis) {
            const aiScore = 100 - data.aiAnalysis.scamProbability;
            score = (score + aiScore) / 2;
            if (data.aiAnalysis.scamProbability > 70) {
                redFlags.push(`AI detected high scam probability: ${data.aiAnalysis.scamProbability}%`);
            }
            if (data.aiAnalysis.urgencyScore > 7) {
                redFlags.push("High-pressure urgency tactics detected");
            }
            redFlags.push(...data.aiAnalysis.detectedTactics);
        }
        if (data.imageText?.text) {
            const text = data.imageText.text.toLowerCase();
            const suspiciousKeywords = [
                "guaranteed",
                "free money",
                "click here now",
                "limited time",
                "act now",
                "winner",
                "congratulations",
                "claim your prize",
                "risk-free",
                "no questions asked",
                "urgent",
                "exclusive deal",
                "hurry",
                "expires soon",
                "100% free",
                "no credit card",
            ];
            const foundSuspicious = suspiciousKeywords.filter((k) => text.includes(k));
            if (foundSuspicious.length > 3) {
                score -= 20;
                redFlags.push(`Contains ${foundSuspicious.length} suspicious marketing phrases: ${foundSuspicious.join(", ")}`);
            }
            if (data.imageText.confidence < 60) {
                score -= 10;
                flags.push("Low OCR confidence - text may be poorly rendered");
            }
        }
        if (data.qrData?.found) {
            if (!data.qrData.isValidURL) {
                score -= 25;
                redFlags.push("QR code does not contain a valid URL");
            }
            else {
                greenFlags.push("QR code contains valid URL");
                score += 5;
            }
        }
        else {
            flags.push("No QR code detected in image");
        }
        if (data.websiteData) {
            if (data.websiteData.error || !data.websiteData.accessible) {
                score -= 30;
                redFlags.push("Website is not accessible or returned error");
            }
            else {
                if (!data.websiteData.hasSSL) {
                    score -= 20;
                    redFlags.push("Website does not use HTTPS (no SSL certificate)");
                }
                else {
                    greenFlags.push("Website uses HTTPS encryption");
                    score += 10;
                }
                if (data.websiteData.hasPrivacyPolicy) {
                    score += 5;
                    greenFlags.push("Privacy policy found");
                }
                else {
                    score -= 10;
                    redFlags.push("No privacy policy found");
                }
                if (data.websiteData.hasTerms) {
                    score += 5;
                    greenFlags.push("Terms and conditions found");
                }
                else {
                    score -= 10;
                    redFlags.push("No terms and conditions found");
                }
                if (data.websiteData.contactInfo &&
                    Object.keys(data.websiteData.contactInfo).length > 0) {
                    score += 10;
                    greenFlags.push("Contact information available");
                }
                else {
                    score -= 15;
                    redFlags.push("No contact information found");
                }
                const suspiciousDomains = [".tk", ".ml", ".ga", ".cf", ".gq"];
                if (data.websiteData.domain &&
                    suspiciousDomains.some((d) => data.websiteData.domain.endsWith(d))) {
                    score -= 20;
                    redFlags.push("Suspicious top-level domain detected");
                }
                if (data.imageText?.text && data.websiteData.bodyText) {
                    const textSimilarity = this.calculateTextSimilarity(data.imageText.text, data.websiteData.bodyText);
                    if (textSimilarity > 0.3) {
                        score += 15;
                        greenFlags.push("Advertisement content matches website");
                    }
                    else {
                        score -= 10;
                        flags.push("Advertisement content differs from website");
                    }
                }
            }
        }
        score = Math.max(0, Math.min(100, score));
        const isGenuine = score >= 70;
        const confidence = score >= 70 ? "High" : score >= 50 ? "Medium" : "Low";
        return {
            verificationScore: score,
            isGenuine,
            confidence,
            flags,
            redFlags,
            greenFlags,
        };
    }
    // Generate comprehensive verification report
    static generateVerificationReport(data) {
        const recommendations = [];
        if (!data.isGenuine) {
            recommendations.push("⚠️ Exercise extreme caution before engaging with this advertisement");
            recommendations.push("Verify the company through independent sources");
            recommendations.push("Do not share personal or financial information");
            recommendations.push("Report this advertisement to relevant authorities if suspicious");
        }
        if (data.aiAnalysis && data.aiAnalysis.scamProbability > 50) {
            recommendations.push(`AI detected scam probability: ${data.aiAnalysis.scamProbability}%`);
        }
        if (data.redFlags && data.redFlags.length > 0) {
            recommendations.push("Review the identified red flags carefully");
        }
        return {
            summary: {
                isGenuine: data.isGenuine,
                verificationScore: data.verificationScore,
                confidence: data.confidence,
                timestamp: new Date().toISOString(),
            },
            aiAnalysis: data.aiAnalysis
                ? {
                    summary: data.aiAnalysis.summary,
                    scamProbability: data.aiAnalysis.scamProbability,
                    detectedTactics: data.aiAnalysis.detectedTactics,
                    reasoning: data.aiAnalysis.reasoning,
                    urgencyScore: data.aiAnalysis.urgencyScore,
                }
                : null,
            imageAnalysis: {
                extractedText: data.imageText?.text || "No text detected",
                ocrConfidence: data.imageText?.confidence || 0,
                detectedWords: data.imageText?.words?.length || 0,
                detectedLanguages: data.imageText?.detectedLanguages || [],
            },
            qrCodeAnalysis: {
                qrFound: data.qrData?.found || false,
                qrData: data.qrData?.data || null,
                linkedURL: data.qrData?.url || null,
                isValidURL: data.qrData?.isValidURL || false,
            },
            websiteAnalysis: data.websiteData
                ? {
                    accessible: data.websiteData.accessible,
                    url: data.websiteData.url,
                    title: data.websiteData.title || "No title",
                    hasSSL: data.websiteData.hasSSL || false,
                    hasPrivacyPolicy: data.websiteData.hasPrivacyPolicy || false,
                    hasTerms: data.websiteData.hasTerms || false,
                    contactInfo: data.websiteData.contactInfo || {},
                    socialMedia: data.websiteData.socialMedia || {},
                    domain: data.websiteData.domain || "Unknown",
                    openedLinks: data.websiteData.openedLinks || [],
                }
                : null,
            verificationDetails: {
                redFlags: data.redFlags || [],
                greenFlags: data.greenFlags || [],
                generalFlags: data.flags || [],
            },
            recommendations: recommendations,
            riskLevel: this.calculateRiskLevel(data.verificationScore),
        };
    }
    // Helper methods
    static isValidURL(string) {
        try {
            new URL(string);
            return true;
        }
        catch (_) {
            return false;
        }
    }
    static extractContactInfo($) {
        const contactInfo = {};
        const bodyText = $("body").text();
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const emails = bodyText.match(emailRegex);
        if (emails)
            contactInfo.emails = [...new Set(emails)].slice(0, 5);
        const phoneRegex = /(\+?\d{1,3}[-.]?)?\(?\d{3}\)?[-.]?\d{3}[-.]?\d{4}/g;
        const phones = bodyText.match(phoneRegex);
        if (phones)
            contactInfo.phones = [...new Set(phones)].slice(0, 5);
        return contactInfo;
    }
    static extractSocialMedia($) {
        const socialMedia = {};
        const socialPlatforms = {
            facebook: /facebook\.com\/[a-zA-Z0-9\.]+/,
            twitter: /twitter\.com\/[a-zA-Z0-9_]+/,
            instagram: /instagram\.com\/[a-zA-Z0-9_.]+/,
            linkedin: /linkedin\.com\/(company|in)\/[a-zA-Z0-9-]+/,
        };
        $("a[href]").each((i, el) => {
            const href = $(el).attr("href");
            if (href) {
                Object.keys(socialPlatforms).forEach((platform) => {
                    if (socialPlatforms[platform].test(href)) {
                        socialMedia[platform] = href;
                    }
                });
            }
        });
        return socialMedia;
    }
    static calculateTextSimilarity(text1, text2) {
        const words1 = new Set(text1.toLowerCase().split(/\s+/));
        const words2 = new Set(text2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter((x) => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        return intersection.size / union.size;
    }
    static calculateRiskLevel(score) {
        if (score >= 70)
            return {
                level: "LOW",
                color: "green",
                message: "Advertisement appears legitimate",
            };
        if (score >= 50)
            return { level: "MEDIUM", color: "yellow", message: "Exercise caution" };
        if (score >= 30)
            return {
                level: "HIGH",
                color: "orange",
                message: "Multiple red flags detected",
            };
        return {
            level: "CRITICAL",
            color: "red",
            message: "Strong indicators of fraudulent content",
        };
    }
}
exports.default = AdVerificationController;
