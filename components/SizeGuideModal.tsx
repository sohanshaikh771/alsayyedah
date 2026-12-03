"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ruler } from "lucide-react";

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: string;
}

const ABAYA_SIZE_ROWS = [
  { size: "S", bustIn: 36, lengthIn: 54, sleeveIn: 22 },
  { size: "M", bustIn: 38, lengthIn: 56, sleeveIn: 22 },
  { size: "L", bustIn: 40, lengthIn: 58, sleeveIn: 23 },
  { size: "XL", bustIn: 42, lengthIn: 60, sleeveIn: 23 },
  { size: "XXL", bustIn: 44, lengthIn: 62, sleeveIn: 24 },
];

const HEIGHT_LENGTH_GUIDE = [
  { height: "4'11\" – 5'1\" (150–155 cm)", abayaLengthIn: 52, fit: "Ankle-grazing modest length" },
  { height: "5'2\" – 5'4\" (157–163 cm)", abayaLengthIn: 54, fit: "Standard everyday drape (Size S)" },
  { height: "5'5\" – 5'6\" (165–168 cm)", abayaLengthIn: 56, fit: "Balanced floor-skimming fit (Size M)" },
  { height: "5'7\" – 5'8\" (170–173 cm)", abayaLengthIn: 58, fit: "Graceful tall coverage (Size L)" },
  { height: "5'9\" & above (175+ cm)", abayaLengthIn: 60, fit: "Full-length or heels pairing (XL/XXL)" },
];

function formatMeasurement(inches: number, unit: "in" | "cm"): string {
  if (unit === "cm") return `${Math.round(inches * 2.54)}`;
  return `${inches}`;
}

