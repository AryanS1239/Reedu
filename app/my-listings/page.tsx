"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function MyListingsPage() {
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyBooks() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("books")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      setBooks(data ?? []);
      setLoading(false);
    }

    fetchMyBooks();
  }, []);

  async function deleteBook(id: string) {
    const ok = confirm("Are you sure you want to delete this listing?");
    if (!ok) return;

    await fetch(`/api/books/${id}`, {
      method: "DELETE",
    });

    setBooks((prev) => prev.filter((b) => b.id !== id));
  }

  if (loading) {
    return <main>Loading...</main>;
  }

  return (
    <main>
      <h1 style={{ fontSize: 28, marginBottom: 16 }}>
        My Listings
      </h1>

      {books.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          You haven’t created any listings yet.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 24,
          }}
        >
          {books.map((book) => (
            <div
              key={book.id}
              style={{
                background: "var(--card)",
                borderRadius: 14,
                padding: 16,
                boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
              }}
            >
              <img
                src={book.image_urls?.[0] || "/placeholder.png"}
                style={{
                  width: "100%",
                  height: 160,
                  objectFit: "cover",
                  borderRadius: 10,
                  marginBottom: 12,
                }}
              />

              <h3>{book.title}</h3>
              <p style={{ color: "var(--muted)" }}>
                ₹{book.price}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                <Link href={`/books/edit/${book.id}`}>
                  <button>Edit</button>
                </Link>

                <button
                  style={{ background: "#dc2626" }}
                  onClick={() => deleteBook(book.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
