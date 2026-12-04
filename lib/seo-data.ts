import type { Metadata } from "next";
import { StoreSettings, defaultSettings } from "@/lib/settings-firestore";

export const SITE_URL = "https://alsayyedah.us.ci";
export const LOGO_URL = `${SITE_URL}/logo.png`;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

export const CORE_CATEGORY_SLUGS = [
  "abaya",
  "burkha",
  "hijab",
  "niqab",
  "khimar",
] as const;

export type CoreCategorySlug = (typeof CORE_CATEGORY_SLUGS)[number];

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface CategoryHighlight {
  title: string;
  detail: string;
}

export interface CategorySeoMeta {
  slug: string;
  navLabel: string;
  h1: string;
  subtitle: string;
  title: string;
  description: string;
  editorialIntro: string;
  highlights: CategoryHighlight[];
  keywords: string[];
  faqs: FaqEntry[];
}

const CATEGORY_ALIAS_MAP: Record<string, CoreCategorySlug> = {
  abaya: "abaya",
  abayas: "abaya",
  burkha: "burkha",
  burkhas: "burkha",
  burqa: "burkha",
  burqas: "burkha",
  burka: "burkha",
  hijab: "hijab",
  hijabs: "hijab",
  niqab: "niqab",
  niqabs: "niqab",
  khimar: "khimar",
  khimars: "khimar",
  khimer: "khimar",
  khimers: "khimar",
  khimmar: "khimar",
  khimmars: "khimar",
};

const CATEGORY_DB_QUERY_ALIASES: Record<CoreCategorySlug, string[]> = {
  abaya: ["abaya", "abayas", "Abaya", "Abayas"],
  burkha: ["burkha", "burkhas", "burqa", "burqas", "burka", "Burkha", "Burqa"],
  hijab: ["hijab", "hijabs", "Hijab", "Hijabs"],
  niqab: ["niqab", "niqabs", "Niqab", "Niqabs"],
  khimar: [
    "khimar",
    "khimars",
    "khimer",
    "khimmar",
    "khimmars",
    "Khimar",
    "Khimmar",
    "Khimer",
  ],
};

export function normalizeCategorySlug(slug: string): string {
  const clean = slug.toLowerCase().trim();
  return CATEGORY_ALIAS_MAP[clean] || clean;
}

export function isCoreCategorySlug(slug: string): slug is CoreCategorySlug {
  const normalized = normalizeCategorySlug(slug);
  return (CORE_CATEGORY_SLUGS as readonly string[]).includes(normalized);
}

export function getCategoryQueryAliases(slug: string): string[] {
  const clean = slug.toLowerCase().trim();
  const normalized = normalizeCategorySlug(clean);
  if (isCoreCategorySlug(normalized)) {
    const aliases = new Set([
      clean,
      normalized,
      ...CATEGORY_DB_QUERY_ALIASES[normalized],
    ]);
    return Array.from(aliases);
  }
  const titleCased = clean.charAt(0).toUpperCase() + clean.slice(1);
  return Array.from(new Set([clean, titleCased])).filter(Boolean);
}

export function getCategoryCanonicalHref(slug: string): string {
  const normalized = normalizeCategorySlug(slug);
  if (!normalized || normalized === "all") return "/shop";
  if (isCoreCategorySlug(normalized)) {
    return `/${normalized}`;
  }
  return `/shop?c=${encodeURIComponent(normalized)}`;
}

