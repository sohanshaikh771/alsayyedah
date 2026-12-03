import {
  collection,
  getDocs,
  query,
  where,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

export interface DashboardStats {
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  ordersLast7Days: number;
  ordersPrev7Days: number;
  revenueLast7Days: number;
  revenuePrev7Days: number;
  customersLast7Days: number;
}

function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === "object" && ts !== null) {
    const obj = ts as { toMillis?: () => number; toDate?: () => Date; seconds?: number };
    if (typeof obj.toMillis === "function") return obj.toMillis();
    if (typeof obj.toDate === "function") return obj.toDate().getTime();
    if (typeof obj.seconds === "number") return obj.seconds * 1000;
  }
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === "string" || typeof ts === "number") {
    const d = new Date(ts);
    return isNaN(d.getTime()) ? 0 : d.getTime();
  }
  return 0;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const last7Cutoff = now - sevenDaysMs;
  const prev14Cutoff = now - 2 * sevenDaysMs;

  const productsSnap = await getDocs(collection(db, "products"));
  const totalProducts = productsSnap.size;
  const lowStockProducts = productsSnap.docs.filter((d) => {
    const stock = Number(d.data()?.stock ?? 0);
    return stock < 5;
  }).length;

  let totalCustomers = 0;
  let customersLast7Days = 0;
  try {
    const usersSnap = await getDocs(
      query(collection(db, "users"), where("role", "==", "CUSTOMER"))
    );
    totalCustomers = usersSnap.size;
    usersSnap.docs.forEach((d) => {
      const createdMs = getTimestampMillis(d.data()?.createdAt);
      if (createdMs >= last7Cutoff) customersLast7Days += 1;
    });
  } catch (e) {
    console.warn("Could not fetch customers count:", e);
  }

  let totalOrders = 0;
  let revenue = 0;
  let pendingOrders = 0;
  let ordersLast7Days = 0;
  let ordersPrev7Days = 0;
  let revenueLast7Days = 0;
  let revenuePrev7Days = 0;

  const ordersSnap = await getDocs(collection(db, "orders"));
  const orders = ordersSnap.docs.map((d) => d.data() as DocumentData);
  totalOrders = orders.length;

  orders.forEach((o) => {
    const status = String(o.status || "PENDING").toUpperCase();
    const totalNum = typeof o.total === "number" ? o.total : Number(o.total) || 0;
    const createdMs = getTimestampMillis(o.createdAt);

    if (status === "PENDING") {
      pendingOrders += 1;
    }

    if (status !== "CANCELLED") {
      revenue += totalNum;
    }

    if (createdMs >= last7Cutoff) {
      ordersLast7Days += 1;
      if (status !== "CANCELLED") revenueLast7Days += totalNum;
    } else if (createdMs >= prev14Cutoff) {
      ordersPrev7Days += 1;
      if (status !== "CANCELLED") revenuePrev7Days += totalNum;
    }
  });

  return {
    totalProducts,
    lowStockProducts,
    totalCustomers,
    totalOrders,
    revenue,
    pendingOrders,
    ordersLast7Days,
    ordersPrev7Days,
    revenueLast7Days,
    revenuePrev7Days,
    customersLast7Days,
  };
}
