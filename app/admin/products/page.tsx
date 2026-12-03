"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { useAuth, db } from "@/lib/firebase";
import { Plus, Pencil, Trash2, Star, Package, Search, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/ConfirmModal";

interface ProductItem {
  id: string;
  name: string;
  slug?: string;
  category?: string;
  price?: number;
  mrp?: number;
  stock?: number;
  images?: string[];
  image?: string;
  featured?: boolean;
  createdAt?: unknown;
}

type ProductFilter = "all" | "featured" | "low-stock" | "out-of-stock";

export default function AdminProductsPage() {
  useAuth();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<ProductFilter>("all");
  const [productToDelete, setProductToDelete] = useState<ProductItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  useEffect(() => {
    // Listen to "products" collection in real-time
    const productsRef = collection(db, "products");
    const q = query(productsRef, orderBy("createdAt", "desc"));
    let fallbackUnsub: (() => void) | null = null;

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: ProductItem[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<ProductItem, "id">),
        }));

        // Sort: featured first, then by createdAt desc
        const sorted = items.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;

          const getTime = (val: unknown) => {
            if (!val) return 0;
            if (typeof val === "object" && val !== null) {
              const obj = val as Record<string, unknown>;
              if (typeof obj.toMillis === "function") return (obj.toMillis as () => number)();
              if (typeof obj.seconds === "number") return obj.seconds * 1000;
            }
            if (val instanceof Date) return val.getTime();
            return 0;
          };

          return getTime(b.createdAt) - getTime(a.createdAt);
        });

        setProducts(sorted);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching products:", error);
        fallbackUnsub = onSnapshot(
          productsRef,
          (fallbackSnapshot) => {
            const items: ProductItem[] = fallbackSnapshot.docs.map((docSnap) => ({
              id: docSnap.id,
              ...(docSnap.data() as Omit<ProductItem, "id">),
            }));
            const sorted = items.sort((a, b) => {
              if (a.featured && !b.featured) return -1;
              if (!a.featured && b.featured) return 1;
              return 0;
            });
            setProducts(sorted);
            setLoading(false);
          },
          (fallbackError) => {
            console.error("Products fallback listener failed:", fallbackError);
            setLoading(false);
          }
        );
      }
    );

    return () => {
      unsubscribe();
      if (fallbackUnsub) fallbackUnsub();
    };
  }, []);

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setDeleting(true);
      await deleteDoc(doc(db, "products", productToDelete.id));
      setProductToDelete(null);
      toast.success("Product deleted", { id: "admin-product" });
    } catch (err) {
      console.error("Failed to delete product:", err);
      toast.error("Failed to delete product. Please try again.", { id: "admin-product" });
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleFeatured = async (id: string, currentFeatured: boolean) => {
    try {
      setUpdatingId(id);
      await updateDoc(doc(db, "products", id), {
        featured: !currentFeatured,
      });
      toast.success("Updated", { id: "admin-product" });
    } catch (err) {
      console.error("Failed to update featured status:", err);
      toast.error("Could not update featured status.", { id: "admin-product" });
    } finally {
      setUpdatingId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((p) => {
    const stock = typeof p.stock === "number" ? p.stock : 0;
    if (activeFilter === "featured" && !p.featured) return false;
    if (activeFilter === "low-stock" && !(stock > 0 && stock < 5)) return false;
    if (activeFilter === "out-of-stock" && stock > 0) return false;

    if (!normalizedQuery) return true;
    return (
      p.name.toLowerCase().includes(normalizedQuery) ||
      (p.category || "").toLowerCase().includes(normalizedQuery)
    );
  });

  const featuredCount = products.filter((p) => p.featured).length;
  const lowStockCount = products.filter(
    (p) => typeof p.stock === "number" && p.stock > 0 && p.stock < 5
  ).length;
  const outOfStockCount = products.filter(
    (p) => typeof p.stock !== "number" || p.stock <= 0
  ).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-taupe font-medium tracking-tight">
            Products
          </h1>
          <p className="text-sm text-taupe/70 mt-1">
            Manage your boutique inventory, pricing, and showcase status
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 bg-taupe text-cream px-4 py-2 rounded-md hover:bg-gold transition-colors font-medium text-sm shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Search & Filter Toolbar */}
      {!loading && products.length > 0 && (
        <div className="bg-cream border border-sand rounded-lg p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-taupe/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by name or category..."
              className="w-full bg-beige border border-sand rounded-md pl-9 pr-3 py-2 text-sm text-taupe focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `All (${products.length})` },
                { id: "featured", label: `Featured (${featuredCount})` },
                { id: "low-stock", label: `Low Stock (${lowStockCount})` },
                { id: "out-of-stock", label: `Out of Stock (${outOfStockCount})` },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveFilter(pill.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === pill.id
                    ? "bg-taupe text-cream"
                    : "border border-sand text-taupe hover:bg-beige"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content Area */}
      {loading ? (
        <div className="bg-white border border-sand rounded-xl p-16 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-taupe font-medium">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-sand rounded-xl p-12 sm:p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-16 h-16 rounded-full bg-beige flex items-center justify-center text-gold mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl text-taupe font-medium mb-2">
            No products yet
          </h2>
          <p className="text-sm text-taupe/70 max-w-md mb-6">
            Your inventory is currently empty. Get started by adding your first luxury
            abaya, burkha, niqab, or hijab.
          </p>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center justify-center gap-2 bg-taupe text-cream px-5 py-2.5 rounded-md hover:bg-gold transition-colors font-medium text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Product</span>
          </Link>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-cream border border-sand rounded-xl p-10 text-center space-y-2">
          <p className="font-serif text-lg text-taupe">No matching products found</p>
          <p className="text-xs text-taupe/65">
            Try clearing your search or switching stock filter pills.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("all");
            }}
            className="mt-2 inline-flex items-center px-4 py-1.5 rounded-md border border-sand text-xs font-medium text-taupe hover:bg-beige transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Products List */
        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const firstImage =
              (product.images && product.images.length > 0
                ? product.images[0]
                : product.image) || null;
            const stockVal = typeof product.stock === "number" ? product.stock : 0;
            const isOutOfStock = stockVal <= 0;
            const isLowStock = stockVal > 0 && stockVal < 5;
            const isFeatured = !!product.featured;

            return (
              <div
                key={product.id}
                className="bg-cream border border-sand rounded-md p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-shadow hover:shadow-xs"
              >
                {/* Left: Product Image Thumbnail */}
                <div className="w-16 h-20 rounded-md bg-sand flex-shrink-0 overflow-hidden flex items-center justify-center relative">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={product.name}
                      className="w-16 h-20 object-cover rounded-md bg-sand"
                    />
                  ) : (
                    <div className="w-16 h-20 rounded-md bg-beige flex items-center justify-center text-taupe font-serif text-xl font-bold uppercase select-none">
                      {product.name ? product.name.charAt(0) : "P"}
                    </div>
                  )}
                </div>

                {/* Middle: Product Details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-lg text-taupe font-medium truncate">
                      {product.name}
                    </h2>
                    {product.category && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gold bg-gold/10 px-2 py-0.5 rounded">
                        {product.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-medium text-taupe">
                        ₹{product.price?.toLocaleString("en-IN") ?? 0}
                      </span>
                      {product.mrp && product.mrp > (product.price ?? 0) && (
                        <span className="text-xs text-taupe/50 line-through">
                          ₹{product.mrp.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <span className="text-sand hidden sm:inline">•</span>

                    <span
                      className={`text-sm ${
                        isOutOfStock || isLowStock
                          ? "text-red-600 font-medium"
                          : "text-taupe/70"
                      }`}
                    >
                      Stock: {stockVal}
                      {isOutOfStock ? (
                        <span className="ml-1 text-xs text-red-600 font-semibold">
                          (Sold Out)
                        </span>
                      ) : isLowStock ? (
                        <span className="ml-1 text-xs text-red-500 font-normal">
                          (Low)
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {/* View Live Storefront Product */}
                  {product.slug && (
                    <Link
                      href={`/product/${product.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-md hover:bg-beige text-taupe/60 hover:text-gold transition-colors"
                      title="View on storefront"
                      aria-label="View product on storefront"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}

                  {/* Featured Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(product.id, isFeatured)}
                    disabled={updatingId === product.id}
                    title={
                      isFeatured ? "Featured product (click to unfeature)" : "Mark as featured"
                    }
                    className="p-2 rounded-md hover:bg-beige text-taupe transition-colors cursor-pointer"
                    aria-label="Toggle featured"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        isFeatured
                          ? "fill-gold text-gold"
                          : "text-taupe/40 hover:text-gold"
                      }`}
                    />
                  </button>

                  {/* Edit Button */}
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="p-2 rounded-md hover:bg-beige text-taupe/80 hover:text-taupe transition-colors"
                    title="Edit Product"
                    aria-label="Edit Product"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => setProductToDelete(product)}
                    className="p-2 rounded-md hover:bg-red-50 text-taupe/70 hover:text-red-600 transition-colors cursor-pointer"
                    title="Delete Product"
                    aria-label="Delete Product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product?"
        description={
          <>
            Are you sure you want to permanently remove{" "}
            <span className="font-medium text-taupe">
              {productToDelete?.name || "this product"}
            </span>
            ? This cannot be undone.
          </>
        }
        confirmLabel="Yes, Delete Product"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
