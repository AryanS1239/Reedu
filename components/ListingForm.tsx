"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

const EXAM_CATEGORIES = [
  "JEE",
  "NEET",
  "UPSC",
  "CAT",
  "GATE",
  "SSC",
  "CLAT",
  "NDA",
  "CDS",
  "RRB",
  "IBPS",
  "SBI PO",
  "Other",
];

type Props = {
  initialData?: any;
  bookId?: string;
};

export default function ListingForm({ initialData, bookId }: Props) {
  const [loading, setLoading] = useState(false);
  const [fileCount, setFileCount] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      alert("You must be logged in.");
      setLoading(false);
      return;
    }

    const files = formData.getAll("images") as File[];
    const image_urls: string[] = initialData?.image_urls
      ? [...initialData.image_urls]
      : [];

    for (const file of files) {
      if (!(file instanceof File) || file.size === 0) continue;

      const path = `${session.user.id}/${Date.now()}-${file.name}`;
      await supabase.storage.from("book-images").upload(path, file);

      const { data } = supabase.storage
        .from("book-images")
        .getPublicUrl(path);

      image_urls.push(data.publicUrl);
    }

    const payload = {
      title: formData.get("title"),
      author: formData.get("author"),
      price: Number(formData.get("price")),
      city: formData.get("city"),
      description: formData.get("description"),
      exam_category: formData.get("exam_category") || null,
      image_urls,
    };

    const endpoint = bookId ? `/api/books/${bookId}` : "/api/books";
    const method = bookId ? "PUT" : "POST";

    const res = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      alert("Failed to save listing");
      setLoading(false);
      return;
    }

    alert(bookId ? "Listing updated ✨" : "Book listed 🎉");
    setLoading(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-xl bg-[#0b0f1a]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-5 shadow-xl"
    >
      <h2 className="text-2xl font-semibold text-white">
        {bookId ? "Edit Listing" : "Sell Your Book"}
      </h2>

      <input
        name="title"
        placeholder="Book title"
        defaultValue={initialData?.title}
        required
        className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
      />

      <input
        name="author"
        placeholder="Author"
        defaultValue={initialData?.author}
        className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
      />

      <div className="flex gap-4">
        <input
          name="price"
          type="number"
          placeholder="Price (₹)"
          defaultValue={initialData?.price}
          className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
        />
        <input
          name="city"
          placeholder="City"
          defaultValue={initialData?.city}
          className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
        />
      </div>

      <textarea
        name="description"
        placeholder="Short description"
        defaultValue={initialData?.description}
        rows={4}
        className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none resize-none"
      />

      <select
        name="exam_category"
        defaultValue={initialData?.exam_category ?? ""}
        className="w-full px-4 py-3 rounded-lg bg-black/40 border border-white/10 text-white outline-none"
      >
        <option value="">Select exam category (optional)</option>
        {EXAM_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      {/* Custom file upload */}
      <label className="block cursor-pointer">
        <div className="flex flex-col items-center justify-center gap-2 px-4 py-6 rounded-xl border border-dashed border-white/20 bg-black/30 hover:bg-black/40 transition text-center">
          <span className="text-white font-medium">
            Click to upload images
          </span>
          <span className="text-sm text-white/60">
            PNG, JPG, JPEG — multiple allowed
          </span>
          {fileCount > 0 && (
            <span className="text-sm text-yellow-400">
              {fileCount} file{fileCount > 1 ? "s" : ""} selected
            </span>
          )}
        </div>
        <input
          type="file"
          name="images"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => setFileCount(e.target.files?.length || 0)}
        />
      </label>

      <button
        disabled={loading}
        className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-semibold py-3 rounded-xl transition"
      >
        {loading
          ? "Saving..."
          : bookId
          ? "Update Listing"
          : "Post Listing"}
      </button>
    </form>
  );
}
