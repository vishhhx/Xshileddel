"use client";

import { useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { axiosInstance } from "@/utils";
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  Search,
  BookMarked,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import LinkAnalysisDrawer from "@/components/Other/link/LinkAnalysisDrawer";

// --- TYPE DEFINITION ---
interface ProductData {
  original: { url: string; title: string; price: number };
  marketplaces: {
    amazon: {
      productLink: string;
      title: string;
      price: number;
      similarity: string;
    };
    flipkart: {
      productLink: string;
      title: string;
      price: number;
      similarity: string;
    };
  };
  comparison: { priceDifference: string };
  aiAnalysis: {
    isValid: boolean;
    score: number;
    confidence: string;
    reasoning: string;
    redFlags: string[];
    recommendations: string[];
  };
}

// --- SUB-COMPONENTS for better structure ---

// Component for the Initial State (before any search)
const InitialState = () => (
  <Card className="text-center p-8 border-dashed">
    <CardHeader>
      <div className="mx-auto bg-slate-100 p-4 rounded-full w-fit mb-4">
        <Search className="h-10 w-10 text-slate-600" />
      </div>
      <CardTitle className="text-2xl">Product Link Analyzer</CardTitle>
      <CardDescription>
        Paste a product link above to start the analysis. We'll check it against
        major marketplaces and provide an AI-powered validity report.
      </CardDescription>
    </CardHeader>
  </Card>
);

// Component for the Loading Skeleton
const LoadingState = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <div className="lg:col-span-2 space-y-6">
      <Card className="animate-pulse">
        <CardHeader>
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-1/4 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    </div>
    <div className="space-y-6">
      <Card className="animate-pulse">
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-6 w-1/3" />
        </CardContent>
      </Card>
      <Card className="animate-pulse">
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-6 w-1/3" />
        </CardContent>
      </Card>
    </div>
  </div>
);

// Single Product Card for comparison display
const ProductCard = ({
  title,
  icon,
  product,
}: {
  title: string;
  icon: React.ReactNode;
  product: { url: string; title: string; price: number };
}) => (
  <Card className="hover:shadow-lg transition-shadow">
    <CardHeader>
      <CardTitle className="flex items-center gap-2 text-lg">
        {icon}
        {title}
      </CardTitle>
      <CardDescription>{product.title}</CardDescription>
    </CardHeader>
    <CardContent>
      <p className="text-2xl font-bold mb-3">
        ₹{product.price || "0".toLocaleString()}
      </p>
      <a
        href={product.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm font-semibold text-blue-600 hover:underline flex items-center gap-1"
      >
        View Product <ArrowRight className="h-4 w-4" />
      </a>
    </CardContent>
  </Card>
);

const ResultsDisplay = ({
  data,
  onSave,
  saving,
}: {
  data: ProductData;
  onSave: () => void;
  saving: boolean;
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
    {/* Left Column: AI Analysis */}
    <div className="lg:col-span-2 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Sparkles className="text-purple-500" />
            AI Analysis & Verdict
          </CardTitle>
          <CardDescription>
            Our AI-powered assessment of the product link's validity and value.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert
            variant="default"
            className={
              data.aiAnalysis.isValid
                ? "bg-green-50 border-green-200"
                : "bg-red-50 border-red-200"
            }
          >
            {data.aiAnalysis.isValid ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-600" />
            )}
            <AlertTitle
              className={
                data.aiAnalysis.isValid ? "text-green-800" : "text-red-800"
              }
            >
              {data.aiAnalysis.isValid
                ? "Looks Like a Good Deal"
                : "Caution Advised"}
            </AlertTitle>
            <AlertDescription className="text-sm">
              {data.aiAnalysis.reasoning}
            </AlertDescription>
          </Alert>

          {/* Trust Score */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium text-gray-600">
                Trust Score: {data.aiAnalysis.score}/100
              </span>
              <span className="text-sm font-medium text-gray-600">
                Confidence: {data.aiAnalysis.confidence}
              </span>
            </div>
            <Progress value={data.aiAnalysis.score} className="w-full" />
          </div>

          {/* Accordion for Red Flags & Recommendations */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="red-flags">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-red-500" /> Red Flags (
                  {data.aiAnalysis.redFlags.length})
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1 text-red-700">
                  {data.aiAnalysis.redFlags.map((flag, idx) => (
                    <li key={idx}>{flag}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="recommendations">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />{" "}
                  Recommendations ({data.aiAnalysis.recommendations.length})
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1 text-gray-700">
                  {data.aiAnalysis.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* --- SAVE BUTTON --- */}
          <div className="mt-4">
            <Button onClick={onSave} disabled={saving} className="w-full">
              {saving ? "Saving..." : "Save Analysis"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Right Column: Product Comparisons */}
    <div className="space-y-6">
      <ProductCard
        title="Original Product"
        icon={<BookMarked className="text-gray-500" />}
        product={{
          url: data.original.url,
          title: data.original.title,
          price: data.original.price,
        }}
      />
      <ProductCard
        title="Amazon"
        icon={<ShoppingBag className="text-orange-500" />}
        product={{
          url: data.marketplaces.amazon.productLink,
          title: data.marketplaces.amazon.title,
          price: data.marketplaces.amazon.price,
        }}
      />
      <ProductCard
        title="Flipkart"
        icon={<ShoppingBag className="text-blue-500" />}
        product={{
          url: data.marketplaces.flipkart.productLink,
          title: data.marketplaces.flipkart.title,
          price: data.marketplaces.flipkart.price,
        }}
      />
    </div>
  </div>
);

// --- MAIN COMPONENT UPDATE ---
export default function LinkAnalyzer() {
  const [url, setUrl] = useState("");
  const [data, setData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false); // NEW STATE
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!url) {
      setError("Please enter a URL to analyze.");
      return;
    }
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await axiosInstance.post<ProductData>(
        "/link/simple-analyser",
        { url }
      );
      setData(res.data);
    } catch (err: any) {
      console.error(err);
      setError(
        "Failed to analyze the link. Please check the URL or try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      await axiosInstance.post("/link/save", data);
      alert("Analysis saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save the analysis. Try again later.");
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") handleAnalyze();
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8  min-h-screen">
      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold ">
          Product Link Analyzer
        </h1>
        <p className="text-lg  mt-2">
          Get AI-powered insights and price comparisons instantly.
        </p>
      </header>
      <div>
        <LinkAnalysisDrawer />
      </div>
      <div className="max-w-2xl mx-auto">
        <div className="flex gap-2">
          <Input
            type="url"
            placeholder="https://example.com/product/..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 p-6 text-base"
            disabled={loading || saving}
          />
          <Button
            onClick={handleAnalyze}
            disabled={loading || saving}
            className="p-6"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </Button>
        </div>
        {error && <p className="text-red-600 text-center mt-2">{error}</p>}
      </div>

      <main>
        {loading ? (
          <LoadingState />
        ) : data ? (
          <ResultsDisplay data={data} onSave={handleSave} saving={saving} />
        ) : (
          <InitialState />
        )}
      </main>
    </div>
  );
}
