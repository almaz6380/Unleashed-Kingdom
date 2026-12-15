// Prüft die Kaufprüfung (supabase/functions/dorf/kauf.js, seit 15.12.) ohne echte Käufe:
// Apple mit einer selbst erzeugten Zertifikatskette (Test-Wurzel, gleiche Erweiterungen wie bei Apple), Google mit
// nachgebauter API. Echte Belege von Apple und Google gibt es erst mit Sandbox- und Lizenz-Testern.
// Braucht openssl. Aufruf im Repo-Ordner:  node vikings/tests/kauf.test.mjs
import fs from 'fs'; import crypto from 'crypto';
import { kette, jws, aufraeumen } from './funktion/kauf-kette.mjs';
import { pruefeApple, pruefeGoogle, zertifikat, sha256, APPLE_WURZEL_SHA256 } from '../supabase/functions/dorf/kauf.js';

let fehler = 0; const ok = (b, t) => { console.log((b ? '  ✓ ' : '  ✗ ') + t); if (!b) fehler++; };
const b64u = b => Buffer.from(b).toString('base64url');

console.log('Apple-Wurzel');
{ const der = new Uint8Array(fs.readFileSync(new URL('./funktion/apple-root-g3.cer', import.meta.url)));
  ok(await sha256(der) === APPLE_WURZEL_SHA256, 'fester Fingerabdruck = Apple Root CA - G3 (Datei von apple.com)');
  const z = zertifikat(der); ok(z.kurve[0] === 'P-384' && z.bis > Date.UTC(2039, 0, 1), 'Zertifikat lesbar: P-384, gültig bis 2039'); }

console.log('Apple: signierte Transaktion (StoreKit 2)');
{ const k = kette('a'), fremd = kette('b'), jetzt = Date.now();
  const t = { bundleId: 'app.wellapps.vikings', productId: 'vikings.gold2', transactionId: '2000000123', appAccountToken: '11111111-2222-3333-4444-555555555555', environment: 'Sandbox', signedDate: jetzt };
  let r = await pruefeApple(jws(k, t), { wurzel: k.wurzel });
  ok(r.ok && r.produkt === 'vikings.gold2' && r.transaktion === 'ap:2000000123' && r.konto === t.appAccountToken && r.umgebung === 'Sandbox', 'echte Kette: angenommen, Produkt, Transaktion und Konto gelesen');
  ok(!(await pruefeApple(jws(k, t))).ok, 'mit Apples Wurzel (statt der Test-Wurzel) abgewiesen');
  ok(!(await pruefeApple(jws(k, t), { wurzel: fremd.wurzel })).ok, 'fremde Wurzel abgewiesen');
  const echt = jws(k, t), [a, , c] = echt.split('.'), gefaelscht = a + '.' + b64u(JSON.stringify({ ...t, productId: 'vikings.gold4' })) + '.' + c;
  ok(!(await pruefeApple(gefaelscht, { wurzel: k.wurzel })).ok, 'Inhalt verändert (anderes Produkt): Signatur falsch');
  ok(!(await pruefeApple(jws(k, t, fremd.key), { wurzel: k.wurzel })).ok, 'mit fremdem Schlüssel signiert: abgewiesen');
  const gemischt = (() => { const kopf = b64u(JSON.stringify({ alg: 'ES256', x5c: [fremd.x5c[0], k.x5c[1], k.x5c[2]] })), inhalt = b64u(JSON.stringify(t));
    return kopf + '.' + inhalt + '.' + b64u(crypto.sign('sha256', Buffer.from(kopf + '.' + inhalt), { key: fremd.key, dsaEncoding: 'ieee-p1363' })); })();
  ok(!(await pruefeApple(gemischt, { wurzel: k.wurzel })).ok, 'Blatt nicht von der Zwischenstelle: abgewiesen');
  const ohne = kette('c', { blattOid: false }); ok(!(await pruefeApple(jws(ohne, t), { wurzel: ohne.wurzel })).ok, 'Blatt ohne Apples Erweiterung: abgewiesen');
  ok((await pruefeApple(jws(k, { ...t, bundleId: 'com.andere.app' }), { wurzel: k.wurzel })).fehler === 'Falsche App', 'andere App: abgewiesen');
  ok((await pruefeApple(jws(k, { ...t, revocationDate: jetzt }), { wurzel: k.wurzel })).fehler === 'Kauf erstattet', 'erstatteter Kauf: abgewiesen');
  ok((await pruefeApple(jws(k, { ...t, signedDate: Date.UTC(2050, 0, 1) }), { wurzel: k.wurzel })).fehler === 'Zertifikat abgelaufen', 'außerhalb der Gültigkeit: abgewiesen');
  ok(!(await pruefeApple('kaputt')).ok && !(await pruefeApple('')).ok, 'Unsinn abgewiesen'); }

