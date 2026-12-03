"use client";

import React, { useState } from "react";
import Link from "next/link";
import { subscribeToNewsletter } from "@/lib/newsletter-firestore";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const result = await subscribeToNewsletter(email, "homepage");
      if (result.success) {
        setMessage(
          "Welcome to ALSayyedah! You'll be the first to know about new modest drops & festive offers."
        );
        setIsError(false);
        setEmail("");
      } else {
        setMessage(result.error || "Something went wrong. Please try again.");
        setIsError(true);
      }
    } catch {
      setMessage("Could not connect right now. Please try again.");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-cream py-14 sm:py-16 border-t border-sand/50">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <span className="text-xs font-semibold tracking-[0.28em] text-[#9A7432] uppercase block">
          STYLE CIRCLE
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl text-taupe tracking-wide mt-2">
          Stay Updated with New Drops
        </h2>

        <p className="text-sm sm:text-base text-taupe/75 mt-3 max-w-lg mx-auto font-sans leading-relaxed">
          Join our circle for Eid &amp; seasonal capsules, restock alerts, and modest styling notes. New members also unlock a{" "}
          <Link href="/login" className="underline text-taupe hover:text-gold font-medium">
            10% Welcome Reward
          </Link>{" "}
          on sign-in.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 max-w-md mx-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (message) setMessage("");
              }}
              className="w-full sm:flex-1 bg-beige/60 border border-sand rounded-md px-4 py-3 text-taupe placeholder:text-taupe/50 focus:border-gold focus:outline-none text-sm font-sans transition-colors min-h-[44px]"
              required
            />
            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full sm:w-auto bg-taupe text-cream px-6 py-3 rounded-md hover:bg-gold transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs flex-shrink-0 min-h-[44px] flex items-center justify-center"
            >
              {loading ? "Joining..." : "Subscribe"}
            </button>
          </div>

          {message && (
            <p
              className={`text-sm mt-3 font-sans ${
                isError ? "text-red-600" : "text-emerald-700 font-medium"
              }`}
            >
              {message}
            </p>
          )}

          <p className="text-xs text-taupe/60 mt-3 font-sans">
            No spam, ever. Your email stays private.
          </p>
        </form>
      </div>
    </section>
  );
}
