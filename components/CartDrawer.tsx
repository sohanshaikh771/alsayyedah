"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Trash2,
  ShoppingBag,
  Truck,
  CheckCircle2,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "@/lib/cart-store";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";

export default function CartDrawer() {
  const pathname = usePathname();
  const { items, isOpen, closeCart, updateQty, removeItem, totalPrice, totalItems } =
    useCart();
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [mounted, setMounted] = useState(false);
  const [failedThumbs, setFailedThumbs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
    const unsubscribe = listenStoreSettings((data) => setSettings(data));
    return () => unsubscribe();
  }, []);

  // Close drawer on route change
  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  // Lock body scroll & close on Escape while drawer is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeCart]);

  // Do not render drawer on admin, cart, or checkout routes
  if (
    !mounted ||
    pathname?.startsWith("/admin") ||
    pathname === "/cart" ||
    pathname === "/checkout"
  ) {
    return null;
  }

  const subtotal = totalPrice();
  const itemCount = totalItems();
  const freeShippingThreshold =
    typeof settings?.freeShippingAbove === "number" &&
    settings.freeShippingAbove >= 0
      ? settings.freeShippingAbove
      : 1999;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const amountRemaining = Math.max(0, freeShippingThreshold - subtotal);
  const shippingProgress =
    freeShippingThreshold <= 0
      ? 100
      : Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative w-full max-w-md bg-cream text-taupe h-full shadow-2xl border-l border-sand flex flex-col z-10"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-sand/70 flex items-center justify-between bg-beige/40">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-gold" />
                <h2 className="font-serif text-xl text-taupe font-medium">
                  Your Bag
                </h2>
                {itemCount > 0 && (
                  <span className="text-xs font-semibold bg-taupe text-cream px-2 py-0.5 rounded-full">
                    {itemCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={closeCart}
                aria-label="Close shopping bag"
                className="p-2 min-w-[40px] min-h-[40px] rounded-full hover:bg-sand/50 text-taupe/70 hover:text-taupe transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {items.length > 0 && (
              <div className="px-5 py-3 bg-beige/60 border-b border-sand/50 space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium">
                  {isFreeShipping ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      <span className="text-emerald-800">
                        You&apos;ve unlocked <strong>FREE delivery</strong> across India!
                      </span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-4 h-4 text-gold flex-shrink-0" />
                      <span className="text-taupe">
                        Add <strong>₹{amountRemaining.toLocaleString("en-IN")}</strong> more for{" "}
                        <strong>FREE shipping</strong>
                      </span>
                    </>
                  )}
                </div>
                <div className="w-full h-1.5 bg-sand/70 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isFreeShipping ? "bg-emerald-600" : "bg-gold"
                    }`}
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Body */}
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-sand/40 flex items-center justify-center mb-4 text-taupe/60">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-2xl text-taupe mb-2">
                  Your bag is empty
                </h3>
                <p className="text-sm text-taupe/75 max-w-xs mb-6 leading-relaxed">
                  Explore our handcrafted Abayas, Burkhas, Niqabs &amp; Hijabs to add pieces to your bag.
                </p>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="bg-taupe text-cream px-7 py-3 rounded-md text-sm font-medium hover:bg-gold transition-colors shadow-sm"
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
                  {items.map((item) => {
                    const thumbKey = `${item.productId}-${item.size}-${item.color}`;
                    const productHref = item.slug ? `/product/${item.slug}` : "/shop";
                    return (
                      <div
                        key={thumbKey}
                        className="flex gap-3.5 p-3 rounded-xl bg-beige/70 border border-sand/60"
                      >
                        <Link
                          href={productHref}
                          onClick={closeCart}
                          className="flex-shrink-0 w-16 h-20 rounded-lg overflow-hidden border border-sand/60 hover:opacity-90 transition-opacity bg-sand/30 flex items-center justify-center"
                        >
                          {item.image && !failedThumbs[thumbKey] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.name}
                              onError={() =>
                                setFailedThumbs((prev) => ({
                                  ...prev,
                                  [thumbKey]: true,
                                }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShoppingBag className="w-4 h-4 text-taupe/40" />
                          )}
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={productHref}
                              onClick={closeCart}
                              className="font-serif text-sm sm:text-base font-medium text-taupe hover:text-gold transition-colors line-clamp-1"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                removeItem(item.productId, item.size, item.color);
                                toast("Removed from bag", { icon: "🗑️", id: "cart-remove" });
                              }}
                              aria-label={`Remove ${item.name}`}
                              className="text-taupe/55 hover:text-red-600 p-1.5 rounded transition-colors cursor-pointer flex-shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <p className="text-[11px] text-taupe/75">
                            {item.size || "Free Size"} • {item.color || "Standard"}
                          </p>

                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center border border-sand rounded-md bg-cream">
                              <button
                                type="button"
                                disabled={item.qty <= 1}
                                onClick={() =>
                                  updateQty(
                                    item.productId,
                                    item.size,
                                    item.color,
                                    Math.max(1, item.qty - 1)
                                  )
                                }
                                aria-label={`Decrease quantity for ${item.name}`}
                                className="w-9 h-9 flex items-center justify-center text-taupe hover:text-gold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-semibold px-2 text-taupe min-w-[24px] text-center">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  typeof item.maxStock === "number" && item.qty >= item.maxStock
                                }
                                onClick={() =>
                                  updateQty(
                                    item.productId,
                                    item.size,
                                    item.color,
                                    item.qty + 1
                                  )
                                }
                                aria-label={`Increase quantity for ${item.name}`}
                                className="w-9 h-9 flex items-center justify-center text-taupe hover:text-gold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-bold text-taupe">
                              ₹{(item.price * item.qty).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Drawer Footer */}
                <div className="p-5 border-t border-sand bg-beige/50 space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-taupe/80">Subtotal</span>
                    <span className="font-serif text-2xl font-bold text-taupe">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-[11px] text-taupe/70">
                    {isFreeShipping
                      ? "Free delivery unlocked! Coupons & COD fees apply at checkout."
                      : "Shipping, COD fees & coupon discounts calculated at checkout."}
                  </p>

                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="w-full bg-taupe text-cream py-3.5 px-4 rounded-md hover:bg-gold transition-colors font-medium text-sm flex items-center justify-center gap-2 shadow-sm min-h-[44px]"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/cart"
                      onClick={closeCart}
                      className="border border-taupe text-taupe py-2.5 px-3 rounded-md hover:bg-taupe hover:text-cream transition-colors text-xs font-medium text-center min-h-[40px] flex items-center justify-center"
                    >
                      View Full Cart
                    </Link>
                    <button
                      type="button"
                      onClick={closeCart}
                      className="border border-sand bg-cream text-taupe py-2.5 px-3 rounded-md hover:border-gold hover:text-gold transition-colors text-xs font-medium text-center min-h-[40px] cursor-pointer"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

