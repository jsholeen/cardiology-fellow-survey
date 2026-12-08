# Cardiology Fellow Wellbeing Survey

A one-time, anonymous web survey for U.S. general cardiology fellows, in three parts:

1. **About you**: eligibility, age, sex, fellowship year, work hours, call and main assignment
2. **Wellbeing and functioning at work**: WHO-5 plus 0–10 productivity and concentration ratings
3. **Wearable and phone health data**: weekly averages copied from the fellow's wearable app

No account or login is needed to take it. Answers save to a Postgres database. The survey owner sees them at `/admin` (password protected) and can download a CSV.

## Layout

| Path | What it is |
| --- | --- |
| `public/index.html` | The survey (static page) |
| `public/admin.html` | Responses table and CSV download, at `/admin` |
| `api/submit.js` | `POST /api/submit`: validates and saves one response |
| `api/responses.js` | `GET /api/responses[?format=csv]`: needs the admin password |
| `lib/fields.js` | Every allowed field and its valid values or range. The server drops anything else. |
| `lib/db.js` | Database connection. Creates the `responses` table on first use. |

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this GitHub repository. Keep the defaults (no build command needed).
2. In the project, open **Storage → Create Database → Neon (Postgres)**, then connect it to the project. This adds `DATABASE_URL` automatically.
3. In **Settings → Environment Variables**, add `ADMIN_PASSWORD`: a long password of at least 8 characters, used for `/admin`.
4. **Redeploy** so the new variables take effect.
5. Open the site and submit a test response, then check it at `/admin`. To clear test rows, run this in Neon's SQL editor: `DELETE FROM responses;`

## How responses work

- Each browser gets a random respondent id, kept in local storage. Submitting again from the same browser **updates** that respondent's row (`edits` counts the updates) instead of adding a new one.
- Nothing identifying is collected: no name, email or IP address. Vercel's own request logs may still record IP addresses, so mention that in your consent text if it matters to your IRB.
- Someone could submit more than once from different browsers. A link-only survey has no way to prevent this. If it matters, give each fellow a unique link or code.
- WHO-5 scores are calculated in the browser and saved as `who5_raw` (0–25) and `who5_pct` (raw × 4). They are blank unless all five items were answered.

## CSV columns

One row per respondent: `respondent` (R001…), `submitted_at`, `updated_at`, `edits`, then each field in `lib/fields.js`. Multi-select call types are separated by `; `. Yes/no flags are `1`/`0`. The `_na`, `_pna`, `_dnw` and `_unsure` flags mark "Unavailable", "Prefer not to answer", "Did not work" and "Unsure".
