"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import {
  Product,
  getProductBySlug,
  getProductsByCategory,
  getAllProducts,
} from "@/lib/products-firestore";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import ProductDetailSkeleton from "@/components/skeletons/ProductDetailSkeleton";
import { recordRecentlyViewed } from "@/lib/recently-viewed";
import { getCategoryCanonicalHref } from "@/lib/seo-data";

interface ProductDetailClientProps {
  slug: string;
  initialProduct?: Product | null;
  initialRelated?: Product[];
  initialReviewStats?: { count: number; average: number };
}

export default function ProductDetailClient({
  slug,
  initialProduct,
  initialRelated,
  initialReviewStats,
}: ProductDetailClientProps) {
  const [product, setProduct] = useState<Product | null>(
    initialProduct !== undefined ? initialProduct : null
  );
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(
    initialRelated || []
  );
  const [loading, setLoading] = useState<boolean>(initialProduct === undefined);

  useEffect(() => {
    let isMounted = true;

    if (initialProduct !== undefined && initialProduct?.slug === slug) {
      setProduct(initialProduct);
      setRelatedProducts(initialRelated || []);
      setLoading(false);
      recordRecentlyViewed(initialProduct);
      return;
    }

    setLoading(true);
    setRelatedProducts([]);

    getProductBySlug(slug)
      .then(async (data) => {
        if (!isMounted) return;
        setProduct(data);
        setLoading(false);

        if (data) {
          recordRecentlyViewed(data);
          try {
            const categoryList = await getProductsByCategory(data.category);
            let related = categoryList.filter((p) => p.id !== data.id);

            if (related.length < 4) {
              const allList = await getAllProducts();
              const seenIds = new Set([data.id, ...related.map((p) => p.id)]);
              const extra = allList.filter((p) => !seenIds.has(p.id));
              related = [...related, ...extra];
            }

            if (isMounted) {
              setRelatedProducts(related.slice(0, 4));
            }
          } catch (relErr) {
            console.warn("Failed to load related products:", relErr);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load product detail:", err);
        if (isMounted) {
          setProduct(null);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slug, initialProduct, initialRelated]);

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="py-24 text-center space-y-5 bg-beige/40 rounded-lg border border-sand/60 max-w-lg mx-auto px-6">
        <h1 className="font-serif text-3xl text-taupe">Product Not Found</h1>
        <p className="text-sm text-taupe/75 font-sans leading-relaxed">
          We couldn’t find the modest fashion garment you were looking for. It may have been retired or moved.
        </p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-6 py-3 bg-taupe text-cream rounded-md text-sm font-medium hover:bg-taupe/90 transition-colors shadow-sm"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center flex-wrap gap-1.5 text-xs font-sans text-taupe/75 mb-6 sm:mb-8"
      >
        <Link href="/" className="hover:text-gold transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-taupe/40 flex-shrink-0" />
        <Link href="/shop" className="hover:text-gold transition-colors">
          Shop
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-taupe/40 flex-shrink-0" />
        <Link
          href={getCategoryCanonicalHref(product.category)}
          className="hover:text-gold capitalize transition-colors"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-taupe/40 flex-shrink-0" />
        <span className="text-taupe font-medium truncate max-w-[180px] sm:max-w-sm">
          {product.name}
        </span>
      </nav>

      <ProductDetail
        key={product.id}
        product={product}
        initialReviewStats={
          initialProduct?.slug === product.slug ? initialReviewStats : undefined
        }
      />

      {/* Related Products ("You May Also Like") */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-12 border-t border-sand/70">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold block">
                Curated For You
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-taupe mt-1">
                You May Also Like
              </h2>
            </div>

            <Link
              href={getCategoryCanonicalHref(product.category)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-taupe hover:text-gold transition-colors group"
            >
              <span className="capitalize">Explore More {product.category}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      <RecentlyViewed excludeProductId={product.id} />
    </div>
  );
}
