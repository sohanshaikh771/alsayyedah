import type { Metadata, Viewport } from "next";
import { Italiana, Amiri, Playfair_Display, Inter } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import BannerStrip from "@/components/BannerStrip";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import WhatsAppButton from "@/components/WhatsAppButton";
import CartDrawer from "@/components/CartDrawer";
import PageTransition from "@/components/PageTransition";
import { Toaster } from "react-hot-toast";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";

const italiana = Italiana({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-italiana",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-amiri",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#6B5B4E",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://alsayyedah.us.ci"),
  applicationName: "ALSayyedah",
  title: {
    default: "ALSayyedah — Buy Abayas, Burkhas, Hijabs, Niqabs & Khimars India",
    template: "%s | ALSayyedah",
  },
  description:
    "Buy handcrafted luxury Abayas, Saudi Crepe Burkhas, Silk & Chiffon Hijabs, breathable Niqabs & French Khimars online at ALSayyedah India. Pan-India Cash on Delivery.",
  keywords: [
    "ALSayyedah",
    "buy abaya online india",
    "abaya online shopping india",
    "korean nida abaya",
    "buy burkha online india",
    "buy burqa online india",
    "saudi crepe burkha",
    "buy hijab online india",
    "chiffon silk hijab india",
    "buy niqab online india",
    "saudi style niqab india",
    "buy khimar online india",
    "buy khimer online india",
    "french khimar india",
    "modest fashion india",
    "islamic clothing online india",
  ],
  authors: [{ name: "ALSayyedah", url: "https://alsayyedah.us.ci" }],
  creator: "ALSayyedah",
  publisher: "ALSayyedah",
  category: "shopping",
  manifest: "/manifest.webmanifest",

  // Open Graph (WhatsApp, Facebook, LinkedIn, Google Discover)
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://alsayyedah.us.ci",
    siteName: "ALSayyedah",
    title: "ALSayyedah — Your Modest Identity | Luxury Abayas & Burkhas India",
    description:
      "Handcrafted luxury Abayas, Burkhas, Niqabs & Hijabs in Korean Nida & Saudi Crepe. Pan-India delivery with Cash on Delivery.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "ALSayyedah — Your Modest Identity",
      },
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "ALSayyedah Official Logo",
      },
    ],
  },

  // Twitter
  twitter: {
    card: "summary_large_image",
    title: "ALSayyedah — Luxury Abayas, Burkhas, Niqabs & Hijabs India",
    description:
      "Handcrafted modest wear in Korean Nida & Saudi Crepe. Pan-India shipping & COD available.",
    images: ["/og-image.jpg"],
  },

  // Icons — multiple-of-48px square PNGs + ICO for Google Search Favicon & iOS/Android
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },

  appleWebApp: {
    capable: true,
    title: "ALSayyedah",
    statusBarStyle: "default",
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  verification: {
    google: "S9RED_Y3Ct1Qzkv3gyzjvoDKdk1CJM1iELf_D8NZzh4",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${italiana.variable} ${amiri.variable} ${playfair.variable} ${inter.variable} overflow-x-clip max-w-full`}>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <link rel="preconnect" href="https://firestore.googleapis.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://firestore.googleapis.com" />
      </head>
      <body
        className={`${italiana.variable} ${amiri.variable} ${playfair.variable} ${inter.variable} bg-cream text-taupe font-sans antialiased min-h-screen flex flex-col overflow-x-clip w-full max-w-full relative`}
      >
        <AuthProvider>
          <div className="w-full max-w-full overflow-x-clip flex-1 flex flex-col">
            <ScrollProgress />
            <BannerStrip />
            <PageTransition>{children}</PageTransition>
            <CartDrawer />
            <BackToTop />
            <WhatsAppButton />
          </div>
          <Toaster 
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#6B5B4E",
                color: "#FAF7F2",
                fontFamily: "var(--font-inter)",
                fontSize: "14px",
                padding: "12px 20px",
                borderRadius: "8px",
                boxShadow: "0 10px 30px rgba(107, 91, 78, 0.2)",
              },
              success: {
                iconTheme: {
                  primary: "#C9A96E",
                  secondary: "#FAF7F2",
                },
              },
              error: {
                style: {
                  background: "#dc2626",
                  color: "#ffffff",
                },
              },
            }}
          />
        </AuthProvider>
        <GoogleAnalytics gaId="G-8SJQE5WSCF" />
      </body>
    </html>
  );
}

