/*
 * BEAT-WELL questionnaire definition.
 * This one file drives both the survey page (what is shown) and the server (what is accepted).
 * Edit question wording, options or ranges here; nothing else needs to change.
 */
(function (root) {
  // ---- small helpers to keep the definitions readable ----
  const radio = (key, text, opts, extra = {}) => ({ type: 'radio', key, text, opts, ...extra });
  const check = (key, text, opts, extra = {}) => ({ type: 'check', key, text, opts, ...extra });
  const num = (key, text, min, max, unit, extra = {}) => ({ type: 'num', key, text, min, max, unit, ...extra });
  const scale = (key, text, lo, hi, extra = {}) => ({ type: 'scale', key, text, lo, hi, ...extra });
  const text = (key, label, extra = {}) => ({ type: 'text', key, text: label, max: 80, ...extra });
  const group = (text, parts, extra = {}) => ({ type: 'group', text, parts, ...extra });
  const YN = ['Yes', 'No'];
  const SPECIALTIES = ['Anesthesiology', 'Cardiology', 'Dermatology', 'Emergency medicine', 'Endocrinology', 'Family medicine', 'Gastroenterology', 'General surgery', 'Hematology/oncology', 'Infectious disease', 'Internal medicine', 'Nephrology', 'Neurology', 'Neurosurgery', 'Obstetrics and gynecology', 'Ophthalmology', 'Orthopaedic surgery', 'Otolaryngology', 'Pathology', 'Pediatrics', 'Physical medicine and rehabilitation', 'Psychiatry', 'Pulmonary/critical care', 'Radiation oncology', 'Radiology', 'Rheumatology', 'Surgical subspecialty', 'Urology', 'Other (please specify)'];
  // Bump when questions change, so analysis can tell which form each respondent saw.
  // 1 = cardiology-fellow pilot, 2 = BEAT-WELL cardiology fellows, 3 = residents and fellows, all specialties.
  const FORM_VERSION = 3;
  const PNA = 'Prefer not to answer';

  // ---- Validated instruments (Section D, continued) ----
  // Paste the OFFICIAL wording, response options and values here from the licensed source.
  // Until at least one instrument is added, the page shows a "draft, not for distribution" banner.
  // Format:
  //   { id: 'promis', title: 'PROMIS Global Health v1.2', note: 'optional instructions shown above the items',
  //     items: [ { key: 'promis_01', text: '<official item wording>',
  //                opts: [ { v: 5, label: '<official label>' }, { v: 4, label: '...' } ] } ] }
  // Keys must be unique and use only letters, digits and underscores.
  // REQUIRED lists the instrument ids that must be present AND marked verified: true before launch.
  const REQUIRED = ['promis', 'burnout'];
  const EXC = ['Excellent', 'Very good', 'Good', 'Fair', 'Poor'];
  const lab = arr => arr.map(x => ({ v: x, label: x }));
  const INSTRUMENTS = [
    {
      id: 'promis',
      title: 'PROMIS Global Health v1.2',
      // Entered from the published form but NOT yet checked against the official HealthMeasures PDF.
      // Compare every stem and option, then set verified: true.
      verified: false,
      note: 'Please respond to each question or statement by marking one box per row.',
      source: 'PROMIS Scale v1.2 – Global Health. © PROMIS Health Organization and PROMIS Cooperative Group. Used under the HealthMeasures terms of use.',
      // Answers are stored as the response label; apply the official v1.2 scoring (including the
      // recodes for Global07r, Global08r and Global10r) in analysis.
      items: [
        { key: 'promis_global01', id: 'Global01', text: 'In general, would you say your health is:', opts: lab(EXC) },
        { key: 'promis_global02', id: 'Global02', text: 'In general, would you say your quality of life is:', opts: lab(EXC) },
        { key: 'promis_global03', id: 'Global03', text: 'In general, how would you rate your physical health?', opts: lab(EXC) },
        { key: 'promis_global04', id: 'Global04', text: 'In general, how would you rate your mental health, including your mood and your ability to think?', opts: lab(EXC) },
        { key: 'promis_global05', id: 'Global05', text: 'In general, how would you rate your satisfaction with your social activities and relationships?', opts: lab(EXC) },
        { key: 'promis_global09r', id: 'Global09r', text: 'In general, please rate how well you carry out your usual social activities and roles. (This includes activities at home, at work and in your community, and responsibilities as a parent, child, spouse, employee, friend, etc.)', opts: lab(EXC) },
        { key: 'promis_global06', id: 'Global06', text: 'To what extent are you able to carry out your everyday physical activities such as walking, climbing stairs, carrying groceries, or moving a chair?', opts: lab(['Completely', 'Mostly', 'Moderately', 'A little', 'Not at all']) },
        { key: 'promis_global10r', id: 'Global10r', lead: 'In the past 7 days…', text: 'How often have you been bothered by emotional problems such as feeling anxious, depressed or irritable?', opts: lab(['Never', 'Rarely', 'Sometimes', 'Often', 'Always']) },
        { key: 'promis_global08r', id: 'Global08r', text: 'How would you rate your fatigue on average?', opts: lab(['None', 'Mild', 'Moderate', 'Severe', 'Very severe']) },
        { key: 'promis_global07r', id: 'Global07r', text: 'How would you rate your pain on average?', row: true,
          opts: Array.from({ length: 11 }, (_, i) => ({ v: String(i), label: i === 0 ? '0 – No pain' : i === 10 ? '10 – Worst pain imaginable' : String(i) })) },
      ],
    },
    {
      id: 'burnout',
      title: 'Burnout',
      // Entered from the published measure but NOT yet checked against the source article.
      // Compare the stem and all five options, then set verified: true.
      verified: false,
      source: 'Single-item burnout measure. Dolan ED, et al. J Gen Intern Med. 2015;30:582–587. doi:10.1007/s11606-014-3112-6.',
      // Stored as 1–5; a score of 3 or higher is commonly classified as burnout.
      items: [
        { key: 'burnout', id: 'Burnout', text: 'Overall, based on your definition of burnout, how would you rate your level of burnout?',
          opts: [
            { v: '1', label: 'I enjoy my work. I have no symptoms of burnout.' },
            { v: '2', label: 'Occasionally I am under stress, and I don’t always have as much energy as I once did, but I don’t feel burned out.' },
            { v: '3', label: 'I am definitely burning out and have one or more symptoms of burnout, such as physical and emotional exhaustion.' },
            { v: '4', label: 'The symptoms of burnout that I’m experiencing won’t go away. I think about frustration at work a lot.' },
            { v: '5', label: 'I feel completely burned out and often wonder if I can go on. I am at the point where I may need some changes or may need to seek some sort of help.' },
          ] },
      ],
    },
  ];
  const ready = () => REQUIRED.every(id => INSTRUMENTS.some(i => i.id === id && i.verified));

  const WHO5 = [
    'I have felt cheerful and in good spirits',
    'I have felt calm and relaxed',
    'I have felt active and vigorous',
    'I woke up feeling fresh and rested',
    'My daily life has been filled with things that interest me',
  ];

  // Wearable table rows. Every row has a 14-day column and two weekly columns.
  const WEAR_COLS = [['14', '14 days'], ['w1', 'Week 1'], ['w2', 'Week 2']];
  const WEAR_ROWS = [
    { k: 'rhr', label: 'Resting heart rate', unit: 'bpm', min: 25, max: 150 },
    { k: 'hrv', label: 'Heart rate variability', unit: 'ms', min: 1, max: 400 },
    { k: 'sleep', label: 'Time asleep', unit: 'h:min', hm: true },
    { k: 'steps', label: 'Daily steps', unit: 'steps/day', min: 0, max: 100000 },
    { k: 'active', label: 'Daily exercise/active minutes', unit: 'min/day', min: 0, max: 1440 },
    { k: 'avghr', label: 'Average heart rate', unit: 'bpm', min: 25, max: 220 },
    { k: 'sleepvar', label: 'Sleep duration variability (if shown)', unit: 'min', min: 0, max: 720 },
    { k: 'bedwake', label: 'Typical bedtime / wake time', unit: 'time/time', times: true },
    { k: 'sleepeff', label: 'Sleep efficiency', unit: '%', min: 0, max: 100 },
    { k: 'resp', label: 'Sleep respiratory rate', unit: 'breaths/min', min: 4, max: 40 },
    { k: 'kcal', label: 'Daily active energy', unit: 'kcal/day', min: 0, max: 10000 },
    { k: 'stand', label: 'Daily Stand Hours (Apple Watch)', unit: 'h/day', min: 0, max: 24 },
    { k: 'walkhr', label: 'Walking heart rate', unit: 'bpm', min: 25, max: 220 },
    { k: 'vo2', label: 'VO₂ max (latest in period)', unit: 'mL/kg/min', min: 10, max: 100 },
  ];

  const SECTIONS = [
    {
      id: 'A', tab: 'Demographics', title: 'Demographics and baseline health',
      qs: [
        radio('eligible', 'Eligibility. Are you 18 or older, currently a resident or fellow in an accredited U.S. graduate medical education program, and have you used a wearable in the past 14 days?', ['Yes', 'No'], { n: 'E', labels: { No: 'No (end survey)' } }),
        group('Age and sex', [
          num('age', 'Age', 18, 80, 'years'),
          radio('sex', 'Sex', ['Female', 'Male', 'Intersex/other', PNA]),
        ]),
        group('Height and current weight', [
          { type: 'unitnum', key: 'height', text: 'Height', units: { cm: [100, 230], inches: [40, 90] } },
          { type: 'unitnum', key: 'weight', text: 'Weight', units: { kg: [30, 250], lb: [66, 550] } },
        ]),
        group('Relationship and household', [
          radio('relationship', 'Relationship', ['Single', 'Partnered/married', 'Other', PNA]),
          radio('living_alone', 'Living alone?', YN),
          radio('caregiving', 'Caregiving responsibilities?', YN),
        ]),
        check('conditions', 'Diagnosed health conditions (select all)', ['Hypertension', 'Diabetes/prediabetes', 'Dyslipidemia', 'Sleep apnea', 'Insomnia', 'Thyroid disease', 'Anxiety', 'Depression', 'Other', 'None', PNA], { excl: ['None', PNA] }),
        check('medications', 'Current medications (select all)', ['Rate-lowering drugs', 'Stimulants', 'Sleep aids/sedatives', 'Antidepressants', 'Other medications affecting HR or sleep', 'None', PNA], { excl: ['None', PNA] }),
        radio('acute_illness', 'Acute illness or injury in the past 14 days?', YN),
      ],
    },
    {
      id: 'B', tab: 'Training', title: 'Training and work environment',
      intro: 'Unless otherwise specified, answer for the past 14 complete days.',
      qs: [
        group('Training level, specialty and year', [
          { type: 'select', key: 'training_level', text: 'Level of training', opts: ['Resident', 'Fellow'] },
          { type: 'select', key: 'specialty', text: 'Specialty', opts: SPECIALTIES },
          text('specialty_other', 'Specialty (please specify)', { show: { key: 'specialty', eq: 'Other (please specify)' } }),
          { type: 'select', key: 'training_year', text: 'Training year', opts: ['PGY-1', 'PGY-2', 'PGY-3', 'PGY-4', 'PGY-5', 'PGY-6', 'PGY-7', 'PGY-8 or higher'] },
        ]),
        group('Program setting and region', [
          radio('setting', 'Setting', ['University-based', 'Community-based', 'Other/unsure']),
          radio('region', 'Region', ['Northeast', 'Midwest', 'South', 'West', 'Other/unsure']),
        ]),
        num('work_hours', 'Average weekly work hours, including work from home', 0, 168, 'hours/week'),
        check('call', 'Call type (select all)', ['In-house overnight', 'Night float', 'Overnight home call', 'Weekend daytime', 'No call'], { excl: ['No call'] }),
        num('overnights', 'Nights with overnight clinical work', 0, 14, '/ 14 nights'),
        radio('rotation', 'Main rotation', ['ICU/CCU', 'Inpatient/consults', 'Cath/EP', 'Clinic/imaging', 'Research/elective', 'Leave', 'Mixed/other']),
        num('free_days', 'Full days free from clinical and academic work', 0, 14, '/ 14 days'),
        num('commute', 'Typical total daily commute on workdays', 0, 600, 'minutes/day', { na: 'Not applicable' }),
        scale('workload', 'Perceived workload', 'Very light', 'Extremely demanding'),
        scale('schedule_control', 'Control over your work schedule', 'None', 'Complete control'),
        scale('work_support', 'Support from your work environment', 'None', 'Excellent'),
      ],
    },
    {
      id: 'C', tab: 'Lifestyle', title: 'Lifestyle and personal habits',
      intro: 'Report typical habits during the past 14 complete days.',
      qs: [
        group('Intentional moderate or vigorous exercise, excluding routine work activity', [
          num('exercise_min', 'Minutes per week', 0, 3000, 'minutes/week'),
          num('exercise_days', 'Days per week', 0, 7, 'days/week'),
        ]),
        num('resistance_days', 'Resistance training', 0, 7, 'days/week'),
        radio('diet', 'Overall diet quality', ['Poor', 'Fair', 'Good', 'Very good', 'Excellent']),
        num('skipped_meal_days', 'Days you skipped meals because of work', 0, 7, 'days/week'),
        radio('caffeine', 'Average daily caffeine intake', ['None', '1 serving', '2', '3', '4 or more']),
        group('Alcohol and nicotine', [
          num('alcohol', 'Alcohol', 0, 150, 'standard drinks/week (0 if none)', { dec: true }),
          radio('nicotine', 'Nicotine', ['Never', 'Former', 'Current occasional', 'Current daily']),
        ]),
        radio('bedtime_consistency', 'Consistent bedtime (within approximately one hour)', ['Never', 'Rarely', 'Sometimes', 'Often', 'Always']),
        num('hobby_hours', 'Time for hobbies or leisure (excluding exercise)', 0, 168, 'hours/week', { dec: true }),
        num('social_hours', 'Time socializing with friends or family outside work', 0, 168, 'hours/week', { dec: true }),
        scale('social_support', 'Perceived social support', 'None', 'Excellent'),
        scale('disconnect', 'Ability to mentally disconnect from work during time off', 'Not at all', 'Completely'),
        scale('healthy_habits', 'Ability to maintain healthy habits during training', 'Not at all', 'Very well'),
      ],
    },
    {
      id: 'D', tab: 'Wellbeing', title: 'Wellbeing and daily functioning',
      qs: [
        { type: 'who5' },
        { type: 'note', text: 'For the past two weeks, rate the following (exploratory items):' },
        scale('productivity', 'Productivity at work', 'Not at all productive', 'Extremely productive', { dnw: true }),
        scale('concentration', 'Concentration at work', 'Unable to concentrate', 'Extremely well', { dnw: true }),
        scale('energy_outside', 'Energy for activities outside work', 'None', 'Very high'),
        scale('wlb_satisfaction', 'Satisfaction with work-life balance', 'Not satisfied', 'Completely satisfied'),
        scale('enjoy_outside', 'Ability to enjoy things that matter outside medicine', 'Not at all', 'Fully'),
        scale('stress', 'Perceived stress', 'None', 'Extreme'),
        scale('sustainability', 'Confidence that your current lifestyle is sustainable for your long-term health', 'Not confident', 'Extremely confident'),
      ],
    },
    {
      id: 'D2', tab: 'Health & burnout', title: 'Health and burnout',
      qs: [
        { type: 'instruments' },
      ],
    },
    {
      id: 'E', tab: 'Wearable', title: 'Wearable-derived digital health',
      intro: 'Use your usual app. Report the last 14 complete days where available. If only weekly views are available, copy the two most recent completed weeks separately. Do not estimate missing values. If only one week is available, complete that column and leave the other blank.',
      qs: [
        group('Device and app', [
          radio('device', 'Device', ['Apple Watch', 'Garmin', 'Fitbit/Pixel Watch', 'Samsung', 'Oura', 'WHOOP', 'Other']),
          text('device_model', 'Model'),
          text('device_app', 'App'),
        ]),
        group('Reporting dates and coverage', [
          { type: 'date', key: 'end_14', text: '14-day end date' },
          { type: 'date', key: 'end_w1', text: 'OR week 1 end' },
          { type: 'date', key: 'end_w2', text: 'Week 2 end' },
          num('days_worn', 'Days worn (for reported period)', 0, 14, 'days'),
          num('nights_worn', 'Nights worn (for reported period)', 0, 14, 'nights'),
          { type: 'flag', key: 'worn_unsure', text: 'Unsure', clears: ['days_worn', 'nights_worn'] },
        ]),
        { type: 'wear', text: 'Metric (average unless noted)', after: 'Leave unavailable values blank. Use time asleep, not time in bed. Do not convert proprietary recovery scores to HRV. Stand Hours are not total time upright.' },
        group('Exact app labels (if available)', [
          text('hrv_label', 'HRV label'),
          radio('hrv_type', 'HRV type', ['SDNN', 'RMSSD', 'Unknown']),
          text('activity_label', 'Activity minutes label'),
          text('sleepvar_label', 'Sleep variability label'),
        ]),
      ],
    },
    {
      id: 'F', tab: 'Engagement', title: 'Digital health engagement',
      qs: [
        num('wearable_months', 'How long have you used your current wearable?', 0, 240, 'months'),
        radio('review_freq', 'How frequently do you review wearable health data?', ['Never', 'Less than weekly', 'Weekly', 'Several times/week', 'Daily']),
        radio('habit_changed', 'Has wearable feedback changed your health habits?', ['Yes', 'No', 'Unsure']),
        check('habits', 'If yes, which habits? (select all)', ['Sleep duration/timing', 'Exercise', 'Recovery/rest', 'Stress management', 'Diet', 'Other'], { show: { key: 'habit_changed', eq: 'Yes' } }),
        radio('future_program', 'Would you participate in a future personalized wearable-guided wellness program?', ['Yes', 'No', 'Maybe']),
        check('barriers', 'Biggest barriers to maintaining your health during training (select up to three)', ['Workload/time', 'Overnight call/sleep disruption', 'Fatigue', 'Food access', 'Family obligations', 'Cost', 'Motivation', 'Other'], { max: 3 }),
        { type: 'textarea', key: 'improve', text: 'What change would most improve your ability to stay healthy and enjoy life during training? (optional)', max: 1500 },
      ],
    },
  ];

  // Number questions in order (eligibility is "E"), skipping notes and the instrument block.
  let n = 0;
  for (const s of SECTIONS) for (const q of s.qs) {
    if (q.n || ['note', 'who5', 'instruments', 'wear'].includes(q.type)) continue;
    q.n = String(++n);
  }
  // The wearable table is numbered between 38 and 39 in the printed form; it carries no number of its own.

  // ---- Flat list of every stored field, used for validation and CSV columns ----
  function fields() {
    const out = [];
    const add = (q, label) => {
      switch (q.type) {
        case 'radio': case 'select': out.push({ key: q.key, t: 'choice', values: q.opts, label }); break;
        case 'check': out.push({ key: q.key, t: 'multi', values: q.opts, max: q.max, label }); break;
        case 'num':
          out.push({ key: q.key, t: 'num', min: q.min, max: q.max, int: !q.dec, label });
          if (q.na) out.push({ key: q.key + '_na', t: 'bool', label: label + ': ' + q.na });
          break;
        case 'scale':
          out.push({ key: q.key, t: 'num', min: 0, max: 10, int: true, label });
          if (q.dnw) out.push({ key: q.key + '_dnw', t: 'bool', label: label + ': did not work' });
          break;
        case 'unitnum':
          out.push({ key: q.key, t: 'unitnum', units: q.units, label });
          out.push({ key: q.key + '_unit', t: 'choice', values: Object.keys(q.units), label: label + ' unit' });
          break;
        case 'text': out.push({ key: q.key, t: 'text', max: q.max, label }); break;
        case 'textarea': out.push({ key: q.key, t: 'text', max: q.max, label }); break;
        case 'date': out.push({ key: q.key, t: 'date', label }); break;
        case 'flag': out.push({ key: q.key, t: 'bool', label }); break;
      }
    };
    for (const s of SECTIONS) for (const q of s.qs) {
      if (q.type === 'group') q.parts.forEach(p => add(p, p.text));
      else if (q.type === 'who5') WHO5.forEach((w, i) => out.push({ key: 'who5_' + (i + 1), t: 'num', min: 0, max: 5, int: true, label: 'WHO-5: ' + w }));
      else if (q.type === 'instruments') INSTRUMENTS.forEach(ins => ins.items.forEach(it => out.push({ key: it.key, t: 'choice', values: it.opts.map(o => String(o.v)), label: ins.title + ': ' + it.text })));
      else if (q.type === 'wear') {
        for (const r of WEAR_ROWS) for (const [c, cl] of WEAR_COLS) {
          const L = `${r.label} (${cl})`;
          if (r.hm) {
            out.push({ key: `w_sleep_h_${c}`, t: 'num', min: 0, max: 16, int: true, label: L + ' hours' });
            out.push({ key: `w_sleep_m_${c}`, t: 'num', min: 0, max: 59, int: true, label: L + ' minutes' });
          } else if (r.times) {
            out.push({ key: `w_bed_${c}`, t: 'time', label: `Typical bedtime (${cl})` });
            out.push({ key: `w_wake_${c}`, t: 'time', label: `Typical wake time (${cl})` });
          } else out.push({ key: `w_${r.k}_${c}`, t: 'num', min: r.min, max: r.max, int: false, label: `${L}, ${r.unit}` });
        }
      } else add(q, q.text);
    }
    return out;
  }

  const S = { FORM_VERSION, SECTIONS, WHO5, WEAR_ROWS, WEAR_COLS, INSTRUMENTS, REQUIRED, ready, fields, version: 2 };
  if (typeof module === 'object' && module.exports) module.exports = S;
  else root.SURVEY = S;
})(typeof globalThis !== 'undefined' ? globalThis : this);
