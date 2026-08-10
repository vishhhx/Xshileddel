// shopping-site/services/llmExplainer.ts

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

import dotenv from "dotenv";
dotenv.config();

// Option A: Use LangChain (preferred for flexibility)
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

// Option B (fallback): use OpenAI SDK directly
import OpenAI from "openai";

/**
 * Data structure for what we pass into the explainer
 */
export interface LLMInput {
  productName: string;
  claimedPrice?: number;
  marketAverage?: number;
  verified?: boolean;
  anomaly?: boolean;
}

/**
 * Core function that runs the LLM explanation
 */
export async function runLLMExplanation(input: LLMInput): Promise<string> {
  const {
    productName,
    claimedPrice,
    marketAverage,
    verified,
    anomaly,
  } = input;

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
      const model = new ChatOpenAI({
        model: "gpt-4o-mini",
        temperature: 0.6,
        openAIApiKey: process.env.OPENAI_API_KEY,
      });

      const template = new PromptTemplate({
        inputVariables: [],
        template: promptText,
      });

      const chain = template.pipe(model);
      const response = await chain.invoke({});
      return response.content as string;
    }

    // ---------- OPTION B: OpenAI Direct ----------
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: promptText }],
      temperature: 0.6,
    });

    return completion.choices[0].message.content || "No response from LLM.";
  } catch (err: any) {
    console.error("❌ [LLM] Error:", err.message);
    return "AI explanation unavailable due to an internal error.";
  }
}
