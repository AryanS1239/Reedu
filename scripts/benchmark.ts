/**
 * scripts/benchmark.ts
 *
 * PROBLEM WITH THE ORIGINAL SCRIPT
 * ---------------------------------
 * The original script measured JavaScript round-trip time and assumed it would
 * be run before indexes were applied to get a baseline. Since indexes are already
 * applied, re-running it would only measure query variance — NOT index impact.
 * JS round-trip time also mixes network latency + PostgREST overhead with actual
 * DB execution time, making it a noisy and unreliable measure.
 *
 * HOW THIS SCRIPT PRODUCES A VALID COMPARISON
 * --------------------------------------------
 * It uses PostgreSQL's own query planner controls and EXPLAIN ANALYZE to produce
 * a genuine apples-to-apples comparison on the same dataset:
 *
 *   INDEXED path:
 *     Runs each query normally. PostgreSQL uses the GIN/B-tree indexes.
 *     EXPLAIN (ANALYZE, FORMAT JSON) returns the actual execution time in ms.
 *
 *   UNINDEXED path (sequential scan simulation):
 *     Calls a Supabase RPC function that sets:
 *       SET LOCAL enable_indexscan = OFF
 *       SET LOCAL enable_bitmapscan = OFF
 *     This forces PostgreSQL to use sequential scans for that session/transaction,
 *     even though the indexes physically exist. The function runs the same query
 *     under EXPLAIN ANALYZE and returns the same JSON plan.
 *
 * The LOCAL keyword means these settings expire at the end of the RPC transaction.
 * They do not affect the indexes or any other session.
 *
 * PREREQUISITE
 * ------------
 * You must create the bench_explain() helper function in Supabase ONCE.
 * The script will print the SQL and exit if the function is not found.
 *
 * USAGE
 * -----
 *   Step 1: Follow the printed SQL to create bench_explain() in Supabase Dashboard.
 *   Step 2: npx tsx scripts/benchmark.ts
 *
 * No seed is required but more rows produce more meaningful results.
 * Run scripts/seed.ts first if the table is nearly empty.
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.join(__dirname, "../.env.local") });

// Use the service role key so the RPC can run without RLS interference.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

// Raw SQL queries that match exactly what lib/books.ts sends to the database.
// They are passed as strings into bench_explain() and executed under EXPLAIN ANALYZE.
const FIELDS = [
  "id", "title", "author", "price", "city",
  "exam_category", "image_urls", "created_at", "owner_id",
].join(", ");

type QueryCase = {
  name: string;
  sql: string;
};

const CASES: QueryCase[] = [
  {
    name: "Default listing — newest first, limit 20",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "ILIKE search — title contains 'physics'",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND title ILIKE '%physics%'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "ILIKE search — title contains 'chemistry'",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND title ILIKE '%chemistry%'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "ILIKE search — title contains 'maths'",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND title ILIKE '%maths%'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "Category filter — exam_category = 'JEE'",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND exam_category = 'JEE'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "Category filter — exam_category = 'UPSC'",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND exam_category = 'UPSC'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
  {
    name: "City filter — city ILIKE '%Delhi%', page 2",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND city ILIKE '%Delhi%'
          ORDER BY created_at DESC
          LIMIT 20 OFFSET 20`,
  },
  {
    name: "Combined — ILIKE title + category filter",
    sql: `SELECT ${FIELDS} FROM books
          WHERE is_active = TRUE
            AND title ILIKE '%maths%'
            AND exam_category = 'JEE'
          ORDER BY created_at DESC
          LIMIT 20`,
  },
];

// ─── PostgreSQL EXPLAIN ANALYZE JSON shape (simplified) ───────────────────
type ExplainNode = {
  "Node Type": string;
  Plans?: ExplainNode[];
  [key: string]: unknown;
};

type ExplainResult = {
  Plan: ExplainNode;
  "Planning Time": number;
  "Execution Time": number;
};

// ─── Parse execution time from bench_explain RPC response ─────────────────
function parseExplainResult(rpcData: unknown): {
  execMs: number;
  planningMs: number;
  topNode: string;
} {
  const plan = rpcData as ExplainResult[];
  return {
    execMs: plan[0]["Execution Time"],
    planningMs: plan[0]["Planning Time"],
    topNode: plan[0].Plan["Node Type"],
  };
}

// ─── Call bench_explain RPC ────────────────────────────────────────────────
async function explainQuery(
  sql: string,
  useIndex: boolean
): Promise<{ execMs: number; planningMs: number; topNode: string }> {
  const { data, error } = await supabase.rpc("bench_explain", {
    query_sql: sql,
    use_index: useIndex,
  });

  if (error) {
    if (
      error.message?.includes("Could not find") ||
      error.message?.includes("function") ||
      error.code === "PGRST202"
    ) {
      printSetupInstructions();
      process.exit(1);
    }
    throw new Error(`bench_explain RPC error: ${error.message}`);
  }

  return parseExplainResult(data);
}

// ─── Run each query N times, report trimmed mean ──────────────────────────
const ITERATIONS = 5;

async function measure(
  sql: string,
  useIndex: boolean
): Promise<{ execMs: number; planningMs: number; topNode: string }> {
  const results = [];
  for (let i = 0; i < ITERATIONS; i++) {
    results.push(await explainQuery(sql, useIndex));
  }

  // Trimmed mean on execution time
  const sorted = results.slice().sort((a, b) => a.execMs - b.execMs);
  const trimmed = sorted.slice(1, -1);
  const avgExec =
    trimmed.reduce((s, r) => s + r.execMs, 0) / trimmed.length;
  const avgPlanning =
    trimmed.reduce((s, r) => s + r.planningMs, 0) / trimmed.length;

  return {
    execMs: avgExec,
    planningMs: avgPlanning,
    topNode: results[results.length - 1].topNode, // last run's plan node
  };
}

// ─── Main ──────────────────────────────────────────────────────────────────
async function run() {
  console.log("\n╔══════════════════════════════════════════════════════╗");
  console.log("║     Reedu — PostgreSQL Index Benchmark               ║");
  console.log("╚══════════════════════════════════════════════════════╝\n");
  console.log(`  Iterations  : ${ITERATIONS} per path (trimmed mean, drop min+max)`);
  console.log(`  Measurement : PostgreSQL Execution Time via EXPLAIN ANALYZE JSON`);
  console.log(`  Comparison  : INDEXED path vs SEQSCAN path (SET LOCAL enable_indexscan/bitmapscan OFF)`);
  console.log(`  Database    : ${process.env.NEXT_PUBLIC_SUPABASE_URL}\n`);

  // Probe that the function exists before running everything
  console.log("  Checking bench_explain() function...");
  await explainQuery(
    "SELECT 1 FROM books WHERE is_active = TRUE LIMIT 1",
    true
  );
  console.log("  ✓ bench_explain() found. Proceeding.\n");

  // Check row count for context
  const { count } = await supabase
    .from("books")
    .select("id", { count: "exact", head: true })
    .eq("is_active", true);
  console.log(`  Active rows in books table: ${count ?? "unknown"}\n`);

  if ((count ?? 0) < 100) {
    console.warn(
      "  ⚠  Fewer than 100 rows. Run scripts/seed.ts for meaningful results.\n"
    );
  }

  console.log("─".repeat(88));
  console.log(
    `  ${"Query".padEnd(46)} ${"INDEXED (ms)".padStart(12)} ${"SEQ SCAN (ms)".padStart(13)} ${"Speedup".padStart(9)}`
  );
  console.log("─".repeat(88));

  type Row = {
    name: string;
    indexedMs: number;
    seqMs: number;
    indexedNode: string;
    seqNode: string;
    speedup: number;
  };

  const rows: Row[] = [];

  for (const c of CASES) {
    // Run indexed path first
    const indexed = await measure(c.sql, true);
    // Run sequential-scan-forced path
    const seq = await measure(c.sql, false);

    const speedup = seq.execMs / indexed.execMs;
    rows.push({
      name: c.name,
      indexedMs: indexed.execMs,
      seqMs: seq.execMs,
      indexedNode: indexed.topNode,
      seqNode: seq.topNode,
      speedup,
    });

    const label = c.name.padEnd(46).substring(0, 46);
    const idxStr = indexed.execMs.toFixed(2).padStart(12);
    const seqStr = seq.execMs.toFixed(2).padStart(13);
    const spStr = `${speedup.toFixed(1)}x`.padStart(9);
    const verdict =
      speedup >= 2
        ? " ← index wins"
        : speedup >= 1.2
        ? " ← modest gain"
        : " ← similar";
    console.log(`  ${label} ${idxStr} ${seqStr} ${spStr}${verdict}`);
  }

  console.log("─".repeat(88));

  // Summary
  const avgSpeedup =
    rows.reduce((s, r) => s + r.speedup, 0) / rows.length;
  const avgIndexed =
    rows.reduce((s, r) => s + r.indexedMs, 0) / rows.length;
  const avgSeq =
    rows.reduce((s, r) => s + r.seqMs, 0) / rows.length;
  const overallPct = ((1 - avgIndexed / avgSeq) * 100).toFixed(1);

  console.log(`\n  ${"Overall average".padEnd(46)} ${avgIndexed.toFixed(2).padStart(12)} ${avgSeq.toFixed(2).padStart(13)} ${avgSpeedup.toFixed(1).padStart(8)}x`);

  console.log("\n╔══════════════════════════════════════════════════════╗");
  console.log(`║  DB EXECUTION TIME REDUCTION:  ${overallPct.padStart(6)}%               ║`);
  console.log("╚══════════════════════════════════════════════════════╝\n");

  console.log("  QUERY PLAN NODES (confirms what PostgreSQL actually used):\n");
  for (const r of rows) {
    const label = r.name.substring(0, 52).padEnd(52);
    console.log(`  ${label}`);
    console.log(`      indexed  → ${r.indexedNode}`);
    console.log(`      seqscan  → ${r.seqNode}\n`);
  }

  console.log("  NOTES:");
  console.log("  • 'Execution Time' is pure PostgreSQL time (from EXPLAIN ANALYZE).");
  console.log("  • Network latency and PostgREST overhead are NOT included.");
  console.log("  • ILIKE searches should show the highest speedup (pg_trgm GIN).");
  console.log("  • Category/sort queries may show smaller gains (B-tree partial indexes).");
  console.log("  • On very small datasets (<500 rows), seq scans can beat index scans.");
  console.log("  • The improvement grows as data volume grows.\n");
}

// ─── Setup instructions ───────────────────────────────────────────────────
function printSetupInstructions() {
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║  bench_explain() function not found in your Supabase database.  ║
╚══════════════════════════════════════════════════════════════════╝

Run the following SQL ONCE in Supabase Dashboard → SQL Editor:

─────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION bench_explain(
  query_sql text,
  use_index boolean DEFAULT true
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  IF NOT use_index THEN
    -- Force sequential scan for this transaction only (LOCAL = transaction scope)
    PERFORM set_config('enable_indexscan',  'off', true);
    PERFORM set_config('enable_bitmapscan', 'off', true);
  END IF;

  EXECUTE format(
    'EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) %s',
    query_sql
  ) INTO result;

  IF NOT use_index THEN
    PERFORM set_config('enable_indexscan',  'on', true);
    PERFORM set_config('enable_bitmapscan', 'on', true);
  END IF;

  RETURN result;
END;
$$;

-- Allow the anon and service_role keys to call this function
GRANT EXECUTE ON FUNCTION bench_explain(text, boolean) TO anon;
GRANT EXECUTE ON FUNCTION bench_explain(text, boolean) TO service_role;

─────────────────────────────────────────────────────────────────

After running that SQL, run the benchmark again:
  npx tsx scripts/benchmark.ts
`);
}

run().catch((err) => {
  console.error("\nBenchmark failed:", err.message ?? err);
  process.exit(1);
});
