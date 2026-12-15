// Prüfung echter Käufe (seit 15.12., Wunsch des Users: Shop ohne RevenueCat, der Server prüft direkt bei Apple und Google).
// Läuft in der Edge Function „dorf“ (Deno) und in den Prüfungen (Node 20+), nur mit WebCrypto, ohne Bibliothek.
//
// Apple: StoreKit 2 gibt jede Transaktion als JWS, signiert mit einem Zertifikat von Apple. Geprüft wird wie in Apples
// eigener Bibliothek (app-store-server-library, jws_verification.ts): Kette Blatt → Zwischenstelle → Wurzel, die Wurzel
// ist genau „Apple Root CA - G3“ (Fingerabdruck fest im Code, von apple.com/certificateauthority geholt), Blatt mit der
// Erweiterung 1.2.840.113635.100.6.11.1, Zwischenstelle mit 1.2.840.113635.100.6.2.1, Gültigkeit zum Signierzeitpunkt,
// danach die Signatur des JWS selbst. Dafür braucht es keinen geheimen Schlüssel.
// Google: Abfrage über die Google Play Developer API mit einem Dienstkonto (Supabase-Secret PLAY_DIENSTKONTO, das trägt
// der User selbst ein), danach verbrauchen (Gold, Kisten) bzw. bestätigen (3. Bauarbeiter).

export const BUNDLE = 'app.wellapps.vikings';
export const APPLE_WURZEL_SHA256 = '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';   // Apple Root CA - G3
const OID_BLATT = '1.2.840.113635.100.6.11.1', OID_ZWISCHEN = '1.2.840.113635.100.6.2.1';
const KURVE = { '1.2.840.10045.3.1.7': ['P-256', 32], '1.3.132.0.34': ['P-384', 48] };
const HASH = { '1.2.840.10045.4.3.2': 'SHA-256', '1.2.840.10045.4.3.3': 'SHA-384' };

const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), c => c.charCodeAt(0));
const b64url = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const text = b => new TextDecoder().decode(b);
export const sha256 = async b => hex(await crypto.subtle.digest('SHA-256', typeof b === 'string' ? new TextEncoder().encode(b) : b));

// ---------- kleinster DER-Leser ----------
function tlv(d, i) {
  const tag = d[i]; let len = d[i + 1], k = i + 2;
  if (len & 0x80) { const n = len & 0x7f; len = 0; for (let j = 0; j < n; j++) len = len * 256 + d[k + j]; k += n; }
  return { tag, start: i, inhalt: k, ende: k + len };
}
const kinder = (d, t) => { const l = []; for (let i = t.inhalt; i < t.ende;) { const c = tlv(d, i); l.push(c); i = c.ende; } return l; };
function oid(d, t) {
  const b = d.subarray(t.inhalt, t.ende), teile = [Math.floor(b[0] / 40), b[0] % 40]; let v = 0;
  for (let i = 1; i < b.length; i++) { v = v * 128 + (b[i] & 0x7f); if (!(b[i] & 0x80)) { teile.push(v); v = 0; } }
  return teile.join('.');
}
function zeit(d, t) {
  const s = text(d.subarray(t.inhalt, t.ende)), voll = t.tag === 0x18 ? s : (+s.slice(0, 2) < 50 ? '20' : '19') + s;
  return Date.UTC(+voll.slice(0, 4), +voll.slice(4, 6) - 1, +voll.slice(6, 8), +voll.slice(8, 10), +voll.slice(10, 12), +voll.slice(12, 14));
}
// Zertifikat zerlegen: was zum Prüfen gebraucht wird
export function zertifikat(der) {
  const z = tlv(der, 0), [tbs, alg, sig] = kinder(der, z), t = kinder(der, tbs), o = t[0].tag === 0xa0 ? 1 : 0;
  const gueltig = kinder(der, t[o + 3]), spki = t[o + 5], spkiTeile = kinder(der, kinder(der, spki)[0]);
  const ext = []; const e3 = t.find(x => x.tag === 0xa3);
  if (e3) for (const e of kinder(der, kinder(der, e3)[0])) ext.push(oid(der, kinder(der, e)[0]));
  return { tbs: der.subarray(tbs.start, tbs.ende), hash: HASH[oid(der, kinder(der, alg)[0])], sig: der.subarray(sig.inhalt + 1, sig.ende),
    spki: der.subarray(spki.start, spki.ende), kurve: KURVE[oid(der, spkiTeile[1])], von: zeit(der, gueltig[0]), bis: zeit(der, gueltig[1]), ext };
}
// ECDSA-Signatur aus DER (SEQ{r, s}) in die Form für WebCrypto (r‖s, je n Byte)
function roh(sig, n) {
  const s = tlv(sig, 0), [r, ss] = kinder(sig, s), aus = new Uint8Array(2 * n);
  for (const [t, off] of [[r, 0], [ss, n]]) { let b = sig.subarray(t.inhalt, t.ende); while (b.length > n && b[0] === 0) b = b.subarray(1); aus.set(b, off + n - b.length); }
  return aus;
}
const schluessel = z => crypto.subtle.importKey('spki', z.spki, { name: 'ECDSA', namedCurve: z.kurve[0] }, false, ['verify']);
async function signiertVon(kind, eltern) {
  if (!kind.hash || !eltern.kurve) return false;
  return crypto.subtle.verify({ name: 'ECDSA', hash: kind.hash }, await schluessel(eltern), roh(kind.sig, eltern.kurve[1]), kind.tbs);
}

