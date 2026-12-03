"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RotateCcw, Home, AlertTriangle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Storefront runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-xl mx-auto px-4 py-16 sm:py-24 w-full flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-beige border border-sand flex items-center justify-center text-gold mb-5">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl text-taupe font-medium mb-3">
          Something Went Wrong
        </h1>
        <p className="text-sm sm:text-base text-taupe/75 max-w-md leading-relaxed mb-8">
          We encountered a temporary issue loading this page. Please try again or return to the store home.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-taupe text-cream px-6 py-3 rounded-md text-sm font-medium hover:bg-gold transition-colors shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 border border-taupe text-taupe px-6 py-3 rounded-md text-sm font-medium hover:bg-taupe hover:text-cream transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

