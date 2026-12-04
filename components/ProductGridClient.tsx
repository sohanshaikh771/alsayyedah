"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpDown, Check, RotateCcw, Search, X } from "lucide-react";
import {
  Product,
  getAllProducts,
  getProductsByCategory,
  matchesProductQuery,
} from "@/lib/products-firestore";
import ProductCard from "@/components/ProductCard";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import { getCategoryCanonicalHref } from "@/lib/seo-data";

interface ProductGridClientProps {
  category?: string;
  initialQuery?: string;
  initialProducts?: Product[];
}

type SortOption = "featured" | "price-asc" | "price-desc" | "discount";
type PriceRangeOption = "all" | "under-1500" | "1500-3000" | "above-3000";

function getDiscountPercent(p: Product): number {
  if (!p.mrp || p.mrp <= p.price) return 0;
  return Math.round(((p.mrp - p.price) / p.mrp) * 100);
}

export default function ProductGridClient({
  category = "all",
  initialQuery = "",
  initialProducts,
}: ProductGridClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [loading, setLoading] = useState<boolean>(!initialProducts);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [selectedFabric, setSelectedFabric] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<PriceRangeOption>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const ssrCategoryRef = useRef<string | null>(
    initialProducts ? category : null
  );

  // Sync SSR initialQuery when URL ?q= changes via navigation or SearchBar
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  // Sync SSR initialProducts when server re-renders new category route cleanly
  useEffect(() => {
    if (initialProducts) {
      setProducts(initialProducts);
      setLoading(false);
      ssrCategoryRef.current = category;
    }
  }, [initialProducts, category]);

  // Reset secondary filters when switching category
  useEffect(() => {
    setSelectedFabric("all");
    setSelectedSize("all");
    setSelectedColor("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("featured");
  }, [category]);

  useEffect(() => {
    if (ssrCategoryRef.current === category && initialProducts) {
      return;
    }

    let isMounted = true;
    setLoading(true);

    const fetchCategoryProducts = async () => {
      try {
        const data =
          category === "all" || !category
            ? await getAllProducts()
            : await getProductsByCategory(category);

        if (isMounted) {
          setProducts(data);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to load products for category:", category, err);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCategoryProducts();

    return () => {
      isMounted = false;
    };
  }, [category, initialProducts]);

  const availableFabrics = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      const trimmed = p.fabric?.trim();
      if (trimmed) {
        const key = trimmed.toLowerCase();
        if (!map.has(key)) map.set(key, trimmed);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const availableSizes = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const s of p.sizes || []) {
        const trimmed = s.trim();
        if (trimmed) {
          const key = trimmed.toLowerCase();
          if (!map.has(key)) map.set(key, trimmed);
        }
      }
    }
    return Array.from(map.values());
  }, [products]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const c of p.colors || []) {
        const trimmed = c.trim();
        if (trimmed) {
          const key = trimmed.toLowerCase();
          if (!map.has(key)) map.set(key, trimmed);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (searchQuery.trim() && !matchesProductQuery(p, searchQuery)) return false;
      if (inStockOnly && p.stock <= 0) return false;

      if (selectedFabric !== "all") {
        if ((p.fabric || "").trim().toLowerCase() !== selectedFabric.toLowerCase()) {
          return false;
        }
      }

      if (selectedSize !== "all") {
        const hasSize = (p.sizes || []).some(
          (s) => s.trim().toLowerCase() === selectedSize.toLowerCase()
        );
        if (!hasSize) return false;
      }

      if (selectedColor !== "all") {
        const hasColor = (p.colors || []).some(
          (c) => c.trim().toLowerCase() === selectedColor.toLowerCase()
        );
        if (!hasColor) return false;
      }

      if (priceRange === "under-1500" && p.price >= 1500) return false;
      if (priceRange === "1500-3000" && (p.price < 1500 || p.price > 3000)) return false;
      if (priceRange === "above-3000" && p.price <= 3000) return false;

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "discount":
        sorted.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
        break;
      case "featured":
      default:
        sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
    }

    return sorted;
  }, [
    products,
    searchQuery,
    inStockOnly,
    selectedFabric,
    selectedSize,
    selectedColor,
    priceRange,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedFabric !== "all" ||
    selectedSize !== "all" ||
    selectedColor !== "all" ||
    priceRange !== "all" ||
    inStockOnly ||
    sortBy !== "featured";

  const clearQueryParamIfNeeded = () => {
    if (initialQuery) {
      const target =
        category && category !== "all"
          ? getCategoryCanonicalHref(category)
          : "/shop";
      router.replace(target, { scroll: false });
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedFabric("all");
    setSelectedSize("all");
    setSelectedColor("all");
    setPriceRange("all");
    setInStockOnly(false);
    setSortBy("featured");
    clearQueryParamIfNeeded();
  };

  if (loading) {
    return <ProductGridSkeleton count={8} />;
  }

  if (products.length === 0) {
    return (
      <div className="py-24 text-center space-y-4 bg-beige/40 rounded-lg border border-sand/60 max-w-xl mx-auto px-6">
        <h3 className="font-serif text-2xl text-taupe">
          No products found in this category
        </h3>
        <p className="text-sm text-taupe/75 font-sans max-w-md mx-auto leading-relaxed">
          We could not find any items matching your selected filter. Explore our complete collection to discover more modest couture.
        </p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-6 py-2.5 bg-taupe text-cream rounded-md text-sm font-medium hover:bg-gold transition-colors shadow-sm"
          >
            View All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar: Count + Fabric + Size + Color + Price + In-Stock + Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-sand/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs sm:text-sm text-taupe/75 font-sans mr-1">
            Showing <strong className="text-taupe">{filteredProducts.length}</strong>{" "}
            {filteredProducts.length !== products.length && (
              <span>of {products.length} </span>
            )}
            design{filteredProducts.length === 1 ? "" : "s"}
          </span>

          {/* Keyword Search Filter */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-taupe/50 absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search keyword..."
              aria-label="Filter designs by keyword"
              className="bg-beige/70 border border-sand rounded-md pl-8 pr-7 py-1.5 text-xs sm:text-sm text-taupe placeholder:text-taupe/45 focus:border-gold focus:outline-none min-h-[38px] w-40 sm:w-48"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  clearQueryParamIfNeeded();
                }}
                aria-label="Clear keyword filter"
                className="absolute right-2 text-taupe/55 hover:text-taupe cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Fabric Filter */}
          {availableFabrics.length > 1 && (
            <select
              value={selectedFabric}
              onChange={(e) => setSelectedFabric(e.target.value)}
              aria-label="Filter by fabric"
              className="bg-beige/70 border border-sand rounded-md px-2.5 py-1.5 text-xs sm:text-sm text-taupe focus:border-gold focus:outline-none min-h-[38px] cursor-pointer"
            >
              <option value="all">All Fabrics</option>
              {availableFabrics.map((fabric) => (
                <option key={fabric} value={fabric}>
                  {fabric}
                </option>
              ))}
            </select>
          )}

          {/* Size Filter */}
          {availableSizes.length > 1 && (
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              aria-label="Filter by size"
              className="bg-beige/70 border border-sand rounded-md px-2.5 py-1.5 text-xs sm:text-sm text-taupe focus:border-gold focus:outline-none min-h-[38px] cursor-pointer"
            >
              <option value="all">All Sizes</option>
              {availableSizes.map((size) => (
                <option key={size} value={size}>
                  Size: {size}
                </option>
              ))}
            </select>
          )}

          {/* Color Filter */}
          {availableColors.length > 1 && (
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              aria-label="Filter by color"
              className="bg-beige/70 border border-sand rounded-md px-2.5 py-1.5 text-xs sm:text-sm text-taupe focus:border-gold focus:outline-none min-h-[38px] cursor-pointer"
            >
              <option value="all">All Colors</option>
              {availableColors.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          )}

          {/* Price Range Filter */}
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as PriceRangeOption)}
            aria-label="Filter by price range"
            className="bg-beige/70 border border-sand rounded-md px-2.5 py-1.5 text-xs sm:text-sm text-taupe focus:border-gold focus:outline-none min-h-[38px] cursor-pointer"
          >
            <option value="all">All Prices</option>
            <option value="under-1500">Under ₹1,500</option>
            <option value="1500-3000">₹1,500 – ₹3,000</option>
            <option value="above-3000">Above ₹3,000</option>
          </select>

          {/* In-Stock Toggle */}
          <button
            type="button"
            onClick={() => setInStockOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs sm:text-sm font-medium transition-colors min-h-[38px] cursor-pointer ${
              inStockOnly
                ? "bg-taupe text-cream border-taupe"
                : "bg-cream text-taupe border-sand hover:border-gold"
            }`}
          >
            {inStockOnly && <Check className="w-3.5 h-3.5 text-gold" />}
            <span>In Stock Only</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-taupe/75 hover:text-gold underline underline-offset-2 px-2 py-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Sort Selector */}
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#9A7432] flex-shrink-0" />
          <label htmlFor="shop-sort" className="text-xs text-taupe/75 whitespace-nowrap">
            Sort:
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="bg-cream border border-sand rounded-md px-3 py-1.5 text-xs sm:text-sm text-taupe focus:border-gold focus:outline-none min-h-[38px] cursor-pointer"
          >
            <option value="featured">Featured First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Savings</option>
          </select>
        </div>
      </div>

      {/* Product Grid or Filtered Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-beige/40 rounded-xl border border-sand/60 max-w-lg mx-auto px-6">
          <h3 className="font-serif text-xl text-taupe">
            No designs match your filters
          </h3>
          <p className="text-sm text-taupe/75">
            Try clearing your fabric, size, color, or price filter to see more pieces in this collection.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-taupe text-cream rounded-md text-xs sm:text-sm font-medium hover:bg-gold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
