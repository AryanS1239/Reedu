"use client";

/**
 * AddToCartButton — uses Zustand cartStore (useCartStore).
 *
 * The original component imported useCart() from CartContext which is a
 * separate, disconnected cart system. The cart *page* uses useCartStore
 * (Zustand), so this button must also use useCartStore.
 */
import { useCartStore } from "@/lib/cartStore";

export default function AddToCartButton({ book }: { book: any }) {
  const add = useCartStore((s) => s.add);

  return (
    <button
      onClick={() => add(book)}
      className="px-6 py-3 rounded-full bg-yellow-400 text-black font-semibold hover:bg-yellow-300 transition"
    >
      Add to Cart 🛒
    </button>
  );
}
