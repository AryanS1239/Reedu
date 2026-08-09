import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { revalidateTag } from "next/cache";
import { BOOK_FIELDS } from "@/lib/books";

// Anon client — sufficient for public reads and auth-token verification
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } }
);

/* ===================================================
   GET — Filtered, sorted, paginated book listing
   Query params: q, category, city, sort, page, limit
   =================================================== */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const q = sp.get("q") ?? "";
    const category = sp.get("category") ?? "";
    const city = sp.get("city") ?? "";
    const sort = sp.get("sort") ?? "newest";
    const page = Math.max(1, parseInt(sp.get("page") ?? "1", 10));
    const limit = Math.min(48, parseInt(sp.get("limit") ?? "20", 10));
    const offset = (page - 1) * limit;

    let query = supabase
      .from("books")
      .select(BOOK_FIELDS)
      .eq("is_active", true);

    // Server-side text search (uses pg_trgm GIN index when present)
    if (q.trim().length >= 2) {
      query = query.ilike("title", `%${q.trim()}%`);
    }

    if (category && category !== "All") {
      query = query.eq("exam_category", category);
    }

    if (city.trim()) {
      query = query.ilike("city", `%${city.trim()}%`);
    }

    if (sort === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (sort === "price_desc") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data ?? [], {
      headers: {
        // Public read — cache at edge/CDN for 60 s; serve stale while revalidating
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}

/* ===========================
   POST — Create new listing
   =========================== */
export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } =
      await supabase.auth.getUser(token);

    if (userError || !userData.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, author, price, city, description, image_urls, exam_category } =
      body;

    const { data, error } = await supabase
      .from("books")
      .insert([
        {
          owner_id: userData.user.id,
          title,
          author,
          price,
          city,
          description,
          image_urls,
          exam_category: exam_category || null,
          is_active: true,
        },
      ])
      .select(BOOK_FIELDS)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Invalidate cached book listings so the new book appears immediately
    revalidateTag("books", { expire: 0 });

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create listing" },
      { status: 500 }
    );
  }
}