export const HOME_FAQS: FaqEntry[] = [
  {
    id: "abaya-size-chart",
    question: "How do I choose the right Abaya length for my height in India?",
    answer:
      "ALSayyedah abayas follow standard modest length sizing (52, 54, 56, 58, and 60 inches from shoulder to hem). Choose 52\" for heights around 4'11\"–5'1\", 54\" for 5'2\"–5'4\", 56\" for 5'5\"–5'6\", 58\" for 5'7\"–5'9\", and 60\" for 5'10\"+. Every product page includes a height-to-length Size Guide, and you can mention custom length preferences in your checkout tailoring note.",
  },
  {
    id: "fabrics-nida-crepe",
    question: "What is the difference between Korean Nida and Saudi Crepe fabrics?",
    answer:
      "Korean Nida is a silky, featherlight matte-sheen fabric ideal for flowy festive, occasion, and flared abayas in Indian weather. Saudi Crepe offers slightly structured, opaque drape that resists creasing during everyday wear, work, or travel. Both are breathable, skin-friendly, and non-cling.",
  },
  {
    id: "cod-shipping-india",
    question: "Is Cash on Delivery (COD) and Pan-India shipping available?",
    answer:
      "Yes. ALSayyedah delivers discreetly across every serviceable Indian pincode with Cash on Delivery available nationwide. Each Abaya, Burkha, Hijab, Niqab, and Khimar is steamed, neatly folded in boutique packaging, and confirmed with you on WhatsApp before dispatch with tracking details.",
  },
  {
    id: "custom-length-whatsapp",
    question: "Can I request slight length adjustments or consult on sizing before ordering?",
    answer:
      "Yes! Use the optional Length Tailoring Note at checkout or tap Order / Consult on WhatsApp on any product page. Our styling desk replies personally with fabric close-ups, shade recommendations, and sizing guidance based on your height.",
  },
  {
    id: "care-washing",
    question: "How should I wash and care for my ALSayyedah Abaya, Burkha, or Hijab?",
    answer:
      "Hand wash or gentle cold wash inside-out using mild detergent, dry in shade away from harsh midday sunlight, and use low steam on the reverse side for embroidered, beaded, or Korean Nida silhouettes to maintain their matte lustre for years.",
  },
];