export default function SizeGuideModal({
  isOpen,
  onClose,
  category = "abaya",
}: SizeGuideModalProps) {
  const normalizedCategory = category ? category.toLowerCase() : "abaya";

  const getInitialTab = (cat: string): "abaya" | "hijab" | "niqab" => {
    if (cat.includes("hijab")) return "hijab";
    if (cat.includes("niqab")) return "niqab";
    return "abaya";
  };

  const [activeTab, setActiveTab] = useState<"abaya" | "hijab" | "niqab">(
    getInitialTab(normalizedCategory)
  );
  const [unit, setUnit] = useState<"in" | "cm">("in");

  useEffect(() => {
    setActiveTab(getInitialTab(normalizedCategory));
  }, [normalizedCategory]);

  // Handle ESC key and scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
        >
          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            aria-hidden="true"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-cream rounded-lg p-6 border border-sand shadow-2xl text-taupe"
          >
            {/* Header row */}
            <div className="flex items-center justify-between pb-4 border-b border-sand/60">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-[#9A7432]" />
                <h2
                  id="size-guide-title"
                  className="font-serif text-2xl font-medium text-taupe"
                >
                  Size &amp; Length Guide
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded text-taupe hover:bg-beige hover:text-gold transition-colors cursor-pointer"
                aria-label="Close size guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Intro & Unit Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 mb-5">
              <p className="text-sm text-taupe/75 leading-relaxed">
                Find your modest fit. Measure over light clothing for best comfort.
              </p>

              {activeTab === "abaya" && (
                <div
                  role="group"
                  aria-label="Measurement units"
                  className="inline-flex rounded-md border border-sand bg-beige p-0.5 self-start sm:self-auto shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setUnit("in")}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      unit === "in"
                        ? "bg-taupe text-cream"
                        : "text-taupe/70 hover:text-taupe"
                    }`}
                  >
                    Inches
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnit("cm")}
                    className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      unit === "cm"
                        ? "bg-taupe text-cream"
                        : "text-taupe/70 hover:text-taupe"
                    }`}
                  >
                    CM
                  </button>
                </div>
              )}
            </div>

            {/* Category Navigation Tabs */}
            <div className="flex border-b border-sand mb-6">
              <button
                type="button"
                onClick={() => setActiveTab("abaya")}
                className={`pb-2.5 px-4 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === "abaya"
                    ? "border-taupe text-taupe"
                    : "border-transparent text-taupe/60 hover:text-taupe"
                }`}
              >
                Abaya &amp; Burkha
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("hijab")}
                className={`pb-2.5 px-4 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === "hijab"
                    ? "border-taupe text-taupe"
                    : "border-transparent text-taupe/60 hover:text-taupe"
                }`}
              >
                Hijab
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("niqab")}
                className={`pb-2.5 px-4 text-xs font-semibold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                  activeTab === "niqab"
                    ? "border-taupe text-taupe"
                    : "border-transparent text-taupe/60 hover:text-taupe"
                }`}
              >
                Niqab
              </button>
            </div>

            {/* 1. Size Table + Height Guide for ABAYA & BURKHA */}
            {activeTab === "abaya" && (
              <div className="space-y-6">
                <div className="overflow-x-auto rounded-md border border-sand shadow-2xs">
                  <table className="w-full text-left text-sm text-taupe">
                    <thead className="bg-sand text-xs uppercase tracking-wider font-semibold">
                      <tr>
                        <th className="py-3 px-4">Size</th>
                        <th className="py-3 px-4">Bust ({unit})</th>
                        <th className="py-3 px-4">Length ({unit})</th>
                        <th className="py-3 px-4">Sleeve ({unit})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/60">
                      {ABAYA_SIZE_ROWS.map((row, idx) => (
                        <tr
                          key={row.size}
                          className={idx % 2 === 0 ? "bg-cream" : "bg-beige"}
                        >
                          <td className="py-3 px-4 font-semibold text-taupe">
                            {row.size}
                          </td>
                          <td className="py-3 px-4">
                            {formatMeasurement(row.bustIn, unit)}
                          </td>
                          <td className="py-3 px-4">
                            {formatMeasurement(row.lengthIn, unit)}
                          </td>
                          <td className="py-3 px-4">
                            {formatMeasurement(row.sleeveIn, unit)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-beige/70">
                        <td className="py-3 px-4 font-semibold text-taupe">
                          Free / Standard
                        </td>
                        <td colSpan={3} className="py-3 px-4 text-xs text-taupe/80">
                          Relaxed butterfly / kimono drape — comfortably fits bust 36–46{unit === "cm" ? " in (91–117 cm)" : "\""}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Height-to-Abaya-Length Recommendation Chart */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-taupe mb-2.5">
                    Abaya Length by Height
                  </h3>
                  <div className="overflow-x-auto rounded-md border border-sand">
                    <table className="w-full text-left text-xs sm:text-sm text-taupe">
                      <thead className="bg-beige text-[11px] uppercase tracking-wider font-semibold border-b border-sand">
                        <tr>
                          <th className="py-2.5 px-3.5">Your Height</th>
                          <th className="py-2.5 px-3.5">
                            Recommended Length ({unit})
                          </th>
                          <th className="py-2.5 px-3.5 hidden sm:table-cell">
                            Expected Drape
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand/50">
                        {HEIGHT_LENGTH_GUIDE.map((row, idx) => (
                          <tr
                            key={row.height}
                            className={idx % 2 === 0 ? "bg-cream" : "bg-beige/40"}
                          >
                            <td className="py-2.5 px-3.5 font-medium text-taupe">
                              {row.height}
                            </td>
                            <td className="py-2.5 px-3.5 font-semibold text-[#9A7432]">
                              {formatMeasurement(row.abayaLengthIn, unit)} {unit}
                            </td>
                            <td className="py-2.5 px-3.5 text-xs text-taupe/75 hidden sm:table-cell">
                              {row.fit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Size Table for HIJAB */}
            {activeTab === "hijab" && (
              <div className="rounded-md border border-sand bg-beige/60 p-6 text-center">
                <span className="font-serif text-lg font-medium text-taupe block mb-1">
                  Free Size
                </span>
                <p className="text-sm font-medium text-taupe">
                  70 x 28 inches (approx. 178 x 71 cm)
                </p>
                <p className="text-xs text-taupe/75 mt-2 max-w-sm mx-auto">
                  Generous, flowy length tailored for elegant draping, full chest coverage, and effortless styling variations.
                </p>
              </div>
            )}

            {/* 3. Size Table for NIQAB */}
            {activeTab === "niqab" && (
              <div className="rounded-md border border-sand bg-beige/60 p-6 text-center">
                <span className="font-serif text-lg font-medium text-taupe block mb-1">
                  Free Size
                </span>
                <p className="text-sm font-medium text-taupe">
                  Adjustable straps, one size fits all
                </p>
                <p className="text-xs text-taupe/75 mt-2 max-w-sm mx-auto">
                  Equipped with soft tie-back ribbons designed for a secure, custom, and breathable all-day fit.
                </p>
              </div>
            )}

            {/* HOW TO MEASURE SECTION */}
            <div className="mt-6 pt-5 border-t border-sand/60">
              <h3 className="text-sm font-medium text-taupe mb-3">
                How to Measure
              </h3>
              <ul className="text-sm text-taupe/75 space-y-2 list-disc list-inside">
                <li>
                  <strong className="text-taupe">Bust:</strong> Measure loosely around the fullest part of your chest
                </li>
                <li>
                  <strong className="text-taupe">Length:</strong> Measure straight down from top shoulder seam to desired hem with everyday footwear
                </li>
                <li>
                  <strong className="text-taupe">Sleeve:</strong> Measure from shoulder seam to wrist bone
                </li>
              </ul>
            </div>

            {/* TIP NOTE BOX */}
            <div className="mt-6 bg-beige rounded-md p-4 border border-sand/50">
              <p className="text-xs text-taupe leading-relaxed">
                <strong className="font-semibold text-[#9A7432]">Tip:</strong>{" "}
                Prefer wearing heels or extra-modest floor length? Choose one length size up or ask us on WhatsApp for custom height guidance.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
