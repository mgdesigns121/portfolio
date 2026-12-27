// Przyjmuje darmowy test i wysyła zgłoszenie do właścicielki przez Brevo. Nic nie zapisuje i nie loguje danych.
// Ustawienia w Vercel (Environment Variables): BREVO_API_KEY, CHECK_FROM (nadawca potwierdzony w Brevo), CHECK_TO (odbiorca).
const AREAS = { enquiries: 'Enquiries and follow-up', records: 'Client and dog records', bookings: 'Bookings and travel', reports: 'Reports and training notes', payments: 'Payments and finances' };
const line = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let host = null; try { host = new URL(req.headers.origin).host; } catch {}
  if (host !== req.headers.host) return res.status(403).json({ ok: false });
  let b; try { b = req.body; if (typeof b === 'string') b = JSON.parse(b); } catch { b = null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return res.status(400).json({ ok: false });
  if (b.website || !(b.ms > 2500)) return res.status(400).json({ ok: false }); // roboty

  const d = { name: line(b.name, 80), business: line(b.business, 100), email: line(b.email, 120), type: line(b.type, 40), place: line(b.place, 80), challenge: String(b.challenge ?? '').trim().slice(0, 800) };
  const hours = int(b.hours, 0, 30), r = {};
  for (const k in AREAS) r[k] = int(b.ratings?.[k], 1, 5);
  if (Object.values(d).some(v => !v) || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(d.email) || hours === null || Object.values(r).includes(null)) return res.status(400).json({ ok: false });
  const tools = (Array.isArray(b.tools) ? b.tools : []).slice(0, 6).map(t => line(t, 40)).join(', ') || '-';
  const avg = Object.values(r).reduce((a, x) => a + x, 0) / 5;
  const score = Math.round(100 - (avg - 1) / 4 * 70 - Math.min(hours, 20) / 20 * 30);

  const { BREVO_API_KEY, CHECK_FROM, CHECK_TO } = process.env;
  if (!BREVO_API_KEY || !CHECK_FROM || !CHECK_TO) return res.status(503).json({ ok: false });
  const audit = b.kind === 'audit';
  const text = [
    audit ? 'PROSI O SZCZEGÓŁY PŁATNEGO AUDYTU' : 'Nowy darmowy test', '',
    `Imię: ${d.name}`, `Firma: ${d.business}`, `E-mail: ${d.email}`, `Rodzaj: ${d.type}`, `Miejsce: ${d.place}`, '',
    `Wynik: ${score}/100`, `Godziny administracji w tygodniu: ${hours}${hours === 30 ? '+' : ''}`,
    ...Object.keys(AREAS).map(k => `${AREAS[k]}: ${r[k]}/5`), '',
    `Narzędzia: ${tools}`, `Zgoda na newsletter: ${b.marketing === true ? 'TAK' : 'NIE'}`, '', 'Największy problem:', d.challenge, '',
    'Odpowiedz na tę wiadomość, a odpowiedź trafi do klienta.',
  ].join('\n');
  try {
    const x = await fetch(process.env.BREVO_URL || 'https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ sender: { name: 'SBA-K9 free check', email: CHECK_FROM }, to: [{ email: CHECK_TO }], replyTo: { email: d.email, name: d.name }, subject: `${audit ? 'AUDYT' : 'Darmowy test'}: ${d.business} (${score}/100)`, textContent: text }),
    });
    if (!x.ok) { console.error('brevo status', x.status); return res.status(502).json({ ok: false }); }
  } catch { console.error('brevo unreachable'); return res.status(502).json({ ok: false }); }
  return res.status(200).json({ ok: true });
};
