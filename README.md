# BEAT-WELL

**Wearable-derived digital health metrics and wellbeing among residents and fellows.**
A national cross-sectional study using a one-time, anonymous web questionnaire for residents and fellows in U.S. graduate medical education programs, in any specialty.

| Section | Content |
| --- | --- |
| A | Eligibility, wearable use in the past 14 days, demographics and baseline health (Q1–6) |
| B | Training level, specialty and year, and work environment (Q7–17) |
| C | Lifestyle and personal habits (Q18–29) |
| D | WHO-5, exploratory wellbeing and functioning items, and lifestyle sustainability (Q30–36) |
| D (continued) | Single-item burnout measure |
| E | Wearable-derived metrics: device, dates and coverage, one value per metric for the last 7 days, app labels (Q37–39) |
| F | Digital health engagement (Q40–46) |

No account or login is needed to take the survey. Answers save to a Postgres database. The study team sees them at `/admin` (password protected) and can download a CSV.

## Layout

| Path | What it is |
| --- | --- |
| `public/schema.js` | **The questionnaire definition.** Every question, option, range and table row lives here. The page builds itself from it and the server validates against it. |
| `public/index.html` | The survey page |
| `public/admin.html` | Responses table and CSV download, at `/admin` |
| `api/submit.js` | `POST /api/submit`: validates and saves one response |
| `api/responses.js` | `GET /api/responses[?format=csv]`: needs the admin password |
| `lib/fields.js` | Server validation built from `schema.js` |
| `lib/db.js` | Database connection. Creates the `responses` table on first use. |

## Burnout measure (check before launch)

Section D (continued) holds the validated **single-item burnout measure** (Dolan et al., J Gen Intern Med. 2015;30:582–587), in the `INSTRUMENTS` array near the top of `public/schema.js`. It is marked `verified: false`: check the question and all five options against the article, then set `verified: true`. The flag is a record for the study team only, and participants don't see it. Answers are stored as `1`–`5` in the `burnout` column; a score of 3 or higher is commonly classified as burnout.

PROMIS Global Health v1.2 was included in form versions 1–4 and removed in version 5. Any answers already saved are still exported, in the `promis_global*` columns at the end of the CSV.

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

One row per respondent: `respondent` (R001…), `submitted_at`, `updated_at`, `edits`, `completed`, then every field in `public/schema.js`, in questionnaire order. Wearable values are named `w_<metric>` (for example `w_rhr`, `w_steps`), with sleep split into `w_sleep_h` and `w_sleep_m`. Average heart rate, bedtime and wake time, sleep respiratory rate, active energy, walking heart rate and sleep duration variability were asked in form versions 4–5 and removed in version 6; any saved answers are still exported at the end of the CSV. The reporting week is `week_end`, `wear_days` and `wear_nights`. Responses from form versions 1–3 used 14-day and two-week columns (`w_<metric>_14`, `_w1`, `_w2`, plus `end_14`, `end_w1`, `end_w2`, `days_worn`, `nights_worn` out of 14). Those columns are kept at the end of the CSV, so earlier answers are still exported. Height and weight have `_unit` columns, so convert units in analysis. Multi-select answers are separated by `; `. Yes/no flags are `1`/`0`. `commute_na` marks "Not applicable", the `_dnw` flags mark "Did not work", and `worn_unsure` marks "Unsure" for days and nights worn.

## Form versions and early responses

Each response records the version of the form it was submitted on, in `form_version`:

| Version | Who it was for |
| --- | --- |
| 1 | Pilot, cardiology fellows only |
| 2 | BEAT-WELL, general cardiovascular disease fellows only |
| 3 | BEAT-WELL, residents and fellows in any specialty |
| 4 | Wearable section asks for the last 7 days only, one value per metric |
| 5 | PROMIS Global Health removed |
| 6 | Fewer wearable metrics: resting HR, HRV, time asleep, steps, active minutes, sleep efficiency, Stand Hours, VO₂ max |
| 7 | Open to people who don't use a wearable (current) |

Responses saved before version 3 have no stored `form_version`. The export works it out from the fields they contain. Those respondents all qualified as cardiology fellows, so the export fills in `training_level = Fellow` and `specialty = Cardiology` for them and sets `backfilled = 1`. Nothing in the database is changed. Their original `fellow_year` answer (First / Second / Third / Other) is still exported, next to `training_year`. If an early respondent edits their answers, their `fellow_year` is kept.

When you change questions in `public/schema.js`, increase `FORM_VERSION` there. If you remove a question that already has answers, add its key to `LEGACY` in `lib/fields.js`, so its stored answers are still exported.

## Wearable users and non-users

From form version 7, eligibility no longer requires a wearable. Right after the eligibility question, everyone answers `wearable_user` (Yes/No: used a wearable in the past 14 days). People who answer No skip Section E (wearable data) and Q40–43 in Section F, and answer every other question, so the two groups can be compared. Q44–46 are asked of everyone.

Earlier versions only admitted wearable users, so the export fills in `wearable_user = Yes` for every eligible respondent before version 7. The admin page shows counts and mean WHO-5 for each group.
