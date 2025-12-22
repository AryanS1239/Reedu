"use client";

import { useCart } from "@/context/CartContext";

export default function AddToCartButton({ book }: { book: any }) {
  const { addToCart } = useCart();

  return (
    <button
      onClick={() =>
        addToCart({
          id: book.id,
          title: book.title,
          author: book.author,
          price: book.price,
          image: book.image_urls?.[0],
        })
      }
      className="px-6 py-3 rounded-full bg-yellow-400 text-black font-semibold hover:bg-yellow-300 transition"
    >
      Add to Cart 🛒
    </button>
  );
}
