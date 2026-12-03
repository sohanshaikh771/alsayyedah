import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export type Coupon = {
  id: string;
  code: string; // uppercase, e.g. "EID30"
  type: "percentage" | "fixed";
  value: number; // 30 = 30% OR ₹30 off
  minOrder: number; // minimum order amount
  maxUses: number; // 0 = unlimited
  usedCount: number;
  validFrom: string; // ISO date YYYY-MM-DD (IST)
  validTill: string; // ISO date YYYY-MM-DD (IST)
  active: boolean;
  isWelcomeCoupon?: boolean;
  userId?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createdAt: any;
};

export function getTodayIST(): string {
  try {
    return new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

export function getDateOffsetIST(daysFromToday: number): string {
  const target = new Date(Date.now() + daysFromToday * 24 * 60 * 60 * 1000);
  try {
    return target.toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
  } catch {
    return target.toISOString().split("T")[0];
  }
}

export async function createCoupon(
  data: Omit<Coupon, "id" | "createdAt" | "usedCount">
) {
  const codeUpper = data.code.toUpperCase().trim();
  const existing = await getDocs(
    query(collection(db, "coupons"), where("code", "==", codeUpper))
  );
  if (!existing.empty) {
    throw new Error(`Coupon code "${codeUpper}" already exists`);
  }

  return await addDoc(collection(db, "coupons"), {
    ...data,
    code: codeUpper,
    usedCount: 0,
    createdAt: serverTimestamp(),
  });
}

export async function updateCoupon(id: string, data: Partial<Coupon>) {
  const payload = { ...data };
  if (typeof payload.code === "string") {
    const codeUpper = payload.code.toUpperCase().trim();
    const existing = await getDocs(
      query(collection(db, "coupons"), where("code", "==", codeUpper))
    );
    const conflict = existing.docs.find((d) => d.id !== id);
    if (conflict) {
      throw new Error(`Coupon code "${codeUpper}" already exists`);
    }
    payload.code = codeUpper;
  }
  await updateDoc(doc(db, "coupons", id), payload);
}

export async function deleteCoupon(id: string) {
  await deleteDoc(doc(db, "coupons", id));
}

export function listenCoupons(
  callback: (coupons: Coupon[]) => void,
  onError?: (error: unknown) => void
) {
  const colRef = collection(db, "coupons");
  const q = query(colRef, orderBy("createdAt", "desc"));
  let fallbackUnsub: (() => void) | null = null;

  const unsubscribe = onSnapshot(
    q,
    (snap) => {
      const coupons = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Coupon));
      callback(coupons);
    },
    (err) => {
      console.warn("listenCoupons ordered query failed, falling back:", err);
      fallbackUnsub = onSnapshot(
        colRef,
        (fallbackSnap) => {
          const coupons = fallbackSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as Coupon))
            .sort((a, b) => {
              const tA = a.createdAt?.toMillis?.() || (a.createdAt?.seconds || 0) * 1000 || 0;
              const tB = b.createdAt?.toMillis?.() || (b.createdAt?.seconds || 0) * 1000 || 0;
              return tB - tA;
            });
          callback(coupons);
        },
        (fallbackErr) => {
          console.error("listenCoupons fallback failed:", fallbackErr);
          if (onError) onError(fallbackErr);
        }
      );
    }
  );

  return () => {
    unsubscribe();
    if (fallbackUnsub) fallbackUnsub();
  };
}

/**
 * Generates a unique 10% Off Welcome Coupon for a new user if they don't already have one,
 * saves it to the coupons collection, links it to users/{uid},
 * and returns the coupon code.
 */
