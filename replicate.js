// pages/api/replicate.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { prompt, model, token } = req.body;
  if (!token || token !== process.env.INTERNAL_SECRET) return res.status(401).json({ error: 'غير مصرح' });
  if (!prompt) return res.status(400).json({ error: 'البيانات ناقصة' });

  const repToken = process.env.REPLICATE_API_TOKEN;
  if (!repToken) return res.status(500).json({ error: 'Server misconfiguration' });

  const selectedModel = model || 'black-forest-labs/flux-schnell';

  try {
    const r = await fetch(`https://api.replicate.com/v1/models/${selectedModel}/predictions`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${repToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { prompt, aspect_ratio: '1:1', output_format: 'webp', output_quality: 90 }
      })
    });
    const d = await r.json();
    if (d.detail || d.error) throw new Error(d.detail || d.error);
    return res.status(200).json({ predictionId: d.id });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
