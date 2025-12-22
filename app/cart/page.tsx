"use client";

import { useCartStore } from "@/lib/cartStore";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const remove = useCartStore((s) => s.remove);

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <main className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Your Cart</h1>

      {items.length === 0 ? (
        <p className="text-zinc-400">Your cart is empty.</p>
      ) : (
        <>
          <div className="space-y-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-6 bg-zinc-900 border border-zinc-800 rounded-2xl p-4"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-28 h-36 object-cover rounded-xl"
                />

                <div className="flex-1">
                  <h2 className="text-white font-semibold">{item.title}</h2>
                  <p className="text-zinc-400 text-sm">
                    Quantity: {item.qty}
                  </p>
                  <p className="text-yellow-400 font-bold mt-2">
                    ₹{item.price * item.qty}
                  </p>
                </div>

                <button
                  onClick={() => remove(item.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-10 flex justify-between items-center border-t border-zinc-800 pt-6">
            <p className="text-xl text-white font-semibold">
              Total: ₹{total}
            </p>
            <button className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-medium">
              Checkout (UI only)
            </button>
          </div>
        </>
      )}
    </main>
  );
}
