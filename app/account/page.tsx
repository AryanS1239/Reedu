"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import BookCard from "@/components/BookCard";

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [myBooks, setMyBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAccount() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(session.user);

      const { data: books } = await supabase
        .from("books")
        .select("*")
        .eq("owner_id", session.user.id)
        .order("created_at", { ascending: false });

      setMyBooks(books || []);
      setLoading(false);
    }

    loadAccount();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading account...
      </div>
    );
  }

  // 🔴 NOT LOGGED IN
  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-[#060b1f] to-black text-white px-6">
        <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
          <h1 className="text-3xl font-bold mb-4">
            You’re not signed in
          </h1>

          <p className="text-white/60 mb-8">
            Sign in to manage your listings and view your account.
          </p>

          <Link
            href="/login"
            className="inline-block bg-yellow-400 hover:bg-yellow-300 text-black font-semibold px-6 py-3 rounded-xl transition"
          >
            Sign in to Reedu
          </Link>
        </div>
      </main>
    );
  }

  // ✅ LOGGED IN
  return (
    <main className="min-h-screen px-6 py-16 text-white bg-gradient-to-br from-black via-[#060b1f] to-black">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* PROFILE */}
        <section className="flex flex-col md:flex-row items-center gap-6 bg-white/5 border border-white/10 rounded-2xl p-8">
          <div className="w-24 h-24 rounded-full bg-yellow-400 text-black flex items-center justify-center text-3xl font-bold">
            {user.email?.[0].toUpperCase()}
          </div>

          <div>
            <h1 className="text-3xl font-bold">My Account</h1>
            <p className="text-white/60 mt-1">{user.email}</p>
          </div>

          <button
            onClick={async () => {
              await supabase.auth.signOut();
              location.href = "/";
            }}
            className="md:ml-auto px-5 py-2 rounded-full bg-red-500/20 text-red-300 hover:bg-red-500/30 transition"
          >
            Logout
          </button>
        </section>

        {/* MY LISTINGS */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">
            My Listings
          </h2>

          {myBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {myBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          ) : (
            <p className="text-white/50">
              You haven’t listed any books yet.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
