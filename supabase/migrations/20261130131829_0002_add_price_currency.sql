/*
# Add price and currency to spare_parts

1. Changes
   - Adds `price` numeric column (nullable) to `spare_parts`.
   - Adds `currency` text column (nullable, default NULL) to `spare_parts`.

2. Data safety
   - ADD COLUMN only; no existing columns are dropped, renamed, or retyped.
   - Existing rows get NULL price and NULL currency — the UI shows a dash
     for empty values per the spec.

3. Security
   - No policy or grant changes needed: the new columns are covered by the
     existing table-level SELECT/INSERT/UPDATE/DELETE grants to
     anon, authenticated.
*/

ALTER TABLE spare_parts ADD COLUMN IF NOT EXISTS price numeric(12,2);
ALTER TABLE spare_parts ADD COLUMN IF NOT EXISTS currency text;
