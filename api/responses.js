const crypto = require('crypto');
const { db } = require('../lib/db');
const { KEYS, LEGACY } = require('../lib/fields');

function authorized(req) {
  const want = process.env.ADMIN_PASSWORD || '';
  const got = String(req.headers['x-admin-password'] || '');
  if (want.length < 8) return false; // refuse until a real password is configured
  const a = crypto.createHash('sha256').update(want).digest();
  const b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}

const COLS = ['respondent', 'submitted_at', 'updated_at', 'edits', 'backfilled', ...KEYS];
for (const l of LEGACY) {
  if (l.after) COLS.splice(COLS.indexOf(l.after) + 1, 0, l.key);
  else COLS.push(l.key);
}

// Responses saved before form version 3 came only from cardiology fellows (the eligibility
// question said so), so their training level and specialty are filled in for export.
// Nothing in the database is changed; `backfilled` = 1 marks these rows.
function withDerived(a) {
  const out = { ...a };
  if (!out.form_version) out.form_version = 'rotation' in a ? 2 : 1;
  out.backfilled = false;
  if ((out.form_version < 3 || out.fellow_year) && !out.training_level && !out.specialty) {
    out.training_level = 'Fellow';
    out.specialty = 'Cardiology';
    out.backfilled = true;
  }
  // Before form version 7, eligibility required wearable use, so every eligible respondent used one.
  if (!out.wearable_user && out.form_version < 7 && out.eligible === 'Yes') out.wearable_user = 'Yes';
  return out;
}

function csvCell(v) {
  if (Array.isArray(v)) v = v.join('; ');
  else if (v === true) v = '1';
  else if (v === false) v = '0';
  v = v == null ? '' : String(v);
  if (/^[=+\-@]/.test(v) && isNaN(Number(v))) v = "'" + v; // block spreadsheet formula injection
  return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!authorized(req)) return res.status(401).json({ error: 'wrong password' });
  try {
    const q = await db();
    const rows = await q`SELECT answers, submitted_at, updated_at, edits FROM responses ORDER BY submitted_at`;
    const out = rows.map((r, i) => ({
      respondent: 'R' + String(i + 1).padStart(3, '0'),
      submitted_at: new Date(r.submitted_at).toISOString(),
      updated_at: new Date(r.updated_at).toISOString(),
      edits: r.edits,
      ...withDerived(r.answers),
    }));
    if (req.query.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="beat-well-responses.csv"');
      return res.status(200).send('﻿' + [COLS.join(','), ...out.map(r => COLS.map(c => csvCell(r[c])).join(','))].join('\n'));
    }
    return res.status(200).json({ columns: COLS, rows: out });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server error' });
  }
};
