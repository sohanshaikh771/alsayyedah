import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGridClient from "@/components/ProductGridClient";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import { getActiveCategories } from "@/lib/categories-firestore";
import { getAllProducts, getProductsByCategory } from "@/lib/products-firestore";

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
  const activeCategory = getCategoryParam(resolvedParams);
  const activeQuery = getQueryParam(resolvedParams);

  const label = activeQuery
    ? `Search: "${activeQuery}"`
    : activeCategory === "all"
    ? "Shop Modest Collection"
    : `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Collection`;

  const canonicalPath =
    activeCategory === "all"
      ? "/shop"
      : `/shop?c=${encodeURIComponent(activeCategory)}`;

  const description = activeQuery
    ? `Browse modest fashion search results for "${activeQuery}" at ALSayyedah.`
    : activeCategory === "all"
    ? "Explore our handcrafted collection of luxury Abayas, Burkhas, Niqabs & Hijabs. Pan-India delivery & COD available."
    : `Shop premium handcrafted ${activeCategory} designs at ALSayyedah. Breathable modest fabrics with Pan-India delivery.`;

  return {
    title: label,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    ...(activeQuery ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${label} | ALSayyedah`,
      description,
      url: `https://alsayyedah.us.ci${canonicalPath}`,
    },
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams =
    searchParams instanceof Promise ? await searchParams : searchParams;

  const activeCategory = getCategoryParam(resolvedParams);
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
    if (slug === "all") {
      return querySuffix ? `/shop?${querySuffix}` : "/shop";
    }
    return querySuffix
      ? `/shop?c=${encodeURIComponent(slug)}&${querySuffix}`
      : `/shop?c=${encodeURIComponent(slug)}`;
  };

  const filterOptions = [
    { label: "All", value: "all", href: buildCategoryHref("all") },
    ...(categories.length > 0
      ? categories.map((cat) => ({
          label: cat.name,
          value: cat.slug,
          href: buildCategoryHref(cat.slug),
        }))
      : [
          { label: "Abaya", value: "abaya", href: buildCategoryHref("abaya") },
          { label: "Burkha", value: "burkha", href: buildCategoryHref("burkha") },
          { label: "Niqab", value: "niqab", href: buildCategoryHref("niqab") },
          { label: "Hijab", value: "hijab", href: buildCategoryHref("hijab") },
        ]),
  ];

  const matchingCategory = categories.find((cat) => cat.slug === activeCategory);
  const pageTitle =
    activeCategory === "all"
      ? "All Products"
      : matchingCategory
      ? matchingCategory.name
      : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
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
      </main>

      <Footer />
    </div>
  );
}
