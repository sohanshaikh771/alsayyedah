import { collection, addDoc, updateDoc, deleteDoc, doc, 
  getDocs, query, where, orderBy, onSnapshot, serverTimestamp } 
  from "firebase/firestore";
import { db } from "./firebase";

export type Review = {
  id: string;
  productId: string;
  productSlug: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;       // 1-5
  title?: string;
  comment: string;
  images?: string[];
  approved: boolean;    // admin approval
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createdAt: any;
};

export async function createReview(data: Omit<Review, "id" | "createdAt" | "approved">) {
  return await addDoc(collection(db, "reviews"), {
    ...data,
    approved: false,   // default: pending admin approval
    createdAt: serverTimestamp(),
  });
}

export async function updateReview(id: string, data: Partial<Review>) {
  await updateDoc(doc(db, "reviews", id), data);
}

export async function deleteReview(id: string) {
  await deleteDoc(doc(db, "reviews", id));
}

export function listenReviewsByProduct(
  productId: string, 
  callback: (reviews: Review[]) => void,
  onError?: (error: unknown) => void
) {
  const q = query(
    collection(db, "reviews"),
    where("productId", "==", productId),
    where("approved", "==", true),
    orderBy("createdAt", "desc")
  );

  let fallbackUnsubscribe: (() => void) | undefined;

  const unsubscribe = onSnapshot(
    q, 
    (snap) => {
      const reviews = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
      callback(reviews);
    },
    (err) => {
      console.warn("listenReviewsByProduct failed (likely missing composite index), attempting fallback query:", err);
      try {
        const fallbackQ = query(
          collection(db, "reviews"),
          where("productId", "==", productId)
        );
        fallbackUnsubscribe = onSnapshot(
          fallbackQ,
          (snap) => {
            const reviews = snap.docs
              .map((d) => ({ id: d.id, ...d.data() } as Review))
              .filter((r) => r.approved !== false)
              .sort((a, b) => {
                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;
                return timeB - timeA;
              });
            callback(reviews);
          },
          (fallbackErr) => {
            console.error("listenReviewsByProduct fallback query failed:", fallbackErr);
            callback([]);
            if (onError) onError(fallbackErr);
          }
        );
      } catch (fallbackException) {
        console.error("listenReviewsByProduct exception in fallback:", fallbackException);
        callback([]);
        if (onError) onError(fallbackException);
      }
    }
  );

  return () => {
    unsubscribe();
    if (fallbackUnsubscribe) {
      fallbackUnsubscribe();
    }
  };
}

export function listenAllReviews(
  callback: (reviews: Review[]) => void,
  onError?: (error: unknown) => void
) {
  const colRef = collection(db, "reviews");
  const q = query(colRef, orderBy("createdAt", "desc"));
  let fallbackUnsub: (() => void) | null = null;

  const unsubscribe = onSnapshot(
    q,
    (snap) => {
      const reviews = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
      callback(reviews);
    },
    (err) => {
      console.warn("listenAllReviews ordered query failed, falling back:", err);
      fallbackUnsub = onSnapshot(
        colRef,
        (fallbackSnap) => {
          const reviews = fallbackSnap.docs
            .map((d) => ({ id: d.id, ...d.data() } as Review))
            .sort((a, b) => {
              const tA = a.createdAt?.toMillis?.() || (a.createdAt?.seconds || 0) * 1000 || 0;
              const tB = b.createdAt?.toMillis?.() || (b.createdAt?.seconds || 0) * 1000 || 0;
              return tB - tA;
            });
          callback(reviews);
        },
        (fallbackErr) => {
          console.error("listenAllReviews fallback failed:", fallbackErr);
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

export async function getApprovedReviews(maxCount = 6): Promise<Review[]> {
  try {
    const q = query(
      collection(db, "reviews"),
      where("approved", "==", true),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as Review))
      .slice(0, maxCount);
  } catch {
    try {
      const fallbackQ = query(
        collection(db, "reviews"),
        where("approved", "==", true)
      );
      const snap = await getDocs(fallbackQ);
      return snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Review))
        .sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        })
        .slice(0, maxCount);
    } catch {
      return [];
    }
  }
}

export interface ProductReviewSummary {
  count: number;
  average: number;
  recentReviews: Array<{
    author: string;
    rating: number;
    title?: string;
    comment: string;
    datePublished?: string;
  }>;
}

export async function getProductReviewStats(
  productId: string
): Promise<ProductReviewSummary> {
  if (!productId) return { count: 0, average: 0, recentReviews: [] };
  try {
    const q = query(
      collection(db, "reviews"),
      where("productId", "==", productId)
    );
    const snap = await getDocs(q);
    const approvedDocs = snap.docs
      .map((d) => d.data() as Partial<Review>)
      .filter((r) => r.approved === true && typeof r.rating === "number");

    if (approvedDocs.length === 0) {
      return { count: 0, average: 0, recentReviews: [] };
    }

    approvedDocs.sort((a, b) => {
      const timeA = a.createdAt?.toMillis?.() || (a.createdAt?.seconds || 0) * 1000 || 0;
      const timeB = b.createdAt?.toMillis?.() || (b.createdAt?.seconds || 0) * 1000 || 0;
      return timeB - timeA;
    });

    const sum = approvedDocs.reduce((acc, r) => acc + (r.rating || 5), 0);
    const recentReviews = approvedDocs.slice(0, 5).map((r) => {
      let datePublished: string | undefined;
      if (r.createdAt?.toDate) {
        datePublished = r.createdAt.toDate().toISOString().split("T")[0];
      } else if (typeof r.createdAt?.seconds === "number") {
        datePublished = new Date(r.createdAt.seconds * 1000).toISOString().split("T")[0];
      }
      return {
        author: r.userName?.trim() || "Verified Customer",
        rating: Number(r.rating) || 5,
        title: r.title?.trim() || undefined,
        comment: r.comment?.trim() || "",
        datePublished,
      };
    });

    return {
      count: approvedDocs.length,
      average: Math.round((sum / approvedDocs.length) * 10) / 10,
      recentReviews,
    };
  } catch {
    return { count: 0, average: 0, recentReviews: [] };
  }
}
