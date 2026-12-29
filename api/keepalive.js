// Vercel Cron calls this 4 times a day (see vercel.json) so the free Supabase
// project gets enough database activity and doesn't get paused.
// Supabase wants "a few requests each day", so each run sends several queries.
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js';

const PINGS = 5;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.SUPABASE_URL || SUPABASE_URL;
  const key = process.env.SUPABASE_KEY || SUPABASE_KEY;
  if (!url || !key) return res.status(200).json({ ok: true, skipped: 'no Supabase config' });
  try {
    for (let i = 0; i < PINGS; i++) {
      const r = await fetch(`${url}/rest/v1/rpc/ping`, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!r.ok) return res.status(502).json({ ok: false, status: r.status, pings: i });
    }
    return res.status(200).json({ ok: true, status: 200, pings: PINGS });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String(e) });
  }
}
