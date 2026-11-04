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
  date: string; // YYYY-MM-DD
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

    items.sort((a, b) => {
      const getTime = (val: unknown): number => {
        if (!val) return 0;
        const ts = val as { seconds?: number; toDate?: () => Date };
        if (ts.seconds) return ts.seconds * 1000;
        if (typeof ts.toDate === "function") return ts.toDate().getTime();
        return new Date(val as string | number).getTime() || 0;
      };
      return getTime(b.createdAt) - getTime(a.createdAt);
    });

    return items.slice(0, 5);
  }
}

export async function getLast7DaysRevenue(): Promise<DayRevenue[]> {
  try {
    const q = query(collection(db, "orders"));
    const snap = await getDocs(q);
    const orders = snap.docs.map((doc) => doc.data() as DocumentData);

    // Initialize last 7 days with 0
    const last7Days: DayRevenue[] = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i)); // Last 7 days including today
      return {
        date: date.toISOString().split("T")[0], // YYYY-MM-DD
        displayDate: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        revenue: 0,
      };
    });

    // Sum revenue for each day
    orders.forEach((order) => {
      if (order.status === "CANCELLED" || !order.createdAt) return;

      // Handle Firestore timestamp
      let orderDate: Date | null = null;
      const ts = order.createdAt as { seconds?: number; toDate?: () => Date } | null;

      if (typeof ts === "object" && ts !== null) {
        if (typeof ts.toDate === "function") {
          orderDate = ts.toDate();
        } else if (typeof ts.seconds === "number") {
          orderDate = new Date(ts.seconds * 1000);
        }
      } else if (order.createdAt instanceof Date) {
        orderDate = order.createdAt;
      } else if (
        typeof order.createdAt === "string" ||
        typeof order.createdAt === "number"
      ) {
        orderDate = new Date(order.createdAt);
      }

      if (orderDate && !isNaN(orderDate.getTime())) {
        const dateStr = orderDate.toISOString().split("T")[0];
        const dayObj = last7Days.find((d) => d.date === dateStr);

        if (dayObj) {
          const totalNum =
            typeof order.total === "number"
              ? order.total
              : Number(order.total) || 0;
          dayObj.revenue += totalNum;
        }
      }
    });

    return last7Days;
  } catch (err) {
    console.error("Error in getLast7DaysRevenue:", err);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split("T")[0],
        displayDate: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        revenue: 0,
      };
    });
  }
}

export async function getTopProducts(): Promise<DashboardProduct[]> {
  try {
    // For now, get top products or newest products from catalog
    const q = query(collection(db, "products"), limit(3));
    const snap = await getDocs(q);
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as DocumentData),
    })) as DashboardProduct[];
  } catch (err) {
    console.warn("getTopProducts failed:", err);
    return [];
  }
}
