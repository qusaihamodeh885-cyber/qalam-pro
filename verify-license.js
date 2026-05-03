// pages/api/verify-license.js
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { licenseKey } = req.body;
  if (!licenseKey?.trim()) return res.status(400).json({ valid: false, error: 'مفتاح غير صالح' });

  // وضع تجريبي
  if (process.env.TEST_MODE === 'true' && licenseKey.trim() === 'QALAM-TEST-2025') {
    return res.status(200).json({
      valid: true,
      email: 'test@qalam.com',
      token: process.env.INTERNAL_SECRET
    });
  }

  const productId = process.env.GUMROAD_PRODUCT_ID;
  if (!productId) return res.status(500).json({ error: 'Server misconfiguration' });

  try {
    const r = await fetch('https://api.gumroad.com/v2/licenses/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        product_id: productId,
        license_key: licenseKey.trim(),
        increment_uses_count: 'false'
      })
    });
    const data = await r.json();

    if (data.success && data.purchase && !data.purchase.refunded && !data.purchase.chargebacked) {
      return res.status(200).json({
        valid: true,
        email: data.purchase.email,
        token: process.env.INTERNAL_SECRET
      });
    }
    return res.status(200).json({ valid: false, error: 'مفتاح الترخيص غير صحيح' });
  } catch (err) {
    return res.status(500).json({ valid: false, error: 'خطأ في التحقق، حاول مجدداً' });
  }
}
