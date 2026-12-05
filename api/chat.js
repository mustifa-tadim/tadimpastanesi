export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: 'Gemini anahtarı henüz tanımlanmadı.' });
  const message = String(req.body?.message || '').trim();
  if (!message) return res.status(400).json({ error: 'Mesaj gerekli.' });
  const system = `Sen Tadım Pastanesi Trabzon için kısa ve samimi bir müşteri asistanısın. Türkçe yanıt ver. Kesin stok garantisi verme; stok verisi anlık değilse bunu açıkça söyle. Mevcut ürün grupları: çilekli yaş pasta, fırından börek ve poğaça, çay yanı fıstıklı çikolatalı pasta. Adres: Gülbaharhatun, İnönü Cd. No:63, Ortahisar/Trabzon.`;
  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${system}\n\nMüşteri sorusu: ${message}` }] }] })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'Gemini yanıt veremedi.' });
    const reply = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join(' ').trim();
    return res.status(200).json({ reply: reply || 'Şu anda yanıt oluşturamadım.' });
  } catch { return res.status(500).json({ error: 'Asistan bağlantısı kurulamadı.' }); }
}
