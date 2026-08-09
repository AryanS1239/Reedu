/**
 * lib/books.ts
 * Server-side data-fetching helpers with Next.js unstable_cache.
 *
 * - Uses supabaseAdmin (service role) to bypass RLS on public reads.
 * - Selects only the columns the UI actually needs (not SELECT *).
 * - Tagged with "books" so revalidateTag("books") clears all stale entries
 *   after any POST / PUT / DELETE mutation.
 */
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "./supabaseAdmin";

// Columns required by BookCard + detail page.  Omitting heavy/unused columns.
export const BOOK_FIELDS =
  "id, title, author, price, city, exam_category, image_urls, created_at, owner_id, description, is_active";

export type Book = {
  id: string;
  title: string;
  author: string;
  price: number;
  city: string;
  exam_category: string | null;
  image_urls: string[] | null;
  created_at: string;
  owner_id: string;
  description: string | null;
  is_active: boolean;
};

export type BooksQuery = {
  q?: string;
  category?: string;
  city?: string;
  sort?: string;
  page?: number;
  limit?: number;
};

/**
 * Raw (uncached) book-list query.
 * Filtering, sorting, and pagination happen in PostgreSQL, not in JS.
 *
 * When pg_trgm GIN indexes exist, the ILIKE '%q%' will use them.
 * Without the indexes it falls back to a seq-scan (measurable in benchmark).
 */
async function _fetchBooks({
  q = "",
  category = "",
  city = "",
  sort = "newest",
  page = 1,
  limit = 48,
}: BooksQuery): Promise<Book[]> {
  let query = supabaseAdmin
    .from("books")
    .select(BOOK_FIELDS)
    .eq("is_active", true);

  // Server-side text search — requires pg_trgm GIN index for efficiency
  if (q.trim().length >= 2) {
    query = query.ilike("title", `%${q.trim()}%`);
  }

  // Server-side category filter
  if (category && category !== "All") {
    query = query.eq("exam_category", category);
  }

  // Server-side city filter
  if (city.trim()) {
    query = query.ilike("city", `%${city.trim()}%`);
  }

  // Pagination at DB level
  const offset = (page - 1) * limit;
  query = query.range(offset, offset + limit - 1);

  // Sorting at DB level
  if (sort === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (sort === "price_desc") {
    query = query.order("price", { ascending: false });
  } else {
    // Default: newest first — uses idx_books_active_created_at
    query = query.order("created_at", { ascending: false });
  }

  const { data, error } = await query;
  if (error) {
    console.error("[fetchBooks] Supabase error:", error.message);
    return [];
  }
  return (data as Book[]) ?? [];
}

/**
 * Cached book-list.  TTL 60 s; invalidated by revalidateTag("books").
 * Different argument combinations produce different cache entries
 * (Next.js hashes the serialised args alongside the key parts).
 */
export const fetchBooks = unstable_cache(_fetchBooks, ["books-list"], {
  revalidate: 60,
  tags: ["books"],
});

/**
 * Cached single-book fetch. TTL 1 hour; invalidated by revalidateTag("books").
 */
export const fetchBookById = unstable_cache(
  async (id: string): Promise<Book | null> => {
    const { data, error } = await supabaseAdmin
      .from("books")
      .select(BOOK_FIELDS)
      .eq("id", id)
      .eq("is_active", true)
      .single();

    if (error) return null;
    return (data as Book) ?? null;
  },
  ["book-detail"],
  { revalidate: 3600, tags: ["books"] }
);
