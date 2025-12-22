"use client";

import { useEffect, useState } from "react";
import BookCard from "@/components/BookCard";
import { useSearchStore } from "@/lib/searchStore";

export default function HomePage() {
  const query = useSearchStore((s) => s.query.toLowerCase());
  const [books, setBooks] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => setBooks(data || []));
  }, []);

  const filteredBooks = books.filter((b) =>
    `${b.title} ${b.author}`.toLowerCase().includes(query)
  );

  return (
    <main className="px-6 lg:px-16">
      {/* HERO — UNCHANGED */}
      <section className="pt-16 pb-20">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
              Buy & Sell <span className="text-yellow-400">Used Books</span>
              <br />
              Easily
            </h1>
            <p className="mt-4 text-zinc-400 max-w-md">
              Competitive exam books, college textbooks & notes — all at
              student-friendly prices.
            </p>

            <div className="mt-6 flex gap-4">
              <a
                href="#recent"
                className="bg-yellow-400 text-black px-6 py-3 rounded-xl font-medium hover:brightness-110 transition"
              >
                Browse Books
              </a>
              <a
                href="/books/create"
                className="border border-zinc-700 text-white px-6 py-3 rounded-xl hover:bg-zinc-800 transition"
              >
                Sell a Book
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Books Available" value={`${books.length}+`} />
            <StatCard label="Avg. Savings" value="40%" />
            <StatCard label="Cities Covered" value="20+" />
            <StatCard label="Happy Students" value="1000+" />
          </div>
        </div>
      </section>

      {/* RECENTLY ADDED */}
      <section id="recent" className="pb-20">
        <h2 className="text-xl font-semibold text-white mb-6">
          Recently Added
        </h2>

        {filteredBooks.length === 0 ? (
          <p className="text-zinc-400">No books found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
      <p className="text-zinc-400 text-sm">{label}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  );
}
