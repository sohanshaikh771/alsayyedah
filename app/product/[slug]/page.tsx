import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductDetailSkeleton from "@/components/skeletons/ProductDetailSkeleton";
import {
  getProductBySlug,
  getProductsByCategory,
  getAllProducts,
  Product,
} from "@/lib/products-firestore";
import { getProductReviewStats } from "@/lib/reviews-firestore";

export const revalidate = 0;

interface ProductPageProps {
  params: { slug: string } | Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const resolvedParams = params instanceof Promise ? await params : params;
  const fallbackTitle = resolvedParams.slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const canonicalPath = `/product/${encodeURIComponent(resolvedParams.slug)}`;

  try {
    const product = await getProductBySlug(resolvedParams.slug);
    if (!product) {
      return {
        title: fallbackTitle,
        description:
          "Handcrafted luxury modest fashion garment delivered across India.",
      };
    }

    const description =
      product.description?.trim().slice(0, 155) ||
      `${product.name} in ${product.fabric || "premium fabric"} — ₹${product.price.toLocaleString("en-IN")}. Delivered across India.`;
    const primaryImage = product.images?.[0] || "/og-image.jpg";

    return {
      title: product.name,
      description,
      alternates: {
        canonical: `/product/${product.slug}`,
      },
      openGraph: {
        title: `${product.name} | ALSayyedah`,
        description,
        url: `https://alsayyedah.us.ci/product/${product.slug}`,
        type: "website",
        images: [
          {
            url: primaryImage,
            alt: product.name,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${product.name} | ALSayyedah`,
        description,
        images: [primaryImage],
      },
    };
  } catch {
    return {
      title: fallbackTitle,
      description:
        "Handcrafted luxury modest fashion garment delivered across India.",
      alternates: {
        canonical: canonicalPath,
      },
    };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const resolvedParams = params instanceof Promise ? await params : params;

  const product = await getProductBySlug(resolvedParams.slug);
  if (!product) {
    notFound();
  }

  let initialRelated: Product[] = [];
  let reviewStats = { count: 0, average: 0 };

  try {
    const [categoryList, stats] = await Promise.all([
      getProductsByCategory(product.category).catch(() => []),
      getProductReviewStats(product.id),
    ]);
    reviewStats = stats;

    let related = categoryList.filter((p) => p.id !== product.id);
    if (related.length < 4) {
      const allList = await getAllProducts().catch(() => []);
      const seenIds = new Set([product.id, ...related.map((p) => p.id)]);
      related = [...related, ...allList.filter((p) => !seenIds.has(p.id))];
    }
    initialRelated = related.slice(0, 4);
  } catch (err) {
    console.warn("ProductPage secondary SSR fetch warning:", err);
  }

  const productUrl = `https://alsayyedah.us.ci/product/${product.slug}`;
  const productImages =
    product.images && product.images.length > 0
      ? product.images
      : ["https://alsayyedah.us.ci/og-image.jpg"];

  const productSchema: Record<string, unknown> = {
    "@type": "Product",
    url: productUrl,
    name: product.name,
    description:
      product.description?.trim() ||
      `${product.name} in ${product.fabric || "premium modest fabric"}`,
    image: productImages,
    sku: product.id,
    category: product.category,
    material: product.fabric || undefined,
    brand: {
      "@type": "Brand",
      name: "ALSayyedah",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  if (reviewStats.count > 0) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: reviewStats.average,
      reviewCount: reviewStats.count,
    };
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      productSchema,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://alsayyedah.us.ci",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Shop",
            item: "https://alsayyedah.us.ci/shop",
          },
          {
            "@type": "ListItem",
            position: 3,
            name:
              product.category.charAt(0).toUpperCase() +
              product.category.slice(1),
            item: `https://alsayyedah.us.ci/shop?c=${encodeURIComponent(product.category)}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: product.name,
            item: productUrl,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pb-24 md:pb-12">
        <Suspense fallback={<ProductDetailSkeleton />}>
          <ProductDetailClient
            slug={resolvedParams.slug}
            initialProduct={product}
            initialRelated={initialRelated}
            initialReviewStats={reviewStats}
          />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
