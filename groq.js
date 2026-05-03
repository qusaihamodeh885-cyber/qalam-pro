// pages/api/groq.js
const rateMap = new Map();
const WINDOW = 60_000, MAX = 12;

function limited(ip) {
  const now = Date.now();
  const r = rateMap.get(ip) || { c: 0, t: now };
  if (now - r.t > WINDOW) { rateMap.set(ip, { c: 1, t: now }); return false; }
  if (r.c >= MAX) return true;
  r.c++; rateMap.set(ip, r); return false;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateMap) if (now - v.t > WINDOW * 2) rateMap.delete(k);
}, 5 * 60_000);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { prompt, system, token } = req.body;
  if (!token || token !== process.env.INTERNAL_SECRET) return res.status(401).json({ error: 'غير مصرح' });
  if (!prompt) return res.status(400).json({ error: 'البيانات ناقصة' });
  if (prompt.length > 5000) return res.status(400).json({ error: 'البرومت طويل جداً' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'تجاوزت الحد المسموح. انتظر دقيقة.' });

  const key = process.env.GROQ_API_KEY;
  if (!key) return res.status(500).json({ error: 'Server misconfiguration' });

  try {
    const msgs = [];
    if (system) msgs.push({ role: 'system', content: system });
    msgs.push({ role: 'user', content: prompt });

    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 2000,
        temperature: 0.7,
        messages: msgs
      })
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error.message);
    return res.status(200).json({ text: d.choices[0].message.content });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
