// Vikings – Karten zum Aufstellen der Krieger (seit 26.12.): Raubzug (Startfenster in js/spiel.js und Fenster „Truppe“ im Dorf) und Dorfwache.
// Die Regeln stehen in wirtschaft.js (aufstellung, plaetze, dorfwache, wachPlaetze); hier nur Anzeige und Tippen.
// Seit 26.12. (Version 1.3) dazu: wie viele bereit sind, „Truppe auffüllen“ (Ausbildung in der Kaserne) und die Seite „Ausbauen“.
import { EINHEITEN, KARTEN, plaetzeVon, AUSBAU, werteVon } from './sim.js';
import { aufstellung, freieKrieger, kenntReiter, plaetze, kriegerAb, wacheWunsch, wachPlaetze, bonus, kriegerStufe, ausbauKosten, ausbauZeit, kannAusbauen, fehlende, kostenFuer, zeitFuer, ausbildungsPreis, goldFuerKrieger, ROHSTOFFE, rohBild } from './wirtschaft.js';
import { WACHE_TEIL } from './ziel.js';
import { T, TF, zahlText } from './sprache.js';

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
  .truppeFenster .aListe, .karte.breit .aListe { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; } .truppeFenster .aListe.acht, .truppeFenster .aListe.mehr, .karte.breit .aListe.mehr { grid-template-columns: repeat(8, minmax(0, 1fr)); } .truppeFenster .aListe.acht.mehr { grid-template-columns: repeat(9, minmax(0, 1fr)); } .truppeFenster .aWerte { grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 5px; }
  .aBild { position: relative; display: block; line-height: 0; } .aBild .aStufe { position: absolute; left: -5px; top: -5px; min-width: 14px; height: 18px; padding: 0 2px; border-radius: 9px; background: #ffd27a; color: #2a1806; font: 800 11px/18px system-ui; text-align: center; box-shadow: 0 1px 4px rgba(0,0,0,.5); }
  .aBild .aBereit { position: absolute; left: 0; right: 0; bottom: 0; padding: 1px 0 2px; border-radius: 0 0 8px 8px; background: rgba(22,72,34,.88); color: #dcffd9; font: 800 11.5px/14px system-ui; text-align: center; } .aBild .aBereit.wenig { background: rgba(140,62,12,.92); color: #ffe6c4; }
  .aAus { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; margin-top: 7px; padding: 5px 8px; border-radius: 12px; background: rgba(0,0,0,.25); font-size: 12.5px; line-height: 1.25; } .aAus > span { flex: 1; min-width: 150px; } .aAus b { font-variant-numeric: tabular-nums; }
  .aAus .roh, .aPreis .roh { height: 1.25em; vertical-align: -.3em; } .aPreis .fehlt { color: #ff9a86; } .aPreis span { white-space: nowrap; margin-right: 5px; }
  .aAus button.aLos, .dFuss button.aLos { flex: none; border: 0; border-radius: 999px; padding: 7px 14px; background: #ffd27a; color: #2a1806; font-size: 13px; font-weight: 800; } .aAus button.aLos:disabled, .dFuss button.aLos:disabled { background: #4c5964; color: #a6b2bb; }
  #fenster .aListe button.aKrieger { border: 0; border-radius: 12px; background: rgba(255,255,255,.07); color: #fff; font: inherit; padding: 6px 3px 7px; margin: 0; box-shadow: inset 0 0 0 1.5px rgba(255,210,122,.3); } #fenster .aListe button.aKrieger b { font-size: 11px; } .aKrieger .aPfeil { color: #8fe07f; font: 800 11px/1.2 system-ui; } .aKrieger .aPfeil.nein { color: #aebdca; font-weight: 600; }
  .dKopf { display: flex; align-items: center; gap: 10px; margin: 2px 0 4px; } .dKopf b { font-size: 17px; } .dKopf span { color: #ffd27a; font-weight: 800; font-size: 14px; } #fenster .dKopf button { padding: 6px 12px; margin: 0; font-size: 13px; }
  .dVergleich { display: grid; grid-template-columns: 108px minmax(0, 1fr) 108px; gap: 12px; align-items: center; } .dFigur { text-align: center; font-size: 12px; font-weight: 800; } .dFigur img { display: block; width: 100%; height: 140px; object-fit: contain; border-radius: 10px; background: radial-gradient(circle at 50% 40%, #4b6173, #202d38); } .dFigur.neu { color: #8fe07f; } .dFigur.neu img { box-shadow: 0 0 0 1.5px rgba(143,224,127,.7); }
  .dTabelle { width: 100%; border-collapse: collapse; font-size: 13px; } .dTabelle th { color: #aebdca; font-size: 11px; font-weight: 600; padding: 0 4px 2px; } .dTabelle td { padding: 2.5px 4px; border-top: 1px solid rgba(255,255,255,.09); text-align: center; font-weight: 800; font-variant-numeric: tabular-nums; } .dTabelle td:first-child { text-align: start; font-weight: 600; color: #dbe6ee; } .dTabelle .besser { color: #8fe07f; } .dTabelle .gleich { color: #9fb0bd; font-weight: 600; } .dTabelle .teurer { color: #ffcf9a; } .dTabelle .roh { height: 1.15em; vertical-align: -.25em; }
  .dFuss { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 12px; margin-top: 8px; font-size: 13px; } .dFuss .aPreis { flex: 1; font-weight: 700; } .dFuss .grund { flex: 1; margin: 0; font-size: 12.5px; }
  @media (max-width: 720px) { #aufstellung .aZahl button { width: 25px !important; height: 25px !important; line-height: 25px !important; } #aufstellung .aZahl { gap: 2px; } #aufstellung .aKrieger b { font-size: 11px; } #fenster .acht button.aKrieger b { font-size: 10px; } }
  @media (max-height: 420px) { #start .karte.breit { padding: 8px 16px 6px; } #start .karte.breit h1 { font-size: 21px; margin: 0 0 2px; } #start .karte.breit #aufstellung { margin-bottom: 5px; } #start .karte.breit .gross { padding: 8px 28px; } #start .karte.breit .klein { padding: 5px 10px; } #start .aAus { margin-top: 5px; } #start .karte.breit #meldung { margin-top: 0; min-height: 0; } }
  @media (max-height: 400px) { #aufstellung .aKrieger img, #aufstellung .aKrieger .bild { width: 42px; height: 52px; } .truppeFenster .aWerte img { width: 26px; height: 26px; } #fenster .truppeFenster .aWerte button { font-size: 11px; gap: 5px; padding: 4px 6px; } .truppeFenster .aWerte small { font-size: 10px; }
    .truppeFenster .aKrieger b { font-size: 11px; } }`;
document.head.appendChild(stil);

// Bild eines Kriegers auf seiner Stufe: ab Stufe 2 aus dem 3D-Modell (bilder/figuren/stufen, werkzeug/krieger-bilder.cjs), sonst das gemalte
export const kriegerBild = (typ, stufe = 1) => stufe > 1 ? `bilder/figuren/stufen/${typ}-${stufe}.webp` : `bilder/figuren/${typ}.webp`;
const bildTag = (k, stufe) => `<img src="${kriegerBild(k, stufe)}" alt="" onerror="if(this.dataset.f){this.replaceWith(Object.assign(document.createElement('span'),{className:'bild',textContent:'${EINHEITEN[k].bild}'}))}else{this.dataset.f=1;this.src='bilder/figuren/${k}.webp'}">`;
const dauerText = ms => { const min = Math.ceil(ms / 60000), h = Math.floor(min / 60), m = min % 60; return ms < 3600e3 ? uhrText(ms) : [h && T`${h} Std.`, m && T`${m} Min.`].filter(Boolean).join(' '); };
export function uhrText(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), z = n => String(n).padStart(2, '0'); return (h ? h + ':' + z(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + z(s % 60); }
const preisText = (d, k) => `<span class="aPreis">${ROHSTOFFE.filter(r => k[r]).map(r => `<span class="${d.roh[r] < k[r] ? 'fehlt' : ''}">${rohBild(r)} ${zahlText(k[r])}</span>`).join('')}</span>`;
// „Sofort fertig“ für Ausbau oder Ausbildung; Zeit und Goldpreis schreibt ticke() hinein (sonst wäre das Fenster jede Sekunde neu)
const sofortKnopf = (d, was) => `<button class="aLos" data-sofort="${was}">${T`Sofort fertig (${`<i data-gold="${was}" style="font-style:normal"></i> ${rohBild('gold')}`})`}</button>`;
const zeitTag = bis => `<b data-bis="${bis}"></b>`;
// Restzeiten und Goldpreise nachführen (jede Sekunde vom Dorf und vom Startfenster aufgerufen)
export function ticke(el, d, jetzt) {
  for (const x of el.querySelectorAll('[data-bis]')) { const t = uhrText(+x.dataset.bis - jetzt); if (x.textContent !== t) x.textContent = t; }
  for (const x of el.querySelectorAll('[data-gold]')) { const g = goldFuerKrieger(d, jetzt, x.dataset.gold), t = zahlText(g); if (x.textContent !== t) x.textContent = t; x.closest('button').disabled = d.roh.gold < g || !g; }
}
// Nur neu aufbauen, wenn sich etwas geändert hat (sonst geht ein Tipp auf einen Knopf ins Leere). Gibt zurück, ob neu gebaut wurde
function baue(el, h) { if (el.dataset.html === h && el.firstChild) return false; el.dataset.html = h; el.innerHTML = h; return true; }

const ART = {
  raubzug: { titel: () => T('Deine Truppe'), wunsch: aufstellung, liste: 'fertig', art: 'truppe', max: plaetze, aktion: 'aufstellung', fuss: () => '👑 ' + T('Der Anführer ist immer dabei.') + ' ' + T('Wer im Raubzug abgesetzt wird, kommt nicht zurück.') },
  wache: { titel: () => T('Deine Dorfwache'), wunsch: d => wacheWunsch(d) ?? {}, liste: 'wache', art: 'wache', max: wachPlaetze, aktion: 'dorfwache', fuss: () => T`Sie fehlen dir im Raubzug nicht und kämpfen mit ${Math.round(WACHE_TEIL * 100)} % ihrer Kraft. Dein Anführer bleibt beim Raubzug.` },
};
// Zeile „Truppe auffüllen“ bzw. laufende Ausbildung. Leer, wenn alle bereit sind
function ausbildung(d, A) {
  const fehlt = fehlende(d, A.art), zahl = Object.values(fehlt).reduce((s, n) => s + n, 0), reihe = d.krieger.reihe, meine = reihe.filter(r => r.art === A.art).length; let h = '';
  if (reihe.length) h += `<div class="aAus"><span>${meine ? T`In Ausbildung: ${meine}, noch ${zeitTag(reihe.at(-1).bis)}` : T`Andere Ausbildung läuft, noch ${zeitTag(reihe.at(-1).bis)}`}</span>${sofortKnopf(d, 'reihe')}</div>`;
  if (zahl) { const k = kostenFuer(d, fehlt), einen = Object.keys(fehlt).some(t => ROHSTOFFE.every(r => d.roh[r] >= (ausbildungsPreis(d, t)[r] ?? 0)));
    h += `<div class="aAus"><span>${zahl === 1 ? T`${zahl} Krieger fehlt` : T`${zahl} Krieger fehlen`} · ${preisText(d, k)}⏱ ${uhrText(zeitFuer(d, fehlt))}</span><button class="aLos" id="aFuellen" ${einen ? '' : 'disabled'}>${T('Truppe auffüllen')}</button></div>`; }
  return h;
}
// Zeichnet die Karten in `el`. stand(): aktueller Spielstand; tu(aktion, daten): führt aus und zeichnet neu; jetzt(): Uhrzeit; fuss: Zusatz unter den Karten
export function zeigeKarten(el, art, { stand, tu, jetzt, fuss = '' }) {
  const A = ART[art], d = stand(), t = A.wunsch(d), da = d.krieger[A.liste], max = A.max(d), frei = freieKrieger(d), belegt = plaetzeVon(t), leer = art === 'wache' && !belegt;
  let h = `<div class="aKopf"><b>${A.titel()}</b><span>${T`Plätze ${belegt} / ${max}`}</span>${leer ? '' : `<button class="klein" id="aStandard">${art === 'wache' ? T('Einfache Wachen') : T('Wie vorgeschlagen')}</button>`}</div><div class="aListe${kenntReiter(d) ? ' mehr' : ''}">`;
  for (const k of KARTEN) { if (k === 'anfuehrer' || (k === 'reiter' && !kenntReiter(d))) continue; /* Reiter erst, wenn der Server ihn kennt */ const e = EINHEITEN[k], ok = frei.includes(k), n = t[k] ?? 0, bereit = Math.min(n, da[k] ?? 0), s = kriegerStufe(d, k);
    h += `<div class="aKrieger${ok ? '' : ' zu'}" data-k="${k}"><span class="aBild">${bildTag(k, s)}${ok ? `<i class="aStufe">${s}</i>` : ''}${ok && n ? `<i class="aBereit${bereit < n ? ' wenig' : ''}">${bereit} / ${n}</i>` : ''}</span>`
      + `<b>${TF(e.name)}</b><small>${ok ? (e.platz === 1 ? T`${e.platz} Platz` : T`${e.platz} Plätze`) : T`Kaserne Stufe ${kriegerAb(k)}`}</small>`
      + (ok ? `<div class="aZahl"><button data-m="-1" ${n ? '' : 'disabled'}>−</button><i>${n}</i><button data-m="1" ${belegt + e.platz <= max ? '' : 'disabled'}>+</button></div>` : '<div class="aZahl">🔒</div>') + '</div>'; }
  h += `</div>${ausbildung(d, A)}<small class="aFuss">${leer ? T('Noch steht hier niemand: Dein Dorf hat nur einfache Wachen.') : A.fuss()}${fuss}</small>`;
  if (baue(el, h)) {
    for (const b of el.querySelectorAll('[data-m]')) b.onclick = () => { const k = b.closest('[data-k]').dataset.k, a = { ...A.wunsch(stand()) }; a[k] = Math.max(0, (a[k] ?? 0) + +b.dataset.m); delete a.anfuehrer;
      tu(A.aktion, { truppe: art === 'wache' && !plaetzeVon(a) ? null : a }); };
    if (el.querySelector('#aStandard')) el.querySelector('#aStandard').onclick = () => tu(A.aktion, { truppe: null });
    if (el.querySelector('#aFuellen')) el.querySelector('#aFuellen').onclick = () => tu('ausbilden', { art: A.art });
    for (const b of el.querySelectorAll('[data-sofort]')) b.onclick = () => tu('kriegerSofort', { was: b.dataset.sofort });
  }
  ticke(el, d, jetzt());
}

// Nach dem Raubzug: nur die Zeile zum Auffüllen
export function zeigeNachschub(el, { stand, tu, jetzt }) {
  const d = stand(); if (baue(el, ausbildung(d, ART.raubzug))) { if (el.querySelector('#aFuellen')) el.querySelector('#aFuellen').onclick = () => tu('ausbilden', { art: 'truppe' });
    for (const b of el.querySelectorAll('[data-sofort]')) b.onclick = () => tu('kriegerSofort', { was: b.dataset.sofort }); }
  ticke(el, d, jetzt());
}
// Seite „Ausbauen“: alle acht Krieger; mit `typ` der Vergleich „Jetzt“ und „Nach dem Ausbau“. waehle(typ | null) wechselt
const NAME = k => k === 'anfuehrer' ? T('Anführer') : TF(EINHEITEN[k].name);
export function zeigeAusbau(el, { stand, tu, jetzt, typ = null, waehle, gebaeude }) {
  const d = stand(), bau = d.krieger.bau; let h = '';
  const laeuft = bau && `<div class="aAus"><span>${T`${NAME(bau.typ)} wird auf Stufe ${bau.stufe} ausgebaut, noch ${zeitTag(bau.bis)}`}</span>${sofortKnopf(d, 'ausbau')}</div>`;
  if (!typ) {
    h = `<div class="aListe acht${kenntReiter(d) ? ' mehr' : ''}">` + ['anfuehrer', ...KARTEN.filter(k => k !== 'anfuehrer' && (k !== 'reiter' || kenntReiter(d)))].map(k => { const s = kriegerStufe(d, k), m = AUSBAU[k].max, kann = kannAusbauen(d, k), frei = k === 'anfuehrer' || freieKrieger(d).includes(k);
      return `<button class="aKrieger${frei ? '' : ' zu'}" data-typ="${k}"><span class="aBild">${bildTag(k, s)}<i class="aStufe">${s}</i></span><b>${NAME(k)}</b><small>${frei ? `${s} / ${m}` : T`Kaserne Stufe ${kriegerAb(k)}`}</small>`
        + (bau?.typ === k ? `<i class="aPfeil">⏱ ${zeitTag(bau.bis)}</i>` : s >= m ? `<i class="aPfeil nein">${T('Höchste')}</i>` : kann.ok ? `<i class="aPfeil">▲ ${T('Bereit')}</i>` : `<i class="aPfeil nein">${T('Ansehen')}</i>`) + '</button>'; }).join('') + '</div>'
      + (laeuft || `<small class="aFuss">${T('Tippe einen Krieger an. Immer nur einer kann gleichzeitig ausgebaut werden.')}</small>`)
      + `<p style="margin:6px 0 0">${T('Stärker werden sie auch durch deine Gebäude:')}</p>${werte(d)}`;
  } else {
    const s = kriegerStufe(d, typ), m = AUSBAU[typ].max, voll = s >= m, b = bonus(d), jetztW = werteVon(typ, b), neuW = voll ? null : werteVon(typ, { ...b, stufen: { ...b.stufen, [typ]: s + 1 } }), kann = kannAusbauen(d, typ);
    const zeile = (name, x, y, art) => `<tr><td>${name}</td><td>${x}</td>${voll ? '' : `<td class="${y === x ? 'gleich' : art ?? 'besser'}">${y}</td>`}</tr>`, zahl = (name, w, einheit = z => z) => zeile(name, einheit(zahlText(jetztW[w], 1)), voll ? '' : einheit(zahlText(neuW[w], 1)));
    const teuer = stufe => { const p = ausbildungsPreis({ ...d, krieger: { ...d.krieger, stufen: { ...d.krieger.stufen, [typ]: stufe } } }, typ); return ROHSTOFFE.filter(r => p[r]).map(r => `${rohBild(r)} ${p[r]}`).join(' '); };
    const figur = (stufe, neu) => `<div class="dFigur${neu ? ' neu' : ''}"><img src="bilder/figuren/stufen/${typ}-${stufe}-ganz.webp" alt="">${T`Stufe ${stufe}`}</div>`;
    h = `<div class="dKopf"><button class="zwei" id="dZurueck">‹ ${T('Zurück')}</button><b>${NAME(typ)}</b><span>${T`Stufe ${s} von ${m}`}</span></div>`
      + `<div class="dVergleich">${figur(s)}<table class="dTabelle"><tr><th></th><th>${T('Jetzt')}</th>${voll ? '' : `<th>${T('Nach dem Ausbau')}</th>`}</tr>`
      + zahl(T('Leben'), 'leben') + (jetztW.heilt ? zahl(T('Heilung'), 'heilt') : zahl(T('Schaden'), 'schaden')) + zahl(T('Tempo'), 'tempo') + zahl(T('Reichweite'), 'reichweite', x => T`${x} m`)
      + (typ === 'anfuehrer' ? '' : zeile(T('Ausbildung kostet'), teuer(s), voll ? '' : teuer(s + 1), 'teurer')) + `</table>${voll ? '<div></div>' : figur(s + 1, true)}</div>`
      + (bau?.typ === typ ? laeuft : voll ? `<div class="dFuss"><div class="grund">${T('Höchste Stufe erreicht')}</div></div>`
        : `<div class="dFuss">${preisText(d, ausbauKosten(s + 1))}<span>⏱ ${dauerText(ausbauZeit(s + 1) * 60000)}</span>${kann.ok ? '' : `<div class="grund">${TF(kann.grund)}</div>`}<button class="aLos" id="dBauen" ${kann.ok ? '' : 'disabled'}>${T('Ausbauen')}</button></div>`);
  }
  if (baue(el, h)) {
    for (const b of el.querySelectorAll('[data-typ]')) b.onclick = () => waehle(b.dataset.typ);
    for (const b of el.querySelectorAll('[data-werte]')) b.onclick = () => gebaeude(b.dataset.werte);
    if (el.querySelector('#dZurueck')) el.querySelector('#dZurueck').onclick = () => waehle(null);
    if (el.querySelector('#dBauen')) el.querySelector('#dBauen').onclick = () => tu('kriegerAusbau', { typ });
    for (const b of el.querySelectorAll('[data-sofort]')) b.onclick = () => tu('kriegerSofort', { was: b.dataset.sofort });
  }
  ticke(el, d, jetzt());
}
// Welches Gebäude welchen Wert verbessert (Wunsch des Users: „wie und wo baue ich meine truppen aus?“); Antippen führt zum Gebäude
function werte(d) {
  const b = bonus(d), pro = x => Math.round(x * 100), L = [];
  const zeile = (geb, name, text) => L.push(`<button data-werte="${geb}"><img src="bilder/shop/${geb}.webp" alt=""><span>${text}<small>${name} · ${d.stufe[geb] ? T`Stufe ${d.stufe[geb]}` : T('noch nicht gebaut')}</small></span></button>`);
  zeile('schmiede', TF('Schmiede'), T`Schaden ${pro(b.schaden)} %`);
  zeile('trainingsplatz', TF('Trainingsplatz'), T`Leben ${pro(b.leben)} %, ${plaetze(d)} Plätze`);
  zeile('kaserne', TF('Kaserne'), d.stufe.kaserne > 3 ? T`Neue Krieger +${pro(b.kaserne - 1)} %` : T('Neue Krieger'));
  zeile('werft', TF('Werft'), T`Kriegsschrei ${b.schrei} Sekunden`);
  return `<div class="aWerte">${L.join('')}</div>`;
}
