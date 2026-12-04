import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Ruler, Sparkles, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";
import { SITE_URL, buildOrganizationJsonLd } from "@/lib/seo-data";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Abaya Size Chart (52–60) & Modest Fabric Guide India",
  description:
    "Find your exact ALSayyedah Abaya length (52, 54, 56, 58, 60 inches) by height in feet and compare Korean Nida, Saudi Crepe, Chiffon & Georgette fabrics.",
  keywords: [
    "abaya size chart india",
    "abaya length chart by height",
    "52 54 56 58 60 abaya size",
    "korean nida vs saudi crepe",
    "ALSayyedah size guide",
  ],
  alternates: {
    canonical: "/size-guide",
  },
  openGraph: {
    title: "Abaya Size & Fabric Guide | ALSayyedah",
    description:
      "Height-to-length Abaya sizing chart (52\"–60\") and breathable modest fabric guide for Indian weather.",
    url: `${SITE_URL}/size-guide`,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "ALSayyedah Size Guide" }],
  },
};

const ABAYA_SIZE_ROWS = [
  { size: "52", height: "4'11\" – 5'1\" (150–155 cm)", bust: "Up to 42\"", fit: "Petite ankle-length modest drape" },
  { size: "54", height: "5'2\" – 5'4\" (157–163 cm)", bust: "Up to 44\"", fit: "Everyday floor-grazing fit" },
  { size: "56", height: "5'5\" – 5'6\" (165–168 cm)", bust: "Up to 46\"", fit: "Standard full-coverage length" },
  { size: "58", height: "5'7\" – 5'9\" (170–175 cm)", bust: "Up to 48\"", fit: "Tall modest silhouette" },
  { size: "60", height: "5'10\"+ (178 cm+)", bust: "Up to 50\"", fit: "Extra-tall / heeled wear" },
];

const STANDARD_SIZE_ROWS = [
  { label: "S / 52", bust: "36\" – 38\"", hips: "Up to 42\"", idealFor: "Slim fit, petite frame" },
  { label: "M / 54", bust: "38\" – 40\"", hips: "Up to 44\"", idealFor: "Relaxed everyday grace" },
  { label: "L / 56", bust: "40\" – 42\"", hips: "Up to 46\"", idealFor: "Classic modest drape" },
  { label: "XL / 58", bust: "42\" – 44\"", hips: "Up to 48\"", idealFor: "Loose, flowing coverage" },
  { label: "XXL / 60", bust: "44\" – 48\"", hips: "Up to 52\"", idealFor: "Generous non-cling silhouette" },
];

const FABRIC_GUIDES = [
  {
    name: "Korean Nida",
    bestFor: "Festive Eid Abayas, kimono overlays & evening wear",
    feel: "Featherlight matte-silk texture with luminous, graceful fluid fall.",
  },
  {
    name: "Saudi Crepe",
    bestFor: "Daily wear Burkhas, workwear & travel outfits",
    feel: "Structured, zero-sheer, crease-resistant weave built for humid Indian weather.",
  },
  {
    name: "Breathable Chiffon & Modal",
    bestFor: "Hijabs & slip-on Kimars",
    feel: "Soft, non-slip airflow around the face and crown without overheating.",
  },
  {
    name: "Matte Georgette",
    bestFor: "Single & layered Niqabs",
    feel: "Soft eye-line comfort with opaque matte privacy.",
  },
];

