"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Package,
  IndianRupee,
  Users,
  Loader2,
  TrendingUp,
  TrendingDown,
  Plus,
  Tag,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  Image as ImageIcon,
  Star,
  Settings,
  FileText,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import { formatOrderCode } from "@/lib/orders-firestore";
import { getDashboardStats, DashboardStats } from "@/lib/admin-stats";
import {
  getRecentOrders,
  getLast7DaysRevenue,
  getTopProducts,
  DayRevenue,
  DashboardOrder,
  DashboardProduct,
} from "@/lib/dashboard-data";

function formatOrderDate(createdAt: unknown): string {
  if (!createdAt) return "Recent";
  let date: Date | null = null;

  const ts = createdAt as { toDate?: () => Date; seconds?: number } | null;
  if (typeof ts === "object" && ts !== null) {
    if (typeof ts.toDate === "function") {
      date = ts.toDate();
    } else if (typeof ts.seconds === "number") {
      date = new Date(ts.seconds * 1000);
    }
  } else if (createdAt instanceof Date) {
    date = createdAt;
  } else if (typeof createdAt === "string" || typeof createdAt === "number") {
    date = new Date(createdAt);
  }

  if (!date || isNaN(date.getTime())) return "Recent";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadgeClass(status?: string): string {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "CONFIRMED":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "SHIPPED":
      return "bg-purple-100 text-purple-800 border-purple-300";
    case "DELIVERED":
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
    case "CANCELLED":
      return "bg-rose-100 text-rose-800 border-rose-300";
    default:
      return "bg-beige text-taupe border-sand";
  }
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: DayRevenue;
  }>;
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-cream border border-sand rounded-xl shadow-lg p-3 text-xs space-y-1">
        <p className="font-serif font-semibold text-taupe text-sm">
          {data.displayDate}
        </p>
        <p className="text-gold font-bold text-base">
          ₹{Number(data.revenue || 0).toLocaleString("en-IN")}
        </p>
      </div>
    );
  }
  return null;
}

