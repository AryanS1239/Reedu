-- ============================================================
-- Reedu — PostgreSQL Performance Indexes
-- Run this in the Supabase Dashboard → SQL Editor
--
-- IMPORTANT: Run scripts/benchmark.ts BEFORE applying these
-- indexes to establish a genuine baseline, then run again after
-- to measure the actual improvement.
-- ============================================================


-- 1. pg_trgm extension — enables GIN trigram indexes.
--    ILIKE '%query%' with a GIN trgm index avoids a full sequential scan.
--    Without pg_trgm, ILIKE '%q%' (substring match) cannot use a B-tree index.
CREATE EXTENSION IF NOT EXISTS pg_trgm;


-- 2. GIN trigram index on title — used by ILIKE '%q%' searches.
--    Supports arbitrary substring matches, not just prefix matches.
CREATE INDEX IF NOT EXISTS idx_books_title_trgm
  ON books USING GIN (title gin_trgm_ops);


-- 3. GIN trigram index on author — for author-based searches.
CREATE INDEX IF NOT EXISTS idx_books_author_trgm
  ON books USING GIN (author gin_trgm_ops);


-- 4. Partial B-tree index for exam_category filter on active books.
--    Partial (WHERE is_active = TRUE) keeps the index small — inactive rows
--    are never queried in listings so they don't need to be indexed.
CREATE INDEX IF NOT EXISTS idx_books_exam_category
  ON books (exam_category)
  WHERE is_active = TRUE;


-- 5. Partial B-tree index for city filter on active books.
CREATE INDEX IF NOT EXISTS idx_books_city
  ON books (city)
  WHERE is_active = TRUE;


-- 6. Partial B-tree index for default sort (newest first) on active books.
--    The query always uses ORDER BY created_at DESC WHERE is_active = TRUE.
CREATE INDEX IF NOT EXISTS idx_books_active_created_at
  ON books (created_at DESC)
  WHERE is_active = TRUE;


-- 7. B-tree index on owner_id — used by my-listings and account page queries.
--    No partial filter since owners may also query their inactive listings.
CREATE INDEX IF NOT EXISTS idx_books_owner_id
  ON books (owner_id);


-- ============================================================
-- Verification — run after creating indexes:
--
--   EXPLAIN ANALYZE
--   SELECT id, title, author, price, city, exam_category
--   FROM books
--   WHERE is_active = TRUE
--     AND title ILIKE '%physics%'
--   ORDER BY created_at DESC
--   LIMIT 20;
--
-- Expected: "Index Scan using idx_books_title_trgm"  (Bitmap Heap Scan)
-- Without pg_trgm: "Seq Scan on books"
-- ============================================================
