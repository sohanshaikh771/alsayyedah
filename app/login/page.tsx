"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { Check, Phone, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { user, loginGoogle } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [user, router]);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      await loginGoogle();
      router.push("/");
    } catch (err: unknown) {
      console.error("Google login failed:", err);
      setError("Sign in with Google failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-sand border-t-4 border-t-gold p-8">
          <p className="font-italiana text-4xl text-taupe tracking-[0.12em] mb-1">
            ALSayyedah
          </p>
          <p className="font-amiri text-lg text-gold mb-6" dir="rtl">
            السيدة
          </p>
          <h1 className="font-serif text-2xl text-taupe mb-2">
            You are already logged in
          </h1>
          <p className="text-sm text-taupe/70 mb-6">
            Redirecting you to the storefront...
          </p>
          <Link
            href="/"
            className="inline-block bg-taupe text-cream px-6 py-3 rounded-lg hover:bg-gold transition font-medium text-sm shadow-sm"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* 1. LEFT COLUMN — The Brand Side (50% on desktop, hidden on mobile) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-sand flex-col justify-between p-12 xl:p-16"
      >
        {/* Background Image of Modest Fashion / Brand */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105"
          style={{ backgroundImage: "url('/brand-story.jpg')" }}
        />

        {/* Fallback rich gradient if image is not loaded */}
        <div className="absolute inset-0 bg-gradient-to-br from-taupe/90 via-black/80 to-taupe/90 -z-10" />

        {/* Dark gradient overlay (bg-black/40 + vertical gradient for maximum text legibility) */}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/40" />

        {/* Top: Small tag */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-xs text-cream uppercase tracking-widest font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-gold" />
            Haute Modesty & Timeless Elegance
          </div>
        </div>

        {/* Center: Brand identity */}
        <div className="relative z-10 my-auto py-10 max-w-lg">
          <Link href="/" className="group inline-block">
            <h2 className="font-italiana text-6xl xl:text-7xl text-cream tracking-[0.12em] group-hover:text-sand transition-colors duration-300 drop-shadow-md">
              ALSayyedah
            </h2>
          </Link>

          <p className="font-amiri text-3xl text-gold mt-2 tracking-wider drop-shadow-xs" dir="rtl">
            السيدة
          </p>

          <div className="w-16 h-[2px] bg-gold my-6 shadow-xs" />

          <p className="font-serif italic text-2xl text-cream/95 tracking-wide">
            Your Modest Identity
          </p>

          <p className="text-cream/80 text-sm xl:text-base leading-relaxed mt-4 font-sans font-light">
            Crafted for the modern woman who embraces quiet luxury, faith, and unmatched dignity. Premium Saudi Crepe, Korean Nida, and artisanal modest wear.
          </p>
        </div>

        {/* Bottom: Modern Trust Badge UI Pills */}
        <div className="relative z-10 space-y-3 font-sans">
          <div className="flex flex-col items-start gap-2.5">
            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-sm text-cream border border-white/15 shadow-xs hover:bg-white/15 transition-colors">
              <Check className="w-4 h-4 text-gold shrink-0" />
              <span>Secure Google Sign-In</span>
            </div>

            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-sm text-cream border border-white/15 shadow-xs hover:bg-white/15 transition-colors">
              <Check className="w-4 h-4 text-gold shrink-0" />
              <span>Track all your orders</span>
            </div>

            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-sm text-cream border border-white/15 shadow-xs hover:bg-white/15 transition-colors">
              <Check className="w-4 h-4 text-gold shrink-0" />
              <span>Save addresses for faster checkout</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. RIGHT COLUMN — The Form Side (50% on desktop, full on mobile) */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 xl:p-16 bg-cream"
      >
        <div className="w-full max-w-md">
          {/* Mobile-only brand header */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-block group">
              <p className="font-italiana text-4xl text-taupe tracking-[0.12em] group-hover:text-gold transition-colors">
                ALSayyedah
              </p>
              <p className="font-amiri text-lg text-gold mt-1" dir="rtl">
                السيدة
              </p>
              <p className="font-serif italic text-sm text-taupe/60 mt-1">
                Your Modest Identity
              </p>
            </Link>
          </div>

          {/* Heading */}
          <div className="text-center lg:text-left mb-8">
            <p className="text-xs tracking-widest text-gold uppercase font-semibold font-sans mb-2">
              WELCOME BACK
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-taupe tracking-tight font-normal">
              Login to your account
            </h1>
            <p className="text-taupe/60 mt-2 text-sm font-sans">
              Sign in to continue shopping or track your orders
            </p>
          </div>

          {/* Login Card with subtle gold top border */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: "easeOut" }}
            className="bg-white rounded-xl shadow-lg border border-sand border-t-4 border-t-gold p-6 sm:p-8"
          >
            {error && (
              <div className="mb-5 text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg text-center font-sans">
                {error}
              </div>
            )}

            {/* Google Sign In — large py-4 button with hover styling */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 border-2 border-sand hover:border-gold bg-cream hover:bg-beige py-4 rounded-lg transition-all duration-300 group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-xs hover:shadow-md"
            >
              <FcGoogle className="w-5 h-5 shrink-0" />
              <span className="text-taupe font-medium text-sm sm:text-base font-sans group-hover:text-taupe">
                {loading ? "Signing in securely..." : "Continue with Google"}
              </span>
            </button>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-sand" />
              <span className="text-xs text-taupe/40 uppercase tracking-wider font-semibold font-sans">
                OR
              </span>
              <div className="flex-1 h-px bg-sand" />
            </div>

            {/* Phone Login Button — disabled with 50% opacity */}
            <button
              type="button"
              disabled
              className="w-full flex items-center justify-center gap-3 border border-sand bg-beige/50 py-3.5 sm:py-4 rounded-lg cursor-not-allowed opacity-50 transition-opacity"
            >
              <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-taupe/50 shrink-0" />
              <span className="text-taupe font-medium text-xs sm:text-sm font-sans">
                Phone Login — Coming Soon
              </span>
            </button>

            {/* Security Note */}
            <p className="text-xs text-taupe/50 text-center mt-5 font-sans">
              We&apos;ll never share your details. 100% secure.
            </p>
          </motion.div>

          {/* Continue shopping as guest */}
          <div className="text-center mt-8">
            <Link
              href="/shop"
              className="text-sm text-taupe hover:text-gold transition inline-flex items-center gap-1.5 group font-medium font-sans"
            >
              <span>Continue shopping as guest</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Footer note */}
          <p className="text-xs text-taupe/40 text-center mt-10 sm:mt-12 font-sans">
            By continuing, you agree to our{" "}
            <Link
              href="/terms"
              className="text-taupe/60 underline hover:text-taupe transition-colors"
            >
              Terms
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="text-taupe/60 underline hover:text-taupe transition-colors"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