export const CATEGORY_SEO_META: Record<string, CategorySeoMeta> = {
  all: {
    slug: "all",
    navLabel: "All Modest Wear",
    h1: "Buy Abayas, Burkhas, Hijabs, Niqabs & Khimars Online India",
    subtitle:
      "Handcrafted luxury modest fashion tailored in breathable Korean Nida & Saudi Crepe with Cash on Delivery across India.",
    title: "Buy Luxury Abayas, Burkhas, Hijabs, Niqabs & Khimars Online India",
    description:
      "Shop handcrafted modest wear at ALSayyedah — Korean Nida Abayas, Saudi Crepe Burkhas, Silk & Chiffon Hijabs, breathable Niqabs & French Khimars with Pan-India COD.",
    editorialIntro:
      "Discover the complete ALSayyedah collection crafted for grace, breathability, and refined tailoring. Filter across Korean Nida, Saudi Crepe, chiffon, size lengths (52\"–60\"), and neutral earth tones with Cash on Delivery across India.",
    highlights: [
      {
        title: "Height-Tailored Abaya Sizing",
        detail: "Available in 52\", 54\", 56\", 58\", and 60\" lengths plus custom tailoring notes at checkout.",
      },
      {
        title: "Breathable Indian-Climate Fabrics",
        detail: "Opaque, non-cling Korean Nida, Saudi Crepe, modal silk, and matte georgette.",
      },
      {
        title: "Pan-India COD & WhatsApp Assist",
        detail: "Cash on Delivery across India with personal sizing help before dispatch.",
      },
    ],
    keywords: [
      "modest fashion online india",
      "buy abaya online india",
      "buy hijab online india",
      "buy burkha online india",
      "buy niqab online india",
      "buy khimar online india",
    ],
    faqs: HOME_FAQS.slice(0, 3),
  },
  abaya: {
    slug: "abaya",
    navLabel: "Abayas",
    h1: "Buy Luxury Abayas Online in India",
    subtitle:
      "Handcrafted Korean Nida, kimono, embroidered & everyday modest abayas in 52\"–60\" lengths with Pan-India Cash on Delivery.",
    title: "Buy Abayas Online in India — Korean Nida & Designer Abayas",
    description:
      "Buy handcrafted Korean Nida, embroidered, kimono, and everyday modest Abayas online at ALSayyedah India. Sizes 52–60 with height chart & Cash on Delivery.",
    editorialIntro:
      "Our signature Abaya collection blends architectural modest silhouettes with breathable Korean Nida and Saudi Crepe fabrics. Whether you are shopping for a black daily-wear abaya, a flowy Dubai-style kimono overlay, or an embroidered Eid piece, each garment is tailored for zero-sheer modesty and cool all-day drape across India.",
    highlights: [
      {
        title: "Korean Nida & Dubai Drape",
        detail: "Silky matte-sheen weaves that flow effortlessly without clinging in warm Indian weather.",
      },
      {
        title: "Sizes 52\" to 60\" by Height",
        detail: "Exact length matching for 4'11\" to 5'10\"+ heights with bespoke checkout length requests.",
      },
      {
        title: "Matching Hijab & Belt Options",
        detail: "Elevated cuff finishes, storm cuffs, and coordinated shawls curated for refined dressing.",
      },
    ],
    keywords: [
      "buy abaya online india",
      "abaya online shopping india",
      "korean nida abaya india",
      "dubai style abaya online india",
      "black abaya price in india",
      "designer embroidered abaya cod",
    ],
    faqs: [
      {
        id: "abaya-best-fabric",
        question: "Which Abaya fabric is best for Indian summer weather?",
        answer:
          "Korean Nida and lightweight Saudi Crepe are top choices for Indian summers because both let air circulate freely while staying completely opaque without requiring heavy inner layering.",
      },
      {
        id: "abaya-height-fit",
        question: "How do I pick my ALSayyedah Abaya length (52, 54, 56, 58, or 60)?",
        answer:
          "Match your height in our Size Guide: 52\" fits ~4'11\"–5'1\", 54\" fits ~5'2\"–5'4\", 56\" fits ~5'5\"–5'6\", 58\" fits ~5'7\"–5'9\", and 60\" fits 5'10\" and taller. If you wear heels regularly, sizing up one length ensures full ankle drape.",
      },
      {
        id: "abaya-cod",
        question: "Can I buy ALSayyedah Abayas with Cash on Delivery in India?",
        answer:
          "Yes, every ALSayyedah Abaya ships across India with Cash on Delivery as well as UPI/online confirmation options.",
      },
    ],
  },
  burkha: {
    slug: "burkha",
    navLabel: "Burkhas",
    h1: "Buy Designer Burkhas & Burqas Online in India",
    subtitle:
      "Full-coverage modest burkhas and modern burqa silhouettes tailored in cool Saudi Crepe & Korean Nida with COD.",
    title: "Buy Burkha & Burqa Online in India — Saudi Crepe & Modern Designs",
    description:
      "Shop premium full-coverage Burkhas and modern Burqa designs online at ALSayyedah India. Non-cling Saudi Crepe & Korean Nida fabrics with Pan-India Cash on Delivery.",
    editorialIntro:
      "Looking to buy a refined burkha (burqa) online in India? ALSayyedah tailors modest full-coverage burkhas using crease-resistant Saudi Crepe and soft matte Korean Nida so you enjoy cool airflow, opaque coverage, and graceful everyday tailoring from office commutes to family gatherings.",
    highlights: [
      {
        title: "Zero-Sheer Saudi Crepe",
        detail: "Wrinkle-resistant matte crepe engineered for full modest coverage without heaviness.",
      },
      {
        title: "Modern Burkha & Classic Cuts",
        detail: "Clean pleated, front-open coat, and piped silhouettes suited for college, work, and travel.",
      },
      {
        title: "Inclusive Lengths & Fast Dispatch",
        detail: "Available across 52\"–60\" lengths and shipped Pan-India in discreet boutique packaging.",
      },
    ],
    keywords: [
      "buy burkha online india",
      "buy burqa online india",
      "burkha shopping online india",
      "saudi crepe burkha india",
      "new burqa design india",
      "simple daily wear burkha",
    ],
    faqs: [
      {
        id: "burkha-vs-abaya",
        question: "What is the difference between a Burkha (Burqa) and an Abaya at ALSayyedah?",
        answer:
          "In India, both terms often describe full-length modest outer garments. Traditionally, burkhas emphasize everyday structured full coverage (often worn with a matching niqab or shawl), while abayas feature flowing, draped silhouettes. ALSayyedah designs both with breathable Saudi Crepe and Korean Nida.",
      },
      {
        id: "burkha-heat-comfort",
        question: "Are ALSayyedah Burkhas comfortable to wear all day in humid cities?",
        answer:
          "Yes. We avoid heavy plastic-blend polyesters and prioritize soft, breathable matte crepe and Nida weaves that feel cool against the skin even during full-day travel.",
      },
      {
        id: "burkha-cod-india",
        question: "Do you offer Cash on Delivery for online Burkha orders?",
        answer:
          "Yes, all Burkha orders qualify for nationwide shipping across India with Cash on Delivery available.",
      },
    ],
  },
  hijab: {
    slug: "hijab",
    navLabel: "Hijabs",
    h1: "Buy Silk, Chiffon & Modal Hijabs Online in India",
    subtitle:
      "Non-slip, breathable modest hijabs & scarves in neutral and festive shades that pair effortlessly with every abaya.",
    title: "Buy Hijabs Online in India — Silk, Chiffon & Modal Scarves",
    description:
      "Buy non-slip chiffon, soft modal, satin silk, and everyday modest Hijabs online at ALSayyedah India. Skin-friendly breathable wraps with Pan-India delivery & COD.",
    editorialIntro:
      "Complete your modest wardrobe with ALSayyedah Hijabs crafted for stay-in-place drape and zero ear tension. From matte everyday chiffon scarves that need minimal pinning to luminous satin-silk occasion wraps, every shade complements earth, sand, mocha, olive, and jet-black abayas.",
    highlights: [
      {
        title: "Non-Slip Breathable Weaves",
        detail: "Matte georgette, bubble chiffon, and modal blends that stay secure without overheating.",
      },
      {
        title: "Generous Modest Dimensions",
        detail: "Sized generously for full chest and shoulder wrap coverage across varied styling preferences.",
      },
      {
        title: "Coordinated Shade Palette",
        detail: "Dyed in timeless sands, warm taupes, rosewoods, olives, and classic onyx.",
      },
    ],
    keywords: [
      "buy hijab online india",
      "hijab online shopping india",
      "chiffon hijab online india",
      "silk hijab india",
      "modal hijab india",
      "everyday modest headscarf india",
    ],
    faqs: [
      {
        id: "hijab-best-daily",
        question: "Which Hijab fabric stays put best for daily college and office wear?",
        answer:
          "Matte chiffon, crinkle cotton-modal, and soft georgette grip naturally without sliding back on hair or undercaps, making them effortless for daily wrap styling.",
      },
      {
        id: "hijab-festive",
        question: "What Hijab suits Eid, weddings, and evening Abayas?",
        answer:
          "Silk-blend and laser-matte satin hijabs add a soft understated sheen that pairs cleanly with embroidered or Korean Nida evening abayas.",
      },
      {
        id: "hijab-washing",
        question: "How do I wash Chiffon and Silk Hijabs so they keep their softness?",
        answer:
          "Hand wash cold separately with gentle detergent, press water out in a towel without wringing, and dry flat in shade.",
      },
    ],
  },
  niqab: {
    slug: "niqab",
    navLabel: "Niqabs",
    h1: "Buy Breathable Single & Layered Niqabs Online India",
    subtitle:
      "Featherlight Saudi-style one-layer, two-layer, and nose-string niqabs crafted for effortless breathing and gentle eye comfort.",
    title: "Buy Niqabs Online in India — Saudi Style, Tie-Back & Layered",
    description:
      "Shop breathable single-layer, two-layer, flap, and nose-string Niqabs online at ALSayyedah India. Non-irritating opaque chiffon & crepe with Pan-India COD.",
    editorialIntro:
      "Designed around all-day comfort outdoors, ALSayyedah Niqabs use soft featherlight Korean georgette and opaque matte crepe so air passes comfortably while preserving full modesty. Wide balanced headbands reduce temple pressure during long hours.",
    highlights: [
      {
        title: "Effortless Breathability",
        detail: "Airy micro-matte crepe and georgette cut cleanly so you never feel stifled in heat.",
      },
      {
        title: "Pinch-Free Eye Opening",
        detail: "Double-stitched balanced bridge and soft elastic/tie-back options with nose-string stability.",
      },
      {
        title: "One-Layer & Multi-Layer Styles",
        detail: "Versatile Saudi flap niqabs and minimalist tie-backs tailored for travel and daily wear.",
      },
    ],
    keywords: [
      "buy niqab online india",
      "niqab online shopping india",
      "saudi niqab online india",
      "nose string niqab india",
      "two layer niqab india",
      "breathable cotton crepe niqab",
    ],
    faqs: [
      {
        id: "niqab-breathing",
        question: "Which Niqab fabric is most breathable in Indian heat?",
        answer:
          "Lightweight Korean georgette and fine matte crepe deliver optimal airflow and opaque front drape without trapping moisture near the face.",
      },
      {
        id: "niqab-glasses",
        question: "Are ALSayyedah Niqabs comfortable with spectacles / glasses?",
        answer:
          "Yes — adjustable tie-back straps and generous eye-slit framing allow spectacles to sit comfortably without slipping down your nose.",
      },
      {
        id: "niqab-delivery",
        question: "Are Niqabs shipped across India with Cash on Delivery?",
        answer:
          "Yes, all Niqabs ship nationwide in hygienic sealed packaging with Cash on Delivery available.",
      },
    ],
  },
  khimar: {
    slug: "khimar",
    navLabel: "Khimars",
    h1: "Buy French Khimar, Khimer & Prayer Wear Online India",
    subtitle:
      "Instant slip-on khimar (khimer) and flowing two-piece modest sets offering effortless head-to-hip coverage for prayer & daily wear.",
    title: "Buy Khimar & Khimer Online in India — French Khimar & Prayer Wear",
    description:
      "Shop flowing French Khimar, slip-on Khimer, and modest prayer sets online at ALSayyedah India. Cool matte Nida & crepe fabrics with Pan-India Cash on Delivery.",
    editorialIntro:
      "Searching for a graceful khimar or khimer online in India? Our ready-to-wear French Khimars and slip-on prayer garments transition seamlessly from daily errands to Salah and Umrah travel — delivering instant full shoulder and chest coverage with zero pinning.",
    highlights: [
      {
        title: "Zero-Pin Instant Drape",
        detail: "Ready-to-wear tie-back headband shapes effortlessly in seconds for daily routines or prayer.",
      },
      {
        title: "French Khimar & Jilbab Ease",
        detail: "Asymmetric pointed or rounded hems providing fluid coverage over abayas or skirts.",
      },
      {
        title: "Cool Wrinkle-Friendly Fabric",
        detail: "Opaque matte crepe & soft Nida fold compactly in bags for travel, Umrah, or workplace prayer.",
      },
    ],
    keywords: [
      "buy khimar online india",
      "buy khimer online india",
      "french khimar india",
      "khimar prayer dress india",
      "ready to wear khimar india",
      "jilbab khimar online shopping india",
    ],
    faqs: [
      {
        id: "khimar-khimer-diff",
        question: "Is Khimer the same as Khimar?",
        answer:
          "Yes — 'Khimar' and 'Khimer' (or 'Khimmar') are simply spelling variations of the same traditional modest headscarf garment that drapes seamlessly over the head, neck, shoulders, and torso.",
      },
      {
        id: "khimar-wear-style",
        question: "How is a French Khimar worn without pins?",
        answer:
          "Slip the built-in headband over your head and tie the interior or exterior ribbon lightly at the nape for a secure fit with zero safety pins required. Most styles also pull up comfortably over the chin when desired.",
      },
      {
        id: "khimar-india-shipping",
        question: "Can I order a Khimar online in India with COD?",
        answer:
          "Yes! Every ALSayyedah Khimar ships across all Indian pincodes with Cash on Delivery available.",
      },
    ],
  },
};

