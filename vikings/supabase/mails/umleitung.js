// Kleiner Cloudflare-Worker „vikings-konto“ auf konto.wellapps.app (seit 23.12.2026).
// Der Knopf in den Mails führt hierher, damit der Link zum Absender (wellapps.app) passt; sonst werten Spam-Filter ihn ab.
// Leitet nur auf die Prüf-Adresse von Supabase weiter. Ziel danach ist immer unsere eigene Spielseite. Protokolliert nichts.
const DIENST = 'https://xzvwabchieabtddkpewk.supabase.co/auth/v1/verify';
const SPIEL = 'https://almaz6380.github.io/Unleashed-Kingdom/vikings/';
const kopf = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' };
const nach = ziel => new Response(null, { status: 302, headers: { ...kopf, Location: ziel } });

export default {
  async fetch(anfrage) {
    const u = new URL(anfrage.url), p = u.searchParams;
    if (anfrage.method !== 'GET' && anfrage.method !== 'HEAD') return new Response('', { status: 405, headers: kopf });
    const token = p.get('token') ?? '', art = p.get('type') ?? '';
    if (u.pathname !== '/b' || !/^[A-Za-z0-9_-]{6,200}$/.test(token) || !['signup', 'recovery'].includes(art)) return nach(SPIEL + 'dorf.html');
    let zurueck = SPIEL + 'dorf.html';
    try { const z = new URL(p.get('redirect_to') ?? ''); if (z.href.startsWith(SPIEL)) zurueck = z.href; } catch (_) {}
    return nach(`${DIENST}?${new URLSearchParams({ token, type: art, redirect_to: zurueck })}`);
  },
};
