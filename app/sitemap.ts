
import type { MetadataRoute } from "next";

const BASE_URL = "https://www.rtu-solutions.me";

// Always generate a fresh sitemap
export const dynamic = "force-dynamic";
export const revalidate = 0;

interface Solution {
  id: number | string;
  title: string;
  updated_at?: string;
  created_at?: string;
}

interface Blog {
  title: string;
  slug?: string;
  updated_at?: string;
  created_at?: string;
}

function slugify(text: string): string {
  if (!text) return "";

  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-{2,}/g, "-")
    .trim()
    .replace(/^-|-$/g, "");
}

// Return only valid modification dates
function getLastModified(
  updatedAt?: string,
  createdAt?: string
): Date | undefined {
  for (const value of [updatedAt, createdAt]) {
    if (!value) continue;

    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return undefined;
}

// Fetch fresh data without Next.js data caching
async function fetchData<T>(endpoint: string): Promise<T[]> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Sitemap API error: ${endpoint} - ${response.status}`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(
      `Invalid sitemap API response: ${endpoint}`
    );
  }

  return data as T[];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  // 1. Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/rtu-solutions`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/cgpa`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  // 2. Fetch latest blogs and solutions
  // Fail explicitly instead of serving an incomplete sitemap
  const [blogs, solutions] = await Promise.all([
    fetchData<Blog>("/api/blogs"),
    fetchData<Solution>("/api/solutions"),
  ]);

  // 3. Blog pages
  const blogUrls: MetadataRoute.Sitemap = blogs
    .filter((blog) => blog.slug || blog.title)
    .map((blog) => ({
      url: `${BASE_URL}/blog/${blog.slug || slugify(blog.title)}`,
      lastModified: getLastModified(
        blog.updated_at,
        blog.created_at
      ),
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  // 4. Latest solution pages
  const solutionUrls: MetadataRoute.Sitemap = solutions
    .filter((sol) => sol.id != null && slugify(sol.title))
    .map((sol) => ({
      url: `${BASE_URL}/solutions/${sol.id}-${slugify(sol.title)}`,
      lastModified: getLastModified(
        sol.updated_at,
        sol.created_at
      ),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  // 5. Utility pages
  const utilityPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/faq`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${BASE_URL}/advertisement`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  // 6. Legal pages
  const legalPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/refund-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // 7. Combine all URLs
  const allPages = [
    ...staticPages,
    ...solutionUrls,
    ...blogUrls,
    ...utilityPages,
    ...legalPages,
  ];

  // 8. Remove duplicate URLs
  return Array.from(
    new Map(
      allPages.map((page) => [page.url, page])
    ).values()
  );
}
