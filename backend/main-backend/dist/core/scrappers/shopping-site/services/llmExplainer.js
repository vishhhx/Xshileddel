"use strict";
// shopping-site/services/llmExplainer.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runLLMExplanation = runLLMExplanation;
/**
 * llmExplainer.ts
 * -------------------------------------------------------
 * Generates an AI-based natural-language explanation
 * for a product's authenticity and pricing anomalies.
 *
 * You can easily switch between:
 *  - LangChain (structured reasoning)
 *  - OpenAI direct API
 */
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Option A: Use LangChain (preferred for flexibility)
const openai_1 = require("@langchain/openai");
const prompts_1 = require("@langchain/core/prompts");
// Option B (fallback): use OpenAI SDK directly
const openai_2 = __importDefault(require("openai"));
/**
 * Core function that runs the LLM explanation
 */
async function runLLMExplanation(input) {
    const { productName, claimedPrice, marketAverage, verified, anomaly, } = input;
    const promptText = `
You are an AI security analyst specializing in detecting fake or scam product listings.

Given the data:
- Product name: ${productName}
- Claimed price: ${claimedPrice ? "₹" + claimedPrice : "unknown"}
- Market average: ${marketAverage ? "₹" + marketAverage : "unknown"}
- Verified by trusted marketplaces: ${verified ? "Yes" : "No"}
- Price anomaly detected: ${anomaly ? "Yes" : "No"}

Explain in simple terms whether this product seems legitimate or suspicious,
and why. End your response with a confidence level (e.g., "Confidence: 80%").
`;
    try {
        // ---------- OPTION A: LangChain ----------
        if (process.env.OPENAI_API_KEY) {
            const model = new openai_1.ChatOpenAI({
                model: "gpt-4o-mini",
                temperature: 0.6,
                openAIApiKey: process.env.OPENAI_API_KEY,
            });
            const template = new prompts_1.PromptTemplate({
                inputVariables: [],
                template: promptText,
            });
            const chain = template.pipe(model);
            const response = await chain.invoke({});
            return response.content;
        }
        // ---------- OPTION B: OpenAI Direct ----------
        const openai = new openai_2.default({
            apiKey: process.env.OPENAI_API_KEY,
        });
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: promptText }],
            temperature: 0.6,
        });
        return completion.choices[0].message.content || "No response from LLM.";
    }
    catch (err) {
        console.error("❌ [LLM] Error:", err.message);
        return "AI explanation unavailable due to an internal error.";
    }
}
