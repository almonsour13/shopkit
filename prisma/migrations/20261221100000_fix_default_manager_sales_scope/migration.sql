-- The bootstrap script may create built-in roles after the original
-- record-scope migration has already run. Correct only the untouched model
-- default; preserve explicitly customized scope objects.
UPDATE "Role"
SET "dataScopes" = '{"sales":"ALL"}'::jsonb
WHERE "slug" = 'manager'
  AND "dataScopes" = '{"sales":"OWN"}'::jsonb;
