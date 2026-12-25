// Vikings – Karten zum Aufstellen der Krieger (seit 26.12.): Raubzug (Startfenster in js/spiel.js und Fenster „Truppe“ im Dorf) und Dorfwache.
// Die Regeln stehen in wirtschaft.js (aufstellung, plaetze, dorfwache, wachPlaetze); hier nur Anzeige und Tippen.
import { EINHEITEN, KARTEN, plaetzeVon } from './sim.js';
import { aufstellung, freieKrieger, plaetze, kriegerAb, dorfwache, wachPlaetze, bonus } from './wirtschaft.js';
import { WACHE_TEIL } from './ziel.js';
import { T, TF } from './sprache.js';

const stil = document.createElement('style'); stil.textContent = `
  .aKopf { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; } .aKopf b { font-size: 16px; } .aKopf span { color: #ffd27a; font-weight: 800; font-size: 14px; }
  .aKopf #aStandard { margin-left: auto; padding: 4px 6px; border: 0; background: none; color: #c9d6e0; font-size: 13px; font-weight: 600; text-decoration: underline; }
  .aListe { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 6px; }
  .aKrieger { background: rgba(255,255,255,.07); border-radius: 12px; padding: 5px 4px 6px; text-align: center; display: flex; flex-direction: column; align-items: center; }
  .aKrieger img, .aKrieger .bild { width: 52px; height: 65px; object-fit: cover; border-radius: 8px; background: #3a4a58; display: flex; align-items: center; justify-content: center; font-size: 30px; }
  .aKrieger b { font-size: 12px; line-height: 1.15; margin-top: 3px; } .aKrieger small { font-size: 10.5px; color: #aebdca; }
  .aKrieger.zu { opacity: .5; } .aKrieger.zu img { filter: grayscale(1); }
  .aZahl { display: flex; align-items: center; gap: 4px; margin-top: 4px; } .aZahl i { font-style: normal; font-weight: 800; min-width: 18px; }
  #aufstellung .aZahl button { box-sizing: border-box; flex: none; width: 30px; height: 30px; border: 0; border-radius: 50%; background: #ffd27a; color: #2a1806; font-size: 18px; font-weight: 800; padding: 0; line-height: 30px; }
  #aufstellung .aZahl button:disabled { background: #4c5964; color: #8c99a3; }
  .aFuss { width: fit-content; display: block; margin-top: 6px; color: #aebdca; font-size: 11.5px; }
  .aWerte { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px; margin: 8px 0 0; }
  #fenster .aWerte button { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 12px; background: #2e4152; color: #fff; text-align: left; font-size: 12px; font-weight: 700; line-height: 1.2; }
  .aWerte img { width: 34px; height: 34px; object-fit: contain; flex: none; } .aWerte small { display: block; color: #ffd27a; font-size: 11px; font-weight: 600; }
  .karte #aufstellung .aKopf #aStandard { border: 0; background: none; color: #c9d6e0; font-size: 12.5px; font-weight: 600; padding: 4px 6px; }
  #fenster .karte.truppeFenster { box-sizing: border-box; width: min(760px, 96vw); padding: 10px 14px; text-align: left; }
  .truppeFenster .oben2 { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; } .truppeFenster .oben2 h2 { margin: 0; } .truppeFenster .oben2 .reiter { flex: 1; margin: 0; }
  #fenster .truppeFenster p { margin: 7px 0 0; font-size: 12px; line-height: 1.3; }
  .truppeFenster .aListe { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; } .truppeFenster .aWerte { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 5px; }
  @media (max-width: 720px) { .truppeFenster #aufstellung .aZahl button { width: 25px; height: 25px; line-height: 25px; } .truppeFenster .aZahl { gap: 2px; } }
  @media (max-height: 400px) { .truppeFenster .aKrieger img, .truppeFenster .aKrieger .bild { width: 42px; height: 52px; } .truppeFenster .aWerte img { width: 26px; height: 26px; } #fenster .truppeFenster .aWerte button { font-size: 11px; gap: 5px; padding: 4px 6px; } .truppeFenster .aWerte small { font-size: 10px; }
    .truppeFenster .aKrieger b { font-size: 11px; } }`;
document.head.appendChild(stil);

