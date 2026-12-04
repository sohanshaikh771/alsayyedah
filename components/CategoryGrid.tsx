"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { getActiveCategories, Category } from "@/lib/categories-firestore";
import { getCategoryCanonicalHref } from "@/lib/seo-data";

interface CategoryGridProps {
  initialCategories?: Category[];
  title?: string;
}

export default function CategoryGrid({
  initialCategories,
  title = "Shop by Category",
}: CategoryGridProps) {
  const hasInitial = Boolean(initialCategories && initialCategories.length > 0);
  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [loading, setLoading] = useState(!hasInitial);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (hasInitial) return;
    getActiveCategories()
      .then((data) => {
        setCategories(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [hasInitial]);

  if (loading) {
    return (
      <section className="bg-cream py-10 sm:py-16 w-full max-w-full overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <div className="h-3 w-32 bg-sand rounded shimmer mx-auto" />
            <div className="h-8 w-64 bg-sand rounded shimmer mx-auto mt-3" />
            <div className="h-4 w-96 max-w-full bg-sand rounded shimmer mx-auto mt-3" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] bg-sand rounded-lg shimmer"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="bg-cream py-10 sm:py-16 w-full max-w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs tracking-[0.3em] text-gold uppercase font-semibold">
            CATEGORIES
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-taupe mt-2">
            {title || "Shop by Category"}
          </h2>
          <p className="text-taupe/60 text-sm sm:text-base mt-2 max-w-lg mx-auto">
            Handcrafted modest wear for every occasion
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {categories.map((cat: any, i: number) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link
                href={getCategoryCanonicalHref(cat.slug)}
                className="group relative aspect-[3/4] rounded-lg 
                  overflow-hidden cursor-pointer block border 
                  border-sand/50 hover:border-gold transition"
              >
                {cat.image && !failedImages[cat.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [cat.id]: true }))
                    }
                    className="w-full h-full object-cover 
                      group-hover:scale-105 transition duration-700"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br 
                    from-sand to-beige flex items-center justify-center">
                    <ShoppingBag className="w-16 h-16 text-taupe/30" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t 
                  from-black/70 via-black/20 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                  <h3 className="font-serif text-xl sm:text-2xl text-cream 
                    font-semibold drop-shadow-lg">
                    {cat.name}
                  </h3>
                  <p className="text-cream/90 text-xs mt-1 opacity-90 sm:opacity-0 
                    sm:group-hover:opacity-100 transition-opacity 
                    duration-300">
                    Explore Collection →
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