export default async function SizeGuidePage() {
  const settings = await getStoreSettings().catch(() => defaultSettings);
  const waNumber = (settings.whatsappNumber || "919925837795").replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hi ALSayyedah! I need help picking the right Abaya size/length for my height."
  )}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(settings),
      {
        "@type": "WebPage",
        name: "Abaya Size Chart & Modest Fabric Guide | ALSayyedah",
        url: `${SITE_URL}/size-guide`,
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
          { "@type": "ListItem", position: 3, name: "Size & Fabric Guide", item: `${SITE_URL}/size-guide` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <header className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#9A7432] mb-2">
            <Ruler className="w-4 h-4" />
            <span>Modest Fit Guide</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-taupe tracking-tight">
            Abaya Size &amp; Fabric Guide
          </h1>
          <p className="mt-3 text-sm sm:text-base text-taupe/75 leading-relaxed font-sans">
            Measure from the highest point of your shoulder straight down to your ankle to match your ideal ALSayyedah length (52&quot;–60&quot;).
          </p>
        </header>

        {/* Height to Abaya Length Table */}
        <section aria-labelledby="length-chart-heading" className="mb-12">
          <h2 id="length-chart-heading" className="font-serif text-2xl sm:text-3xl text-taupe mb-4">
            Abaya Length Chart by Height
          </h2>
          <div className="overflow-x-auto bg-beige/50 border border-sand rounded-xl shadow-2xs">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                Recommended ALSayyedah abaya lengths in inches mapped to customer height
              </caption>
              <thead>
                <tr className="bg-beige border-b border-sand text-xs uppercase tracking-wider text-taupe/80 font-semibold">
                  <th scope="col" className="py-3.5 px-4">Abaya Size</th>
                  <th scope="col" className="py-3.5 px-4">Recommended Height</th>
                  <th scope="col" className="py-3.5 px-4">Relaxed Chest</th>
                  <th scope="col" className="py-3.5 px-4">Silhouette Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/60">
                {ABAYA_SIZE_ROWS.map((row) => (
                  <tr key={row.size} className="hover:bg-cream/60 transition-colors">
                    <th scope="row" className="py-3.5 px-4 font-serif text-base font-semibold text-taupe">
                      {row.size}&quot;
                    </th>
                    <td className="py-3.5 px-4 text-taupe/85">{row.height}</td>
                    <td className="py-3.5 px-4 text-taupe/80">{row.bust}</td>
                    <td className="py-3.5 px-4 text-taupe/75">{row.fit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Alpha Sizes S - XXL Reference */}
        <section aria-labelledby="alpha-chart-heading" className="mb-14">
          <h2 id="alpha-chart-heading" className="font-serif text-2xl sm:text-3xl text-taupe mb-4">
            S – XXL Size Conversion
          </h2>
          <div className="overflow-x-auto bg-beige/50 border border-sand rounded-xl shadow-2xs">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="sr-only">
                Standard letter sizes mapped to garment bust and hip measurements
              </caption>
              <thead>
                <tr className="bg-beige border-b border-sand text-xs uppercase tracking-wider text-taupe/80 font-semibold">
                  <th scope="col" className="py-3.5 px-4">Size</th>
                  <th scope="col" className="py-3.5 px-4">Bust</th>
                  <th scope="col" className="py-3.5 px-4">Hip Drape</th>
                  <th scope="col" className="py-3.5 px-4">Fit Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/60">
                {STANDARD_SIZE_ROWS.map((row) => (
                  <tr key={row.label} className="hover:bg-cream/60 transition-colors">
                    <th scope="row" className="py-3.5 px-4 font-semibold text-taupe">
                      {row.label}
                    </th>
                    <td className="py-3.5 px-4 text-taupe/85">{row.bust}</td>
                    <td className="py-3.5 px-4 text-taupe/80">{row.hips}</td>
                    <td className="py-3.5 px-4 text-taupe/75">{row.idealFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Modest Fabrics Guide */}
        <section aria-labelledby="fabric-guide-heading" className="mb-14">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7432] mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Fabric Craftsmanship</span>
          </div>
          <h2 id="fabric-guide-heading" className="font-serif text-2xl sm:text-3xl text-taupe mb-6">
            Korean Nida, Saudi Crepe &amp; Silk Selection
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FABRIC_GUIDES.map((fab) => (
              <div
                key={fab.name}
                className="bg-beige/60 border border-sand rounded-xl p-5 space-y-1.5"
              >
                <h3 className="font-serif text-xl text-taupe font-medium">{fab.name}</h3>
                <p className="text-xs font-medium text-[#9A7432]">Ideal for: {fab.bestFor}</p>
                <p className="text-sm text-taupe/80 leading-relaxed pt-1">{fab.feel}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Concierge & Category Links */}
        <section className="bg-beige border border-sand rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl text-taupe">
            Still Unsure About Your Size or Length?
          </h2>
          <p className="text-sm text-taupe/75 max-w-lg mx-auto">
            You can mention your custom length note directly at checkout or ask our styling desk on WhatsApp before placing your order.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-taupe text-cream px-6 py-3 rounded-md text-sm font-medium hover:bg-gold transition-colors min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask Sizing Concierge</span>
            </a>
            <Link
              href="/abaya"
              className="inline-flex items-center gap-2 border border-taupe text-taupe px-6 py-3 rounded-md text-sm font-medium hover:bg-taupe hover:text-cream transition-colors min-h-[44px]"
            >
              <span>Shop Abayas</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/burkha"
              className="inline-flex items-center gap-2 border border-sand text-taupe px-5 py-3 rounded-md text-sm font-medium hover:border-gold hover:text-gold transition-colors min-h-[44px]"
            >
              <span>Shop Burkhas</span>
            </Link>
            <Link
              href="/khimar"
              className="inline-flex items-center gap-2 border border-sand text-taupe px-5 py-3 rounded-md text-sm font-medium hover:border-gold hover:text-gold transition-colors min-h-[44px]"
            >
              <span>Shop Khimars</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

