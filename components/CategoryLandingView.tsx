import React, { Suspense } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductGridClient from "@/components/ProductGridClient";
import ProductGridSkeleton from "@/components/skeletons/ProductGridSkeleton";
import { getActiveCategories } from "@/lib/categories-firestore";
import { getProductsByCategory } from "@/lib/products-firestore";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";
import {
  SITE_URL,
  CORE_CATEGORY_SLUGS,
  CoreCategorySlug,
  normalizeCategorySlug,
  getCategoryCanonicalHref,
  getCategorySeoMeta,
  buildOrganizationJsonLd,
} from "@/lib/seo-data";

interface CategoryLandingViewProps {
  categorySlug: CoreCategorySlug;
}

export default async function CategoryLandingView({
  categorySlug,
}: CategoryLandingViewProps) {
  const [categories, initialProducts, storeSettings] = await Promise.all([
    getActiveCategories().catch(() => []),
    getProductsByCategory(categorySlug).catch(() => []),
    getStoreSettings().catch(() => defaultSettings),
  ]);

  const categorySeo = getCategorySeoMeta(categorySlug);
  const matchingCategory = categories.find(
    (cat) => normalizeCategorySlug(cat.slug) === categorySlug
  );
  const canonicalUrl = `${SITE_URL}/${categorySlug}`;
  const freeAbove =
    typeof storeSettings.freeShippingAbove === "number"
      ? storeSettings.freeShippingAbove
      : 1999;
  const shippingFee =
    typeof storeSettings.shippingCharge === "number"
      ? storeSettings.shippingCharge
      : 99;
  const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;

  // Merge core categories with any custom Firestore categories cleanly without duplicates
  const pillMap = new Map<
    string,
    { label: string; value: string; href: string }
  >();
  pillMap.set("all", { label: "All", value: "all", href: "/shop" });

  if (categories.length > 0) {
    for (const cat of categories) {
      const normalized = normalizeCategorySlug(cat.slug);
      if (!pillMap.has(normalized)) {
        pillMap.set(normalized, {
          label:
            normalized === "khimar" &&
            cat.name.toLowerCase().includes("khimmar")
              ? "Khimar"
              : cat.name,
          value: normalized,
          href: getCategoryCanonicalHref(normalized),
        });
      }
    }
  }

  for (const slug of CORE_CATEGORY_SLUGS) {
    if (!pillMap.has(slug)) {
      const meta = getCategorySeoMeta(slug);
      pillMap.set(slug, {
        label: meta.navLabel,
        value: slug,
        href: `/${slug}`,
      });
    }
  }

  const filterOptions = Array.from(pillMap.values());
  const siblingCategories = CORE_CATEGORY_SLUGS.filter(
    (slug) => slug !== categorySlug
  ).map((slug) => getCategorySeoMeta(slug));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(storeSettings),
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}/#collection`,
        name: categorySeo.title,
        description: matchingCategory?.description || categorySeo.description,
        url: canonicalUrl,
        inLanguage: "en-IN",
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        about: {
          "@type": "Thing",
          name: `${categorySeo.navLabel} — ALSayyedah Modest Wear India`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Shop",
            item: `${SITE_URL}/shop`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: categorySeo.navLabel,
            item: canonicalUrl,
          },
        ],
      },
      ...(initialProducts.length > 0
        ? [
            {
              "@type": "ItemList",
              name: `${categorySeo.navLabel} Collection`,
              numberOfItems: initialProducts.length,
              itemListElement: initialProducts.slice(0, 24).map((p, idx) => {
                const productUrl = `${SITE_URL}/product/${encodeURIComponent(
                  p.slug
                )}`;
                return {
                  "@type": "ListItem",
                  position: idx + 1,
                  url: productUrl,
                  item: {
                    "@type": "Product",
                    name: p.name,
                    url: productUrl,
                    image: p.images?.[0] || `${SITE_URL}/og-image.jpg`,
                    brand: {
                      "@type": "Brand",
                      name: storeSettings.storeName || "ALSayyedah",
                    },
                    offers: {
                      "@type": "Offer",
                      url: productUrl,
                      priceCurrency: "INR",
                      price: p.price,
                      priceValidUntil,
                      availability:
                        p.stock > 0
                          ? "https://schema.org/InStock"
                          : "https://schema.org/OutOfStock",
                      shippingDetails: {
                        "@type": "OfferShippingDetails",
                        shippingRate: {
                          "@type": "MonetaryAmount",
                          value: p.price >= freeAbove ? 0 : shippingFee,
                          currency: "INR",
                        },
                        shippingDestination: {
                          "@type": "DefinedRegion",
                          addressCountry: "IN",
                        },
                      },
                    },
                  },
                };
              }),
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: categorySeo.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  const faqHeadingId = `${categorySlug}-faq-heading`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Accessible Breadcrumb Navigation */}
        <nav aria-label="Breadcrumbs" className="breadcrumb mb-5 text-xs text-taupe/75 font-sans">
          <ol>
            <li>
              <Link href="/" className="hover:text-gold hover:underline">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-gold hover:underline">
                Shop
              </Link>
            </li>
            <li>
              <Link
                href={`/${categorySlug}`}
                aria-current="page"
                className="font-semibold text-taupe hover:underline"
              >
                {categorySeo.navLabel}
              </Link>
            </li>
          </ol>
        </nav>

        {/* Page Hero Header */}
        <header className="mb-6 sm:mb-8">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#9A7432] font-semibold mb-2">
            ALSayyedah Boutique Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-taupe tracking-tight leading-tight">
            {categorySeo.h1}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-taupe/80 max-w-2xl font-sans leading-relaxed">
            {categorySeo.subtitle}
          </p>
        </header>

        {/* Category Pills Row linking cleanly between canonical category URLs */}
        <div className="flex gap-2.5 flex-nowrap overflow-x-auto pb-2 mb-6 sm:mb-8 sm:flex-wrap scrollbar-none">
          {filterOptions.map((option) => {
            const isActive = option.value === categorySlug;
            return (
              <Link
                key={option.value}
                href={option.href}
                className={`px-5 py-2 rounded-full border text-sm font-medium tracking-wide transition-colors whitespace-nowrap flex-shrink-0 min-h-[40px] flex items-center ${
                  isActive
                    ? "bg-taupe text-cream border-taupe shadow-sm"
                    : "bg-cream text-taupe border-sand hover:border-gold hover:text-gold"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>

        {/* Interactive Product Grid with SSR initialProducts */}
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <ProductGridClient
            category={categorySlug}
            initialProducts={initialProducts}
          />
        </Suspense>

        {/* Rich Buying Guide & Fabric Craft Section */}
        <section className="mt-14 pt-10 border-t border-sand/60 space-y-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-taupe font-medium">
              About ALSayyedah {categorySeo.navLabel} Collection
            </h2>
            <p className="mt-2.5 text-xs sm:text-sm text-taupe/80 leading-relaxed max-w-3xl font-sans">
              {matchingCategory?.description || categorySeo.editorialIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {categorySeo.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-sand bg-beige/35 p-5"
              >
                <h3 className="font-serif text-lg text-taupe font-medium">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-taupe/75 leading-relaxed font-sans">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Internal Collection & Guide Links */}
          <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-taupe/85">
            {siblingCategories.map((sib) => (
              <Link
                key={sib.slug}
                href={`/${sib.slug}`}
                className="hover:text-gold underline underline-offset-4"
              >
                Shop {sib.navLabel}
              </Link>
            ))}
            <Link
              href="/size-guide"
              className="hover:text-gold underline underline-offset-4"
            >
              Abaya Size &amp; Fabric Guide
            </Link>
            <Link
              href="/about"
              className="hover:text-gold underline underline-offset-4"
            >
              Our Craft &amp; Story
            </Link>
            <Link
              href="/track"
              className="hover:text-gold underline underline-offset-4"
            >
              Track Your Order
            </Link>
          </div>
        </section>

        {/* Accessible Category Buyer FAQs */}
        <section
          aria-labelledby={faqHeadingId}
          className="mt-12 pt-10 border-t border-sand/60"
        >
          <h2
            id={faqHeadingId}
            className="font-serif text-2xl sm:text-3xl text-taupe font-medium mb-5"
          >
            {categorySeo.navLabel} Shopping FAQs — India
          </h2>
          <div className="space-y-3 max-w-3xl">
            {categorySeo.faqs.map((faq) => (
              <details
                key={faq.id}
                className="seo-faq group rounded-xl border border-sand bg-beige/30 px-5 py-3.5 transition-colors open:border-gold/60 open:bg-cream"
              >
                <summary className="flex items-center justify-between gap-4 cursor-pointer text-sm sm:text-base font-medium text-taupe select-none">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="faq-chevron w-4 h-4 text-[#9A7432] flex-shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 text-xs sm:text-sm text-taupe/80 leading-relaxed font-sans">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

