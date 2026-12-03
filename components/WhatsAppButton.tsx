"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";
import { BRAND } from "@/lib/constants";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";

export default function WhatsAppButton() {
  const pathname = usePathname();
  const [stickyBarVisible, setStickyBarVisible] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    const unsubscribe = listenStoreSettings((data) => setSettings(data));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleStickyBar = (event: Event) => {
      const customEvent = event as CustomEvent<{ visible?: boolean }>;
      setStickyBarVisible(Boolean(customEvent.detail?.visible));
    };

    window.addEventListener("alsayyedah:stickybar", handleStickyBar);
    return () => window.removeEventListener("alsayyedah:stickybar", handleStickyBar);
  }, []);

  // Reset sticky offset when navigating away
  useEffect(() => {
    setStickyBarVisible(false);
  }, [pathname]);

  // Hide on all /admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const storeName = settings.storeName || BRAND.name;
  const waNumber = settings.whatsappNumber
    ? settings.whatsappNumber.replace(/[^0-9]/g, "")
    : BRAND.whatsapp;
  const prefilledMessage = `Hi ${storeName}! I'm interested in your collection. Can you help me?`;
  const whatsappUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    prefilledMessage
  )}`;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`fixed right-4 sm:right-6 z-40 flex items-center group transition-all duration-300 ${
        stickyBarVisible
          ? "bottom-24 lg:bottom-6"
          : "bottom-5 sm:bottom-6"
      }`}
    >
      {/* Label tooltip on hover (desktop only) */}
      <div className="hidden md:block mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className="bg-taupe text-cream px-3 py-1.5 rounded-md text-xs whitespace-nowrap shadow-md">
          Chat with us
        </div>
      </div>

      {/* Floating WhatsApp Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ALSayyedah on WhatsApp"
        className="relative w-14 h-14 rounded-full bg-[#25D366] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer focus:outline-none"
      >
        {/* Gentle pulse ring around button (subtle gold color, slow ping) */}
        <span className="absolute -inset-1 rounded-full bg-gold/40 animate-ping opacity-60 [animation-duration:3s] pointer-events-none" />

        {/* WhatsApp Icon */}
        <span className="relative z-10 flex items-center justify-center">
          <FaWhatsapp className="w-7 h-7 text-white" />
        </span>
      </a>
    </motion.div>
  );
}
