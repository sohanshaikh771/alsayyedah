import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  getDocs,
  DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

export type Category = {
  id: string;
  name: string;          // "Abaya", "Khimar"
  slug: string;          // "abaya", "khimar" (lowercase, hyphens)
  description?: string;  // short subtitle
  image?: string;        // Cloudinary URL
  icon?: string;         // optional icon name
  order: number;         // display order
  active: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createdAt?: any;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createCategory(data: any) {
  return await addDoc(collection(db, "categories"), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateCategory(id: string, data: any) {
  await updateDoc(doc(db, "categories", id), data);
}

export async function deleteCategory(id: string) {
  await deleteDoc(doc(db, "categories", id));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function listenCategories(callback: (categories: any[]) => void) {
  const colRef = collection(db, "categories");
  const q = query(colRef, orderBy("order", "asc"));
  let fallbackUnsub: (() => void) | null = null;

  const unsubscribe = onSnapshot(
    q,
    (snap) => {
      const categories = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      callback(categories);
    },
    (err) => {
      console.warn("listenCategories with orderBy failed, fallback without orderBy:", err);
      fallbackUnsub = onSnapshot(
        colRef,
        (fallbackSnap) => {
          const categories = fallbackSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          categories.sort((a: any, b: any) => (Number(a.order) || 0) - (Number(b.order) || 0));
          callback(categories);
        },
        (fallbackErr) => {
          console.error("listenCategories fallback failed:", fallbackErr);
          callback([]);
        }
      );
    }
  );

  return () => {
    unsubscribe();
    if (fallbackUnsub) fallbackUnsub();
  };
}

export async function getActiveCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, "categories"), orderBy("order", "asc"));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as DocumentData) }))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((c: any) => c.active !== false) as Category[];
  } catch (err) {
    console.warn("getActiveCategories query failed, falling back to base collection:", err);
    const snap = await getDocs(collection(db, "categories"));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as DocumentData) }))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((c: any) => c.active !== false) as Category[];
  }
}
