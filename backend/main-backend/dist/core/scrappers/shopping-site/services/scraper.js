"use strict";
/**
 * testFullPipeline.ts
 * -------------------------------------------------------
 * Quick test script to run the full product verification pipeline.
 */
Object.defineProperty(exports, "__esModule", { value: true });
const fullPipeline_1 = require("./fullPipeline");
async function main() {
    // 🔹 Replace with a real product URL for testing
    const testUrl = "amazon.in/Apple-iPhone-15-128-GB/dp/B0CHX2F5QT?pd_rd_w=Ofjrh&content-id=amzn1.sym.a324903e-1f30-4243-bf0d-6da5ebc52115&pf_rd_p=a324903e-1f30-4243-bf0d-6da5ebc52115&pf_rd_r=PP7J61AK2Z6XX5TG39VS&pd_rd_wg=EAILz&pd_rd_r=62eefd72-e8a7-4ee3-9a2f-6c4b1a89d879&pd_rd_i=B0CHX2F5QT&ref_=pd_hp_d_btf_unk_B0CHX2F5QT";
    console.log("🚀 Running full product verification...");
    const result = await (0, fullPipeline_1.runFullProductVerification)(testUrl);
    console.log("\n================= RESULT =================");
    console.log("Product URL:", result.url);
    if (result.error) {
        console.log("❌ Error:", result.error);
    }
    else {
        console.log("Product Data:", result.product);
        console.log("Verification Result:", result.verification);
        console.log("LLM Explanation:\n", result.explanation);
    }
    console.log("Timestamp:", result.timestamp);
    console.log("==========================================\n");
}
// Run script
main().catch((err) => {
    console.error("❌ Test pipeline failed:", err);
});
