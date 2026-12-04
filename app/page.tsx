import React from "react";
import type { Metadata } from "next";
import { getFeaturedProducts, getAllProducts } from "@/lib/products-firestore";
import { getSiteContent } from "@/lib/content-firestore";
import { getActiveCategories, Category } from "@/lib/categories-firestore";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";
import { getApprovedReviews } from "@/lib/reviews-firestore";
import HomeClient, { SerializedReview } from "@/components/HomeClient";
import {
  SITE_URL,
  HOME_FAQS,
  buildOrganizationJsonLd,
} from "@/lib/seo-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ALSayyedah — Buy Abayas, Burkhas, Hijabs, Niqabs & Khimars India",
  description:
    "Shop handcrafted luxury Abayas, Burkhas (Burqas), Silk Hijabs, breathable Niqabs & French Khimars (Khimers) in Korean Nida & Saudi Crepe. Pan-India Cash on Delivery.",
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
  const storeName = storeSettings.storeName || "ALSayyedah";
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(storeSettings),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: storeName,
        alternateName: ["alsayyedah.us.ci", "ALSayyedah Modest Fashion"],
        url: SITE_URL,
        inLanguage: "en-IN",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      ...(initialProducts.length > 0
        ? [
            {
              "@type": "ItemList",
              name: "Featured Modest Wear Collection",
              itemListElement: initialProducts.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                url: `${SITE_URL}/product/${encodeURIComponent(p.slug)}`,
                name: p.name,
              })),
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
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
