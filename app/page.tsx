/**
 * Home page — React Server Component.
 *
 * Before: "use client" + useEffect → fetch("/api/books")
 *   → Zero SSR. Page was blank on first paint. Search ran entirely in React.
 *
 * After: Server Component.
 *   → fetchBooks() runs server-side via supabaseAdmin before HTML is sent.
 *   → searchParams.q is passed to the DB query (server-side text search).
 *   → unstable_cache in lib/books.ts caches results for 60 s.
 *   → export const revalidate = 60 makes Next.js also cache the full route.
 *   → Interactive category filtering delegated to HomeClient (client component)
 *     which receives the already-rendered books as a prop.
 */
import { fetchBooks } from "@/lib/books";
import HomeClient from "@/components/HomeClient";

// Route-segment cache: Next.js caches this page's output for 60 s.
// Combined with unstable_cache in fetchBooks, DB is hit at most once per minute
// for identical search queries.
export const revalidate = 60;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const books = await fetchBooks({ q });

  return (
    <main className="px-6 lg:px-16">
      {/* HERO — UNCHANGED */}
      <section className="pt-16 pb-20">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
              Buy &amp; Sell <span className="text-yellow-400">Used Books</span>
              <br />
              Easily
            </h1>
            <p className="mt-4 text-zinc-400 max-w-md">
              Competitive exam books, college textbooks &amp; notes — all at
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
          {q ? `Results for "${q}"` : "Recently Added"}
        </h2>

        {books.length === 0 ? (
          <p className="text-zinc-400">No books found.</p>
        ) : (
          // HomeClient handles client-side category pill filtering on the SSR data.
          // No round-trip needed for category changes since the set is already loaded.
          <HomeClient books={books} />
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
