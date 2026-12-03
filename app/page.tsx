import React from "react";
import type { Metadata } from "next";
import { getFeaturedProducts, getAllProducts } from "@/lib/products-firestore";
import { getSiteContent } from "@/lib/content-firestore";
import { getActiveCategories, Category } from "@/lib/categories-firestore";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";
import { getApprovedReviews } from "@/lib/reviews-firestore";
import HomeClient, { SerializedReview } from "@/components/HomeClient";

export const revalidate = 0;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const [featured, content, rawCategories, initialSettings, rawReviews] =
    await Promise.all([
      getFeaturedProducts(),
      getSiteContent(),
      getActiveCategories().catch(() => []),
      getStoreSettings().catch(() => undefined),
      getApprovedReviews(3).catch(() => []),
    ]);

  let productsToShow = [...featured];

  if (productsToShow.length < 4) {
    const all = await getAllProducts();
    const featuredIds = new Set(featured.map((p) => p.id));
    const others = all.filter((p) => !featuredIds.has(p.id));
    productsToShow = [...featured, ...others].slice(0, 8);
  }

  const initialProducts = productsToShow.slice(0, 8);

  // Strip non-serializable Firestore Timestamp fields before passing to Client Components
  const initialCategories: Category[] = rawCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description || "",
    image: c.image || "",
    icon: c.icon || "",
    order: Number(c.order) || 0,
    active: c.active !== false,
  }));

  const initialReviews: SerializedReview[] = rawReviews.map((r) => ({
    id: r.id,
    userName: r.userName || "Verified Customer",
    rating: Number(r.rating) || 5,
    title: r.title || "",
    comment: r.comment || "",
    productSlug: r.productSlug || "",
  }));

  const storeSettings = initialSettings || defaultSettings;
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: storeSettings.storeName || "ALSayyedah",
        url: "https://alsayyedah.us.ci",
        logo: "https://alsayyedah.us.ci/icon.svg",
        email: storeSettings.email,
        telephone: storeSettings.phone,
        sameAs: [storeSettings.instagramUrl, storeSettings.facebookUrl].filter(Boolean),
      },
      {
        "@type": "WebSite",
        name: storeSettings.storeName || "ALSayyedah",
        url: "https://alsayyedah.us.ci",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://alsayyedah.us.ci/shop?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <HomeClient
        initialProducts={initialProducts}
        content={content}
        initialCategories={initialCategories}
        initialSettings={initialSettings}
        initialReviews={initialReviews}
      />
    </>
  );
}
