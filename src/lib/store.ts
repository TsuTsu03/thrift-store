"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./types";

export interface BagItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  brand: string | null;
}

interface BagState {
  items: BagItem[];
  add: (p: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
}

/**
 * The "bag" holds items a buyer wants to RESERVE. Each thrift item is
 * one-of-a-kind, so quantity is always 1 and duplicates are ignored.
 * Persisted to localStorage so the bag survives refreshes.
 */
export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (p) => {
        if (get().items.some((i) => i.id === p.id)) return;
        set((s) => ({
          items: [
            ...s.items,
            {
              id: p.id,
              slug: p.slug,
              title: p.title,
              price: p.price,
              image: p.images[0] ?? null,
              brand: p.brand,
            },
          ],
        }));
      },
      remove: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    { name: "thrift-bag" }
  )
);

export const bagTotal = (items: BagItem[]) =>
  items.reduce((sum, i) => sum + i.price, 0);