export async function generateWelcomeCoupon(userId: string): Promise<string> {
  // Check existing welcome coupons for this user first to prevent duplicates
  const existingList = await getUserCoupons(userId);
  const existingWelcome = existingList.find((c) => c.isWelcomeCoupon);
  if (existingWelcome) {
    await setDoc(
      doc(db, "users", userId),
      {
        welcomeCouponCode: existingWelcome.code,
        hasReceivedWelcomeCoupon: true,
      },
      { merge: true }
    );
    return existingWelcome.code;
  }

  const code = "WELCOME-" + Math.random().toString(36).substring(2, 7).toUpperCase();

  const today = getTodayIST();
  const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const validTillDate = futureDate.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  // 1. Create the coupon in Firestore
  await addDoc(collection(db, "coupons"), {
    code,
    type: "percentage",
    value: 10,
    minOrder: 0,
    maxUses: 1,
    usedCount: 0,
    validFrom: today,
    validTill: validTillDate,
    active: true,
    isWelcomeCoupon: true,
    userId: userId,
    createdAt: serverTimestamp(),
  });

  // 2. Save the code to the user's document
  await setDoc(
    doc(db, "users", userId),
    {
      welcomeCouponCode: code,
      hasReceivedWelcomeCoupon: true,
    },
    { merge: true }
  );

  return code;
}

/**
 * Fetches all coupons assigned to a specific user
 */
export async function getUserCoupons(userId: string): Promise<Coupon[]> {
  try {
    const q = query(collection(db, "coupons"), where("userId", "==", userId));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Coupon));

    // Sort newest first
    list.sort((a, b) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const getMillis = (ts: any) => {
        if (!ts) return 0;
        if (typeof ts.toMillis === "function") return ts.toMillis();
        if (typeof ts.seconds === "number") return ts.seconds * 1000;
        if (ts instanceof Date) return ts.getTime();
        return new Date(ts).getTime() || 0;
      };
      return getMillis(b.createdAt) - getMillis(a.createdAt);
    });

    return list;
  } catch (err) {
    console.error("Error in getUserCoupons:", err);
    return [];
  }
}

export async function validateCoupon(
  code: string,
  orderAmount: number,
  userId?: string | null
) {
  try {
    const codeUpper = code.toUpperCase().trim();
    if (!codeUpper) {
      return { valid: false, error: "Please enter a coupon code" };
    }

    const q = query(collection(db, "coupons"), where("code", "==", codeUpper));
    const snap = await getDocs(q);

    if (snap.empty) {
      return { valid: false, error: "Invalid coupon code" };
    }

    const couponData = snap.docs[0].data() as Omit<Coupon, "id">;
    const couponId = snap.docs[0].id;
    const today = getTodayIST();

    if (couponData.userId && couponData.userId !== userId) {
      return {
        valid: false,
        error: userId
          ? "This personal reward coupon belongs to another account"
          : "Please sign in with your account to use this personal reward coupon",
      };
    }

    if (!couponData.active) {
      return { valid: false, error: "This coupon is no longer active" };
    }
    if (couponData.validFrom && today < couponData.validFrom) {
      return { valid: false, error: "This coupon is not yet valid" };
    }
    if (couponData.validTill && today > couponData.validTill) {
      return { valid: false, error: "This coupon has expired" };
    }
    if (orderAmount < (couponData.minOrder || 0)) {
      return {
        valid: false,
        error: `Minimum order ₹${couponData.minOrder} required`,
      };
    }
    if (couponData.maxUses > 0 && couponData.usedCount >= couponData.maxUses) {
      return { valid: false, error: "This coupon has reached its usage limit" };
    }

    // Calculate discount
    let discount = 0;
    if (couponData.type === "percentage") {
      discount = Math.round((orderAmount * couponData.value) / 100);
    } else {
      discount = couponData.value;
    }
    discount = Math.min(discount, orderAmount); // can't exceed order

    return {
      valid: true,
      coupon: { id: couponId, ...couponData },
      discount,
    };
  } catch (err) {
    console.error("Failed to validate coupon:", err);
    return {
      valid: false,
      error: "Could not verify coupon right now. Please try again.",
    };
  }
}
