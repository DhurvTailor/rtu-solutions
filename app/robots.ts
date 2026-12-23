
import type { MetadataRoute } from "next";

const BASE_URL = "https://www.rtu-solutions.me";

// Pages and APIs that should not be crawled
const blockedPaths = [
  "/admin",
  "/checkout",
  "/profile",
  "/api/",
];

// Public resources required for website rendering
const publicResources = [
  "/",
  "/_next/static/",
  "/_next/image",
  "/api/thumbnail",
  "/api/solutions$",
  "/api/solutions?",
  "/api/blogs$",
  "/api/blogs?",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // 1. Google Search
      {
        userAgent: "Googlebot",
        allow: publicResources,
        disallow: blockedPaths,
      },

      // 2. Google Image Search
      {
        userAgent: "Googlebot-Image",
        allow: [
          "/",
          "/_next/static/",
          "/_next/image",
          "/api/thumbnail",
        ],
        disallow: blockedPaths,
      },

      // 3. Google Shopping / Merchant Center
      {
        userAgent: "Storebot-Google",
        allow: [
          ...publicResources,
          "/api/product-feed",
        ],
        disallow: blockedPaths,
      },

      // 4. Other search engine crawlers
      {
        userAgent: "*",
        allow: publicResources,
        disallow: blockedPaths,
      },
    ],

    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
