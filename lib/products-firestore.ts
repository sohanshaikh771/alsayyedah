import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  DocumentData,
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import { getCategoryQueryAliases } from "./seo-data";

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  mrp?: number;
  fabric: string;
  description: string;
  images: string[];
  sizes: string[];
  colors: string[];
  stock: number;
  featured?: boolean;
};

function mapDocToProduct(
  docSnap: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>
): Product {
  const data = docSnap.data() || {};
  const images = Array.isArray(data.images)
    ? data.images
    : data.image
    ? [data.image]
    : [];

  return {
    id: docSnap.id,
    name: data.name || "",
    slug: data.slug || "",
    category: data.category || "abaya",
    price: typeof data.price === "number" ? data.price : Number(data.price) || 0,
    mrp:
      data.mrp !== undefined && data.mrp !== null && data.mrp !== ""
        ? Number(data.mrp)
        : undefined,
    fabric: data.fabric || "",
    description: data.description || "",
    images,
    sizes: Array.isArray(data.sizes) ? data.sizes : [],
    colors: Array.isArray(data.colors) ? data.colors : [],
    stock: typeof data.stock === "number" ? data.stock : Number(data.stock) || 0,
    featured: Boolean(data.featured),
  };
}

export async function getProductById(productId: string): Promise<Product | null> {
  if (!productId) return null;
  const snap = await getDoc(doc(db, "products", productId));
  if (!snap.exists()) return null;
  return mapDocToProduct(snap);
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(mapDocToProduct);
  } catch (err: unknown) {
    console.warn("getAllProducts with orderBy failed, falling back to base query:", err);
    const snap = await getDocs(collection(db, "products"));
    return snap.docs.map(mapDocToProduct);
  }
}

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, "products"),
      where("featured", "==", true),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(mapDocToProduct);
  } catch (err: unknown) {
    console.warn("getFeaturedProducts with orderBy failed, falling back to query without orderBy:", err);
    const q = query(
      collection(db, "products"),
      where("featured", "==", true)
    );
    const snap = await getDocs(q);
    return snap.docs.map(mapDocToProduct);
  }
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const aliases = getCategoryQueryAliases(category).slice(0, 30);
  const categoryConstraint =
    aliases.length > 1
      ? where("category", "in", aliases)
      : where("category", "==", aliases[0] || category);

  try {
    const q = query(
      collection(db, "products"),
      categoryConstraint,
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(mapDocToProduct);
  } catch (err: unknown) {
    console.warn(
      `getProductsByCategory(${category}) with orderBy failed, falling back to query without orderBy:`,
      err
    );
    const q = query(collection(db, "products"), categoryConstraint);
    const snap = await getDocs(q);
    return snap.docs.map(mapDocToProduct);
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const q = query(collection(db, "products"), where("slug", "==", slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return mapDocToProduct(d);
}

const QUERY_SYNONYMS: Record<string, string[]> = {
  burqa: ["burqa", "burkha", "burka"],
  burkha: ["burkha", "burqa", "burka"],
  burka: ["burka", "burkha", "burqa"],
  khimer: ["khimer", "khimar", "khimmar"],
  khimar: ["khimar", "khimer", "khimmar"],
  khimmar: ["khimmar", "khimar", "khimer"],
};

/**
 * Case-insensitive product matcher across name, fabric, category, colors, and description.
 */
export function matchesProductQuery(product: Product, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const terms = QUERY_SYNONYMS[q] || [q];
  const fields = [
    product.name.toLowerCase(),
    product.fabric.toLowerCase(),
    product.category.toLowerCase(),
    product.description.toLowerCase(),
    ...product.colors.map((c) => c.toLowerCase()),
  ];

  return terms.some((term) => fields.some((field) => field.includes(term)));
}
