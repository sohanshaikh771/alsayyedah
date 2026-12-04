"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  Minus,
  Plus,
  Truck,
  Banknote,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Share2,
  X,
  Clock,
  RotateCcw,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Product } from "@/lib/products-firestore";
import { BRAND } from "@/lib/constants";
import { getCategoryCanonicalHref } from "@/lib/seo-data";
import { useCart } from "@/lib/cart-store";
import PremiumButton from "@/components/PremiumButton";
import SizeGuideModal from "@/components/SizeGuideModal";
import WishlistButton from "@/components/WishlistButton";
import ModalDialog from "@/components/ModalDialog";
import ProductReviews from "./ProductReviews";
import ReviewForm from "./ReviewForm";
import {
  StoreSettings,
  defaultSettings,
  listenStoreSettings,
} from "@/lib/settings-firestore";

interface ProductDetailProps {
  product: Product;
  initialReviewStats?: { count: number; average: number };
}

const COLOR_SWATCH_MAP: Record<string, string> = {
  black: "#18181B",
  "jet black": "#111113",
  onyx: "#1F1F23",
  charcoal: "#374151",
  white: "#FFFFFF",
  "off white": "#FAF7F2",
  ivory: "#FFFFF0",
  cream: "#FAF3E0",
  beige: "#E6D7C3",
  sand: "#DFC9A6",
  taupe: "#6B5B4E",
  mocha: "#7B5E4B",
  coffee: "#5C4033",
  brown: "#6F4E37",
  chocolate: "#4A2C2A",
  camel: "#C19A6B",
  tan: "#D2B48C",
  navy: "#1E293B",
  "navy blue": "#1E293B",
  "midnight blue": "#172554",
  blue: "#2563EB",
  "sky blue": "#7DD3FC",
  teal: "#0F766E",
  emerald: "#065F46",
  "bottle green": "#064E3B",
  green: "#15803D",
  olive: "#556B2F",
  sage: "#9CAF88",
  mint: "#A7F3D0",
  maroon: "#6B1D2F",
  burgundy: "#722F37",
  wine: "#5E1926",
  crimson: "#991B1B",
  red: "#B91C1C",
  rose: "#E11D48",
  "dusty rose": "#C08497",
  "dusty pink": "#D49B9E",
  pink: "#F472B6",
  blush: "#F3C6C6",
  mauve: "#9D7B8F",
  plum: "#581C4C",
  purple: "#6B21A8",
  lavender: "#C4B5FD",
  lilac: "#D8B4FE",
  grey: "#6B7280",
  gray: "#6B7280",
  silver: "#CBD5E1",
  gold: "#C9A96E",
  champagne: "#F7E7CE",
  mustard: "#CA8A04",
  peach: "#FDBA74",
  coral: "#FB7185",
};

function getColorSwatchHex(colorName: string): string | null {
  const normalized = colorName.trim().toLowerCase();
  if (!normalized) return null;
  if (COLOR_SWATCH_MAP[normalized]) return COLOR_SWATCH_MAP[normalized];
  for (const [key, hex] of Object.entries(COLOR_SWATCH_MAP)) {
    if (normalized.endsWith(` ${key}`) || normalized.startsWith(`${key} `)) {
      return hex;
    }
  }
  return null;
}

type AccordionKey = "care" | "fit" | "shipping" | null;

