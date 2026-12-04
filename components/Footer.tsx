"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FaInstagram, FaWhatsapp, FaFacebookF } from "react-icons/fa";
import { BRAND } from "@/lib/constants";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";

export default function Footer() {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    const unsubscribe = listenStoreSettings((data) => setSettings(data));
    return () => unsubscribe();
  }, []);

  const storeName = settings.storeName || BRAND.name;
  const tagline = settings.tagline || BRAND.tagline;
  const waNumber = settings.whatsappNumber
    ? settings.whatsappNumber.replace(/[^0-9]/g, "")
    : BRAND.whatsapp;
  const whatsappLink = `https://wa.me/${waNumber}`;
  const instagramUrl = settings.instagramUrl || BRAND.instagramUrl;
  const facebookUrl = settings.facebookUrl?.trim();
  const phoneDisplay = settings.phone || BRAND.phone;
  const emailDisplay = settings.email || "hello@alsayyedah.us.ci";
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6 }}
      className="bg-taupe text-cream border-t border-gold/20 mt-auto w-full max-w-full overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
        {/* Main Grid: 2 columns on mobile (Brand spans 2), balanced 4 columns on desktop */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-8 text-left">
          {/* Brand — full width on mobile, 4/12 on desktop */}
          <div className="col-span-2 lg:col-span-4 flex flex-col items-start">
            <Link href="/" className="inline-block group">
              <div>
                <div className="flex items-center gap-3">
                  <Image
                    src="/logo-mark.png"
                    alt={`${storeName} logo`}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full border border-gold/40 bg-cream object-cover flex-shrink-0 shadow-xs"
                  />
                  <h3 className="font-italiana text-2xl sm:text-3xl text-cream tracking-[0.15em] group-hover:text-gold transition-colors duration-300">
                    {storeName}
                  </h3>
                  <span className="font-amiri text-xl sm:text-2xl text-gold/80 group-hover:text-gold transition-colors duration-300" dir="rtl">
                    السيدة
                  </span>
                </div>
                <p className="font-serif italic text-cream/75 text-xs sm:text-sm mt-1">
                  {tagline}
                </p>
              </div>
            </Link>

            <p className="text-cream/80 text-xs md:text-sm mt-3 max-w-xs font-sans leading-relaxed">
              Premium modest fashion crafted with love for the modern woman. Delivered across India.
            </p>

            {/* Social icons & WhatsApp CTA inline on wider screens */}
            <div className="flex flex-wrap items-center gap-2.5 mt-4">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on Instagram"
                className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold text-cream hover:text-taupe transition-all duration-300 flex items-center justify-center"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
                className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold text-cream hover:text-taupe transition-all duration-300 flex items-center justify-center"
              >
                <FaWhatsapp className="w-4 h-4" />
              </a>
              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow us on Facebook"
                  className="w-9 h-9 rounded-full bg-cream/10 hover:bg-gold text-cream hover:text-taupe transition-all duration-300 flex items-center justify-center"
                >
                  <FaFacebookF className="w-4 h-4" />
                </a>
              )}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-gold text-gold px-3.5 py-1.5 rounded-md hover:bg-gold hover:text-taupe transition-all duration-300 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 min-h-[36px]"
              >
                <FaWhatsapp className="w-3.5 h-3.5 text-[#25D366]" />
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Collections (compact category links) */}
          <div className="col-span-1 lg:col-span-3 flex flex-col items-start">
            <h4 className="text-xs font-semibold tracking-[0.15em] text-gold uppercase mb-3 font-sans">
              COLLECTIONS
            </h4>
            <ul className="space-y-2 text-sm text-cream/80 font-sans flex flex-col items-start">
              <li>
                <Link href="/shop" className="hover:text-gold transition-colors">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/abaya" className="hover:text-gold transition-colors">
                  Abayas
                </Link>
              </li>
              <li>
                <Link href="/burkha" className="hover:text-gold transition-colors">
                  Burkhas &amp; Burqas
                </Link>
              </li>
              <li>
                <Link href="/hijab" className="hover:text-gold transition-colors">
                  Hijabs
                </Link>
              </li>
              <li>
                <Link href="/niqab" className="hover:text-gold transition-colors">
                  Niqabs
                </Link>
              </li>
              <li>
                <Link href="/khimar" className="hover:text-gold transition-colors">
                  Khimars
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="col-span-1 lg:col-span-2 flex flex-col items-start">
            <h4 className="text-xs font-semibold tracking-[0.15em] text-gold uppercase mb-3 font-sans">
              QUICK LINKS
            </h4>
            <ul className="space-y-2 text-sm text-cream/80 font-sans flex flex-col items-start">
              <li>
                <Link href="/size-guide" className="hover:text-gold transition-colors">
                  Size &amp; Fabric Guide
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-gold transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-gold transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Get in Touch */}
          <div className="col-span-2 lg:col-span-3 flex flex-col items-start">
            <h4 className="text-xs font-semibold tracking-[0.15em] text-gold uppercase mb-3 font-sans">
              GET IN TOUCH
            </h4>
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 text-sm text-cream/80 font-sans">
              <div>
                <span className="block text-xs text-cream/65">WhatsApp / Call:</span>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-cream hover:text-gold transition-colors"
                >
                  {phoneDisplay}
                </a>
              </div>
              <div>
                <span className="block text-xs text-cream/65">Email:</span>
                <a
                  href={`mailto:${emailDisplay}`}
                  className="text-sm text-cream hover:text-gold transition-colors break-all sm:break-normal"
                >
                  {emailDisplay}
                </a>
              </div>
              <p className="text-xs text-cream/65">
                Mon–Sat, 10 AM – 8 PM
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="border-t border-cream/15 mt-8 md:mt-10 pt-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-cream/70 font-sans text-center sm:text-left">
          <p>© {currentYear} {storeName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacy" className="hover:text-gold transition-colors">
              Privacy Policy
            </Link>
            <span className="text-cream/30">•</span>
            <Link href="/terms" className="hover:text-gold transition-colors">
              Terms & Conditions
            </Link>
            <span className="text-cream/30 hidden sm:inline">•</span>
            <p className="w-full sm:w-auto">
              Made with <span className="text-red-400">♥</span> in India
            </p>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
