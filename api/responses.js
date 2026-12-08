const crypto = require('crypto');
const { db } = require('../lib/db');
const { FIELDS } = require('../lib/fields');

function authorized(req) {
  const want = process.env.ADMIN_PASSWORD || '';
  const got = String(req.headers['x-admin-password'] || '');
  if (want.length < 8) return false; // refuse until a real password is configured
  const a = crypto.createHash('sha256').update(want).digest();
  const b = crypto.createHash('sha256').update(got).digest();
  return crypto.timingSafeEqual(a, b);
}

const COLS = ['respondent', 'submitted_at', 'updated_at', 'edits', ...Object.keys(FIELDS)];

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
      ...r.answers,
    }));
    if (req.query.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="cardiology-fellow-survey.csv"');
      return res.status(200).send('﻿' + [COLS.join(','), ...out.map(r => COLS.map(c => csvCell(r[c])).join(','))].join('\n'));
    }
    return res.status(200).json({ columns: COLS, rows: out });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server error' });
  }
};
