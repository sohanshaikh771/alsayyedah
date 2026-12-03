"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getRecentlyViewed } from "@/lib/recently-viewed";
import { Product } from "@/lib/products-firestore";

interface RecentlyViewedProps {
  excludeProductId?: string;
  title?: string;
  maxItems?: number;
}

export default function RecentlyViewed({
  excludeProductId,
  title = "Recently Viewed",
  maxItems = 4,
}: RecentlyViewedProps) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const stored = getRecentlyViewed();
    const filtered = excludeProductId
      ? stored.filter((p) => p.id !== excludeProductId)
      : stored;
    setItems(filtered.slice(0, maxItems));
  }, [excludeProductId, maxItems]);

  if (items.length === 0) return null;

  return (
    <section className="mt-16 pt-12 border-t border-sand/70">
      <div className="mb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9A7432] block">
          Your History
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl text-taupe mt-1">
          {title}
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

