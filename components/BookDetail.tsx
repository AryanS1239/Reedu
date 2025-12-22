"use client";

import { useRouter } from "next/navigation";

export default function BookDetail({ book }: any) {
  const router = useRouter();

  async function handleDelete() {
    const confirmDelete = window.confirm("Are you sure you want to delete?");
    if (!confirmDelete) return;

    const res = await fetch(`/api/books/${book.id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      alert("Listing deleted");
      router.push("/");
    } else {
      const err = await res.json();
      alert("Delete failed: " + err.error);
    }
  }

  return (
    <div style={{ maxWidth: 700 }}>
      <h1>{book.title}</h1>
      <p><strong>Author:</strong> {book.author}</p>
      <p><strong>Price:</strong> ₹{book.price}</p>
      <p><strong>City:</strong> {book.city}</p>

      {book.image_urls?.[0] && (
        <img
          src={book.image_urls[0]}
          alt="book"
          style={{ maxWidth: 300, marginTop: 12 }}
        />
      )}

      <p style={{ marginTop: 12 }}>{book.description}</p>

      <div style={{ marginTop: 20 }}>
        <a href={`/books/edit/${book.id}`}>
          <button>Edit</button>
        </a>

        <button
          onClick={handleDelete}
          style={{ marginLeft: 10, color: "red" }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
