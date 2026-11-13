"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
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
import { useCart } from "@/lib/cart-store";
import PremiumButton from "@/components/PremiumButton";
import SizeGuideModal from "@/components/SizeGuideModal";
import WishlistButton from "@/components/WishlistButton";
import ProductReviews from "./ProductReviews";
import ReviewForm from "./ReviewForm";
import {
  StoreSettings,
  defaultSettings,
  listenStoreSettings,
} from "@/lib/settings-firestore";

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const { addItem } = useCart();

  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [swiperInstance, setSwiperInstance] = useState<SwiperType | null>(null);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const galleryImages =
    product.images && product.images.length > 0
      ? product.images
      : [`/products/${product.slug}-1.jpg`];

  const handleThumbnailClick = (idx: number) => {
    setSelectedImageIndex(idx);
    if (swiperInstance) {
      if (galleryImages.length > 1) {
        swiperInstance.slideToLoop(idx);
      } else {
        swiperInstance.slideTo(idx);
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
        // Show sticky bar when main CTA is scrolled above viewport on mobile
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

  const hasDiscount = Boolean(product.mrp && product.mrp > product.price);
  const discountPercent =
    hasDiscount && product.mrp
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleImageError = (index: number) => {
    setImageErrorMap((prev) => ({ ...prev, [index]: true }));
  };

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size: selectedSize,
      color: selectedColor,
      qty: quantity,
    });
    toast.success(
      (t) => (
        <span className="flex items-center gap-2">
          <span>Added to cart!</span>
          <Link
            href="/cart"
            onClick={() => toast.dismiss(t.id)}
            className="text-xs bg-gold text-white font-medium px-2 py-0.5 rounded hover:bg-gold/90 transition ml-1 inline-block"
          >
            View Cart
          </Link>
        </span>
      ),
      {
        icon: "🛒",
        id: "cart",
      }
    );
  };

  const storeName = settings.storeName || BRAND.name;
  const waNumber = settings.whatsappNumber
    ? settings.whatsappNumber.replace(/[^0-9]/g, "")
    : BRAND.whatsapp;
  const orderMessage = `Hi ${storeName}! I would like to order:
• Product: ${product.name}
• Size: ${selectedSize || "Standard"}
• Color: ${selectedColor || "Standard"}
• Quantity: ${quantity}
• Total Price: ₹${(product.price * quantity).toLocaleString("en-IN")}

Please let me know how to proceed with payment and shipping.`;

  const whatsappOrderUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(orderMessage)}`;

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-start">
      {/* LEFT COLUMN: Image Gallery */}
      <div className="space-y-4">
        {/* Main Image Carousel (Swiper) */}
        <div className="w-full relative group">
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
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={`${product.name} - ${index + 1}`}
                      className="w-full h-full object-cover select-none"
                      onError={() => handleImageError(index)}
                    />
                  ) : (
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
                      <span className="text-xs text-taupe/50 mt-1">{product.fabric}</span>
                    </div>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Discount Badge */}
          {hasDiscount && (
            <div className="absolute top-3 right-3 z-10 pointer-events-none">
              <span className="rounded bg-white/90 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-sm">
                {discountPercent}% OFF
              </span>
            </div>
          )}

          {/* Custom Navigation Arrows (Hidden on mobile, visible on hover on desktop) */}
          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                className="swiper-button-prev-custom hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-cream/80 backdrop-blur-md rounded-full items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-0"
              >
                <ChevronLeft className="w-6 h-6 text-taupe" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                className="swiper-button-next-custom hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-cream/80 backdrop-blur-md rounded-full items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:opacity-0"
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
                  onClick={() => handleThumbnailClick(idx)}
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
          <span className="text-xs font-semibold uppercase tracking-widest text-gold block mb-2">
            {product.category}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-taupe tracking-tight leading-tight">
            {product.name}
          </h1>
          <p className="text-sm text-taupe/60 mt-1.5 font-sans">
            Fabric: <span className="font-medium text-taupe/80">{product.fabric}</span>
          </p>
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-3 pt-1 border-b border-sand/60 pb-5 flex-wrap">
          <span className="text-2xl sm:text-3xl font-bold text-taupe">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          {hasDiscount && product.mrp && (
            <span className="text-base sm:text-lg text-taupe/50 line-through">
              ₹{product.mrp.toLocaleString("en-IN")}
            </span>
          )}
          {hasDiscount && (
            <span className="text-xs sm:text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded">
              {discountPercent}% off
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-taupe/80 text-sm sm:text-base font-sans leading-relaxed">
          {product.description}
        </p>

        {/* SIZE SELECTION */}
        {product.sizes && product.sizes.length > 0 ? (
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-taupe">
                Size: <span className="text-gold capitalize">{selectedSize}</span>
              </label>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="text-xs text-taupe underline hover:text-gold cursor-pointer transition-colors p-1"
              >
                Size Guide
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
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
              <label className="text-xs font-semibold uppercase tracking-wider text-taupe">
                Size: <span className="text-gold capitalize">Free Size</span>
              </label>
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
            <label className="text-xs font-semibold uppercase tracking-wider text-taupe block mb-2.5">
              Color: <span className="text-gold capitalize">{selectedColor}</span>
            </label>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`min-w-[44px] min-h-[44px] px-4 py-2 text-sm font-medium rounded-md border transition-all flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? "bg-taupe text-cream border-taupe shadow-sm"
                        : "bg-cream text-taupe border-sand hover:border-gold hover:text-gold"
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* QUANTITY SECTION */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-taupe block mb-2.5">
            Quantity
          </label>
          <div className="flex items-center border border-sand rounded-md w-fit bg-cream shadow-2xs">
            <button
              type="button"
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              disabled={quantity <= 1}
              className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-taupe hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center text-sm font-semibold text-taupe select-none">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((prev) => Math.min(10, prev + 1))}
              disabled={quantity >= 10}
              className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center text-taupe hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div ref={mainCtaRef} className="pt-2 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <PremiumButton
              onClick={handleAddToCart}
              variant="primary"
              size="md"
              className="flex-1 py-3.5 min-h-[44px]"
            >
              Add to Cart
            </PremiumButton>

            <WishlistButton
              product={product}
              variant="icon"
              className="w-12 h-12 min-w-[48px] min-h-[48px] border border-sand rounded-md bg-cream hover:bg-beige flex-shrink-0"
            />
          </div>

          <PremiumButton
            href={whatsappOrderUrl}
            target="_blank"
            variant="outline"
            size="md"
            className="w-full py-3.5 min-h-[44px] gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Order on WhatsApp</span>
          </PremiumButton>
        </div>

        {/* HIGHLIGHTS & TRUST BADGES */}
        <div className="pt-6 border-t border-sand/60 space-y-3 font-sans text-xs text-taupe/80">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-gold flex-shrink-0" />
            <span>
              Premium Quality Fabric: <strong className="text-taupe">{product.fabric}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-gold flex-shrink-0" />
            <span>
              Free shipping on all orders across India above ₹{(settings?.freeShippingAbove || 1999).toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Banknote className="w-4 h-4 text-gold flex-shrink-0" />
            <span>Cash on Delivery (COD) Available Nationwide</span>
          </div>
        </div>
      </motion.div>
    </div>

    {/* REVIEWS SECTION */}
    <section className="mt-16 border-t border-sand pt-12">
      <ProductReviews 
        productId={product.id} 
        productSlug={product.slug} 
      />
      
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
          className="fixed bottom-0 left-0 right-0 z-40 bg-cream/95 backdrop-blur-md border-t border-sand p-3 shadow-2xl md:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="flex items-center gap-2.5 min-w-0">
              {product.images[0] && (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-10 h-12 object-cover rounded bg-sand flex-shrink-0 border border-sand"
                />
              )}
              <div className="min-w-0">
                <p className="font-serif text-sm font-medium text-taupe truncate leading-tight">
                  {product.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs font-bold text-taupe">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  {hasDiscount && product.mrp && (
                    <span className="text-[10px] text-taupe/50 line-through">
                      ₹{product.mrp.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="bg-taupe text-cream px-5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-gold transition-colors flex-shrink-0 min-h-[44px] flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
            >
              Add to Cart
            </button>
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
  </div>
  );
}
