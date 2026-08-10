import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";
import type { ProductData, ProductVerificationResult } from "../types/scan";
import type { PriceSource } from "../types/marketplace";
import { scrapeTrustedMarketplaces } from "./marketplaceScrapers";
import { ENV } from "../../../../config";

export async function verifyProduct(
  product: ProductData
): Promise<ProductVerificationResult> {
  try {
    console.log("readched 1");
    const sources: PriceSource[] = await scrapeTrustedMarketplaces(
      product.name
    );

    const marketAverage =
      sources.length > 0
        ? sources.reduce((sum, s) => sum + s.price, 0) / sources.length
        : product.price;

    const priceDifference = product.price - marketAverage;
    const percentDiff =
      marketAverage > 0 ? (priceDifference / marketAverage) * 100 : 0;

    // Fixed logic: negative difference = underpriced
    let priceAnomaly = "Price appears normal";
    if (percentDiff < -50) {
      priceAnomaly = "Extreme underpricing (>50% below market)";
    } else if (percentDiff < -20) {
      priceAnomaly = "Suspiciously low price (>20% below market)";
    } else if (percentDiff > 50) {
      priceAnomaly = "Significantly overpriced (>50% above market)";
    } else if (percentDiff > 20) {
      priceAnomaly = "Moderately overpriced (>20% above market)";
    }

    const verified = Math.abs(percentDiff) <= 20;
    console.log(ENV.OPENAI_API_KEY);
    // Use newer ChatOpenAI with LCEL pattern
    const llm = new ChatOpenAI({
      temperature: 0,
      modelName: "gpt-4",
      maxTokens: 500,
      apiKey:
        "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",
    });

    const prompt = PromptTemplate.fromTemplate(`
You are an expert e-commerce analyst.
A product has been scraped from a website with the following details:

Name: {name}
Price: {price} {currency}
Market Average: {marketAverage} {currency}
Price Difference: {percentDiff}%

Compare this price with the following marketplace data:
{sources}

Generate a human-readable explanation:
- Is this product overpriced, underpriced, or normal?
- Highlight any suspicious pricing patterns
- Give clear recommendation to the user

Output strictly as text.
`);

    const chain = prompt.pipe(llm);
    console.log("readched 2");
    const explanationResponse = await chain.invoke({
      name: product.name,
      price: product.price.toFixed(2),
      currency: product.currency ?? "INR",
      marketAverage: marketAverage.toFixed(2),
      percentDiff: percentDiff.toFixed(1),
      sources:
        sources.length > 0
          ? JSON.stringify(sources, null, 2)
          : "No marketplace data available",
    });

    const explanation =
      explanationResponse.content || "No explanation generated.";

    return {
      productName: product.name,
      claimedPrice: product.price,
      marketAverage,
      priceDifference,
      priceAnomaly,
      sourceComparisons: sources,
      verified,
      explanation: String(explanation),
      heuristics: {
        hasHttps: true, // Implement actual check
        hasForms: false, // Implement actual check
        suspiciousDomain: false, // Implement actual check
      },
    };
  } catch (error) {
    console.error("Error verifying product:", error);
    throw new Error(`Product verification failed: ${error}`);
  }
}
