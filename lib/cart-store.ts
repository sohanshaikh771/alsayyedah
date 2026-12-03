import { create } from "zustand";
import { persist, createJSONStorage, StateStorage } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  qty: number;
  maxStock?: number;
};

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export type CartStore = {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQty: (productId: string, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: () => number;
  totalPrice: () => number;
};

function clampQty(qty: number, maxStock?: number): number {
  const numeric = Number.isFinite(qty) ? Math.floor(qty) : 1;
  const minClamped = Math.max(1, numeric);
  if (typeof maxStock === "number" && maxStock > 0) {
    return Math.min(minClamped, maxStock);
  }
  return minClamped;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (newItem) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) =>
              item.productId === newItem.productId &&
              item.size === newItem.size &&
              item.color === newItem.color
          );

          if (existingIndex > -1) {
            const existing = state.items[existingIndex];
            const effectiveStock = newItem.maxStock ?? existing.maxStock;
            const nextQty = clampQty(existing.qty + (newItem.qty || 1), effectiveStock);
            const updatedItems = [...state.items];
            updatedItems[existingIndex] = {
              ...existing,
              price: newItem.price,
              image: newItem.image || existing.image,
              maxStock: effectiveStock,
              qty: nextQty,
            };
            return { items: updatedItems };
          }

          return {
            items: [
              ...state.items,
              {
                ...newItem,
                qty: clampQty(newItem.qty || 1, newItem.maxStock),
              },
            ],
          };
        });
      },

      removeItem: (productId, size, color) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              !(
                item.productId === productId &&
                item.size === size &&
                item.color === color
              )
          ),
        }));
      },

      updateQty: (productId, size, color, qty) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId &&
            item.size === size &&
            item.color === color
              ? { ...item, qty: clampQty(qty, item.maxStock) }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      openCart: () => set({ isOpen: true }),

      closeCart: () => set({ isOpen: false }),

      totalItems: () => {
        return get().items.reduce((total, item) => total + item.qty, 0);
      },

      totalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.qty,
          0
        );
      },
    }),
    {
      name: "alsayyedah-cart",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : noopStorage
      ),
      partialize: (state) => ({
        items: state.items,
      }) as unknown as CartStore,
    }
  )
);
