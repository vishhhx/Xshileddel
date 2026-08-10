"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { axiosInstance } from "@/utils";
import { RotateCw, Inbox, Lightbulb, Bot, Tag, Scale } from "lucide-react";

// TypeScript Interface for the data structure
interface MarketplaceInfo {
  productLink: string;
  title: string;
  price: number;
}
interface LinkAnalysis {
  _id: string;
  original: { title: string; price: number };
  marketplaces: { amazon: MarketplaceInfo; flipkart: MarketplaceInfo };
  comparison: { priceDifference: string };
  aiAnalysis: {
    score: number;
    confidence: string;
    reasoning: string;
    recommendations: string[];
  };
}

// ---------------- Helper Components ----------------

/**
 * Renders a skeleton loader to provide visual feedback during data fetching.
 */
function CardSkeleton() {
  return (
    <div className="p-6 border border-border/50 rounded-lg shadow-sm">
      <Skeleton className="h-6 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/3 mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          {" "}
          <Skeleton className="h-5 w-1/2" /> <Skeleton className="h-4 w-full" />{" "}
        </div>
        <div className="space-y-2">
          {" "}
          <Skeleton className="h-5 w-1/2" /> <Skeleton className="h-4 w-full" />{" "}
        </div>
      </div>
      <Skeleton className="h-px w-full my-4" />
      <div className="space-y-3">
        {" "}
        <Skeleton className="h-4 w-full" /> <Skeleton className="h-4 w-5/6" />{" "}
      </div>
    </div>
  );
}

/**
 * A dedicated component to display each link analysis item in a structured card.
 */
function AnalysisItemCard({ item }: { item: LinkAnalysis }) {
  const getConfidenceVariant = (
    confidence: string
  ): "default" | "secondary" | "destructive" => {
    switch (confidence.toLowerCase()) {
      case "high":
        return "default";
      case "medium":
        return "secondary";
      case "low":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card className="shadow-sm border border-border/50 rounded-lg overflow-hidden">
      <CardHeader>
        <CardTitle className="text-lg font-bold">
          {item.original.title}
        </CardTitle>
        <CardDescription className="flex items-center pt-1">
          <Tag className="w-4 h-4 mr-2" /> Original Price: ₹
          {item.original.price.toLocaleString("en-IN")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3 bg-muted/50 rounded-md text-sm">
            <p className="font-semibold mb-1">
              Amazon - ₹{item.marketplaces.amazon.price.toLocaleString("en-IN")}
            </p>
            <a
              href={item.marketplaces.amazon.productLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline line-clamp-2"
            >
              {item.marketplaces.amazon.title}
            </a>
          </div>
          <div className="p-3 bg-muted/50 rounded-md text-sm">
            <p className="font-semibold mb-1">
              Flipkart - ₹
              {item.marketplaces.flipkart.price.toLocaleString("en-IN")}
            </p>
            <a
              href={item.marketplaces.flipkart.productLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline line-clamp-2"
            >
              {item.marketplaces.flipkart.title}
            </a>
          </div>
        </div>
        <Separator />
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center font-medium">
            {" "}
            <Scale className="w-4 h-4 mr-2 text-muted-foreground" /> Price
            Difference: {item.comparison.priceDifference}{" "}
          </div>
          <div className="flex items-center">
            <Bot className="w-4 h-4 mr-2 text-muted-foreground" />{" "}
            <span className="mr-2 font-medium">AI Confidence:</span>
            <Badge variant={getConfidenceVariant(item.aiAnalysis.confidence)}>
              {item.aiAnalysis.confidence} ({item.aiAnalysis.score}%)
            </Badge>
          </div>
        </div>
        <div>
          <p className="text-sm text-muted-foreground mb-2">
            {item.aiAnalysis.reasoning}
          </p>
          {item.aiAnalysis.recommendations.length > 0 && (
            <div className="border-l-2 border-primary/50 pl-3 mt-3">
              <p className="font-semibold text-sm flex items-center mb-1">
                {" "}
                <Lightbulb className="w-4 h-4 mr-2" /> Recommendations{" "}
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {item.aiAnalysis.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------- Main Drawer Component ----------------

export default function LinkAnalysisDrawer() {
  const [data, setData] = useState<LinkAnalysis[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosInstance.get("/link/all");
      setData(data);
    } catch (err) {
      console.error("Failed to fetch link analysis:", err);
      setError("Failed to load analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchData();
  }, [isOpen]);

  const renderContent = () => {
    if (loading)
      return Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />);
    if (error)
      return (
        <div className="flex flex-col items-center justify-center h-full text-destructive">
          <p>{error}</p>
        </div>
      );
    if (data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground pt-16">
          <Inbox className="w-16 h-16 mb-4" />
          <h3 className="text-lg font-semibold">No Links Analyzed Yet</h3>
          <p className="text-sm">
            Once you analyze a link, it will appear here.
          </p>
        </div>
      );
    }
    return data.map((item) => <AnalysisItemCard key={item._id} item={item} />);
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen} direction="bottom">
      <DrawerTrigger asChild>
        <Button variant="default">View Link Analysis</Button>
      </DrawerTrigger>
      <DrawerContent className="h-[80%] p-4 flex flex-col">
        <DrawerHeader className="flex justify-between items-start">
          <div>
            <DrawerTitle>Link Analysis History</DrawerTitle>
            <DrawerDescription>
              Overview of the latest scanned links with AI insights.
            </DrawerDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={fetchData}
            disabled={loading}
          >
            <RotateCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </DrawerHeader>
        <div className="space-y-4 overflow-y-auto mt-4 px-2 flex-grow">
          {renderContent()}
        </div>
        <DrawerFooter className="pt-4">
          <Button variant="secondary" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
