// Server-side validation, driven by the same questionnaire definition the page uses.
const S = require('../public/schema.js');

const FIELDS = [
  { key: 'completed', t: 'bool' },
  { key: 'form_version', t: 'num', min: 1, max: 99, int: true },
  ...S.fields(),
  { key: 'who5_raw', t: 'num', min: 0, max: 25, int: true },
  { key: 'who5_pct', t: 'num', min: 0, max: 100, int: true },
];
const KEYS = FIELDS.map(f => f.key);

// Fields from earlier versions of the form. They are no longer asked, but answers already stored
// are kept in the database, preserved when an early respondent edits, and still exported.
// Each entry is exported right after the field named in `after`.
const LEGACY = [{ key: 'fellow_year', after: 'training_year' }];
// Form versions 1-3 asked for wearable values over 14 days plus two separate weeks.
// Those answers are exported at the end of the CSV, after every current column.
for (const k of ['end_14', 'end_w1', 'end_w2', 'days_worn', 'nights_worn']) LEGACY.push({ key: k });
// Form versions 1-4 included PROMIS Global Health v1.2; its stored answers are exported too.
for (const k of ['01', '02', '03', '04', '05', '09r', '06', '10r', '08r', '07r']) LEGACY.push({ key: 'promis_global' + k });
// Wearable metrics asked in form versions 4-5 and removed in version 6.
for (const k of ['w_avghr', 'w_sleepvar', 'w_bed', 'w_wake', 'w_resp', 'w_kcal', 'w_walkhr', 'sleepvar_label']) LEGACY.push({ key: k });
for (const c of ['14', 'w1', 'w2'])
  for (const m of ['rhr', 'hrv', 'sleep_h', 'sleep_m', 'steps', 'active', 'avghr', 'sleepvar', 'bed', 'wake', 'sleepeff', 'resp', 'kcal', 'stand', 'walkhr', 'vo2'])
    LEGACY.push({ key: `w_${m}_${c}` });

// Returns a clean object holding only known fields, or throws naming the first bad one.
function clean(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('answers missing');
  const out = {};
  for (const f of FIELDS) {
    const v = input[f.key];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) {
      out[f.key] = f.t === 'multi' ? [] : f.t === 'bool' ? false : null;
      continue;
    }
    const bad = why => { throw new Error(`${why}: ${f.key}`); };
    switch (f.t) {
      case 'bool': out[f.key] = v === true; break;
      case 'choice': if (!f.values.includes(String(v))) bad('bad value'); out[f.key] = String(v); break;
      case 'multi':
        if (!Array.isArray(v) || v.some(x => !f.values.includes(x))) bad('bad value');
        out[f.key] = [...new Set(v)];
        if (f.max && out[f.key].length > f.max) bad('too many choices');
        break;
      case 'num': case 'unitnum': {
        const n = Number(v);
        let [lo, hi] = [f.min, f.max];
        if (f.t === 'unitnum') {
          const unit = input[f.key + '_unit'];
          if (!f.units[unit]) bad('unit missing');
          [lo, hi] = f.units[unit];
        }
        if (!Number.isFinite(n) || n < lo || n > hi || (f.int && !Number.isInteger(n))) bad('out of range');
        out[f.key] = n;
        break;
      }
      case 'date': if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) bad('bad date'); out[f.key] = v; break;
      case 'time': if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) bad('bad time'); out[f.key] = v; break;
      case 'text': out[f.key] = String(v).slice(0, f.max || 80); break;
    }
  }
  return out;
}

module.exports = { FIELDS, KEYS, LEGACY, clean };
