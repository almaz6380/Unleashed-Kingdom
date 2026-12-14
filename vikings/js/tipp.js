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
  // Lage des Ziels auf dem Bildschirm: Knopf (CSS-Auswahl, nur wenn sichtbar) oder Punkt von außen ({ geb } im Dorf)
  function wo(ziel) {
    if (!ziel) return null;
    if (typeof ziel === 'string') { const el = document.querySelector(ziel); if (!el) return null; const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || getComputedStyle(el).visibility === 'hidden') return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(52, Math.max(r.width, r.height) / 2) }; }
    return zielPunkt(ziel);
  }
  function zeige(t) {
    if (t && !erlaubt()) t = null;
    if (t?.id !== jetzt?.id || t?.text !== jetzt?.text) { blase.querySelector('.tText').innerHTML = t?.text ?? ''; }
    jetzt = t; blase.classList.toggle('an', !!t);
    for (const id of t?.merkt ?? []) if (!gesehen.has(id)) merke(id);
    stelle();
  }
  function stelle() {
    const p = jetzt && wo(jetzt.ziel);
    zeiger.classList.toggle('an', !!p);
    const w = innerWidth, h = innerHeight, bw = Math.min(360, w * 0.46), bh = blase.offsetHeight || 70;
    let bx = w / 2 - bw / 2, by = h * 0.18;
    if (p) { const d = Math.max(28, p.r ?? 28); zeiger.style.left = p.x + 'px'; zeiger.style.top = p.y + 'px'; zeiger.style.setProperty('--d', (d * 2 + 16) + 'px');
      bx = Math.max(8, Math.min(w - bw - 8, p.x - bw / 2));
      by = p.y > h / 2 ? p.y - d - bh - 26 : p.y + d + 26;
      if (p.y > h / 2 && by < 8) by = 8; }
    blase.style.width = bw + 'px'; blase.style.left = bx + 'px'; blase.style.top = Math.max(8, Math.min(h - bh - 8, by)) + 'px';
  }
  (function schleife() { if (jetzt) stelle(); requestAnimationFrame(schleife); })();
  return { zeige, merke, gesehen: () => gesehen, erlaubt, jetzt: () => jetzt };
}
