"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShoppingBag, ArrowRight, MessageCircle, PackageSearch } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";

export default function OrderSuccessPage() {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    const unsub = listenStoreSettings((data) => {
      setSettings(data);
    });
    return () => unsub();
  }, []);

  const waNumber = (settings.whatsappNumber || "919925837795").replace(/[^0-9]/g, "");
  const waSupportUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    `Hi ${settings.storeName || "ALSayyedah"}! I just placed an order on your website and would like to confirm it.`
  )}`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-xl mx-auto px-4 py-16 sm:py-24 w-full text-center flex flex-col items-center justify-center">
        {/* Big gold checkmark */}
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gold/15 text-gold border-2 border-gold/40 mb-6 shadow-sm">
          <CheckCircle2 className="w-14 h-14" />
        </div>

        {/* Order Sent to WhatsApp! (serif 4xl) */}
        <h1 className="font-serif text-4xl sm:text-5xl text-taupe font-medium mb-2">
          Order Sent to WhatsApp!
        </h1>

        <p className="font-amiri text-3xl text-gold/80 text-center mt-2" dir="rtl">
          شكراً جزيلاً
        </p>
        <p className="text-center text-taupe/70 text-sm mt-1 mb-6">
          (Thank you so much)
        </p>

        {/* Subtext info */}
        <div className="space-y-2 max-w-md mx-auto mb-8 text-taupe/80 text-base leading-relaxed">
          <p className="font-medium text-taupe">
            Please send the WhatsApp message to confirm your order.
          </p>
          <p className="text-sm text-taupe/70">
            We&apos;ll contact you shortly to confirm delivery details and dispatch your package.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md mb-6">
          <Link
            href="/shop"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-taupe text-cream px-6 py-3.5 rounded-md text-sm font-medium hover:bg-gold transition shadow-xs cursor-pointer text-center"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>

          <Link
            href="/account"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 border border-taupe text-taupe px-6 py-3.5 rounded-md text-sm font-medium hover:bg-taupe hover:text-cream transition cursor-pointer text-center"
          >
            <span>View My Orders</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Track Order & WhatsApp Fallback Links */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-taupe/70 pt-2">
          <Link
            href="/track"
            className="inline-flex items-center gap-1.5 hover:text-gold transition font-medium underline underline-offset-4"
          >
            <PackageSearch className="w-3.5 h-3.5" />
            <span>Track an Order</span>
          </Link>
          <a
            href={waSupportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-gold transition font-medium underline underline-offset-4"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Reopen WhatsApp Confirmation</span>
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
