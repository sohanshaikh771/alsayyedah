import React from "react";
import Link from "next/link";
import { ShoppingBag, Home, PackageSearch } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Page Not Found",
  description: "The page you are looking for could not be found at ALSayyedah.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-xl mx-auto px-4 py-16 sm:py-24 w-full flex flex-col items-center justify-center text-center">
        <p className="font-amiri text-3xl sm:text-4xl text-gold/80 mb-2" dir="rtl">
          السيدة
        </p>
        <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9A7432] mb-2">
          404 Error
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl text-taupe font-medium mb-4">
          Page Not Found
        </h1>
        <p className="text-sm sm:text-base text-taupe/75 max-w-md leading-relaxed mb-8">
          The page or piece you are looking for may have been moved or sold out. Explore our latest handcrafted modest wear instead.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm mb-6">
          <Link
            href="/shop"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-taupe text-cream px-6 py-3 rounded-md text-sm font-medium hover:bg-gold transition-colors shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Explore Collection</span>
          </Link>
          <Link
            href="/"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 border border-taupe text-taupe px-6 py-3 rounded-md text-sm font-medium hover:bg-taupe hover:text-cream transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <Link
          href="/track"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe/70 hover:text-gold transition-colors underline underline-offset-4"
        >
          <PackageSearch className="w-3.5 h-3.5" />
          <span>Track an Existing Order</span>
        </Link>
      </main>

      <Footer />
    </div>
  );
}

