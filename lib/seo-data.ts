import { StoreSettings, defaultSettings } from "@/lib/settings-firestore";

export const SITE_URL = "https://alsayyedah.us.ci";
export const LOGO_URL = `${SITE_URL}/logo.png`;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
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
      "Yes. ALSayyedah delivers discreetly across every serviceable Indian pincode with Cash on Delivery available nationwide. Each garment is steamed, neatly folded in boutique packaging, and confirmed with you on WhatsApp before dispatch with courier tracking details.",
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

export interface CategorySeoMeta {
  title: string;
  description: string;
  editorialIntro: string;
  keywords: string[];
}

export const CATEGORY_SEO_META: Record<string, CategorySeoMeta> = {
  all: {
    title: "Shop Luxury Abayas, Burkhas, Niqabs & Hijabs Online India",
    description:
      "Explore handcrafted modest wear at ALSayyedah — Korean Nida Abayas, Saudi Crepe Burkhas, breathable Niqabs & Silk Hijabs with Pan-India delivery & COD.",
    editorialIntro:
      "Discover the complete ALSayyedah collection crafted for grace, breathability, and refined tailoring. Filter across Korean Nida, Saudi Crepe, chiffon, size lengths (52\"–60\"), and neutral earth tones with Cash on Delivery across India.",
    keywords: [
      "modest fashion online india",
      "luxury abaya online india",
      "burkha shopping india",
      "hijab and niqab online",
    ],
  },
  abaya: {
    title: "Buy Luxury Abayas Online in India — Korean Nida & Embroidered Abayas",
    description:
      "Shop handcrafted Korean Nida, embroidered, kimono, and everyday modest Abayas online at ALSayyedah. Sizes 52–60 available with Cash on Delivery across India.",
    editorialIntro:
      "Our signature Abaya range blends architectural modest silhouettes with breathable Korean Nida and Saudi Crepe fabrics. Designed for effortless movement from daily errands to Eid and nikah gatherings, available in 52\" to 60\" tailored lengths.",
    keywords: [
      "abaya online india",
      "korean nida abaya india",
      "designer embroidered abaya",
      "bridal abaya cash on delivery",
    ],
  },
  burkha: {
    title: "Shop Premium Burkhas Online India — Saudi Crepe & Modest Silhouettes",
    description:
      "Explore tailored full-coverage Burkhas in breathable Saudi Crepe & Nida at ALSayyedah. Non-cling matte drape with Pan-India COD delivery.",
    editorialIntro:
      "Thoughtfully structured ALSayyedah Burkhas offer zero-sheer modesty, cool airflow in humid Indian summers, and elevated piping or minimalist handwork suited for everyday dignity.",
    keywords: [
      "burkha online india",
      "saudi crepe burkha",
      "modern burqa designs india",
      "simple daily wear burkha",
    ],
  },
  hijab: {
    title: "Buy Silk, Chiffon & Modal Hijabs Online India",
    description:
      "Shop non-slip chiffon, soft modal, and satin-silk Hijabs in coordinated neutral and jewel tones at ALSayyedah. Pan-India delivery available.",
    editorialIntro:
      "Complete your ensemble with weightless ALSayyedah Hijabs dyed to pair effortlessly with our sand, taupe, mocha, onyx, and olive abayas. Engineered to frame softly without overheating.",
    keywords: [
      "hijab online india",
      "silk hijab india",
      "chiffon hijab scarf india",
      "everyday modest hijab",
    ],
  },
  niqab: {
    title: "Buy Breathable Single & Layered Niqabs Online India",
    description:
      "Shop soft georgette and Nida nose-string, one-layer, and two-layer Niqabs at ALSayyedah. Designed for all-day comfort and Pan-India COD.",
    editorialIntro:
      "Crafted from featherlight opaque crepe and georgette with wide comfort tie-backs, ALSayyedah Niqabs deliver pinch-free coverage around the eyes and effortless breathing outdoors.",
    keywords: [
      "niqab online india",
      "nose string niqab india",
      "saudi style niqab online",
      "breathable cotton crepe niqab",
    ],
  },
  khimmar: {
    title: "Shop Ready-to-Wear Khimar & Prayer Wear Online India",
    description:
      "Discover flowing French Khimar and modest overgarments crafted in breathable matte fabrics at ALSayyedah with Cash on Delivery across India.",
    editorialIntro:
      "Effortless slip-on coverage from head to waist and below — tailored to stay crisp through travel, prayer, and daily routines.",
    keywords: [
      "khimar online india",
      "french khimar india",
      "modest prayer dress india",
    ],
  },
};

export function getCategorySeoMeta(categorySlug: string): CategorySeoMeta {
  const key = categorySlug.toLowerCase().trim();
  if (CATEGORY_SEO_META[key]) {
    return CATEGORY_SEO_META[key];
  }
  const displayName = key
    ? key.charAt(0).toUpperCase() + key.slice(1)
    : "Modest";
  return {
    title: `${displayName} Collection — Luxury Modest Wear India`,
    description: `Shop handcrafted ${displayName} designs in Korean Nida & Saudi Crepe at ALSayyedah. Discreet Pan-India shipping & Cash on Delivery.`,
    editorialIntro: `Explore handcrafted ${displayName} pieces tailored in breathable modest fabrics and dispatched across India with optional length notes at checkout.`,
    keywords: [
      `${key} online india`,
      "ALSayyedah",
      "modest fashion india",
      "cash on delivery",
    ],
  };
}

export function buildOrganizationJsonLd(
  storeSettings?: Partial<StoreSettings>
): Record<string, unknown> {
  const s = { ...defaultSettings, ...storeSettings };
  const storeName = s.storeName || "ALSayyedah";

  return {
    "@type": "Organization",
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
      "Indian luxury modest fashion house offering handcrafted Abayas, Burkhas, Niqabs, and Hijabs crafted in Saudi Crepe & Korean Nida with Pan-India Cash on Delivery.",
    email: s.email,
    telephone: s.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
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