function formatPeriodTrend(
  current: number,
  previous: number,
  emptyLabel: string
): { label: string; isPositive: boolean } {
  if (previous <= 0 && current <= 0) {
    return { label: emptyLabel, isPositive: true };
  }
  if (previous <= 0 && current > 0) {
    return { label: `${current} in last 7d`, isPositive: true };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  return {
    label: `${pct >= 0 ? "↑" : "↓"} ${Math.abs(pct)}% vs prev 7d`,
    isPositive: pct >= 0,
  };
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<DashboardOrder[]>([]);
  const [chartData, setChartData] = useState<DayRevenue[]>([]);
  const [topProducts, setTopProducts] = useState<DashboardProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setLoadError(null);

      // Fetch stats, recent orders, 7-day revenue, and top products concurrently
      const [statsData, ordersData, revenueData, productsData] = await Promise.all([
        getDashboardStats(),
        getRecentOrders(),
        getLast7DaysRevenue(),
        getTopProducts(),
      ]);

      setStats(statsData);
      setRecentOrders(ordersData);
      setChartData(revenueData);
      setTopProducts(productsData);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setLoadError("Could not load live analytics right now. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const welcomeSubtitle = user?.displayName
    ? `Welcome back, ${user.displayName}`
    : "Welcome to your store";

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="font-serif text-3xl text-taupe tracking-tight">Dashboard</h1>
          <p className="text-sm text-taupe/70 mt-1">{welcomeSubtitle}</p>
        </div>

        <div className="bg-cream border border-sand rounded-xl p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <Loader2 className="w-8 h-8 text-gold animate-spin mb-4" />
          <p className="text-taupe font-medium">Loading live store data...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="font-serif text-3xl text-taupe tracking-tight">Dashboard</h1>
          <p className="text-sm text-taupe/70 mt-1">{welcomeSubtitle}</p>
        </div>
        <div className="bg-cream border border-red-200 rounded-xl p-10 text-center space-y-4">
          <p className="text-sm text-red-700 font-medium">{loadError}</p>
          <button
            type="button"
            onClick={loadDashboardData}
            className="px-5 py-2.5 bg-taupe text-cream rounded-md text-sm font-medium hover:bg-gold transition cursor-pointer"
          >
            Retry Loading Analytics
          </button>
        </div>
      </div>
    );
  }

  const orderTrend = formatPeriodTrend(
    stats?.ordersLast7Days ?? 0,
    stats?.ordersPrev7Days ?? 0,
    "No orders in last 7d"
  );
  const revenueTrend = formatPeriodTrend(
    stats?.revenueLast7Days ?? 0,
    stats?.revenuePrev7Days ?? 0,
    "₹0 in last 7d"
  );

  const statCards = [
    {
      title: "Total Orders",
      value: (stats?.totalOrders ?? 0).toString(),
      subtext: `Pending: ${stats?.pendingOrders ?? 0}`,
      trend: orderTrend.label,
      isPositive: orderTrend.isPositive,
      icon: ShoppingCart,
    },
    {
      title: "Products",
      value: (stats?.totalProducts ?? 0).toString(),
      subtext: "Live catalog items",
      trend:
        (stats?.lowStockProducts ?? 0) > 0
          ? `${stats?.lowStockProducts} low/out of stock`
          : "All stock healthy",
      isPositive: (stats?.lowStockProducts ?? 0) === 0,
      icon: Package,
    },
    {
      title: "Revenue",
      value: `₹${(stats?.revenue ?? 0).toLocaleString("en-IN")}`,
      subtext: "Active order value (excl. cancelled)",
      trend: revenueTrend.label,
      isPositive: revenueTrend.isPositive,
      icon: IndianRupee,
    },
    {
      title: "Customers",
      value: (stats?.totalCustomers ?? 0).toString(),
      subtext: "Registered accounts",
      trend:
        (stats?.customersLast7Days ?? 0) > 0
          ? `+${stats?.customersLast7Days} joined last 7d`
          : "Steady user base",
      isPositive: true,
      icon: Users,
    },
  ];

  const hasSalesData =
    chartData.some((d) => d.revenue > 0) || recentOrders.length > 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header with Welcome message */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-taupe tracking-tight">Dashboard</h1>
          <p className="text-sm text-taupe/70 mt-1">{welcomeSubtitle}</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start sm:self-auto bg-cream border border-sand px-3.5 py-1.5 rounded-full text-xs font-medium text-taupe shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Store Online & Synchronized
        </div>
      </div>

      {/* 1. TOP STAT CARDS (4 cards in a row, stack on mobile) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="bg-cream border border-sand rounded-xl p-6 hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
            >
              {/* Subtle large background icon */}
              <Icon
                className="absolute -right-3 -bottom-3 w-28 h-28 text-sand/25 pointer-events-none select-none transition-transform duration-300 group-hover:scale-110"
                aria-hidden="true"
              />

              <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-taupe/70">
                    {stat.title}
                  </span>
                  <div className="w-10 h-10 rounded-lg bg-beige border border-sand/60 flex items-center justify-center text-gold shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <p className="font-serif text-2xl sm:text-3xl text-taupe font-semibold tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs text-taupe/70 mt-1">{stat.subtext}</p>
                </div>

                {/* Trend indicator */}
                <div className="pt-1">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                      stat.isPositive
                        ? "text-emerald-700 bg-emerald-50 border-emerald-200/70"
                        : "text-rose-700 bg-rose-50 border-rose-200/70"
                    }`}
                  >
                    {stat.isPositive ? (
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-rose-600" />
                    )}
                    {stat.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. QUICK ACTIONS BAR (2x2 grid on mobile, flex on desktop) */}
      <div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
          <Link
            href="/admin/products/new"
            className="flex items-center justify-center sm:justify-start gap-2 bg-beige hover:bg-sand text-taupe px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-sand/50 shadow-xs"
          >
            <Plus className="w-4 h-4 text-gold shrink-0" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center justify-center sm:justify-start gap-2 bg-beige hover:bg-sand text-taupe px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-sand/50 shadow-xs"
          >
            <ShoppingCart className="w-4 h-4 text-gold shrink-0" />
            View Orders
          </Link>
          <Link
            href="/admin/coupons"
            className="flex items-center justify-center sm:justify-start gap-2 bg-beige hover:bg-sand text-taupe px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-sand/50 shadow-xs"
          >
            <Tag className="w-4 h-4 text-gold shrink-0" />
            Create Coupon
          </Link>
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center sm:justify-start gap-2 bg-beige hover:bg-sand text-taupe px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-sand/50 shadow-xs"
          >
            <ExternalLink className="w-4 h-4 text-gold shrink-0" />
            View Site
          </Link>
        </div>
      </div>

      {/* 2-COLUMN MAIN LAYOUT (stacked on mobile, 2/1 cols on lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (lg:col-span-2): Chart + Recent Orders */}
        <div className="lg:col-span-2 space-y-6">
          {/* 3. MAIN CHART SECTION */}
          <div className="bg-cream border border-sand rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-sand/60 gap-2 mb-6">
              <div>
                <h2 className="font-serif text-xl text-taupe font-semibold">
                  Revenue Overview
                </h2>
                <p className="text-xs text-taupe/70 mt-0.5">
                  Daily revenue trajectory over the last 7 days
                </p>
              </div>
              <span className="text-xs font-medium text-gold bg-gold/10 px-2.5 py-1 rounded-md self-start sm:self-auto border border-gold/20">
                Last 7 Days
              </span>
            </div>

            {!hasSalesData ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-beige/40 rounded-xl border border-dashed border-sand">
                <div className="w-12 h-12 rounded-full bg-sand/40 flex items-center justify-center mb-3 text-taupe/60">
                  <IndianRupee className="w-6 h-6 text-gold" />
                </div>
                <p className="font-serif text-lg text-taupe font-medium">
                  No sales data yet
                </p>
                <p className="text-xs text-taupe/60 mt-1 max-w-sm">
                  Once customers place orders on your store, daily revenue will automatically be graphed here.
                </p>
              </div>
            ) : mounted ? (
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="goldRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C9A96E" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#C9A96E" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E8DCC8" vertical={false} />
                    <XAxis
                      dataKey="displayDate"
                      stroke="#6B5B4E"
                      opacity={0.7}
                      fontSize={12}
                      tickLine={false}
                      axisLine={{ stroke: "#E8DCC8" }}
                    />
                    <YAxis
                      stroke="#6B5B4E"
                      opacity={0.7}
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val: number) =>
                        val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val}`
                      }
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#C9A96E"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#goldRevenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-gold animate-spin" />
              </div>
            )}
          </div>

          {/* 4. RECENT ORDERS SECTION */}
          <div className="bg-cream border border-sand rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300">
            <div className="p-6 border-b border-sand/60 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-xl text-taupe font-semibold">
                  Recent Orders
                </h2>
                <p className="text-xs text-taupe/70 mt-0.5">
                  Latest customer purchases and current statuses
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold hover:text-taupe transition-colors"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-beige border border-sand flex items-center justify-center text-taupe/60">
                  <ShoppingCart className="w-6 h-6 text-gold" />
                </div>
                <p className="font-serif text-base text-taupe font-medium max-w-md">
                  No orders yet. Share your website to get your first order!
                </p>
                <Link
                  href="/"
                  target="_blank"
                  className="inline-flex items-center gap-2 text-xs font-medium text-taupe bg-beige hover:bg-sand px-3.5 py-1.5 rounded-lg transition-colors border border-sand/60 shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-gold" />
                  Visit Storefront
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-beige/60 border-b border-sand/60 text-[11px] uppercase tracking-wider text-taupe/70 font-semibold">
                      <th className="py-3 px-5">Order ID</th>
                      <th className="py-3 px-5">Customer</th>
                      <th className="py-3 px-5">Date</th>
                      <th className="py-3 px-5">Amount</th>
                      <th className="py-3 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand/40">
                    {recentOrders.map((order) => {
                      const orderCode = formatOrderCode(order);
                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-beige/30 transition-colors"
                        >
                          <td className="py-3.5 px-5 font-mono text-xs font-semibold text-taupe">
                            <Link
                              href={`/admin/orders?q=${encodeURIComponent(orderCode)}`}
                              className="hover:text-gold underline-offset-2 hover:underline"
                            >
                              #{orderCode}
                            </Link>
                          </td>
                          <td className="py-3.5 px-5 text-taupe font-medium">
                            {order.customerName ||
                              order.address?.fullName ||
                              "Guest Customer"}
                          </td>
                          <td className="py-3.5 px-5 text-taupe/70 text-xs whitespace-nowrap">
                            {formatOrderDate(order.createdAt)}
                          </td>
                          <td className="py-3.5 px-5 font-serif font-semibold text-taupe">
                            ₹{(Number(order.total) || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                                order.status
                              )}`}
                            >
                              {order.status || "PENDING"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (lg:col-span-1): Top Products + Quick Links */}
        <div className="lg:col-span-1 space-y-6">
          {/* 5. TOP PRODUCTS SECTION */}
          <div className="bg-cream border border-sand rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center justify-between pb-4 border-b border-sand/60 mb-5">
              <div>
                <h2 className="font-serif text-lg text-taupe font-semibold">
                  Top Products
                </h2>
                <p className="text-xs text-taupe/70 mt-0.5">
                  Featured & newest additions
                </p>
              </div>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-gold hover:text-taupe transition-colors inline-flex items-center gap-0.5"
              >
                View all
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {topProducts.length === 0 ? (
              <div className="py-8 text-center text-taupe/60 text-xs">
                <Package className="w-8 h-8 text-sand mx-auto mb-2" />
                No products found in catalog yet.
              </div>
            ) : (
              <div className="space-y-4">
                {topProducts.map((product) => {
                  const imageSrc =
                    product.image ||
                    (Array.isArray(product.images) && product.images[0]) ||
                    "";

                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3.5 p-2.5 rounded-xl bg-beige/40 border border-sand/50 hover:bg-beige/70 transition-colors"
                    >
                      {/* Thumbnail (w-12 h-16 object-cover rounded) */}
                      <div className="w-12 h-16 rounded overflow-hidden bg-sand/30 border border-sand/60 shrink-0 flex items-center justify-center">
                        {imageSrc ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={imageSrc}
                            alt={product.name || "Product"}
                            className="w-12 h-16 object-cover rounded"
                          />
                        ) : (
                          <span className="font-serif font-bold text-taupe/60 text-base">
                            {product.name
                              ? product.name.charAt(0).toUpperCase()
                              : "P"}
                          </span>
                        )}
                      </div>

                      {/* Details: Name (font-medium) & Price */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-taupe truncate">
                          {product.name || "Unnamed Product"}
                        </h3>
                        <p className="text-xs font-serif text-gold font-semibold mt-1">
                          ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6. QUICK LINKS SECTION */}
          <div className="bg-cream border border-sand rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <h2 className="font-serif text-lg text-taupe font-semibold pb-3 border-b border-sand/60 mb-4">
              Quick Links
            </h2>

            <div className="space-y-2">
              {[
                {
                  label: "Product Categories",
                  href: "/admin/categories",
                  icon: FolderOpen,
                  desc: "Organize collections",
                },
                {
                  label: "Hero & Promo Banners",
                  href: "/admin/banners",
                  icon: ImageIcon,
                  desc: "Homepage visual banners",
                },
                {
                  label: "Customer Reviews",
                  href: "/admin/reviews",
                  icon: Star,
                  desc: "Moderation & feedback",
                },
                {
                  label: "Store Settings",
                  href: "/admin/settings",
                  icon: Settings,
                  desc: "Shipping & contacts",
                },
                {
                  label: "Content & Policies",
                  href: "/admin/content",
                  icon: FileText,
                  desc: "Pages & legal text",
                },
              ].map((linkItem) => {
                const ItemIcon = linkItem.icon;
                return (
                  <Link
                    key={linkItem.href}
                    href={linkItem.href}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-beige/70 transition-colors group border border-transparent hover:border-sand/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-beige border border-sand/60 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-cream transition-colors">
                        <ItemIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-taupe group-hover:text-gold transition-colors">
                          {linkItem.label}
                        </p>
                        <p className="text-[11px] text-taupe/60">{linkItem.desc}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-taupe/40 group-hover:text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