export function getCategorySeoMeta(categorySlug: string): CategorySeoMeta {
  const normalized = normalizeCategorySlug(categorySlug);
  if (CATEGORY_SEO_META[normalized]) {
    return CATEGORY_SEO_META[normalized];
  }
  const displayName = normalized
    ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
    : "Modest";
  return {
    slug: normalized || "all",
    navLabel: displayName,
    h1: `Buy ${displayName} Online in India`,
    subtitle: `Handcrafted ${displayName} designs in Korean Nida & Saudi Crepe with Pan-India Cash on Delivery.`,
    title: `Buy ${displayName} Online in India — Luxury Modest Wear`,
    description: `Shop handcrafted ${displayName} designs in Korean Nida & Saudi Crepe at ALSayyedah India. Discreet Pan-India shipping & Cash on Delivery.`,
    editorialIntro: `Explore handcrafted ${displayName} pieces tailored in breathable modest fabrics and dispatched across India with optional length notes at checkout.`,
    highlights: CATEGORY_SEO_META.all.highlights,
    keywords: [
      `buy ${normalized} online india`,
      `${normalized} online india`,
      "ALSayyedah",
      "modest fashion india",
      "cash on delivery",
    ],
    faqs: HOME_FAQS.slice(0, 3),
  };
}

export function buildCategoryMetadata(slug: CoreCategorySlug): Metadata {
  const seo = getCategorySeoMeta(slug);
  const canonicalPath = `/${slug}`;
  const fullUrl = `${SITE_URL}${canonicalPath}`;

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${seo.title} | ALSayyedah`,
      description: seo.description,
      url: fullUrl,
      type: "website",
      locale: "en_IN",
      siteName: "ALSayyedah",
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: `${seo.h1} | ALSayyedah`,
        },
        {
          url: "/logo.png",
          width: 512,
          height: 512,
          alt: "ALSayyedah Official Logo",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | ALSayyedah`,
      description: seo.description,
      images: ["/og-image.jpg"],
    },
  };
}

export function buildOrganizationJsonLd(
  storeSettings?: Partial<StoreSettings>
): Record<string, unknown> {
  const s = { ...defaultSettings, ...storeSettings };
  const storeName = s.storeName || "ALSayyedah";

  return {
    "@type": ["Organization", "OnlineStore"],
    "@id": `${SITE_URL}/#organization`,
    name: storeName,
    alternateName: ["Alsayyedah", "AL Sayyedah", "alsayyedah.us.ci"],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: LOGO_URL,
      contentUrl: LOGO_URL,
      width: 512,
      height: 512,
      caption: `${storeName} Official Brand Logo`,
    },
    image: [LOGO_URL, OG_IMAGE_URL],
    description:
      "Indian luxury modest fashion house offering handcrafted Abayas, Burkhas, Niqabs, Hijabs, and Khimars crafted in Saudi Crepe & Korean Nida with Pan-India Cash on Delivery.",
    email: s.email,
    telephone: s.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory:
        "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 7,
      returnMethod: "https://schema.org/ReturnByMail",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: s.phone,
        email: s.email,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Urdu"],
      },
    ],
    sameAs: [s.instagramUrl, s.facebookUrl].filter(Boolean),
  };
}
