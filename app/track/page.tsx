"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import {
  Package,
  Search,
  ArrowRight,
  MessageCircle,
  Loader2,
  LogIn,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { Order, formatOrderCode } from "@/lib/orders-firestore";
import {
  defaultSettings,
  listenStoreSettings,
  StoreSettings,
} from "@/lib/settings-firestore";

function getMillis(ts: unknown): number {
  if (!ts) return 0;
  const obj = ts as { toMillis?: () => number; seconds?: number } | null;
  if (obj && typeof obj.toMillis === "function") return obj.toMillis();
  if (obj && typeof obj.seconds === "number") return obj.seconds * 1000;
  if (ts instanceof Date) return ts.getTime();
  return new Date(String(ts)).getTime() || 0;
}

export default function TrackOrderPage() {
  const [orderInput, setOrderInput] = useState("");
  const [error, setError] = useState("");
  const [searching, setSearching] = useState(false);
  const [guestPromptId, setGuestPromptId] = useState<string | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    const unsub = listenStoreSettings((data) => setSettings(data));
    if (typeof window !== "undefined") {
      const prefilled = new URLSearchParams(window.location.search).get("order");
      if (prefilled) setOrderInput(prefilled);
    }
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setRecentOrders([]);
      return;
    }

    let cancelled = false;
    setLoadingRecent(true);

    getDocs(query(collection(db, "orders"), where("userId", "==", user.uid)))
      .then((snap) => {
        if (cancelled) return;
        const list: Order[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, "id">),
        }));
        list.sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
        setRecentOrders(list);
      })
      .catch((err) => {
        console.error("Failed to load recent orders for tracking:", err);
      })
      .finally(() => {
        if (!cancelled) setLoadingRecent(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const waNumber = (settings.whatsappNumber || "919925837795").replace(/[^0-9]/g, "");
  const storeName = settings.storeName || "ALSayyedah";

  const buildWhatsAppTrackUrl = (refText: string) => {
    const cleanText = refText.trim();
    const message = cleanText
      ? `Hi ${storeName}! I'd like to check the status of my order (${cleanText}).`
      : `Hi ${storeName}! I'd like to check the status of my recent order.`;
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = orderInput.trim();
    const cleanAlpha = trimmed.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    const cleanShort = cleanAlpha.replace(/^ALS/, "");

    if (!cleanShort) {
      setError("Please enter a valid Order ID or reference");
      return;
    }

    setError("");
    setGuestPromptId(null);

    if (authLoading) {
      return;
    }

    if (!user) {
      setGuestPromptId(trimmed);
      return;
    }

    setSearching(true);
    try {
      let pool = recentOrders;
      if (pool.length === 0) {
        const snap = await getDocs(
          query(collection(db, "orders"), where("userId", "==", user.uid))
        );
        pool = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, "id">),
        }));
        pool.sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
        setRecentOrders(pool);
      }

      const matched = pool.find((o) => {
        const idUpper = o.id.toUpperCase();
        const refAlpha = (o.orderRef || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
        const refShort = refAlpha.replace(/^ALS/, "");
        const idShort = idUpper.slice(-6);

        return (
          idUpper === trimmed.toUpperCase() ||
          idUpper === cleanAlpha ||
          idShort === cleanShort ||
          (cleanShort.length >= 4 && idUpper.endsWith(cleanShort)) ||
          (refAlpha !== "" && (refAlpha === cleanAlpha || refShort === cleanShort))
        );
      });

      if (matched) {
        router.push(`/account/orders/${matched.id}`);
        return;
      }

      setError(
        `We couldn't find "${trimmed}" in your signed-in orders. If you checked out as a guest, check status on WhatsApp below.`
      );
    } catch (err) {
      console.error("Order lookup error:", err);
      setError("Could not search orders right now. Please try again or use WhatsApp.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream text-taupe">
      <Navbar />

      <main className="flex-1 max-w-xl mx-auto px-4 py-10 sm:py-20 w-full text-center">
        <div className="w-14 h-14 rounded-full bg-sand/40 border border-sand/70 flex items-center justify-center mx-auto mb-6">
          <Package className="w-7 h-7 text-gold" />
        </div>

        <span className="text-gold text-xs tracking-[0.3em] uppercase font-semibold block font-sans">
          Order Tracking
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl text-taupe mt-2">
          Track Your Order
        </h1>

        <p className="text-taupe/70 font-sans text-sm sm:text-base mt-3 max-w-md mx-auto leading-relaxed">
          Enter your Order ID or reference (e.g. ALS-M4K9XYZ) from your confirmation message to check live delivery status.
        </p>

        <form onSubmit={handleTrack} className="mt-8 space-y-4 text-left">
          <div>
            <label
              htmlFor="orderId"
              className="block text-xs font-semibold uppercase tracking-wider text-taupe/70 mb-2"
            >
              Order ID or Reference
            </label>
            <div className="relative">
              <input
                id="orderId"
                type="text"
                value={orderInput}
                onChange={(e) => {
                  setOrderInput(e.target.value);
                  setError("");
                  setGuestPromptId(null);
                }}
                placeholder="e.g. #ALS7A8B9C or ALS-M4K9XYZ"
                className="w-full bg-beige border border-sand rounded-md px-4 py-3 text-base sm:text-sm text-taupe focus:outline-none focus:border-gold transition-colors font-sans pl-11 min-h-[48px]"
              />
              <Search className="w-5 h-5 text-taupe/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            {error && (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-red-600">{error}</p>
                <a
                  href={buildWhatsAppTrackUrl(orderInput)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe hover:text-gold underline underline-offset-4 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Ask for update on WhatsApp</span>
                </a>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={searching || authLoading}
            className="w-full bg-taupe text-cream py-3.5 px-6 rounded-md font-medium text-sm hover:bg-gold transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer min-h-[48px] disabled:opacity-60"
          >
            {authLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking session...</span>
              </>
            ) : searching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Finding Order...</span>
              </>
            ) : (
              <>
                <span>Track Order</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Guest Order Verification Options */}
        {guestPromptId && !authLoading && !user && (
          <div className="mt-6 bg-beige border border-sand rounded-xl p-5 text-left space-y-4">
            <div>
              <h2 className="font-serif text-lg text-taupe font-medium">
                Track Guest Order ({guestPromptId})
              </h2>
              <p className="text-xs text-taupe/75 mt-1 leading-relaxed">
                For privacy, live order dashboards require signing in with the account used at checkout. Guest buyers can get instant courier status directly via WhatsApp.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={buildWhatsAppTrackUrl(guestPromptId)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 bg-taupe text-cream px-4 py-2.5 rounded-md text-xs font-medium hover:bg-gold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Check Status on WhatsApp</span>
              </a>
              <Link
                href={`/login?redirect=${encodeURIComponent(`/track?order=${guestPromptId}`)}`}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 border border-taupe text-taupe px-4 py-2.5 rounded-md text-xs font-medium hover:bg-taupe hover:text-cream transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In to View</span>
              </Link>
            </div>
          </div>
        )}

        {/* Signed-in User Recent Orders Quick Access */}
        {user && (
          <div className="mt-10 pt-8 border-t border-sand/50 text-left">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-lg text-taupe font-medium">
                Your Recent Orders
              </h2>
              <Link
                href="/account?tab=orders"
                className="text-xs font-medium text-taupe/70 hover:text-gold transition-colors underline underline-offset-4"
              >
                View all orders
              </Link>
            </div>

            {loadingRecent ? (
              <div className="py-4 flex items-center justify-center text-xs text-taupe/60 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-gold" />
                <span>Loading your orders...</span>
              </div>
            ) : recentOrders.length === 0 ? (
              <p className="text-xs text-taupe/65 py-2">
                No orders placed under this account yet. Need help with a WhatsApp order?{" "}
                <a
                  href={buildWhatsAppTrackUrl(orderInput)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-taupe underline hover:text-gold"
                >
                  Chat with us
                </a>
                .
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentOrders.slice(0, 3).map((order) => (
                  <Link
                    key={order.id}
                    href={`/account/orders/${order.id}`}
                    className="flex items-center justify-between gap-3 bg-beige/70 hover:bg-beige border border-sand rounded-lg px-4 py-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-taupe">
                        Order #{formatOrderCode(order)}
                      </p>
                      <p className="text-xs text-taupe/65 truncate">
                        {order.items?.length || 0} item(s) • ₹
                        {Number(order.total || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cream border border-sand text-taupe">
                        {order.status || "PENDING"}
                      </span>
                      <ArrowRight className="w-4 h-4 text-taupe/50" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
