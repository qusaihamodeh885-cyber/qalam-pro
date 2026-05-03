// pages/api/replicate-poll.js
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const { id, token } = req.query;
  if (!token || token !== process.env.INTERNAL_SECRET) return res.status(401).json({ error: 'غير مصرح' });
  if (!id) return res.status(400).json({ error: 'id مطلوب' });

  const repToken = process.env.REPLICATE_API_TOKEN;
  try {
    const r = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { 'Authorization': `Bearer ${repToken}` }
    });
    const d = await r.json();
    if (d.status === 'succeeded') {
      const url = Array.isArray(d.output) ? d.output[0] : d.output;
      return res.status(200).json({ status: 'succeeded', url });
    }
    if (d.status === 'failed' || d.status === 'canceled') {
      return res.status(200).json({ status: 'failed', error: d.error || 'فشل التوليد' });
    }
    return res.status(200).json({ status: d.status });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
