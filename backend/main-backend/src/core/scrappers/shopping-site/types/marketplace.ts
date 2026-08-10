// webscraping/shopping-site/types/marketplace.ts

export interface PriceSource {
  source: string;       // marketplace name e.g., "amazon.in"
  price: number;        // numeric price (in smallest currency unit or main currency unit)
  currency?: string;    // "INR", "USD", "GBP"
  url?: string;         // link to the marketplace product page
  title?: string;       // product title found
  image?: string;       // product image URL
  rawPriceText?: string;// raw price text scraped
}
