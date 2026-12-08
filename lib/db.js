const { neon } = require('@neondatabase/serverless');

let ready = null;
function sql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  return neon(url);
}
// Creates the table on first use, so no migration step is needed.
async function db() {
  const q = sql();
  ready ??= q`CREATE TABLE IF NOT EXISTS responses (
    id TEXT PRIMARY KEY,
    answers JSONB NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    edits INT NOT NULL DEFAULT 0
  )`.catch(e => { ready = null; throw e; });
  await ready;
  return q;
}
module.exports = { db };
