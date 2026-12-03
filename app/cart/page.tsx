"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, ArrowRight, Truck, CheckCircle2, ShoppingBag } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PremiumButton from "@/components/PremiumButton";
import RecentlyViewed from "@/components/RecentlyViewed";
import { useCart } from "@/lib/cart-store";
import { BRAND } from "@/lib/constants";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";
import toast from "react-hot-toast";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const { items, updateQty, removeItem, totalPrice } = useCart();

  useEffect(() => {
    setMounted(true);
    const unsubscribe = listenStoreSettings((data) => {
      setSettings(data);
    });
    return () => unsubscribe();
  }, []);

  const subtotal = totalPrice();
  const freeShippingThreshold =
    typeof settings?.freeShippingAbove === "number" &&
    settings.freeShippingAbove >= 0
      ? settings.freeShippingAbove
      : 1999;
  const isFreeShipping = subtotal >= freeShippingThreshold;
  const amountForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const shippingProgress =
    freeShippingThreshold <= 0
      ? 100
      : Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const shippingFee = isFreeShipping ? 0 : settings.shippingCharge;
  const codFee = settings.codCharge;
  const total = subtotal + shippingFee + codFee;

  const waNumber = settings.whatsappNumber
    ? settings.whatsappNumber.replace(/[^0-9]/g, "")
    : BRAND.whatsapp;
  const shippingStr = isFreeShipping ? "FREE" : `₹${shippingFee}`;
  const waCartMessage = encodeURIComponent(
    `Hi ${settings.storeName || BRAND.name}! I would like to order my cart items:\n\n` +
      items
        .map(
          (i) =>
            `• ${i.name} (${i.size || "Free Size"}, ${i.color || "Default"}) x${i.qty} = ₹${i.price * i.qty}`
        )
        .join("\n") +
      `\n\nSubtotal: ₹${subtotal}\nShipping: ${shippingStr}\nCOD Charges: ₹${codFee}\nTotal: ₹${total}\nPlease assist with order confirmation.`
  );
  const waCartUrl = `https://wa.me/${waNumber}?text=${waCartMessage}`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
        <div className="flex items-baseline justify-between mb-6 sm:mb-8 border-b border-sand/60 pb-4">
          <h1 className="font-serif text-3xl sm:text-4xl text-taupe">Your Cart</h1>
          {mounted && items.length > 0 && (
            <span className="text-sm text-taupe/70 font-sans">
              {items.reduce((sum, item) => sum + item.qty, 0)} item{items.reduce((sum, item) => sum + item.qty, 0) === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {!mounted ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-28 rounded-lg bg-sand/40 shimmer" />
              ))}
            </div>
            <div className="lg:col-span-5 h-72 rounded-lg bg-sand/40 shimmer" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 sm:py-20 bg-beige/50 rounded-xl border border-sand/50 p-6 sm:p-8 max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-sand/50 flex items-center justify-center mx-auto mb-4 text-taupe/70">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-taupe mb-2">
              Your cart is empty
            </h2>
            <p className="text-sm text-taupe/75 mb-6">
              Discover our modest collection and add items to your cart.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-taupe text-cream px-7 py-3 min-h-[44px] rounded-md hover:bg-gold transition font-medium text-sm"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Cart Items List */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              {items.map((item) => {
                const productHref = item.slug ? `/product/${item.slug}` : "/shop";

                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="bg-beige/80 p-3.5 sm:p-5 rounded-xl flex gap-3.5 sm:gap-4 items-center border border-sand/60 shadow-2xs"
                  >
                    <Link
                      href={productHref}
                      className="flex-shrink-0 rounded-lg overflow-hidden border border-sand/60 hover:opacity-90 transition-opacity"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-24 sm:w-24 sm:h-28 object-cover bg-sand/30"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={productHref}
                        className="font-serif text-base sm:text-lg text-taupe font-medium truncate block hover:text-gold transition-colors"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-taupe/75 mt-0.5">
                        Size: <span className="font-medium text-taupe">{item.size || "Free Size"}</span> • Color: <span className="font-medium text-taupe">{item.color || "Standard"}</span>
                      </p>
                      <p className="font-semibold text-sm sm:text-base text-taupe mt-1">
                        ₹{item.price.toLocaleString("en-IN")}
                      </p>
                      {/* Quantity Controls (min 40px buttons) */}
                      <div className="flex items-center gap-1 sm:gap-2 mt-2.5">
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
                          className="w-10 h-10 min-w-[40px] min-h-[40px] border border-sand rounded-md flex items-center justify-center text-taupe hover:border-gold hover:text-gold transition cursor-pointer text-base bg-cream active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
                          aria-label={`Decrease quantity for ${item.name}`}
                        >
                          −
                        </button>
                        <span className="text-sm font-semibold text-taupe px-1.5 min-w-7 text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          disabled={
                            typeof item.maxStock === "number" &&
                            item.qty >= item.maxStock
                          }
                          onClick={() =>
                            updateQty(
                              item.productId,
                              item.size,
                              item.color,
                              item.qty + 1
                            )
                          }
                          className="w-10 h-10 min-w-[40px] min-h-[40px] border border-sand rounded-md flex items-center justify-center text-taupe hover:border-gold hover:text-gold transition cursor-pointer text-base bg-cream active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed"
                          aria-label={`Increase quantity for ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Remove Button with larger touch target (min 40x40) */}
                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.productId, item.size, item.color);
                        toast("Item removed", { icon: "🗑️", id: "cart-remove" });
                      }}
                      className="text-taupe/60 hover:text-red-600 transition w-10 h-10 min-w-[40px] min-h-[40px] rounded-md hover:bg-sand/40 flex items-center justify-center cursor-pointer flex-shrink-0"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* RIGHT: Sticky Order Summary Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 bg-beige border border-sand rounded-xl p-5 sm:p-6 space-y-4 shadow-xs">
              <h2 className="font-serif text-xl sm:text-2xl text-taupe pb-3 border-b border-sand/60">
                Order Summary
              </h2>

              {/* Free Shipping Progress Bar */}
              <div className="bg-cream border border-sand/70 rounded-lg p-3.5 space-y-2">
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
                        Add <strong>₹{amountForFreeShipping.toLocaleString("en-IN")}</strong> more for <strong>FREE shipping</strong>
                      </span>
                    </>
                  )}
                </div>
                <div className="w-full h-2 bg-sand/60 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isFreeShipping ? "bg-emerald-600" : "bg-gold"
                      }`}
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2.5 text-sm text-taupe/85">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-taupe">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span>Shipping</span>
                  <span className={`font-medium ${isFreeShipping ? "text-emerald-700" : "text-taupe"}`}>
                    {isFreeShipping ? "FREE" : `₹${shippingFee}`}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span>COD Charges</span>
                    <span className="text-[11px] text-taupe/70 block">Cash on delivery fee</span>
                  </div>
                  <span className="font-medium text-taupe">₹{codFee}</span>
                </div>

                <div className="border-t border-sand/70 pt-3 flex justify-between items-baseline text-taupe">
                  <span className="text-base font-semibold">Total</span>
                  <span className="font-serif text-2xl font-bold text-taupe">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 space-y-3">
                <PremiumButton
                  href="/checkout"
                  variant="primary"
                  size="md"
                  className="w-full py-3.5 min-h-[44px] gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </PremiumButton>

                {/* WhatsApp Button Full-Width */}
                <a
                  href={waCartUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full border-2 border-taupe text-taupe py-3.5 px-4 rounded-md hover:bg-taupe hover:text-cream transition-all duration-200 flex items-center justify-center gap-2 font-medium text-sm min-h-[44px] group"
                >
                  <FaWhatsapp className="w-5 h-5 text-[#25D366] group-hover:text-cream transition-colors" />
                  <span>Order on WhatsApp</span>
                </a>

                <div className="text-center pt-1">
                  <Link
                    href="/shop"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 text-sm text-taupe/80 hover:text-gold transition font-medium underline underline-offset-4"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <RecentlyViewed title="Recently Viewed Pieces" />
      </main>

      <Footer />
    </div>
  );
}
