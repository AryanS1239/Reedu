/**
 * /books/[id] — Book detail page (React Server Component).
 *
 * Changes:
 * - Added AddToCartButton (was missing entirely — the user's original complaint).
 * - SELECT only needed columns instead of SELECT *.
 * - export const revalidate = 3600 caches this page for 1 hour at the route level.
 * - Filter is_active = true so deleted books show 404.
 */
import { notFound } from "next/navigation";
import { Book } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton";
import { fetchBookById } from "@/lib/books";

// Cache book detail pages for 1 hour (invalidated by revalidateTag("books") on mutation)
export const revalidate = 3600;

export default async function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = await fetchBookById(id);

  if (!book) return notFound();

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-[#060b1f] to-black text-white px-6 pt-24">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
        {book.image_urls && book.image_urls.length > 0 ? (
          <img
            src={book.image_urls[0]}
            className="rounded-2xl object-cover w-full max-h-[600px]"
            alt={book.title}
          />
        ) : (
          <div className="rounded-2xl bg-zinc-800/30 w-full min-h-[400px] flex flex-col items-center justify-center text-zinc-500 border border-zinc-800">
            <Book size={64} className="opacity-40 mb-4" />
            <span className="text-sm font-medium uppercase tracking-wider">No Image Available</span>
          </div>
        )}

        <div>
          {book.exam_category && (
            <span className="inline-block mb-3 text-xs px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300">
              {book.exam_category}
            </span>
          )}

          <h1 className="text-4xl font-bold">{book.title}</h1>
          <p className="text-gray-400 mt-2">by {book.author}</p>

          <p className="mt-6 text-lg">{book.description}</p>

          <p className="mt-6 text-3xl text-yellow-400 font-bold">
            ₹{book.price}
          </p>

          <p className="mt-2 text-sm text-gray-400">City: {book.city}</p>

          {/* Add to Cart — was missing before */}
          <div className="mt-8">
            <AddToCartButton book={book} />
          </div>
        </div>
      </div>
    </main>
  );
}
