import { Product } from "./products-firestore";

const STORAGE_KEY = "alsayyedah-recently-viewed";
const MAX_RECENT = 8;

export function recordRecentlyViewed(product: Product): void {
  if (typeof window === "undefined" || !product?.id || !product?.slug) return;
  try {
    const existing = getRecentlyViewed();
    const cleaned: Product = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: product.category,
      price: product.price,
      mrp: product.mrp,
      fabric: product.fabric,
      description: product.description || "",
      images: Array.isArray(product.images) ? product.images.slice(0, 2) : [],
      sizes: Array.isArray(product.sizes) ? product.sizes : [],
      colors: Array.isArray(product.colors) ? product.colors : [],
      stock: typeof product.stock === "number" ? product.stock : 0,
      featured: Boolean(product.featured),
    };

    const next = [cleaned, ...existing.filter((p) => p.id !== product.id)].slice(
      0,
      MAX_RECENT
    );
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getRecentlyViewed(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Product =>
        Boolean(item && typeof item.id === "string" && typeof item.slug === "string")
    );
  } catch {
    return [];
  }
}

