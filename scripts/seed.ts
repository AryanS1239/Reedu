/**
 * scripts/seed.ts — Insert 500 realistic competitive-exam book rows.
 *
 * Usage:
 *   npx tsx scripts/seed.ts
 *
 * Requirements:
 *   NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.
 *   The service role key bypasses RLS so a real owner_id is not required.
 *
 * Set SEED_OWNER_ID to any valid UUID from your auth.users table,
 * or leave as the placeholder — Supabase RLS bypass means it will insert.
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

// Replace with a real UUID from your auth.users table if needed
const OWNER_ID =
  process.env.SEED_OWNER_ID ?? "00000000-0000-0000-0000-000000000001";

const CATEGORIES = [
  "JEE",
  "NEET",
  "UPSC",
  "CAT",
  "GATE",
  "SSC",
  "CLAT",
  "NDA",
  "Other",
];

const CITIES = [
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Pune",
  "Kolkata",
  "Jaipur",
  "Lucknow",
  "Ahmedabad",
  "Bhopal",
  "Patna",
];

const BOOK_TEMPLATES = [
  // JEE
  { title: "HC Verma Concepts of Physics Part 1", author: "H.C. Verma", cat: "JEE" },
  { title: "HC Verma Concepts of Physics Part 2", author: "H.C. Verma", cat: "JEE" },
  { title: "Problems in Physical Chemistry", author: "N. Avasthi", cat: "JEE" },
  { title: "Organic Chemistry", author: "M.S. Chauhan", cat: "JEE" },
  { title: "Maths for JEE Advanced Vol 1", author: "G. Tewani", cat: "JEE" },
  { title: "Maths for JEE Advanced Vol 2", author: "G. Tewani", cat: "JEE" },
  { title: "Physical Chemistry for JEE", author: "P. Bahadur", cat: "JEE" },
  { title: "Inorganic Chemistry for JEE", author: "J.D. Lee", cat: "JEE" },
  { title: "40 Years JEE Advanced Chapterwise", author: "D. Agarwal", cat: "JEE" },
  { title: "Coordinate Geometry for JEE", author: "S.L. Loney", cat: "JEE" },
  // NEET
  { title: "NCERT Biology Class 11", author: "NCERT", cat: "NEET" },
  { title: "NCERT Biology Class 12", author: "NCERT", cat: "NEET" },
  { title: "Objective Biology Vol 1", author: "Dinesh", cat: "NEET" },
  { title: "Objective Biology Vol 2", author: "Dinesh", cat: "NEET" },
  { title: "MTG NEET Champion Biology", author: "MTG Editorial", cat: "NEET" },
  { title: "32 Years NEET Chapterwise", author: "MTG Editorial", cat: "NEET" },
  { title: "Trueman's Elementary Biology", author: "M.P. Tyagi", cat: "NEET" },
  { title: "Objective Physics for NEET", author: "D.C. Pandey", cat: "NEET" },
  // UPSC
  { title: "Indian Polity", author: "M. Laxmikanth", cat: "UPSC" },
  { title: "Certificate Physical & Human Geography", author: "Goh Cheng Leong", cat: "UPSC" },
  { title: "History of Modern India", author: "Bipan Chandra", cat: "UPSC" },
  { title: "India's Struggle for Independence", author: "Bipan Chandra", cat: "UPSC" },
  { title: "Indian Economy", author: "Ramesh Singh", cat: "UPSC" },
  { title: "Environment for UPSC", author: "Shankar IAS", cat: "UPSC" },
  { title: "Ancient India", author: "R.S. Sharma", cat: "UPSC" },
  { title: "Art & Culture", author: "Nitin Singhania", cat: "UPSC" },
  { title: "Current Events for IAS Prelims", author: "CL Media", cat: "UPSC" },
  // CAT
  { title: "How to Prepare for Quantitative Aptitude", author: "Arun Sharma", cat: "CAT" },
  { title: "How to Prepare for Verbal Ability", author: "Arun Sharma", cat: "CAT" },
  { title: "Logical Reasoning & Data Interpretation", author: "Nishit Sinha", cat: "CAT" },
  { title: "Word Power Made Easy", author: "Norman Lewis", cat: "CAT" },
  { title: "CAT 25 Years Solved Papers", author: "Disha Publication", cat: "CAT" },
  // GATE
  { title: "GATE CS Chapterwise Solved Papers", author: "Disha Experts", cat: "GATE" },
  { title: "Algorithm Design", author: "Kleinberg & Tardos", cat: "GATE" },
  { title: "Operating System Concepts", author: "Silberschatz", cat: "GATE" },
  { title: "Computer Networks", author: "Andrew Tanenbaum", cat: "GATE" },
  { title: "Database System Concepts", author: "Silberschatz", cat: "GATE" },
  // SSC
  { title: "Quantitative Aptitude for SSC", author: "R.S. Aggarwal", cat: "SSC" },
  { title: "English for SSC CGL", author: "Plinth to Paramount", cat: "SSC" },
  { title: "General Awareness for SSC", author: "Lucent", cat: "SSC" },
  { title: "Kiran SSC CGL 52 Sets", author: "Kiran Prakashan", cat: "SSC" },
  // Other
  { title: "Aptitude for Competitive Exams", author: "R.S. Aggarwal", cat: "Other" },
  { title: "Verbal and Non-Verbal Reasoning", author: "R.S. Aggarwal", cat: "Other" },
  { title: "General Knowledge 2024", author: "Manohar Pandey", cat: "Other" },
];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateBook(index: number) {
  const template = BOOK_TEMPLATES[index % BOOK_TEMPLATES.length];
  const city = CITIES[randomInt(0, CITIES.length - 1)];
  const price = randomInt(60, 600);
  const condition = ["Like New", "Good", "Fair", "Slightly Used"][randomInt(0, 3)];

  return {
    owner_id: OWNER_ID,
    title: `${template.title}${index >= BOOK_TEMPLATES.length ? ` (Ed. ${Math.ceil(index / BOOK_TEMPLATES.length)})` : ""}`,
    author: template.author,
    price,
    city,
    exam_category: template.cat,
    description: `${condition} condition. Perfect for ${template.cat} preparation. Picked up during coaching, barely used. Selling at ₹${price} (original ₹${price + randomInt(100, 300)}).`,
    image_urls: [] as string[],
    is_active: true,
  };
}

async function seed() {
  const TOTAL = 500;
  const BATCH_SIZE = 50;

  console.log(`\n🌱 Seeding ${TOTAL} books in batches of ${BATCH_SIZE}...\n`);

  let inserted = 0;

  for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
    const batch = Array.from({ length: Math.min(BATCH_SIZE, TOTAL - i) }, (_, j) =>
      generateBook(i + j)
    );

    const { error } = await supabase.from("books").insert(batch);

    if (error) {
      console.error(`❌ Batch ${i / BATCH_SIZE + 1} failed:`, error.message);
    } else {
      inserted += batch.length;
      process.stdout.write(`   ✓ ${inserted}/${TOTAL} rows inserted\r`);
    }
  }

  console.log(`\n\n✅ Done. ${inserted} books seeded.\n`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
