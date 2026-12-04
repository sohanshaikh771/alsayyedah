import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGridClient from "@/components/ProductGridClient";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import { getActiveCategories } from "@/lib/categories-firestore";
import { getAllProducts, getProductsByCategory } from "@/lib/products-firestore";
import {
  SITE_URL,
  CORE_CATEGORY_SLUGS,
  normalizeCategorySlug,
  getCategoryCanonicalHref,
  getCategorySeoMeta,
} from "@/lib/seo-data";

export const revalidate = 0;

interface ShopPageProps {
  searchParams?:
    | { [key: string]: string | string[] | undefined }
    | Promise<{ [key: string]: string | string[] | undefined }>;
}

function getCategoryParam(
  resolvedParams?: { [key: string]: string | string[] | undefined }
): string {
  const rawParam =
    typeof resolvedParams?.c === "string"
      ? resolvedParams.c.toLowerCase().trim()
      : Array.isArray(resolvedParams?.c)
      ? resolvedParams.c[0]?.toLowerCase().trim()
      : undefined;

  return rawParam && rawParam !== "all" ? rawParam : "all";
}

function getQueryParam(
  resolvedParams?: { [key: string]: string | string[] | undefined }
): string {
  const rawParam =
    typeof resolvedParams?.q === "string"
      ? resolvedParams.q.trim()
      : Array.isArray(resolvedParams?.q)
      ? resolvedParams.q[0]?.trim()
      : undefined;

  return rawParam || "";
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : searchParams;
  const activeCategoryRaw = getCategoryParam(resolvedParams);
  const activeCategory =
    activeCategoryRaw === "all"
      ? "all"
      : normalizeCategorySlug(activeCategoryRaw);
  const activeQuery = getQueryParam(resolvedParams);
  const categorySeo = getCategorySeoMeta(activeCategory);

  const label = activeQuery
    ? `Search: "${activeQuery}"`
    : categorySeo.title;

  const canonicalPath = getCategoryCanonicalHref(activeCategory);

  const description = activeQuery
    ? `Browse modest fashion search results for "${activeQuery}" at ALSayyedah.`
    : categorySeo.description;

  return {
    title: label,
    description,
    keywords: categorySeo.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    ...(activeQuery ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${label} | ALSayyedah`,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${label} | ALSayyedah`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${label} | ALSayyedah`,
      description,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : searchParams;

  const activeCategoryRaw = getCategoryParam(resolvedParams);
  const activeCategory =
    activeCategoryRaw === "all"
      ? "all"
      : normalizeCategorySlug(activeCategoryRaw);
  const activeQuery = getQueryParam(resolvedParams);

  const [categories, initialProducts] = await Promise.all([
    getActiveCategories().catch(() => []),
    (activeCategory === "all"
      ? getAllProducts()
      : getProductsByCategory(activeCategory)
    ).catch(() => []),
  ]);

  const querySuffix = activeQuery ? `q=${encodeURIComponent(activeQuery)}` : "";
  const buildCategoryHref = (slug: string) => {
    const normalized = slug === "all" ? "all" : normalizeCategorySlug(slug);
    if (!querySuffix) {
      return getCategoryCanonicalHref(normalized);
    }
    if (normalized === "all") {
      return `/shop?${querySuffix}`;
    }
    return `/shop?c=${encodeURIComponent(normalized)}&${querySuffix}`;
  };

  const pillMap = new Map<
    string,
    { label: string; value: string; href: string }
  >();
  pillMap.set("all", { label: "All", value: "all", href: buildCategoryHref("all") });

  for (const cat of categories) {
    const normalized = normalizeCategorySlug(cat.slug);
    if (!pillMap.has(normalized)) {
      pillMap.set(normalized, {
        label:
          normalized === "khimar" && cat.name.toLowerCase().includes("khimmar")
            ? "Khimar"
            : cat.name,
        value: normalized,
        href: buildCategoryHref(normalized),
      });
    }
  }

  for (const slug of CORE_CATEGORY_SLUGS) {
    if (!pillMap.has(slug)) {
      const seo = getCategorySeoMeta(slug);
      pillMap.set(slug, {
        label: seo.navLabel,
        value: slug,
        href: buildCategoryHref(slug),
      });
    }
  }

  const filterOptions = Array.from(pillMap.values());

  const matchingCategory = categories.find(
    (cat) => normalizeCategorySlug(cat.slug) === activeCategory
  );
  const categorySeo = getCategorySeoMeta(activeCategory);
  const pageTitle =
    activeCategory === "all"
      ? "All Products"
      : matchingCategory
      ? matchingCategory.name
      : categorySeo.navLabel;

  const collectionUrl = `${SITE_URL}${getCategoryCanonicalHref(activeCategory)}`;

  const collectionJsonLd = !activeQuery
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            name: categorySeo.title,
            description: matchingCategory?.description || categorySeo.description,
            url: collectionUrl,
            isPartOf: {
              "@id": `${SITE_URL}/#website`,
            },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: SITE_URL,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Shop",
                item: `${SITE_URL}/shop`,
              },
              ...(activeCategory !== "all"
                ? [
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: pageTitle,
                      item: collectionUrl,
                    },
                  ]
                : []),
            ],
          },
          ...(initialProducts.length > 0
            ? [
                {
                  "@type": "ItemList",
                  itemListElement: initialProducts.slice(0, 24).map((p, idx) => ({
                    "@type": "ListItem",
                    position: idx + 1,
                    url: `${SITE_URL}/product/${encodeURIComponent(p.slug)}`,
                    name: p.name,
                  })),
                },
              ]
            : []),
        ],
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      {collectionJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
        />
      )}
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-taupe tracking-tight capitalize">
            {pageTitle}
          </h1>
          <p className="mt-2 text-sm text-taupe/75 font-sans">
            {activeQuery
              ? `Showing matches for "${activeQuery}" across handcrafted modest wear`
              : "Handcrafted modest designs delivered across India"}
          </p>
        </div>

        {/* Category Pills Row (horizontal scroll on mobile, wrapped on desktop) */}
        <div className="flex gap-2.5 flex-nowrap overflow-x-auto pb-2 mb-6 sm:mb-8 sm:flex-wrap scrollbar-none">
          {filterOptions.map((option) => {
            const isActive = activeCategory === option.value;
            return (
              <Link
                key={option.value}
                href={option.href}
                className={`px-5 py-2 rounded-full border text-sm font-medium tracking-wide transition-colors whitespace-nowrap flex-shrink-0 min-h-[40px] flex items-center ${
                  isActive
                    ? "bg-taupe text-cream border-taupe shadow-sm"
                    : "bg-cream text-taupe border-sand hover:border-gold hover:text-gold"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        {/* Products Grid with SSR initialProducts */}
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <ProductGridClient
            category={activeCategory}
            initialQuery={activeQuery}
            initialProducts={initialProducts}
          />
        </Suspense>

        {/* Below-the-fold Editorial SEO Guide */}
        <section className="mt-14 pt-8 border-t border-sand/60">
          <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
            {activeCategory === "all"
              ? "Handcrafted Modest Wear Delivered Across India"
              : `About ALSayyedah ${pageTitle} Collection`}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-taupe/75 leading-relaxed max-w-3xl font-sans">
            {matchingCategory?.description || categorySeo.editorialIntro}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-taupe/80">
            <Link href="/abaya" className="hover:text-gold underline underline-offset-4">
              Buy Abayas
            </Link>
            <Link href="/burkha" className="hover:text-gold underline underline-offset-4">
              Buy Burkhas &amp; Burqas
            </Link>
            <Link href="/hijab" className="hover:text-gold underline underline-offset-4">
              Buy Hijabs
            </Link>
            <Link href="/niqab" className="hover:text-gold underline underline-offset-4">
              Buy Niqabs
            </Link>
            <Link href="/khimar" className="hover:text-gold underline underline-offset-4">
              Buy Khimars &amp; Khimers
            </Link>
            <Link href="/size-guide" className="hover:text-gold underline underline-offset-4">
              Abaya Size Guide
            </Link>
            <Link href="/about" className="hover:text-gold underline underline-offset-4">
              Our Craft &amp; Fabrics
            </Link>
            <Link href="/track" className="hover:text-gold underline underline-offset-4">
              Track Order
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
