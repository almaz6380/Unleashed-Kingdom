// Laden mit zweitem Versuch (seit 11.12.): Der User sah im Raubzug Klötze statt Hütten und einen schwarzen Boden,
// weil einzelne Dateien beim ersten Abruf nicht ankamen (wahrscheinlich während GitHub die Seite neu veröffentlichte).
// Jetzt wird jede Datei nach einer kurzen Pause noch einmal geholt; fehlt danach noch etwas, erscheint ein Hinweis.

import { T } from './sprache.js';

export const PAUSE = 1500;
const warte = ms => new Promise(r => setTimeout(r, ms));

// fn(versuch) wird bis zu `versuche`-mal aufgerufen; der letzte Fehler geht weiter
export async function mitWiederholung(fn, versuche = 2, pause = PAUSE) {
  for (let i = 1; ; i++) { try { return await fn(i); } catch (e) { if (i >= versuche) throw e; await warte(pause); } }
}

// Gebäude sind nicht aus Metall (22.12.): Fehlt einem Modell die Karte für Glanz und Metall, gilt in der Datei „ganz Metall“,
// und das Haus wird fast schwarz (alle neuen Stufen, dazu einige der Stufen 2 und 3). Hier auf „kein Metall“ gesetzt.
export function keinMetall(wurzel) { wurzel.traverse(o => { for (const m of o.isMesh ? [].concat(o.material) : []) if (m.metalness === 1 && !m.metalnessMap) m.metalness = 0; }); return wurzel; }

// Kleiner Hinweis oben in der Mitte mit Knopf „Neu laden“; anzahl 0 blendet ihn aus
export function zeigeFehlt(anzahl) {
  let h = document.getElementById('fehltHinweis');
  if (!anzahl) { h?.remove(); return; }
  if (!h) {
    h = document.createElement('div'); h.id = 'fehltHinweis';
    h.style.cssText = 'position:fixed;top:58px;white-space:nowrap;left:50%;transform:translateX(-50%);z-index:60;background:rgba(40,22,12,.92);color:#ffe2b8;'
      + 'border:1px solid #c98a4a;border-radius:10px;padding:5px 8px 5px 12px;font:13px system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,.4)';
    const t = document.createElement('span'), k = document.createElement('button');
    k.textContent = T('Neu laden'); k.style.cssText = 'background:#c98a4a;color:#2a160c;border:0;border-radius:7px;padding:4px 9px;font-weight:bold';
    k.onclick = () => location.reload();
    const x = document.createElement('button'); x.textContent = '×'; x.title = T('Schließen');
    x.style.cssText = 'background:none;color:#ffe2b8;border:0;font-size:18px;line-height:1;padding:0 2px'; x.onclick = () => h.remove();
    h.append(t, k, x); document.body.append(h);
  }
  h.firstChild.textContent = T('Einige Modelle fehlen');
}