console.log('Google: Play Developer API (nachgebaut)');
{ const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const konto = { client_email: 'pruefung@test.iam', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: 'https://token.test/token' };
  const kaeufe = { 'tok-gut-1234': { purchaseState: 0, consumptionState: 0, acknowledgementState: 0, orderId: 'GPA.1', obfuscatedExternalAccountId: 'id-1', purchaseType: 0 },
    'tok-offen-1234': { purchaseState: 2 }, 'tok-storniert-1234': { purchaseState: 1 } };
  const log = [];
  const holen = async (url, init = {}) => { log.push((init.method ?? 'GET') + ' ' + url);
    if (url === konto.token_uri) { const a = new URLSearchParams(init.body).get('assertion').split('.');
      const gut = crypto.verify('sha256', Buffer.from(a[0] + '.' + a[1]), crypto.createPublicKey(privateKey), Buffer.from(a[2], 'base64url'));
      return new Response(JSON.stringify(gut ? { access_token: 'zugang' } : {}), { status: gut ? 200 : 401 }); }
    if (init.headers?.authorization !== 'Bearer zugang') return new Response('{}', { status: 401 });
    const m = url.match(/applications\/([^/]+)\/purchases\/products\/([^/]+)\/tokens\/([^/:]+)(:\w+)?$/); if (!m) return new Response('{}', { status: 404 });
    const k = kaeufe[decodeURIComponent(m[3])]; if (!k || m[1] !== 'app.wellapps.vikings') return new Response('{}', { status: 404 });
    if (m[4] === ':consume') k.consumptionState = 1; if (m[4] === ':acknowledge') k.acknowledgementState = 1;
    return new Response(m[4] ? '' : JSON.stringify(k), { status: 200 }); };
  const api = 'https://play.test';
  let r = await pruefeGoogle('tok-gut-1234', 'vikings.gold1', { konto, api, holen });
  ok(r.ok && r.transaktion === 'gp:GPA.1' && r.konto === 'id-1' && r.umgebung === 'Test', 'gekauft: angenommen (Anmeldung mit signiertem Dienstkonto-Schlüssel)');
  ok(kaeufe['tok-gut-1234'].consumptionState === 0, 'vor der Gutschrift noch nicht verbraucht');
  ok(await r.abschliessen() && kaeufe['tok-gut-1234'].consumptionState === 1 && log.some(l => l.endsWith(':consume')), 'danach verbraucht (kann wieder gekauft werden)');
  ok((await pruefeGoogle('tok-offen-1234', 'vikings.gold1', { konto, api, holen })).fehler === 'Kauf noch offen', 'offener Kauf: noch nichts');
  ok(!(await pruefeGoogle('tok-storniert-1234', 'vikings.gold1', { konto, api, holen })).ok, 'abgebrochener Kauf: abgewiesen');
  ok((await pruefeGoogle('tok-erfunden-99', 'vikings.gold1', { konto, api, holen })).fehler === 'Kauf unbekannt', 'erfundener Beleg: abgewiesen');
  ok((await pruefeGoogle('tok-gut-1234', 'vikings.gold1', { api, holen })).fehler === 'Google-Prüfung nicht eingerichtet', 'ohne Dienstkonto: klare Meldung');
  kaeufe['tok-dauer-1234'] = { purchaseState: 0, acknowledgementState: 0, consumptionState: 0 };
  r = await pruefeGoogle('tok-dauer-1234', 'vikings.arbeiter3', { konto, api, holen, dauerhaft: true });
  ok(r.ok && r.transaktion.startsWith('gpt:') && await r.abschliessen() && kaeufe['tok-dauer-1234'].acknowledgementState === 1 && kaeufe['tok-dauer-1234'].consumptionState === 0, 'Bauarbeiter: bestätigt, nicht verbraucht'); }

aufraeumen();
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles grün'); process.exit(fehler ? 1 : 0);
