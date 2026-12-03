import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";

export const revalidate = 3600;

export const metadata = {
  title: "Privacy Policy",
  description:
    "Learn how ALSayyedah collects, protects, and uses your personal details when browsing or placing orders.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | ALSayyedah",
    description:
      "Learn how ALSayyedah collects, protects, and uses your personal details when browsing or placing orders.",
    url: "https://alsayyedah.us.ci/privacy",
  },
};

export default async function PrivacyPage() {
  const settings = await getStoreSettings().catch(() => defaultSettings);
  const storeName = settings.storeName || defaultSettings.storeName;
  const email = settings.email || defaultSettings.email;
  const phone = settings.phone || defaultSettings.phone;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full">
        <div className="text-center mb-10">
          <span className="text-gold text-xs tracking-[0.28em] uppercase font-semibold block font-sans">
            Your Trust Matters
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-taupe font-medium mt-2">
            Privacy Policy
          </h1>
          <p className="text-sm text-taupe/65 mt-3 max-w-xl mx-auto">
            How {storeName} collects, stores, and safeguards your contact and order details.
          </p>
        </div>

        <div className="bg-beige/60 border border-sand rounded-xl p-6 sm:p-10 space-y-8 text-sm sm:text-base text-taupe/85 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              1. Information We Collect
            </h2>
            <p>
              When you sign in or place an order on {storeName}, we collect only the details necessary to fulfill your purchase and personalize your account experience — including your name, phone number, shipping address, wishlist items, and Google account email/profile photo if you choose to sign in.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              2. How We Use Your Details
            </h2>
            <p>
              Your details are used strictly to confirm orders over WhatsApp, dispatch parcels through courier partners across India, unlock member reward coupons, and assist with customer care requests. We never sell or rent customer personal data to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              3. Local Storage &amp; Session Data
            </h2>
            <p>
              Your shopping bag and saved wishlist items are stored securely in your browser storage so you do not lose items while browsing or refreshing pages. You can clear them anytime by removing items or clearing browser site data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              4. Infrastructure &amp; Security
            </h2>
            <p>
              Authentication, saved addresses, and order records are stored using Google Firebase with access rules restricting order and address visibility to the signed-in account owner and store administrators.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              5. Your Choices &amp; Deletion Requests
            </h2>
            <p>
              You may edit or delete your saved delivery addresses directly in your{" "}
              <Link href="/account?tab=addresses" className="underline hover:text-gold transition-colors">
                Account Dashboard
              </Link>
              . To request removal of account or order records, write to{" "}
              <a
                href={`mailto:${email}`}
                className="font-medium text-taupe underline hover:text-gold transition-colors"
              >
                {email}
              </a>{" "}
              or message us on WhatsApp at <span className="font-medium text-taupe">{phone}</span>.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm">
          <Link
            href="/terms"
            className="text-taupe/75 hover:text-gold underline underline-offset-4 transition-colors"
          >
            Read Terms &amp; Conditions
          </Link>
          <span className="text-sand">•</span>
          <Link
            href="/shop"
            className="text-taupe/75 hover:text-gold underline underline-offset-4 transition-colors"
          >
            Browse Collection
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}

