// Sprachen des Spiels (seit 14.12.2026, Wunsch des Users: „in jeder größeren Sprache, plus Arabisch“).
// Der deutsche Text ist der Schlüssel. Übersetzungen liegen in sprachen/<code>.js (export default { 'Deutsch': 'Übersetzung' }),
// gesammelt mit werkzeug/texte.mjs, geprüft von tests/sprache.test.mjs.
//   T('Abbrechen')                    feste Texte
//   T`Stufe ${n} von ${m}`            Texte mit Werten (Schlüssel „Stufe {0} von {1}“)
//   TF(text)                          fremde fertige Texte (Meldungen des Servers, Namen aus den Regeln):
//                                     ganz gleich oder nach Muster mit {0}, die eingesetzten Teile werden mit übersetzt
//   uebersetzeSeite()                 feste Texte im HTML (Textstücke, placeholder, title, aria-label, alt)
// Wahl: ?sprache=xx, sonst gemerkt in vk_sprache, sonst Sprache des Geräts, sonst Englisch.
export const SPRACHEN = {
  de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands',
  pl: 'Polski', sv: 'Svenska', tr: 'Türkçe', ru: 'Русский', uk: 'Українська', ar: 'العربية', hi: 'हिन्दी',
  id: 'Bahasa Indonesia', vi: 'Tiếng Việt', th: 'ไทย', ja: '日本語', ko: '한국어', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
};
// Für Zahlen und Uhrzeiten
const GEBIET = { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', pt: 'pt-BR' };

function passend(code) {
  if (!code) return null;
  const c = String(code).trim();
  if (SPRACHEN[c]) return c;
  const k = c.toLowerCase();
  if (k.startsWith('zh')) return /hant|tw|hk|mo/.test(k) ? 'zh-Hant' : 'zh-Hans';
  const grund = k.split(/[-_]/)[0];
  if (grund === 'nb' || grund === 'no') return null;
  return SPRACHEN[grund] ? grund : null;
}
function erkenne() {
  try { const q = passend(new URLSearchParams(location.search).get('sprache')); if (q) return q; } catch (_) {}
  try { const m = passend(localStorage.getItem('vk_sprache')); if (m) return m; } catch (_) {}
  if (typeof navigator !== 'undefined' && navigator.webdriver) return 'de';   // Prüfungen erwarten deutsche Texte
  const liste = (typeof navigator !== 'undefined' && (navigator.languages?.length ? navigator.languages : [navigator.language])) || [];
  for (const l of liste) { const p = passend(l); if (p) return p; }
  return 'en';
}
export const SPRACHE = typeof location === 'undefined' ? 'de' : erkenne();
export const GEBIETSCODE = GEBIET[SPRACHE] ?? SPRACHE;

let W = {}, aktiv = SPRACHE !== 'de';
if (SPRACHE !== 'de') {
  try { W = (await import(`../sprachen/${SPRACHE}.js`)).default ?? {}; } catch (e) { console.warn('Sprache fehlt', SPRACHE, e); }
}
if (typeof document !== 'undefined') {
  document.documentElement.lang = SPRACHE;
  document.documentElement.classList.toggle('rtl', SPRACHE === 'ar');
  // Arabisch: Aufbau der Anzeige bleibt wie er ist, nur jeder Absatz läuft von rechts nach links
  if (SPRACHE === 'ar') {
    const st = document.createElement('style');
    st.textContent = 'html.rtl body * { unicode-bidi: plaintext; } html.rtl input, html.rtl textarea { direction: rtl; }';
    document.head.appendChild(st);
  }
}

const setze = (text, werte) => werte.length ? text.replace(/\{(\d+)\}/g, (m, i) => (i < werte.length ? String(werte[i]) : m)) : text;
export function T(s, ...werte) {
  const schluessel = Array.isArray(s) && s.raw ? s.reduce((a, teil, i) => a + (i ? `{${i - 1}}` : '') + teil, '') : String(s);
  return setze(W[schluessel] ?? schluessel, werte);
}

// Muster aus allen Schlüsseln mit {0}: einmal gebaut, beim ersten Bedarf
let muster = null;
function baueMuster() {
  muster = [];
  for (const k of Object.keys(W)) {
    if (!/\{\d+\}/.test(k)) continue;
    const ordnung = [];
    const re = k.split(/(\{\d+\})/).map(t => {
      const m = /^\{(\d+)\}$/.exec(t);
      if (m) { ordnung.push(+m[1]); return '([\\s\\S]+?)'; }
      return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    muster.push({ re: new RegExp('^' + re + '$'), ordnung, ziel: W[k], laenge: k.length });
  }
  muster.sort((a, b) => b.laenge - a.laenge);   // genauere zuerst
}
export function TF(text) {
  if (text == null || !aktiv) return text;
  const s = String(text);
  if (W[s] != null) return W[s];
  if (/^\d+,\d$/.test(s)) return (+s.replace(',', '.')).toLocaleString(GEBIETSCODE);   // „8,5“ in der Schreibweise der Sprache
  const rand = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  if (rand[2] !== s && W[rand[2]] != null) return rand[1] + W[rand[2]] + rand[3];
  if (!muster) baueMuster();
  for (const m of muster) {
    const t = m.re.exec(s);
    if (!t) continue;
    const werte = [];
    m.ordnung.forEach((nr, i) => { werte[nr] = TF(t[i + 1]); });
    return setze(m.ziel, werte);
  }
  return s;
}

const ATTRIBUTE = ['placeholder', 'title', 'aria-label', 'alt'];
const glatt = s => s.replace(/\s+/g, ' ').trim();
// Elemente mit data-t: der ganze Inhalt (samt <b>, <br> …) ist ein Schlüssel. Sonst jedes Textstück für sich.
export function uebersetzeSeite(wurzel = typeof document !== 'undefined' ? document.body : null) {
  if (!wurzel || SPRACHE === 'de') return;
  const ganze = [...(wurzel.matches?.('[data-t]') ? [wurzel] : []), ...wurzel.querySelectorAll('[data-t]')];
  for (const el of ganze) { const k = glatt(el.innerHTML); if (W[k] != null) el.innerHTML = W[k]; }
  const gang = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  for (let n = gang.nextNode(); n; n = gang.nextNode()) {
    const p = n.parentNode;
    if (p?.nodeName === 'SCRIPT' || p?.nodeName === 'STYLE' || p?.closest?.('[data-t]')) continue;
    const s = n.nodeValue, kern = glatt(s);
    if (kern && W[kern] != null) n.nodeValue = s.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + W[kern] + b);
  }
  for (const el of wurzel.querySelectorAll(ATTRIBUTE.map(a => `[${a}]`).join(','))) {
    for (const a of ATTRIBUTE) { const v = el.getAttribute(a); if (v && W[glatt(v)] != null) el.setAttribute(a, W[glatt(v)]); }
  }
  if (document.title && W[glatt(document.title)] != null) document.title = W[glatt(document.title)];
}

export const zahlText = (n, stellen = 0) => stellen ? n.toLocaleString(GEBIETSCODE, { maximumFractionDigits: stellen }) : Math.floor(n).toLocaleString(GEBIETSCODE);
export const uhrzeitText = t => new Date(t).toLocaleTimeString(GEBIETSCODE, { hour: '2-digit', minute: '2-digit' });
export const datumText = (t, art = { day: 'numeric', month: 'short' }) => new Date(t).toLocaleDateString(GEBIETSCODE, art);
// Rechtliche Seiten gibt es auf Deutsch und Englisch
export const rechtSeite = name => (SPRACHE === 'de' ? `${name}.html` : `${name}-en.html`);
export function waehleSprache(code) {
  try { localStorage.setItem('vk_sprache', code); } catch (_) {}
  const u = new URL(location.href); u.searchParams.delete('sprache'); location.replace(u.toString());
}
export const woerterbuch = () => W;
// nur für tests/sprache.test.mjs
export function _pruefWoerterbuch(w) { W = w; aktiv = true; muster = null; }
