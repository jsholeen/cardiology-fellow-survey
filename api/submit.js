const { db } = require('../lib/db');
const { clean, LEGACY } = require('../lib/fields');

const ID = /^[A-Za-z0-9-]{8,64}$/;

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'POST only' }); }
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body;
  if (!body || JSON.stringify(body).length > 60000) return res.status(400).json({ error: 'bad request' });
  if (body.website) return res.status(200).json({ ok: true }); // honeypot: silently ignore bots
  if (!ID.test(String(body.id || ''))) return res.status(400).json({ error: 'bad respondent id' });
  let answers;
  try { answers = clean(body.answers); } catch (e) { return res.status(400).json({ error: e.message }); }
  try {
    const q = await db();
    await q`INSERT INTO responses (id, answers) VALUES (${body.id}, ${JSON.stringify(answers)}::jsonb)
            ON CONFLICT (id) DO UPDATE SET
              answers = EXCLUDED.answers || (SELECT COALESCE(jsonb_object_agg(k, v), '{}'::jsonb)
                                             FROM jsonb_each(responses.answers) AS prev(k, v)
                                             WHERE k = ANY(${LEGACY.map(l => l.key)})),
              updated_at = now(), edits = responses.edits + 1`;
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server error' });
  }
};

function safeParse(s) { try { return JSON.parse(s); } catch { return null; } }
