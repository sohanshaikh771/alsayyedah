import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";

export const revalidate = 3600;

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Read the Terms & Conditions for shopping at ALSayyedah, including Cash on Delivery, Pan-India shipping, exchanges, and order policies.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms & Conditions | ALSayyedah",
    description:
      "Read the Terms & Conditions for shopping at ALSayyedah, including Cash on Delivery, Pan-India shipping, exchanges, and order policies.",
    url: "https://alsayyedah.us.ci/terms",
  },
};

export default async function TermsPage() {
  const settings = await getStoreSettings().catch(() => defaultSettings);
  const storeName = settings.storeName || defaultSettings.storeName;
  const email = settings.email || defaultSettings.email;
  const phone = settings.phone || defaultSettings.phone;
  const freeShippingAbove = Number(
    settings.freeShippingAbove || defaultSettings.freeShippingAbove
  );
  const shippingCharge = Number(
    settings.shippingCharge ?? defaultSettings.shippingCharge
  );
  const codCharge = Number(settings.codCharge ?? defaultSettings.codCharge);

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 w-full">
        <div className="text-center mb-10">
          <span className="text-gold text-xs tracking-[0.28em] uppercase font-semibold block font-sans">
            Store Policies
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-taupe font-medium mt-2">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-taupe/65 mt-3 max-w-xl mx-auto">
            Please review these terms carefully before placing an order with {storeName}.
          </p>
        </div>

        <div className="bg-beige/60 border border-sand rounded-xl p-6 sm:p-10 space-y-8 text-sm sm:text-base text-taupe/85 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              1. Orders &amp; Confirmation
            </h2>
            <p>
              All orders placed on {storeName} are confirmed via WhatsApp or our order verification team prior to dispatch. By placing an order, you confirm that your delivery address, contact number, and selected size/color details are accurate.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              2. Pricing, Shipping &amp; Cash on Delivery
            </h2>
            <p>
              All prices are listed in Indian Rupees (INR / ₹). Orders of ₹
              {freeShippingAbove.toLocaleString("en-IN")} or above qualify for complimentary standard shipping across India. Orders below this threshold carry a shipping charge of ₹
              {shippingCharge.toLocaleString("en-IN")}. Cash on Delivery (COD) orders include a COD handling fee of ₹
              {codCharge.toLocaleString("en-IN")} unless waived by store promotion.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              3. Cancellations
            </h2>
            <p>
              Orders in <span className="font-medium text-taupe">Pending</span> status can be cancelled from your{" "}
              <Link href="/account?tab=orders" className="underline hover:text-gold transition-colors">
                Account Orders
              </Link>{" "}
              page or by contacting us on WhatsApp before dispatch. Once an order is shipped, cancellations cannot be processed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              4. Returns &amp; Exchanges
            </h2>
            <p>
              We craft and inspect every Abaya, Burkha, Hijab, and Niqab carefully before dispatch. If you receive a defective, damaged, or wrong item, please notify us within 48 hours of delivery with a clear unboxing video and original tags intact so we can arrange an exchange or resolution.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              5. Handcrafted Variations &amp; Care
            </h2>
            <p>
              Minor variations in shade due to lighting or screen calibration, as well as delicate embroidery tolerances, are natural in handcrafted modest wear. Always follow gentle hand-wash or steam-care instructions to preserve fabric drape.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-xl sm:text-2xl text-taupe font-medium">
              6. Contact Support
            </h2>
            <p>
              For order assistance or questions about these terms, contact us at{" "}
              <a
                href={`mailto:${email}`}
                className="font-medium text-taupe underline hover:text-gold transition-colors"
              >
                {email}
              </a>{" "}
              or call/WhatsApp{" "}
              <span className="font-medium text-taupe">{phone}</span>.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm">
          <Link
            href="/privacy"
            className="text-taupe/75 hover:text-gold underline underline-offset-4 transition-colors"
          >
            Read Privacy Policy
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

