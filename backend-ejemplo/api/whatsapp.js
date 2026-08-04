export default async function handler(req, res) {
  // Solo aceptar POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { to, message } = req.body || {};
  if (!to || !message) {
    return res.status(400).json({ error: 'Faltan campos: to, message' });
  }

  // Estos valores se configuran como "Environment Variables" en Vercel,
  // NUNCA se escriben aquí en texto ni se suben a la app.
  const TOKEN = process.env.WHATSAPP_TOKEN;         // ACCESS_TOKEN de Meta
  const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID; // id del número

  try {
    const r = await fetch(
      `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,                       // ej. "50256937389"
          type: 'text',
          text: { body: message },
        }),
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data });
    return res.status(200).json({ ok: true, data });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