const ART = {
  raubzug: { titel: () => T('Deine Truppe'), jetzt: aufstellung, max: plaetze, aktion: 'aufstellung', fuss: () => '👑 ' + T('Der Anführer ist immer dabei.') },
  wache: { titel: () => T('Deine Dorfwache'), jetzt: d => dorfwache(d) ?? {}, max: wachPlaetze, aktion: 'dorfwache', fuss: () => T`Sie fehlen dir im Raubzug nicht und kämpfen mit ${Math.round(WACHE_TEIL * 100)} % ihrer Kraft. Dein Anführer bleibt beim Raubzug.` },
};
// Zeichnet die Karten in `el`. stand(): aktueller Spielstand; tu(aktion, daten): führt aus und zeichnet neu; fuss: Zusatz unter den Karten
export function zeigeKarten(el, art, { stand, tu, fuss = '' }) {
  const A = ART[art], d = stand(), t = A.jetzt(d), max = A.max(d), frei = freieKrieger(d), belegt = plaetzeVon(t), leer = art === 'wache' && !belegt;
  let h = `<div class="aKopf"><b>${A.titel()}</b><span>${T`Plätze ${belegt} / ${max}`}</span>${leer ? '' : `<button class="klein" id="aStandard">${art === 'wache' ? T('Einfache Wachen') : T('Wie vorgeschlagen')}</button>`}</div><div class="aListe">`;
  for (const k of KARTEN) { if (k === 'anfuehrer') continue; const e = EINHEITEN[k], ok = frei.includes(k), n = t[k] ?? 0;
    h += `<div class="aKrieger${ok ? '' : ' zu'}" data-k="${k}"><img src="bilder/figuren/${k}.webp" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'bild',textContent:'${e.bild}'}))">`
      + `<b>${TF(e.name)}</b><small>${ok ? (e.platz === 1 ? T`${e.platz} Platz` : T`${e.platz} Plätze`) : T`Kaserne Stufe ${kriegerAb(k)}`}</small>`
      + (ok ? `<div class="aZahl"><button data-m="-1" ${n ? '' : 'disabled'}>−</button><i>${n}</i><button data-m="1" ${belegt + e.platz <= max ? '' : 'disabled'}>+</button></div>` : '<div class="aZahl">🔒</div>') + '</div>'; }
  el.innerHTML = h + `</div><small class="aFuss">${leer ? T('Noch steht hier niemand: Dein Dorf hat nur einfache Wachen.') : A.fuss()}${fuss}</small>`;
  for (const b of el.querySelectorAll('[data-m]')) b.onclick = () => { const k = b.closest('[data-k]').dataset.k, a = { ...A.jetzt(stand()) }; a[k] = Math.max(0, (a[k] ?? 0) + +b.dataset.m); delete a.anfuehrer;
    tu(A.aktion, { truppe: art === 'wache' && !plaetzeVon(a) ? null : a }); };
  if (el.querySelector('#aStandard')) el.querySelector('#aStandard').onclick = () => tu(A.aktion, { truppe: null });
}
// Welches Gebäude welchen Wert verbessert (Wunsch des Users: „wie und wo baue ich meine truppen aus?“); Antippen führt zum Gebäude
export function werte(art, d) {
  const b = bonus(d), f = art === 'wache' ? WACHE_TEIL : 1, pro = x => Math.round(x * 100), L = [];
  const zeile = (geb, name, text) => L.push(`<button data-werte="${geb}"><img src="bilder/shop/${geb}.webp" alt=""><span>${text}<small>${name} · ${d.stufe[geb] ? T`Stufe ${d.stufe[geb]}` : T('noch nicht gebaut')}</small></span></button>`);
  zeile('schmiede', TF('Schmiede'), T`Schaden ${pro(b.schaden * f)} %`);
  zeile('trainingsplatz', TF('Trainingsplatz'), art === 'wache' ? T`Leben ${pro(b.leben * f)} %` : T`Leben ${pro(b.leben)} %, ${plaetze(d)} Plätze`);
  zeile('kaserne', TF('Kaserne'), d.stufe.kaserne > 3 ? T`Neue Krieger +${pro(b.kaserne - 1)} %` : T('Neue Krieger'));
  if (art === 'wache') zeile('langhaus', TF('Langhaus'), T`${wachPlaetze(d)} Plätze`); else zeile('werft', TF('Werft'), T`Kriegsschrei ${b.schrei} Sekunden`);
  return `<div class="aWerte">${L.join('')}</div>`;
}
