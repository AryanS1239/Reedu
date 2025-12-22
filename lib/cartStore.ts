"use client";

import { create } from "zustand";

type CartItem = {
  id: string;
  title: string;
  price: number;
  image: string; // ✅ store resolved image here
  qty: number;
};

type CartState = {
  items: CartItem[];
  add: (book: any) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  add: (book) => {
    const items = get().items;
    const existing = items.find((i) => i.id === book.id);

    const image =
      Array.isArray(book.image_urls) && book.image_urls.length > 0
        ? book.image_urls[0]
        : "/placeholder-book.png";

    if (existing) {
      set({
        items: items.map((i) =>
          i.id === book.id ? { ...i, qty: i.qty + 1 } : i
        ),
      });
    } else {
      set({
        items: [
          ...items,
          {
            id: book.id,
            title: book.title,
            price: book.price,
            image,
            qty: 1,
          },
        ],
      });
    }
  },

  remove: (id) =>
    set({
      items: get().items.filter((i) => i.id !== id),
    }),

  clear: () => set({ items: [] }),
}));
