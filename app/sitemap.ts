import { MetadataRoute } from "next";
import { getAllProducts } from "@/lib/products-firestore";
import { getActiveCategories } from "@/lib/categories-firestore";
import {
  SITE_URL,
  CORE_CATEGORY_SLUGS,
  isCoreCategorySlug,
} from "@/lib/seo-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const categoryLandingEntries: MetadataRoute.Sitemap = CORE_CATEGORY_SLUGS.map(
    (slug) => ({
      url: `${SITE_URL}/${slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    })
  );

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...categoryLandingEntries,
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/size-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/track`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const [products, categories] = await Promise.all([
    getAllProducts().catch(() => []),
    getActiveCategories().catch(() => []),
  ]);

  // Only include extra custom Firestore categories here; flagship categories have clean root URLs above
  const extraCategoryEntries: MetadataRoute.Sitemap = categories
    .filter((c) => Boolean(c.slug) && !isCoreCategorySlug(c.slug))
    .map((category) => ({
      url: `${SITE_URL}/shop?c=${encodeURIComponent(category.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const productEntries: MetadataRoute.Sitemap = products
    .filter((product) => Boolean(product.slug))
    .map((product) => ({
      url: `${SITE_URL}/product/${encodeURIComponent(product.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticEntries, ...extraCategoryEntries, ...productEntries];
}
