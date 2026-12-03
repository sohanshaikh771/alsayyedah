import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

export interface DayRevenue {
  date: string; // YYYY-MM-DD (IST)
  displayDate: string; // e.g. "4 Nov"
  revenue: number;
}

export interface DashboardProduct {
  id: string;
  name?: string;
  price?: number;
  image?: string;
  images?: string[];
  category?: string;
  stock?: number;
  featured?: boolean;
  createdAt?: unknown;
  [key: string]: unknown;
}

export interface DashboardOrder {
  id: string;
  orderRef?: string;
  customerName?: string;
  total: number;
  status: string;
  createdAt: unknown;
  items?: Array<{
    productId?: string;
    name?: string;
    qty?: number;
    price?: number;
    image?: string;
  }>;
  address?: {
    fullName?: string;
  };
  [key: string]: unknown;
}

function getDateIST(d: Date): string {
  try {
    return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  } catch {
    return d.toISOString().split("T")[0];
  }
}

function getMillis(val: unknown): number {
  if (!val) return 0;
  const ts = val as { seconds?: number; toMillis?: () => number; toDate?: () => Date };
  if (typeof ts?.toMillis === "function") return ts.toMillis();
  if (typeof ts?.toDate === "function") return ts.toDate().getTime();
  if (typeof ts?.seconds === "number") return ts.seconds * 1000;
  const parsed = new Date(val as string | number).getTime();
  return isNaN(parsed) ? 0 : parsed;
}

export async function getRecentOrders(): Promise<DashboardOrder[]> {
  try {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(5));
    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as DocumentData),
    })) as DashboardOrder[];
  } catch (err) {
    console.warn("getRecentOrders query with orderBy failed, using fallback:", err);
    const snap = await getDocs(collection(db, "orders"));
    const items = snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as DocumentData),
    })) as DashboardOrder[];

    items.sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
    return items.slice(0, 5);
  }
}

export async function getLast7DaysRevenue(): Promise<DayRevenue[]> {
  const buildEmptyDays = (): DayRevenue[] =>
    Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
      return {
        date: getDateIST(date),
        displayDate: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          timeZone: "Asia/Kolkata",
        }),
        revenue: 0,
      };
    });

  const last7Days = buildEmptyDays();
  const snap = await getDocs(collection(db, "orders"));

  snap.docs.forEach((docSnap) => {
    const order = docSnap.data() as DocumentData;
    const status = String(order.status || "").toUpperCase();
    if (status === "CANCELLED" || !order.createdAt) return;

    const ms = getMillis(order.createdAt);
    if (!ms) return;

    const dateStr = getDateIST(new Date(ms));
    const dayObj = last7Days.find((d) => d.date === dateStr);

    if (dayObj) {
      const totalNum =
        typeof order.total === "number" ? order.total : Number(order.total) || 0;
      dayObj.revenue += totalNum;
    }
  });

  return last7Days;
}

export async function getTopProducts(): Promise<DashboardProduct[]> {
  try {
    const snap = await getDocs(collection(db, "products"));
    const all = snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as DocumentData),
    })) as DashboardProduct[];

    all.sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1;
      }
      return getMillis(b.createdAt) - getMillis(a.createdAt);
    });

    return all.slice(0, 3);
  } catch (err) {
    console.warn("getTopProducts failed:", err);
    return [];
  }
}
