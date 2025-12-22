import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { notFound } from "next/navigation";

export default async function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const { data: book } = await supabaseAdmin
    .from("books")
    .select("*")
    .eq("id", id)
    .single();

  if (!book) return notFound();

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-[#060b1f] to-black text-white px-6 pt-24">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
        <img
          src={book.image_urls?.[0] || "/placeholder.png"}
          className="rounded-2xl object-cover w-full"
        />

        <div>
          <h1 className="text-4xl font-bold">{book.title}</h1>
          <p className="text-gray-400 mt-2">by {book.author}</p>

          <p className="mt-6 text-lg">{book.description}</p>

          <p className="mt-6 text-3xl text-yellow-400 font-bold">
            ₹{book.price}
          </p>

          <p className="mt-2 text-sm text-gray-400">
            City: {book.city}
          </p>
        </div>
      </div>
    </main>
  );
}
