"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Book } from "lucide-react";
import { useCartStore } from "@/lib/cartStore";
import { supabase } from "@/lib/supabaseClient";

export default function BookCard({ book }: { book: any }) {
  const add = useCartStore((s) => s.add);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  const isOwner = userId && book.owner_id === userId;

  const hasImage = Array.isArray(book.image_urls) && book.image_urls.length > 0;

  async function handleDelete() {
    const confirmDelete = confirm("Are you sure you want to delete this listing?");
    if (!confirmDelete) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      alert("You must be logged in");
      return;
    }

    const res = await fetch(`/api/books/${book.id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!res.ok) {
      alert("Failed to delete listing");
      return;
    }

    // Refresh to remove card from UI
    window.location.reload();
  }

  return (
    <div className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 hover:scale-[1.02] transition flex flex-col h-full">
      {hasImage ? (
        <img src={book.image_urls[0]} alt={book.title} className="h-56 w-full object-cover shrink-0" />
      ) : (
        <div className="h-56 w-full bg-zinc-800/30 flex flex-col items-center justify-center text-zinc-500 shrink-0">
          <Book size={40} className="opacity-40 mb-2" />
          <span className="text-xs font-medium uppercase tracking-wider">No Image</span>
        </div>
      )}

      <div className="p-4">
        {/* CATEGORY TAG */}
        {book.exam_category && (
          <span className="inline-block mb-2 text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
            {book.exam_category}
          </span>
        )}

        <h3 className="text-white font-semibold line-clamp-1">
          {book.title}
        </h3>
        <p className="text-zinc-400 text-sm">{book.author}</p>

        <div className="flex items-center justify-between mt-3">
          <span className="text-yellow-400 font-bold">₹{book.price}</span>

          <div className="flex gap-2">
            <Link
              href={`/books/${book.id}`}
              className="text-sm px-3 py-1 rounded-lg border border-zinc-700 text-white hover:bg-zinc-800"
            >
              View
            </Link>

            <button
              onClick={() => add(book)}
              className="text-sm px-3 py-1 rounded-lg bg-yellow-400 text-black font-medium hover:bg-yellow-300"
            >
              Add
            </button>
          </div>
        </div>

        {/* OWNER ACTIONS */}
        {isOwner && (
          <div className="flex gap-2 mt-4">
            <Link
              href={`/books/edit/${book.id}`}
              className="flex-1 text-center text-sm px-3 py-1 rounded-lg border border-blue-500/40 text-blue-300 hover:bg-blue-500/10"
            >
              Edit
            </Link>

            <button
              onClick={handleDelete}
              className="flex-1 text-sm px-3 py-1 rounded-lg border border-red-500/40 text-red-400 hover:bg-red-500/10"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
