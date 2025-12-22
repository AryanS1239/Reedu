"use client";

import { useState } from "react";
import BookCard from "@/components/BookCard";
import CategoryFilter from "@/components/CategoryFilter";

export default function HomeClient({ books }: { books: any[] }) {
  const categories = Array.from(
    new Set(books.map((b) => b.exam_category).filter(Boolean))
  );

  const [activeCategory, setActiveCategory] = useState("All");

  const filteredBooks =
    activeCategory === "All"
      ? books
      : books.filter((b) => b.exam_category === activeCategory);

  return (
    <main className="px-8 py-10">
      {/* CATEGORY FILTER */}
      <CategoryFilter
        categories={categories}
        active={activeCategory}
        onChange={setActiveCategory}
      />

      {/* BOOK GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </main>
  );
}
