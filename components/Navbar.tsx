"use client";

import Link from "next/link";
import { ShoppingCart, User, Search } from "lucide-react";
import { useCartStore } from "@/lib/cartStore";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

/**
 * Navbar — search now pushes ?q= to the URL (debounced 400 ms).
 *
 * Before: Zustand searchStore → home page filtered in React on ALL loaded books.
 * After:  ?q= URL param → home page (RSC) reads searchParams and queries Supabase.
 *
 * This makes the initial server-rendered result correct for the search term.
 * useSearchStore is left intact; this component no longer reads from it.
 */
export default function Navbar() {
  const items = useCartStore((s) => s.items);
  const count = items.reduce((a, b) => a + b.qty, 0);

  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const isFirstRender = useRef(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Debounced URL push — skips on first mount to avoid spurious navigation
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const qs = inputValue.trim()
        ? `?q=${encodeURIComponent(inputValue.trim())}`
        : "";
      router.push(`/${qs}`);
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, router]);

  return (
    <header className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-3 items-center gap-6">
        {/* LEFT */}
        <div className="flex items-center">
          <Link href="/" className="text-2xl font-bold text-white">
            Reedu
          </Link>
        </div>

        {/* CENTER SEARCH */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-xl">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search by book name or author"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-full pl-10 pr-4 py-2 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex items-center justify-end gap-6">
          <Link
            href="/books/create"
            className="bg-yellow-400 text-black font-semibold px-4 py-2 rounded-full hover:bg-yellow-300"
          >
            Sell a Book
          </Link>

          <Link href="/cart" className="relative text-white">
            <ShoppingCart />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>

          <Link href={isLoggedIn ? "/account" : "/login"} className="text-white">
            <User />
          </Link>
        </div>
      </div>
    </header>
  );
}