// ---------- Apple ----------
// jws: signedTransaction aus StoreKit 2. Ergebnis { ok, produkt, transaktion, konto, umgebung } oder { ok: false, fehler }.
// wurzel: Fingerabdruck der vertrauten Wurzel (nur die Prüfungen setzen eine eigene).
export async function pruefeApple(jws, { wurzel = APPLE_WURZEL_SHA256, bundle = BUNDLE } = {}) {
  try {
    const [k, p, s] = String(jws).split('.'); if (!k || !p || !s) return { ok: false, fehler: 'Beleg kaputt' };
    const kopf = JSON.parse(text(b64(k))), daten = JSON.parse(text(b64(p)));
    if (kopf.alg !== 'ES256' || !Array.isArray(kopf.x5c) || kopf.x5c.length !== 3) return { ok: false, fehler: 'Beleg kaputt' };
    const ders = kopf.x5c.map(c => b64(c)), [blatt, zw, wu] = ders.map(zertifikat);
    if (await sha256(ders[2]) !== wurzel) return { ok: false, fehler: 'Nicht von Apple' };
    if (!blatt.ext.includes(OID_BLATT) || !zw.ext.includes(OID_ZWISCHEN)) return { ok: false, fehler: 'Nicht von Apple' };
    const wann = daten.signedDate ?? Date.now(), SPIEL = 60e3;
    for (const z of [blatt, zw, wu]) if (z.von > wann + SPIEL || z.bis < wann - SPIEL) return { ok: false, fehler: 'Zertifikat abgelaufen' };
    if (!(await signiertVon(zw, wu)) || !(await signiertVon(blatt, zw))) return { ok: false, fehler: 'Nicht von Apple' };
    const gut = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await schluessel(blatt), b64(s), new TextEncoder().encode(k + '.' + p));
    if (!gut) return { ok: false, fehler: 'Signatur falsch' };
    if (daten.bundleId !== bundle) return { ok: false, fehler: 'Falsche App' };
    if (daten.revocationDate) return { ok: false, fehler: 'Kauf erstattet' };
    return { ok: true, produkt: daten.productId, transaktion: 'ap:' + daten.transactionId, konto: daten.appAccountToken ?? null, umgebung: daten.environment };
  } catch (_) { return { ok: false, fehler: 'Beleg kaputt' }; }
}

// ---------- Google ----------
// Zugang mit dem Dienstkonto (JSON wie aus der Google Cloud Console): JWT signieren (RS256), gegen ein Token tauschen.
async function googleZugang(konto, holen) {
  const jetzt = Math.floor(Date.now() / 1000), kopf = b64url(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const inhalt = b64url(new TextEncoder().encode(JSON.stringify({ iss: konto.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: konto.token_uri ?? 'https://oauth2.googleapis.com/token', iat: jetzt, exp: jetzt + 600 })));
  const pem = konto.private_key.replace(/-----[^-]+-----|\s/g, '');
  const key = await crypto.subtle.importKey('pkcs8', b64(pem), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(kopf + '.' + inhalt)));
  const r = await holen(konto.token_uri ?? 'https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + kopf + '.' + inhalt + '.' + sig });
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.access_token) throw new Error('Google-Zugang fehlgeschlagen');
  return j.access_token;
}
// token: purchaseToken aus Play Billing. dauerhaft: nur bestätigen statt verbrauchen.
// api: Basis-Adresse (nur die Prüfungen setzen eine eigene). holen: fetch.
export async function pruefeGoogle(token, produkt, { konto, dauerhaft = false, bundle = BUNDLE, api = 'https://androidpublisher.googleapis.com', holen = fetch } = {}) {
  if (!konto?.client_email || !konto?.private_key) return { ok: false, fehler: 'Google-Prüfung nicht eingerichtet' };
  if (typeof token !== 'string' || token.length < 10 || token.length > 4000 || !/^[\w.-]+$/.test(produkt ?? '')) return { ok: false, fehler: 'Beleg kaputt' };
  const zugang = await googleZugang(konto, holen), kopf = { authorization: 'Bearer ' + zugang };
  const pfad = `${api}/androidpublisher/v3/applications/${bundle}/purchases/products/${encodeURIComponent(produkt)}/tokens/${encodeURIComponent(token)}`;
  const r = await holen(pfad, { headers: kopf }); if (!r.ok) return { ok: false, fehler: r.status === 404 || r.status === 400 ? 'Kauf unbekannt' : 'Google antwortet nicht' };
  const k = await r.json();
  if (k.purchaseState !== 0) return { ok: false, fehler: k.purchaseState === 2 ? 'Kauf noch offen' : 'Kauf abgebrochen' };
  const transaktion = k.orderId ? 'gp:' + k.orderId : 'gpt:' + (await sha256(token)).slice(0, 40);
  // nach der Gutschrift: verbrauchen bzw. bestätigen (nicht vorher: sonst wäre ein Kauf ohne Gutschrift weg)
  const abschliessen = async () => {
    if (dauerhaft ? k.acknowledgementState === 1 : k.consumptionState === 1) return true;
    const a = await holen(pfad + (dauerhaft ? ':acknowledge' : ':consume'), { method: 'POST', headers: { ...kopf, 'content-type': 'application/json' }, body: '{}' });
    return a.ok;
  };
  return { ok: true, produkt, transaktion, konto: k.obfuscatedExternalAccountId ?? null, umgebung: k.purchaseType === 0 ? 'Test' : 'Production', abschliessen };
}
