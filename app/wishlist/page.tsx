"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, ArrowRight, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PremiumButton from "@/components/PremiumButton";
import ConfirmModal from "@/components/ConfirmModal";
import { useWishlist, WishlistItem } from "@/lib/wishlist-store";
import { useCart } from "@/lib/cart-store";
import { getProductById } from "@/lib/products-firestore";

export default function WishlistPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const items = useWishlist((s) => s.items);
  const removeItem = useWishlist((s) => s.removeItem);
  const clearWishlist = useWishlist((s) => s.clearWishlist);
  const addItemToCart = useCart((s) => s.addItem);
  const openCart = useCart((s) => s.openCart);
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddToCart = async (item: WishlistItem) => {
    if (checkingId) return;
    setCheckingId(item.productId);

    try {
      const liveProduct = await getProductById(item.productId);
      if (!liveProduct) {
        toast.error("This design is no longer available", { id: "wishlist-cart" });
        return;
      }

      if (liveProduct.stock <= 0) {
        toast.error("This piece is currently sold out", { id: "wishlist-cart" });
        return;
      }

      const hasMultipleOptions =
        (liveProduct.sizes?.length || 0) > 1 ||
        (liveProduct.colors?.length || 0) > 1;

      if (hasMultipleOptions) {
        toast("Please choose your size & color first", {
          icon: "✨",
          id: "wishlist-cart",
        });
        router.push(`/product/${liveProduct.slug || item.slug}`);
        return;
      }

      addItemToCart({
        productId: liveProduct.id,
        slug: liveProduct.slug || item.slug,
        name: liveProduct.name || item.name,
        price: liveProduct.price,
        image: liveProduct.images?.[0] || item.image || "",
        size: liveProduct.sizes?.[0] || "Free Size",
        color: liveProduct.colors?.[0] || "Default",
        qty: 1,
        maxStock: liveProduct.stock,
      });

      openCart();
      toast.success("Added to your bag", { icon: "🛍️", id: "wishlist-cart" });

      setAddedMap((prev) => ({ ...prev, [item.productId]: true }));
      setTimeout(() => {
        setAddedMap((prev) => ({ ...prev, [item.productId]: false }));
      }, 1800);
    } catch (err) {
      console.error("Failed to verify wishlist item:", err);
      toast.error("Could not verify stock right now. Please open product page.", {
        id: "wishlist-cart",
      });
    } finally {
      setCheckingId(null);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen flex flex-col bg-cream">
        <Navbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
          <div className="h-10 w-48 bg-sand/50 rounded mb-8 shimmer" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="aspect-[3/4] bg-sand/40 rounded-md shimmer" />
            ))}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isEmpty = items.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 w-full">
        {isEmpty ? (
          /* Empty State */
          <div className="py-20 max-w-md mx-auto text-center px-4">
            <div className="w-20 h-20 rounded-full bg-sand/30 flex items-center justify-center mx-auto mb-6">
              <Heart className="w-10 h-10 text-taupe/30 stroke-1" />
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-taupe tracking-wide">
              Your wishlist is empty
            </h1>

            <p className="text-sm text-taupe/75 mt-2.5 font-sans leading-relaxed">
              Save your favorite items here for later by clicking the heart icon on any product.
            </p>

            <div className="mt-8">
              <PremiumButton href="/shop" variant="primary" size="md">
                <span>Start Shopping</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </PremiumButton>
            </div>
          </div>
        ) : (
          /* Wishlist Items Grid */
          <div>
            {/* Header row */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-sand">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl text-taupe tracking-wide">
                  My Wishlist
                </h1>
                <p className="text-sm text-taupe/75 mt-1 font-sans">
                  {items.length} {items.length === 1 ? "item" : "items"} saved for later
                </p>
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowClearConfirm(true)}
                  className="text-xs font-medium text-taupe/75 hover:text-red-600 underline self-start sm:self-auto cursor-pointer transition-colors"
                >
                  Clear Wishlist
                </button>
              )}
            </div>

            {/* Grid */}
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-8"
            >
              <AnimatePresence>
                {items.map((item) => {
                  const isAdded = addedMap[item.productId];
                  const isChecking = checkingId === item.productId;
                  const hasImgError = imgErrorMap[item.productId] || !item.image;

                  return (
                    <motion.div
                      key={item.productId}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      className="group bg-cream rounded-md border border-sand overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
                    >
                      {/* Image + Remove Icon */}
                      <div className="relative aspect-[3/4] w-full bg-sand/30 overflow-hidden">
                        <Link href={`/product/${item.slug}`} className="block w-full h-full">
                          {!hasImgError ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                              onError={() =>
                                setImgErrorMap((prev) => ({
                                  ...prev,
                                  [item.productId]: true,
                                }))
                              }
                            />
                          ) : (
                            <div className="w-full h-full bg-beige flex flex-col items-center justify-center p-4 text-center">
                              <ShoppingBag className="w-10 h-10 text-taupe/30 mb-2" />
                              <span className="font-serif text-xs text-taupe/65 line-clamp-2">
                                {item.name}
                              </span>
                            </div>
                          )}
                        </Link>

                        {/* Remove Heart button top-right */}
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="absolute top-2.5 right-2.5 w-10 h-10 rounded-full bg-cream/90 backdrop-blur-xs hover:bg-cream text-red-500 shadow-xs transition-transform hover:scale-105 cursor-pointer z-10 flex items-center justify-center"
                          aria-label={`Remove ${item.name} from wishlist`}
                          title="Remove from wishlist"
                        >
                          <Heart className="w-4 h-4 fill-red-500 stroke-red-500" />
                        </button>
                      </div>

                      {/* Content & Actions */}
                      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
                        <div>
                          <Link href={`/product/${item.slug}`}>
                            <h3 className="font-serif text-sm sm:text-base font-medium text-taupe hover:text-gold transition-colors line-clamp-1">
                              {item.name}
                            </h3>
                          </Link>
                          <p className="font-semibold text-sm sm:text-base text-taupe mt-1">
                            ₹{item.price.toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <button
                            type="button"
                            disabled={isChecking}
                            onClick={() => handleAddToCart(item)}
                            className={`w-full py-2.5 px-3 rounded text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] disabled:opacity-60 ${
                              isAdded
                                ? "bg-emerald-700 text-white"
                                : "bg-taupe text-cream hover:bg-gold"
                            }`}
                          >
                            {isChecking ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Checking...</span>
                              </>
                            ) : isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added to Bag</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Add to Cart</span>
                              </>
                            )}
                          </button>

                          <Link
                            href={`/product/${item.slug}`}
                            className="block text-center text-[11px] font-medium text-taupe/75 hover:text-gold transition-colors py-1"
                          >
                            Choose Size &amp; Color →
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </main>

      <ConfirmModal
        isOpen={showClearConfirm}
        title="Clear Entire Wishlist?"
        description="Are you sure you want to remove all saved designs from your wishlist?"
        confirmLabel="Yes, Clear All"
        onConfirm={() => {
          clearWishlist();
          setShowClearConfirm(false);
          toast("Wishlist cleared", { icon: "💔", id: "wishlist-clear" });
        }}
        onCancel={() => setShowClearConfirm(false)}
      />

      <Footer />
    </div>
  );
}
