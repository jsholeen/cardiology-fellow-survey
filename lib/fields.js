// Every field the survey may send, with how to check it. Anything else is dropped.
const opt = (...v) => ({ type: 'choice', values: v });
const num = (min, max, int = true) => ({ type: 'number', min, max, int });
const flag = { type: 'bool' };
const text = { type: 'text', max: 80 };

const FIELDS = {
  completed: flag,
  eligible: opt('Yes', 'No'),
  age: num(18, 80), age_pna: flag,
  sex: opt('Female', 'Male', 'Intersex or another sex', 'Prefer not to answer'),
  fellow_year: opt('First', 'Second', 'Third', 'Other'),
  work_hours: opt('<40', '40–49', '50–59', '60–69', '70–79', '≥80'),
  call: { type: 'multi', values: ['In-house overnight', 'Night float', 'Overnight home call', 'Weekend daytime call', 'No call'] },
  overnights: num(0, 14),
  assignment: opt('ICU/CCU', 'Inpatient/consults', 'Cath/EP', 'Clinic/imaging', 'Research/elective', 'Leave', 'Mixed/other'),
  who5_1: num(0, 5), who5_2: num(0, 5), who5_3: num(0, 5), who5_4: num(0, 5), who5_5: num(0, 5),
  who5_raw: num(0, 25), who5_pct: num(0, 100),
  productivity: num(0, 10), productivity_dnw: flag,
  concentration: num(0, 10), concentration_dnw: flag,
  device: opt('Apple Watch', 'Samsung Galaxy Watch', 'Fitbit/Pixel Watch', 'Garmin', 'Oura', 'WHOOP', 'Other'),
  device_model: text, device_app: text,
  week_end: { type: 'date' }, week_end_na: flag,
  wear_days: num(0, 7), wear_nights: num(0, 7), wear_unsure: flag,
  steps: num(0, 100000, false), steps_na: flag,
  hr: num(25, 220, false), hr_na: flag,
  hrv: num(1, 400, false), hrv_na: flag,
  sleep_h: num(0, 16), sleep_m: num(0, 59), sleep_na: flag,
  stand: num(0, 24, false), stand_na: flag,
  rhr: num(25, 150, false), rhr_na: flag,
  hrv_label: text, stand_label: text,
};

// Returns a clean object, or throws with a message naming the bad field.
function clean(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('answers missing');
  const out = {};
  for (const [k, spec] of Object.entries(FIELDS)) {
    let v = input[k];
    if (v === undefined || v === null || v === '') { out[k] = spec.type === 'multi' ? [] : spec.type === 'bool' ? false : null; continue; }
    switch (spec.type) {
      case 'bool': out[k] = v === true; break;
      case 'choice': if (!spec.values.includes(v)) throw new Error(`bad value for ${k}`); out[k] = v; break;
      case 'multi':
        if (!Array.isArray(v) || v.some(x => !spec.values.includes(x))) throw new Error(`bad value for ${k}`);
        out[k] = [...new Set(v)]; break;
      case 'number': {
        const n = Number(v);
        if (!Number.isFinite(n) || n < spec.min || n > spec.max || (spec.int && !Number.isInteger(n))) throw new Error(`out of range: ${k}`);
        out[k] = n; break;
      }
      case 'date':
        if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error(`bad date: ${k}`);
        out[k] = v; break;
      case 'text': out[k] = String(v).slice(0, spec.max); break;
    }
  }
  return out;
}

module.exports = { FIELDS, clean };
