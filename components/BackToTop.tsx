"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [stickyBarVisible, setStickyBarVisible] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 500) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleStickyBar = (event: Event) => {
      const customEvent = event as CustomEvent<{ visible?: boolean }>;
      setStickyBarVisible(Boolean(customEvent.detail?.visible));
    };

    window.addEventListener("alsayyedah:stickybar", handleStickyBar);
    return () => window.removeEventListener("alsayyedah:stickybar", handleStickyBar);
  }, []);

  useEffect(() => {
    setStickyBarVisible(false);
  }, [pathname]);

  // Hide on admin routes (placed AFTER all hooks)
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          whileHover={{ scale: 1.1, backgroundColor: "#C9A96E" }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className={`fixed right-4 sm:right-6 z-40 w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-taupe text-cream shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none flex items-center justify-center cursor-pointer border border-sand/40 ${
            stickyBarVisible
              ? "bottom-[10.5rem] lg:bottom-24"
              : "bottom-20 sm:bottom-24"
          }`}
          aria-label="Back to top"
          title="Back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
