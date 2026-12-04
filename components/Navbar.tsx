"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Heart, Menu, X, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-store";
import { useWishlist } from "@/lib/wishlist-store";
import { getActiveCategories } from "@/lib/categories-firestore";
import { getCategoryCanonicalHref } from "@/lib/seo-data";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";
import SearchBar from "./SearchBar";

function NavQuerySync({ onQueryChange }: { onQueryChange: (q: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const qs = searchParams.toString();
    onQueryChange(qs ? `?${qs}` : "");
  }, [searchParams, onQueryChange]);
  return null;
}

function toTitleCase(str: string): string {
  if (!str) return "";
  return str
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const [currentQuery, setCurrentQuery] = useState("");
  const [dynamicCategories, setDynamicCategories] = useState<{ label: string; href: string }[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  const { user, role } = useAuth();
  const totalItems = useCart((s) => s.totalItems());
  const openCart = useCart((s) => s.openCart);
  const totalWishlistItems = useWishlist((s) => s.totalItems());

  const isAdmin = role === "ADMIN" || (user as { role?: string } | null)?.role === "ADMIN";
  const storeName = settings.storeName || "ALSayyedah";

  useEffect(() => {
    setMounted(true);
    const unsubSettings = listenStoreSettings((data) => setSettings(data));
    return () => unsubSettings();
  }, []);

  // Fetch dynamic categories from Firestore
  useEffect(() => {
    let isMounted = true;
    getActiveCategories()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setDynamicCategories(
            data.map((c) => ({
              label:
                c.slug.toLowerCase() === "khimmar" || c.slug.toLowerCase() === "khimer"
                  ? "Khimar"
                  : toTitleCase(c.name),
              href: getCategoryCanonicalHref(c.slug),
            }))
          );
        }
      })
      .catch((err) => console.warn("Navbar categories fetch error:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  // Sync fallback query on initial mount/pathname transitions
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentQuery(window.location.search);
    }
  }, [pathname]);

  // Scroll listener for subtle shadow
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const itemCount = mounted ? totalItems : 0;
  const wishlistCount = mounted ? totalWishlistItems : 0;

  // Canonical flagship category links
  const defaultCategoryLinks = [
    { label: "Abaya", href: "/abaya" },
    { label: "Burkha", href: "/burkha" },
    { label: "Hijab", href: "/hijab" },
    { label: "Niqab", href: "/niqab" },
    { label: "Khimar", href: "/khimar" },
  ];

  const categoryLinks =
    dynamicCategories.length > 0
      ? dynamicCategories.map((c) => ({
          ...c,
          label: toTitleCase(c.label),
        }))
      : defaultCategoryLinks;

  const navLinks = [
    { label: "Shop", href: "/shop" },
    ...categoryLinks,
    { label: "About", href: "/about" },
  ];

  const currentParams = new URLSearchParams(currentQuery);
  const activeCategorySlug = (currentParams.get("c") || "").toLowerCase();

  const isLinkActive = (href: string) => {
    if (href.includes("?")) {
      const [path, query] = href.split("?");
      const targetSlug = new URLSearchParams(query).get("c")?.toLowerCase() || "";
      return pathname === path && activeCategorySlug === targetSlug;
    }
    if (href === "/shop") {
      return pathname === "/shop" && !activeCategorySlug;
    }
    if (href === "/khimar") {
      return pathname === "/khimar" || (pathname === "/shop" && ["khimar", "khimer", "khimmar"].includes(activeCategorySlug));
    }
    if (href === "/burkha") {
      return pathname === "/burkha" || (pathname === "/shop" && ["burkha", "burqa"].includes(activeCategorySlug));
    }
    const cleanSlug = href.replace(/^\//, "");
    if (["abaya", "hijab", "niqab"].includes(cleanSlug)) {
      return pathname === href || (pathname === "/shop" && activeCategorySlug === cleanSlug);
    }
    return pathname === href;
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-cream/95 backdrop-blur-md border-b border-sand transition-all duration-300 ${
        scrolled ? "shadow-md border-sand/80" : ""
      }`}
    >
      <Suspense fallback={null}>
        <NavQuerySync onQueryChange={setCurrentQuery} />
      </Suspense>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* 1. Left: Brand Logo with vertical gold divider */}
          <div className="flex-shrink-0 flex items-center">
            <Link
              href="/"
              className="flex items-center gap-2 sm:gap-2.5 group select-none whitespace-nowrap"
              title={`${storeName} Home`}
            >
              <Image
                src="/logo-mark.png"
                alt=""
                width={38}
                height={38}
                priority
                className="w-8 h-8 md:w-9 md:h-9 rounded-full border border-sand/80 object-cover flex-shrink-0 shadow-2xs group-hover:border-gold/70 transition-colors"
              />
              <span className="font-italiana text-xl sm:text-2xl md:text-3xl lg:text-4xl text-taupe tracking-[0.08em] md:tracking-[0.12em] group-hover:text-gold transition-colors duration-300 leading-none">
                {storeName}
              </span>
              <span
                className="w-px h-5 md:h-6 bg-gold/30 mx-2 md:mx-2.5 self-center"
                aria-hidden="true"
              />
              <span
                className="font-amiri text-base sm:text-lg md:text-xl lg:text-2xl text-gold/80 group-hover:text-gold transition-colors duration-300 leading-none"
                dir="rtl"
              >
                السيدة
              </span>
            </Link>
          </div>

          {/* 2. Center: Desktop Nav Links (perfectly centered, gap-6 lg:gap-8, Title Case, gold underline) */}
          <nav className="hidden md:flex items-center justify-center flex-1 gap-6 lg:gap-8 mx-4">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative py-2 text-sm tracking-wide transition-colors duration-300 ${
                    active
                      ? "text-gold font-semibold"
                      : "text-taupe font-medium hover:text-gold"
                  }`}
                >
                  <span>{link.label}</span>
                  {/* Smooth 2px gold underline on hover and active */}
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] bg-gold rounded-full transition-all duration-300 origin-left ${
                      active
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* 3. Right: Icons & Actions (gap-1.5 on mobile for breathing room, gap-3 lg:gap-4 on tablet/desktop) */}
          <div className="flex-shrink-0 flex items-center gap-1.5 sm:gap-3 lg:gap-4">
            {/* Search Icon */}
            <div className="flex items-center">
              <SearchBar />
            </div>

            {/* Wishlist Icon (shown in mobile menu below sm so header stays uncluttered) */}
            <Link
              href="/wishlist"
              className="hidden sm:flex relative p-2 min-w-[40px] min-h-[40px] hover:bg-beige rounded-full text-taupe hover:text-gold transition-all duration-200 group items-center justify-center"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="w-5 h-5 text-taupe group-hover:text-gold transition-transform hover:scale-110 duration-200" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs pointer-events-none leading-none">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Icon (opens Cart Drawer except on cart/checkout pages) */}
            {pathname === "/cart" || pathname === "/checkout" ? (
              <Link
                href="/cart"
                className="relative p-2 min-w-[40px] min-h-[40px] hover:bg-beige rounded-full text-taupe hover:text-gold transition-all duration-200 group flex items-center justify-center"
                aria-label="Shopping Cart"
                title="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5 text-taupe group-hover:text-gold transition-transform hover:scale-110 duration-200" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs pointer-events-none leading-none">
                    {itemCount}
                  </span>
                )}
              </Link>
            ) : (
              <button
                type="button"
                onClick={openCart}
                className="relative p-2 min-w-[40px] min-h-[40px] hover:bg-beige rounded-full text-taupe hover:text-gold transition-all duration-200 group flex items-center justify-center cursor-pointer"
                aria-label="Open shopping bag"
                title="Open shopping bag"
              >
                <ShoppingBag className="w-5 h-5 text-taupe group-hover:text-gold transition-transform hover:scale-110 duration-200" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gold text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-xs pointer-events-none leading-none">
                    {itemCount}
                  </span>
                )}
              </button>
            )}

            {/* User / Admin section: Desktop */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-2.5">
                  {/* Premium Admin Badge */}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="bg-gold/15 text-gold border border-gold/30 px-2.5 py-1 rounded text-[10px] font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition"
                      title="Admin Panel"
                    >
                      ADMIN
                    </Link>
                  )}

                  {/* User Icon */}
                  <Link
                    href="/account"
                    className="p-2 min-w-[40px] min-h-[40px] hover:bg-beige rounded-full text-taupe hover:text-gold transition-all duration-200 group flex items-center justify-center"
                    title="My Account"
                    aria-label="My Account"
                  >
                    <User className="w-5 h-5 text-taupe group-hover:text-gold transition-transform hover:scale-110 duration-200" />
                  </Link>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="bg-taupe text-cream px-4 py-2 min-h-[38px] rounded-md hover:bg-gold transition-all duration-300 text-xs font-medium uppercase tracking-wider font-sans shadow-xs hover:shadow-sm inline-flex items-center justify-center"
                >
                  Login
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <div className="flex md:hidden items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                className="p-2 min-w-[40px] min-h-[40px] hover:bg-beige rounded-full text-taupe hover:text-gold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer flex items-center justify-center"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 transition-transform duration-200" />
                ) : (
                  <Menu className="w-5 h-5 transition-transform duration-200" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Animated Dropdown Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden md:hidden border-t border-sand bg-cream/95 backdrop-blur-md"
          >
            <nav className="flex flex-col">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`py-3.5 px-6 text-sm tracking-wide border-b border-sand/50 transition-colors flex items-center justify-between ${
                      active
                        ? "bg-beige text-gold font-semibold"
                        : "text-taupe font-medium hover:bg-beige/60 hover:text-gold"
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-gold" />}
                  </Link>
                );
              })}

              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className={`py-3.5 px-6 text-sm tracking-wide border-b border-sand/50 transition-colors flex items-center justify-between ${
                  pathname === "/wishlist"
                    ? "bg-beige text-gold font-semibold"
                    : "text-taupe font-medium hover:bg-beige/60 hover:text-gold"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-taupe" />
                  <span>Wishlist</span>
                </div>
                {wishlistCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold text-white shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </nav>

            <div className="p-4 bg-beige/40 flex items-center justify-between">
              {user ? (
                <div className="flex items-center justify-between w-full">
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm font-medium text-taupe hover:text-gold transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span>My Account</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="bg-gold/15 text-gold border border-gold/30 px-2.5 py-1 rounded text-[10px] font-bold tracking-widest uppercase hover:bg-gold hover:text-white transition"
                    >
                      ADMIN
                    </Link>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full bg-taupe text-cream py-2.5 rounded-md text-xs font-medium uppercase tracking-wider text-center hover:bg-gold transition-colors font-sans shadow-xs"
                >
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
