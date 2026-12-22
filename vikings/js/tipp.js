// Anzeige der Einführung (seit 11.12.): Sprechblase des Anführers und pulsierender Zeiger. Welcher Tipp dran ist,
// sagt js/einfuehrung.js; hier nur Bild und Speicher. Dorf und Raubzug nutzen beide diese Datei (Aussehen: tipp.css).
// localStorage: vk_tipps = 'aus' (alle aus), vk_tippsGesehen = Liste der ids. In Prüfungen (navigator.webdriver) aus,
// außer mit ?tipps oder vk_tippsPruefung = '1'; mit ?ohneui oder ?still immer aus (Bilder ohne Anzeige).
import { T } from './sprache.js';

const Q = new URLSearchParams(location.search);
const lies = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const schreib = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) {} };

export function tippsAn() { return lies('vk_tipps') !== 'aus'; }
export function setzeTipps(an) { schreib('vk_tipps', an ? null : 'aus'); if (an) schreib('vk_tippsGesehen', null); }

export function tippAnzeige({ zielPunkt = () => null } = {}) {
  const gesehen = new Set((() => { try { return JSON.parse(lies('vk_tippsGesehen') ?? '[]'); } catch (_) { return []; } })());
  const erlaubt = () => tippsAn() && (!navigator.webdriver || Q.has('tipps') || lies('vk_tippsPruefung') === '1') && !Q.has('ohneui') && !Q.has('still');
  const blase = document.createElement('div'); blase.id = 'tipp';
  blase.innerHTML = `<img src="bilder/figuren/anfuehrer.webp" alt=""><div class="tText"></div><button class="tZu" aria-label="${T('Tipp schließen')}">×</button>`;
  const zeiger = document.createElement('div'); zeiger.id = 'zeiger';
  document.body.append(blase, zeiger);
  let jetzt = null;
  const merke = id => { gesehen.add(id); schreib('vk_tippsGesehen', JSON.stringify([...gesehen])); };
  blase.querySelector('.tZu').onclick = e => { e.stopPropagation(); if (jetzt) merke(jetzt.id); zeige(null); };
  // Lage des Ziels auf dem Bildschirm: Knopf (CSS-Auswahl, nur wenn sichtbar; Rahmen in seiner Form) oder Punkt von außen ({ geb } im Dorf, Kreis)
  const feld = el => { const r = el.getBoundingClientRect(); return r.width < 2 || r.height < 2 || getComputedStyle(el).visibility === 'hidden' ? null : r; };
  function wo(ziel) {
    if (!ziel) return null;
    if (typeof ziel === 'string') { const el = document.querySelector(ziel), r = el && feld(el); if (!r) return null;
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.width + 12, h: r.height + 12, rund: Math.min((parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) * (getComputedStyle(el).borderTopLeftRadius.endsWith('%') ? r.width / 100 : 1), Math.min(r.width, r.height) / 2) + 6 }; }
    const p = zielPunkt(ziel); if (!p) return null; const d = 2 * (p.r ?? 28) + 16; return { x: p.x, y: p.y, b: d, h: d, rund: d / 2 };
  }
  function zeige(t) {
    if (t && !erlaubt()) t = null;
    if (t?.id !== jetzt?.id || t?.text !== jetzt?.text) { blase.querySelector('.tText').innerHTML = t?.text ?? ''; }
    jetzt = t; blase.classList.toggle('an', !!t);
    for (const id of t?.merkt ?? []) if (!gesehen.has(id)) merke(id);
    stelle();
  }
  // Platz der Blase: neben dem Ziel oder am Rand, dort wo sie am wenigsten verdeckt (Ziel, Krieger-Karten, Knöpfe, Anzeigen)
  const SPERRE = '#aufstellung [data-k], .aFuss, #karten > *, #schrei, #roh, #beuteKasten, #mitte, #aufgeben, #raubzug, #einst, #clanKnopf, #shopKnopf, #anpassKnopf, #setz, #baut, #schritte, #fenster.an button, #fenster.an [data-dorf], #fenster.an [data-bau], #start.an button, #start.an a';
  let wahl = null, zuletzt = 0;
  function plaetze(p, bw, bh, w, h) {
    const L = [], x = p && Math.max(8, Math.min(w - bw - 8, p.x - bw / 2)), y = p && Math.max(8, Math.min(h - bh - 8, p.y - bh / 2));
    if (p) L.push([x, p.y > h / 2 ? p.y - p.h / 2 - bh - 14 : p.y + p.h / 2 + 14], [x, p.y > h / 2 ? p.y + p.h / 2 + 14 : p.y - p.h / 2 - bh - 14],
      [p.x - p.b / 2 - bw - 14, y], [p.x + p.b / 2 + 14, y]);
    return [...L, [12, h - bh - 12], [w - bw - 12, h - bh - 12], [12, h * 0.42 - bh / 2], [w - bw - 12, h * 0.42 - bh / 2], [w / 2 - bw / 2, h * 0.18]];
  }
  const schnitt = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.u, b.u) - Math.max(a.o, b.o));
  function waehle(p, w, h) {
    const sperren = [...document.querySelectorAll(SPERRE)].map(feld).filter(Boolean).map(r => ({ l: r.left, r: r.right, o: r.top, u: r.bottom }));
    const ziel = p && { l: p.x - p.b / 2, r: p.x + p.b / 2, o: p.y - p.h / 2, u: p.y + p.h / 2 };
    let beste = null;
    for (const bw of [Math.min(400, w * 0.52), Math.min(290, w * 0.44)]) {
      blase.style.width = bw + 'px'; const bh = blase.offsetHeight;
      plaetze(p, bw, bh, w, h).forEach(([l, o], i) => {
        if (l < 4 || o < 4 || l + bw > w - 4 || o + bh > h - 4) return;
        const f = { l, r: l + bw, o, u: o + bh };
        let k = i * 60 + (bw < 300 ? 200 : 0) + (ziel ? 20 * schnitt(f, ziel) : 0); for (const s of sperren) k += 4 * schnitt(f, s);
        if (!ziel) k += 0.03 * schnitt(f, { l: w * 0.25, r: w * 0.75, o: h * 0.2, u: h * 0.75 });   // ohne Ziel: die Mitte frei lassen
        if (wahl && wahl.id === jetzt.id && wahl.i === i && wahl.bw === bw) k -= 400;   // nicht zwischen gleich guten Plätzen springen
        if (!beste || k < beste.k) beste = { k, i, bw, id: jetzt.id };
      });
    }
    return beste ?? { i: p ? 8 : 4, bw: Math.min(290, w * 0.44), id: jetzt.id };
  }
  function stelle() {
    const p = jetzt && wo(jetzt.ziel);
    zeiger.classList.toggle('an', !!p); if (!jetzt) { wahl = null; return; }
    const w = innerWidth, h = innerHeight, t = performance.now();
    if (p) Object.assign(zeiger.style, { left: p.x + 'px', top: p.y + 'px', width: p.b + 'px', height: p.h + 'px', borderRadius: p.rund + 'px' });
    if (!wahl || wahl.id !== jetzt.id || wahl.mitZiel !== !!p || t - zuletzt > 400) { wahl = waehle(p, w, h); wahl.mitZiel = !!p; zuletzt = t; }
    blase.style.width = wahl.bw + 'px'; const bh = blase.offsetHeight, [bx, by] = plaetze(p, wahl.bw, bh, w, h)[wahl.i];
    blase.style.left = Math.max(8, Math.min(w - wahl.bw - 8, bx)) + 'px'; blase.style.top = Math.max(8, Math.min(h - bh - 8, by)) + 'px';
  }
  (function schleife() { if (jetzt) stelle(); requestAnimationFrame(schleife); })();
  return { zeige, merke, gesehen: () => gesehen, erlaubt, jetzt: () => jetzt };
}