export default function ProductDetail({
  product,
  initialReviewStats,
}: ProductDetailProps) {
  const { addItem, openCart } = useCart();

  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] || "Free Size"
  );
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0] || "Default"
  );
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<AccordionKey>("care");

  const galleryImages =
    product.images && product.images.length > 0 ? product.images : [];

  const selectSlide = (nextIdx: number) => {
    if (galleryImages.length === 0) return;
    const normalized =
      ((nextIdx % galleryImages.length) + galleryImages.length) %
      galleryImages.length;
    setSelectedImageIndex(normalized);
    if (swiperInstance) {
      if (galleryImages.length > 1) {
        swiperInstance.slideToLoop(normalized);
      } else {
        swiperInstance.slideTo(normalized);
      }
    }
  };

  const mainCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = listenStoreSettings((data) => setSettings(data));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.1 }
    );

    const currentEl = mainCtaRef.current;
    if (currentEl) {
      observer.observe(currentEl);
    }

    return () => {
      if (currentEl) {
        observer.unobserve(currentEl);
      }
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("alsayyedah:stickybar", {
        detail: { visible: showStickyBar },
      })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("alsayyedah:stickybar", { detail: { visible: false } })
      );
    };
  }, [showStickyBar]);

  // Lightbox arrow-key navigation synced with Swiper (Esc & scroll containment handled by ModalDialog)
  useEffect(() => {
    if (!lightboxOpen || galleryImages.length <= 1) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setLightboxZoomed(false);
        selectSlide(selectedImageIndex + 1);
      } else if (e.key === "ArrowLeft") {
        setLightboxZoomed(false);
        selectSlide(selectedImageIndex - 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, galleryImages.length, selectedImageIndex, swiperInstance]);

  const isOutOfStock = product.stock <= 0;
  const maxQty = product.stock > 0 ? Math.min(10, product.stock) : 1;

  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPercent =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleImageError = (index: number) => {
    setImageErrorMap((prev) => ({ ...prev, [index]: true }));
  };

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("This item is currently out of stock", { id: "cart" });
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images?.[0] || "",
      size: selectedSize || "Free Size",
      color: selectedColor || "Default",
      qty: quantity,
      maxStock: product.stock,
    });
    openCart();
    toast.success("Added to your bag", {
      icon: "🛍️",
      id: "cart",
    });
  };

  const handleShareProduct = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `https://alsayyedah.us.ci/product/${product.slug}`;
    const shareTitle = `${product.name} — ${storeName}`;
    const shareText = `Check out "${product.name}" (₹${product.price.toLocaleString("en-IN")}) from ${storeName}`;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Product link copied to share!", { id: "share-product" });
    } catch {
      toast.error("Could not copy link", { id: "share-product" });
    }
  };

  const storeName = settings.storeName || BRAND.name;
  const waNumber = settings.whatsappNumber
    ? settings.whatsappNumber.replace(/[^0-9]/g, "")
    : BRAND.whatsapp;
  const freeShippingThreshold =
    typeof settings.freeShippingAbove === "number"
      ? settings.freeShippingAbove
      : 1999;
  const codCharge =
    typeof settings.codCharge === "number" ? settings.codCharge : 49;

  const productUrl = `https://alsayyedah.us.ci/product/${product.slug}`;
  const orderMessage = isOutOfStock
    ? `Hi ${storeName}! I saw "${product.name}" (${selectedSize}, ${selectedColor}) is currently sold out.\nLink: ${productUrl}\nCould you let me know when it will be back in stock?`
    : `Hi ${storeName}! I would like to order:
• Product: ${product.name}
• Link: ${productUrl}
• Size: ${selectedSize}
• Color: ${selectedColor}
• Quantity: ${quantity}
• Total Price: ₹${(product.price * quantity).toLocaleString("en-IN")}

Please let me know how to proceed with payment and shipping.`;

  const whatsappOrderUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(orderMessage)}`;
  const activeLightboxImage = galleryImages[selectedImageIndex];
  const canOpenLightbox =
    galleryImages.length > 0 && !imageErrorMap[selectedImageIndex];

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxZoomed(false);
  };

  const lightboxModal = (
    <ModalDialog
      open={Boolean(lightboxOpen && activeLightboxImage)}
      onClose={closeLightbox}
      labelledBy="lightbox-title"
      className="m-0 p-4 max-w-none max-h-none w-full h-full bg-black/92 border-0 text-cream backdrop:bg-black/90 backdrop:backdrop-blur-sm flex-col items-center justify-center open:flex"
    >
      {activeLightboxImage && (
        <>
          {/* Top Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between text-cream/90 pb-3">
            <div className="text-xs sm:text-sm font-sans">
              <span id="lightbox-title" className="font-serif text-base text-cream">
                {product.name}
              </span>
              {galleryImages.length > 1 && (
                <span className="ml-2.5 text-cream/65">
                  ({selectedImageIndex + 1} / {galleryImages.length})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((prev) => !prev)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-cream flex items-center justify-center transition cursor-pointer"
                aria-label={lightboxZoomed ? "Zoom out" : "Zoom in"}
                title={lightboxZoomed ? "Zoom out" : "Zoom in"}
              >
                {lightboxZoomed ? (
                  <ZoomOut className="w-4 h-4" />
                ) : (
                  <ZoomIn className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-cream flex items-center justify-center transition cursor-pointer"
                aria-label="Close gallery"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Zoomable Image */}
          <div className="relative flex-1 w-full max-w-4xl flex items-center justify-center overflow-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeLightboxImage}
              alt={`${product.name} enlarged view ${selectedImageIndex + 1}`}
              onClick={() => setLightboxZoomed((prev) => !prev)}
              className={`max-h-[78vh] w-auto object-contain rounded-lg transition-transform duration-300 select-none ${
                lightboxZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
              }`}
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    selectSlide(selectedImageIndex - 1);
                  }}
                  aria-label="Previous gallery photo"
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-cream border border-white/20 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxZoomed(false);
                    selectSlide(selectedImageIndex + 1);
                  }}
                  aria-label="Next gallery photo"
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-cream border border-white/20 flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <p className="text-[11px] text-cream/60 pt-2">
            Tap photo to toggle zoom • Press ESC or tap outside to close
          </p>
        </>
      )}
    </ModalDialog>
  );

  const renderPlaceholder = () => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-beige p-6 text-center">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-20 w-20 text-taupe/35 mb-3"
        aria-hidden="true"
      >
        <path
          d="M32 8C21 8 16 17 16 27C16 38 20 46 24 56H40C44 46 48 38 48 27C48 17 43 8 32 8Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M25 24C25 27.5 28 30 32 30C36 30 39 27.5 39 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M20 38C26 42 38 42 44 38"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-serif text-base tracking-wide text-taupe/70 italic capitalize">
        {product.category}
      </span>
      <span className="text-xs text-taupe/55 mt-1">{product.fabric}</span>
    </div>
  );

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* LEFT COLUMN: Image Gallery */}
        <div className="space-y-4">
          {/* Main Image Carousel (Swiper) */}
          <div className="w-full relative group">
            {galleryImages.length > 0 ? (
              <Swiper
                modules={[Navigation, Pagination]}
                spaceBetween={0}
                slidesPerView={1}
                navigation={{
                  nextEl: ".swiper-button-next-custom",
                  prevEl: ".swiper-button-prev-custom",
                }}
                pagination={
                  galleryImages.length > 1
                    ? { clickable: true, dynamicBullets: true }
                    : false
                }
                loop={galleryImages.length > 1}
                onSwiper={setSwiperInstance}
                onSlideChange={(s) => setSelectedImageIndex(s.realIndex)}
                className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-sand border border-sand/60"
              >
                {galleryImages.map((img, index) => (
                  <SwiperSlide key={index}>
                    <div className="relative w-full h-full">
                      {!imageErrorMap[index] ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedImageIndex(index);
                            setLightboxOpen(true);
                          }}
                          className="w-full h-full block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                          aria-label={`Inspect ${product.name} photo ${index + 1} in fullscreen`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={`${product.name}${
                              product.fabric ? ` in ${product.fabric}` : ""
                            } — Photo ${index + 1} | ALSayyedah`}
                            className="w-full h-full object-cover select-none"
                            onError={() => handleImageError(index)}
                          />
                        </button>
                      ) : (
                        renderPlaceholder()
                      )}
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-sand border border-sand/60">
                {renderPlaceholder()}
              </div>
            )}

            {/* Discount Badge */}
            {hasDiscount && (
              <div className="absolute top-3 left-3 z-10 pointer-events-none">
                <span className="rounded-full bg-[#8C6828] px-3 py-1 text-xs font-semibold text-cream shadow-sm">
                  {discountPercent}% OFF
                </span>
              </div>
            )}

            {/* Zoom Hint Button */}
            {canOpenLightbox && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Zoom product image"
                className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-cream/90 hover:bg-cream text-taupe px-3 py-1.5 text-[11px] font-medium border border-sand shadow-sm backdrop-blur-xs transition cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#9A7432]" />
                <span>Zoom</span>
              </button>
            )}

            {/* Custom Navigation Arrows */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  className="swiper-button-prev-custom hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-cream/85 backdrop-blur-md rounded-full items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-0"
                >
                  <ChevronLeft className="w-6 h-6 text-taupe" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  className="swiper-button-next-custom hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-cream/85 backdrop-blur-md rounded-full items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-0"
                >
                  <ChevronRight className="w-6 h-6 text-taupe" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails Row */}
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none snap-x touch-pan-x">
              {galleryImages.map((imgSrc, idx) => {
                const isActive = selectedImageIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectSlide(idx)}
                    className={`relative w-16 h-20 flex-shrink-0 rounded-md overflow-hidden border-2 bg-sand/30 transition-all snap-start cursor-pointer ${
                      isActive
                        ? "border-gold shadow-sm scale-105"
                        : "border-transparent hover:border-sand"
                    }`}
                    aria-label={`Select photo ${idx + 1}`}
                  >
                    {!imageErrorMap[idx] ? (
                      <Image
                        src={imgSrc}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        sizes="64px"
                        className="object-cover"
                        onError={() => handleImageError(idx)}
                      />
                    ) : (
                      <div className="w-full h-full bg-beige flex items-center justify-center text-[10px] text-taupe/60 uppercase font-serif">
                        Photo {idx + 1}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Product Details */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="space-y-6"
        >
          <div>
            <Link
              href={getCategoryCanonicalHref(product.category)}
              className="text-xs font-semibold uppercase tracking-widest text-[#9A7432] hover:text-taupe transition-colors inline-block mb-2"
            >
              {product.category}
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-taupe tracking-tight leading-tight">
              {product.name}
            </h1>
            <p className="text-sm text-taupe/70 mt-1.5 font-sans">
              Fabric: <span className="font-medium text-taupe/90">{product.fabric}</span>
            </p>
            {initialReviewStats && (
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 mt-2 text-xs text-taupe/80 hover:text-gold transition-colors"
              >
                <div className="flex items-center gap-0.5 text-gold" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-3.5 h-3.5 ${
                        initialReviewStats.count > 0 &&
                        star <= Math.round(initialReviewStats.average)
                          ? "fill-gold text-gold"
                          : "text-sand"
                      }`}
                    />
                  ))}
                </div>
                {initialReviewStats.count > 0 ? (
                  <span className="font-medium">
                    {initialReviewStats.average.toFixed(1)} ({initialReviewStats.count}{" "}
                    review{initialReviewStats.count === 1 ? "" : "s"})
                  </span>
                ) : (
                  <span className="underline underline-offset-2">
                    Be the first to review
                  </span>
                )}
              </a>
            )}
          </div>

          {/* Price Row */}
          <div className="flex items-baseline gap-3 pt-1 border-b border-sand/60 pb-5 flex-wrap">
            <span className="text-2xl sm:text-3xl font-bold text-taupe">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {hasDiscount && product.mrp && (
              <span className="text-base sm:text-lg text-taupe/60 line-through">
                ₹{product.mrp.toLocaleString("en-IN")}
              </span>
            )}
            {hasDiscount && (
              <span className="text-xs sm:text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded">
                {discountPercent}% off
              </span>
            )}
            {isOutOfStock ? (
              <span className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                Currently Sold Out
              </span>
            ) : product.stock <= 5 ? (
              <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                Only {product.stock} left
              </span>
            ) : null}
          </div>

          {/* Description */}
          <p className="text-taupe/85 text-sm sm:text-base font-sans leading-relaxed">
            {product.description}
          </p>

          {/* SIZE SELECTION */}
          {product.sizes && product.sizes.length > 0 ? (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <p id="pdp-size-label" className="text-xs font-semibold uppercase tracking-wider text-taupe">
                  Size: <span className="text-[#9A7432] capitalize">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="text-xs text-taupe underline hover:text-gold cursor-pointer transition-colors p-1"
                >
                  Size Guide
                </button>
              </div>
              <div role="group" aria-labelledby="pdp-size-label" className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-md border transition-all flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? "bg-taupe text-cream border-taupe shadow-sm"
                          : "bg-cream text-taupe border-sand hover:border-gold hover:text-gold"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-taupe">
                  Size: <span className="text-[#9A7432] capitalize">Free Size</span>
                </p>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide(true)}
                  className="text-xs text-taupe underline hover:text-gold cursor-pointer transition-colors p-1"
                >
                  Size Guide
                </button>
              </div>
            </div>
          )}

          {/* COLOR SELECTION */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <p id="pdp-color-label" className="text-xs font-semibold uppercase tracking-wider text-taupe block mb-2.5">
                Color: <span className="text-[#9A7432] capitalize">{selectedColor}</span>
              </p>
              <div role="group" aria-labelledby="pdp-color-label" className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const isSelected = selectedColor === color;
                  const swatchHex = getColorSwatchHex(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedColor(color)}
                      className={`min-w-[44px] min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-md border transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        isSelected
                          ? "bg-taupe text-cream border-taupe shadow-sm"
                          : "bg-cream text-taupe border-sand hover:border-gold hover:text-gold"
                      }`}
                    >
                      {swatchHex && (
                        <span
                          className={`w-3.5 h-3.5 rounded-full flex-shrink-0 border ${
                            isSelected ? "border-cream/60" : "border-taupe/25"
                          }`}
                          style={{ backgroundColor: swatchHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{color}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* QUANTITY SECTION */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-taupe block mb-2.5">
              Quantity
            </p>
            <div className="flex items-center border border-sand rounded-md w-fit bg-cream shadow-2xs">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                disabled={isOutOfStock || quantity <= 1}
                className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-taupe hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold text-taupe select-none">
                {isOutOfStock ? 0 : quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(maxQty, prev + 1))}
                disabled={isOutOfStock || quantity >= maxQty}
                className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-taupe hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div ref={mainCtaRef} className="pt-2 flex flex-col gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <PremiumButton
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                variant="primary"
                size="md"
                className="flex-1 py-3.5 min-h-[44px]"
              >
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </PremiumButton>

              <WishlistButton
                product={product}
                variant="icon"
                className="w-12 h-12 min-w-[48px] min-h-[48px] border border-sand rounded-md bg-cream hover:bg-beige flex-shrink-0"
              />

              <button
                type="button"
                onClick={handleShareProduct}
                aria-label="Share product"
                title="Share product"
                className="w-12 h-12 min-w-[48px] min-h-[48px] border border-sand rounded-md bg-cream hover:bg-beige text-taupe hover:text-gold transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <PremiumButton
              href={whatsappOrderUrl}
              target="_blank"
              variant="outline"
              size="md"
              className="w-full py-3.5 min-h-[44px] gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {isOutOfStock ? "Notify When Back in Stock" : "Order on WhatsApp"}
              </span>
            </PremiumButton>
          </div>

          {/* HIGHLIGHTS & TRUST BADGES */}
          <div className="pt-6 border-t border-sand/60 space-y-3 font-sans text-xs text-taupe/85">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#9A7432] flex-shrink-0" />
              <span>
                Estimated Dispatch &amp; Delivery:{" "}
                <strong className="text-taupe">4–7 business days across India</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#9A7432] flex-shrink-0" />
              <span>
                {freeShippingThreshold === 0
                  ? "Complimentary Pan-India shipping on all orders"
                  : `Free Pan-India shipping on orders above ₹${freeShippingThreshold.toLocaleString("en-IN")}`}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Banknote className="w-4 h-4 text-[#9A7432] flex-shrink-0" />
              <span>
                Cash on Delivery (COD) Available Nationwide{" "}
                {codCharge > 0 ? `(₹${codCharge} COD fee applies)` : "(Zero COD fee)"}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#9A7432] flex-shrink-0" />
              <span>
                48-hour exchange/resolution guarantee for damaged or wrong items
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#9A7432] flex-shrink-0" />
              <span>
                Quality Craftsmanship:{" "}
                <strong className="text-taupe">{product.fabric}</strong>
              </span>
            </div>
          </div>

          {/* LUXURY PRODUCT CARE & MODESTY ACCORDIONS */}
          <div className="border-t border-sand/60 divide-y divide-sand/60">
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion((prev) => (prev === "care" ? null : "care"))
                }
                aria-expanded={openAccordion === "care"}
                className="w-full py-3.5 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-taupe hover:text-gold transition-colors cursor-pointer"
              >
                <span>Fabric &amp; Care Instructions</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === "care" ? "rotate-180 text-gold" : ""
                  }`}
                />
              </button>
              {openAccordion === "care" && (
                <div className="pb-4 text-xs sm:text-sm text-taupe/75 leading-relaxed space-y-1.5">
                  <p>
                    Crafted in <strong className="text-taupe">{product.fabric}</strong> selected for breathable comfort and graceful modest drape.
                  </p>
                  <p>
                    Gentle cold hand-wash separately with mild liquid detergent or dry clean. Avoid wringing or harsh sunlight; light steam inside-out preserves stitching and finish.
                  </p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion((prev) => (prev === "fit" ? null : "fit"))
                }
                aria-expanded={openAccordion === "fit"}
                className="w-full py-3.5 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-taupe hover:text-gold transition-colors cursor-pointer"
              >
                <span>Modesty, Silhouette &amp; Length Tip</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === "fit" ? "rotate-180 text-gold" : ""
                  }`}
                />
              </button>
              {openAccordion === "fit" && (
                <div className="pb-4 text-xs sm:text-sm text-taupe/75 leading-relaxed space-y-2">
                  <p>
                    Designed with a modest, non-cling drape and full coverage suitable for everyday grace as well as special gatherings.
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide(true)}
                      className="text-xs font-medium text-taupe underline hover:text-gold transition-colors cursor-pointer"
                    >
                      Open Height-to-Abaya-Length Size Chart →
                    </button>
                    <Link
                      href="/size-guide"
                      className="text-xs font-medium text-[#9A7432] underline hover:text-taupe transition-colors"
                    >
                      Full Size &amp; Fabric Guide →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion((prev) => (prev === "shipping" ? null : "shipping"))
                }
                aria-expanded={openAccordion === "shipping"}
                className="w-full py-3.5 flex items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-taupe hover:text-gold transition-colors cursor-pointer"
              >
                <span>Packaging &amp; Delivery Policy</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === "shipping" ? "rotate-180 text-gold" : ""
                  }`}
                />
              </button>
              {openAccordion === "shipping" && (
                <div className="pb-4 text-xs sm:text-sm text-taupe/75 leading-relaxed">
                  Each piece is steamed, neatly folded in discreet boutique packaging, and confirmed on WhatsApp prior to dispatch with Pan-India courier tracking.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* REVIEWS SECTION */}
      <section id="reviews" className="mt-16 border-t border-sand pt-12 scroll-mt-24">
        <ProductReviews productId={product.id} productSlug={product.slug} />

        <div className="mt-8">
          <ReviewForm
            productId={product.id}
            productSlug={product.slug}
            productName={product.name}
          />
        </div>
      </section>

      {/* STICKY MOBILE ADD TO CART BAR */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-cream/95 backdrop-blur-md border-t border-sand p-3 shadow-2xl md:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
              <div className="flex items-center gap-2.5 min-w-0">
                {product.images?.[0] && !imageErrorMap[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    onError={() => handleImageError(0)}
                    className="w-10 h-12 object-cover rounded bg-sand flex-shrink-0 border border-sand"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-serif text-sm font-medium text-taupe truncate leading-tight">
                    {product.name}
                  </p>
                  <p className="text-[11px] text-taupe/70 truncate">
                    {selectedSize} • {selectedColor}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-taupe">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    {hasDiscount && product.mrp && (
                      <span className="text-[10px] text-taupe/60 line-through">
                        ₹{product.mrp.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {isOutOfStock ? (
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-taupe/85 text-cream px-4 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-gold transition-colors flex-shrink-0 min-h-[44px] flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Inquire</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="bg-taupe text-cream px-5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-gold transition-colors flex-shrink-0 min-h-[44px] flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
                >
                  Add to Cart
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIZE GUIDE MODAL */}
      <SizeGuideModal
        isOpen={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        category={product.category}
      />

      {/* FULLSCREEN IMAGE ZOOM LIGHTBOX */}
      {lightboxModal}
    </div>
  );
}
