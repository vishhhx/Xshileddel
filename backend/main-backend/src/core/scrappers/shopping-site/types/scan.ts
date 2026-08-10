// webscraping/shopping-site/types/scan.ts

import type { PriceSource } from "./marketplace";

export interface ProductData {
  name: string;
  price: number;
  currency?: string;
  image?: string;
  description?: string;
  seller?: string;
  url: string; // URL of the product on the suspicious site
}

export interface HeuristicFlags {
  domainAgeDays?: number;
  hasHttps: boolean;
  hasForms: boolean;
  suspiciousDomain: boolean;
}

export interface ProductVerificationResult {
  productName: string;
  claimedPrice: number;
  marketAverage: number;
  priceDifference: number;
  priceAnomaly: string;
  sourceComparisons: PriceSource[];
  verified: boolean;
  explanation: string; // Human-readable summary
  heuristics: HeuristicFlags;
}

export interface ScanRequest {
  url: string;
  screenshot?: boolean;
}
