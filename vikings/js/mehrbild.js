// Vikings – Fenster und Zeichen zu js/mehr.js (seit Regeln 12): Tageslohn, Händler, Rangliste und Ligen, Treibgut am Strand,
// Lohn der Saison, Verstärkung aus dem Clan, Erinnerung „Dorf sichern“ für Gäste. Die Regeln selbst stehen in js/mehr.js und
// gelten auf dem Server; hier wird nur gezeigt und die Aktion losgeschickt.
import * as THREE from 'three';
import * as konto from './konto.js';
import { T, TF } from './sprache.js';
import { ROHSTOFFE, ROH_NAME, tagNr } from './wirtschaft.js';
import { neuerServer, TAGESLOHN, tageslohn, haendler, LIGEN, ligaVon, saisonEnde, ZAUBER_AB, schonzeit, SCHON_BIS } from './mehr.js';

const LIGA_BILD = ['🪵', '🥉', '⛓️', '🥈', '🥇', '🔷', '🐉'];
// Namen für die Übersetzung: hier mit festem Text, damit werkzeug/texte.mjs sie findet
const LIGA_NAME = [T('Holz-Liga'), T('Bronze-Liga'), T('Eisen-Liga'), T('Silber-Liga'), T('Gold-Liga'), T('Runen-Liga'), T('Drachen-Liga')];

// h: { fenster(html), hinweis(titel, html, knoepfe), schliesse(), schutz(text), tu(name, daten), dorf, wik, jetzt(), klang(name), rohBild(k),
//      bereit() → Promise<bool>, weltZuBild(x, y, z), scene, hoehe(x, z), kurz(html), frei() → bool (kein Fenster offen, nichts wird gesetzt), sichern() }
export function mehrTeil(h) {
  const $ = id => document.getElementById(id), S = h.schutz, d = h.dorf;
  const an = () => neuerServer(d);
  const lohnHtml = l => ROHSTOFFE.filter(r => l?.[r] > 0).map(r => `<span class="lohn">${h.rohBild(r)} ${l[r].toLocaleString('de')}</span>`).join(' ');

  // ---------- Knöpfe unten links ----------
  const leiste = document.createElement('div'); leiste.id = 'mehrKnoepfe';
  leiste.innerHTML = `<button id="mTag" aria-label="${T('Tageslohn')}">🎁<i></i></button><button id="mHandel" aria-label="${T('Händler')}">⛵<i></i></button><button id="mRang" aria-label="${T('Rangliste')}">🏆</button>`;
  document.body.appendChild(leiste);
  $('mTag').onclick = () => { if (h.frei()) zeigeTag(); }; $('mHandel').onclick = () => { if (h.frei()) zeigeHandel(); }; $('mRang').onclick = () => { if (h.frei()) zeigeRang(); };

  // ---------- Tageslohn ----------
  function zeigeTag() {
    const t = tageslohn(d, h.jetzt());
    h.fenster(`<h2>🎁 ${T('Tageslohn')}</h2><p>${T('Komm jeden Tag vorbei: Der Lohn wächst sieben Tage lang. Wer einen Tag auslässt, beginnt wieder bei Tag 1.')}</p>`
      + '<div id="tagReihe">' + TAGESLOHN.map((l, i) => { const n = i + 1, geholt = n < t.reihe || (n === t.reihe && !t.frei);
        return `<div class="${geholt ? 'geholt' : n === t.reihe ? 'heute' : ''}${n === 7 ? ' gross' : ''}"><b>${T`Tag ${n}`}</b>${lohnHtml(l)}${geholt ? '<em>✓</em>' : ''}</div>`; }).join('') + '</div>'
      + `<div class="knoepfe">${t.frei ? `<button id="tagHol">${T('Abholen')}</button>` : `<span class="grund">${T('Heute schon abgeholt. Morgen gibt es mehr.')}</span>`}<button class="zwei" id="fZu">${T('Schließen')}</button></div>`);
    $('fensterInhalt').classList.add('mehrFenster'); $('fZu').onclick = h.schliesse;
    if ($('tagHol')) $('tagHol').onclick = () => { if (h.tu('tageslohn')) { h.klang('muenzen'); zeigeTag(); } };
  }

  // ---------- Händler ----------
  function zeigeHandel() {
    const L = haendler(d, h.jetzt());
    h.fenster(`<h2>⛵ ${T('Händler')}</h2><p>${T('Jeden Tag legt ein Händler an und bietet drei Tauschgeschäfte. Jedes geht einmal.')}</p><div id="handelListe">`
      + L.map((a, i) => { const kann = ROHSTOFFE.every(r => (d.roh[r] ?? 0) >= (a.gib[r] ?? 0));
        return `<div class="${a.weg ? 'weg' : ''}"><span>${lohnHtml(a.gib)}</span><span class="pfeil">→</span><span>${lohnHtml(a.nimm)}</span>`
          + (a.weg ? `<em>✓</em>` : `<button data-handel="${i}" ${kann ? '' : 'disabled'}>${T('Tauschen')}</button>`) + '</div>'; }).join('')
      + `</div><div class="knoepfe"><button class="zwei" id="fZu">${T('Schließen')}</button></div>`);
    $('fensterInhalt').classList.add('mehrFenster'); $('fZu').onclick = h.schliesse;
    for (const b of document.querySelectorAll('[data-handel]')) b.onclick = () => { if (h.tu('handel', { i: +b.dataset.handel })) { h.klang('muenzen'); zeigeHandel(); } };
  }

  // ---------- Rangliste und Ligen ----------
  async function zeigeRang() {
    if (!(await h.bereit())) return;
    h.hinweis(`🏆 ${T('Rangliste')}`, T('Einen Moment …'));
    const r = await konto.rangliste(); if (!$('fZu')) return;
    if (r?.fehler) return h.hinweis(`🏆 ${T('Rangliste')}`, S(TF(r.fehler)));
    const ruhm = r.ruhm ?? h.wik.ruhm ?? 0, liga = ligaVon(ruhm), nach = LIGEN[liga + 1], tage = Math.max(1, Math.ceil((saisonEnde(h.jetzt()) - h.jetzt()) / 864e5));
    const best = Math.max(liga, d.saison?.best ?? 0);
    h.fenster(`<h2>🏆 ${T('Rangliste')}</h2>`
      + `<div id="ligaKopf"><span class="ligaBild">${LIGA_BILD[liga]}</span><div><b>${LIGA_NAME[liga]}</b><br><small>${T`${ruhm} Ruhm`} · ${T`Platz ${r.platz ?? '?'} von ${r.alle ?? '?'}`}</small>`
      + (nach ? `<div class="balken"><i style="width:${Math.round(100 * (ruhm - LIGEN[liga].ab) / (nach.ab - LIGEN[liga].ab))}%"></i></div><small>${T`Noch ${nach.ab - ruhm} Ruhm bis zur ${LIGA_NAME[liga + 1]}`}</small>` : '') + '</div></div>'
      + `<p>${tage === 1 ? T('Die Saison endet morgen.') : T`Die Saison endet in ${tage} Tagen.`} ${T`Dann bekommst du den Lohn deiner besten Liga: ${LIGA_BILD[best]} ${LIGA_NAME[best]}`} ${lohnHtml(LIGEN[best].lohn)}</p>`
      + '<div id="rangListe">' + (r.liste ?? []).map((s, i) => `<div class="${s.id === konto.sitzung()?.id ? 'ich' : ''}"><span class="nr">${i + 1}</span><span class="wer">${LIGA_BILD[ligaVon(s.ruhm)]} ${s.clan ? S(s.clan) + ' ' : ''}<b>${S(s.name)}</b></span><span>${s.ruhm}</span></div>`).join('') + '</div>'
      + `<div class="knoepfe"><button class="zwei" id="fLigen">${T('Alle Ligen')}</button><button class="zwei" id="fZu">${T('Schließen')}</button></div>`);
    $('fensterInhalt').classList.add('mehrFenster'); $('fZu').onclick = h.schliesse; $('fLigen').onclick = zeigeLigen;
  }
  function zeigeLigen() {
    h.fenster(`<h2>${T('Alle Ligen')}</h2><p>${T('Ruhm holst du mit Runen bei Überfällen auf andere Wikinger. Alle vier Wochen endet eine Saison, dann gibt es den Lohn der besten Liga, die du erreicht hast.')}</p><div id="rangListe">`
      + LIGEN.map((l, i) => `<div><span class="nr">${LIGA_BILD[i]}</span><span class="wer"><b>${LIGA_NAME[i]}</b> <small>${T`ab ${l.ab} Ruhm`}</small></span><span>${lohnHtml(l.lohn)}</span></div>`).join('')
      + `</div><div class="knoepfe"><button class="zwei" id="fZurueck">${T('Zurück')}</button><button class="zwei" id="fZu">${T('Schließen')}</button></div>`);
    $('fensterInhalt').classList.add('mehrFenster'); $('fZu').onclick = h.schliesse; $('fZurueck').onclick = zeigeRang;
  }

  // ---------- Treibgut: eine Kiste am Strand, darüber ein Zeichen zum Antippen ----------
  const kiste = new THREE.Group();
  { const holz = new THREE.MeshLambertMaterial({ color: 0x8a5a2c }), band = new THREE.MeshLambertMaterial({ color: 0x3a2a1c });
    const k = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 1.2), holz); k.position.y = 0.5; k.castShadow = true; kiste.add(k);
    for (const x of [-0.55, 0.55]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.14, 1.24), band); b.position.set(x, 0.5, 0); kiste.add(b); }
    const deckel = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.14, 1.26), band); deckel.position.y = 1.08; kiste.add(deckel);
    kiste.rotation.set(0.12, 0.5, -0.1); kiste.visible = false; h.scene.add(kiste); }
  const marke = document.createElement('button'); marke.id = 'treibMarke'; marke.textContent = '📦'; marke.style.display = 'none'; document.body.appendChild(marke);
  const treibOrt = nr => ({ x: -13 + (nr * 7 % 5) * 2.6, z: 28 });   // am Strand links neben dem Langschiff
  marke.onclick = () => { const e = h.tu('bergen'); if (!e) return; h.klang('muenzen'); h.kurz(`📦 ${T('Treibgut geborgen:')} ${lohnHtml(e.antwort?.lohn ?? {})}`); };
  let treibNr = -1;
  // jedes Bild: Kiste und Zeichen an ihren Platz
  function bild(zeit) {
    const t = an() ? d.treibgut?.da : null;
    if (!t) { if (kiste.visible) { kiste.visible = false; marke.style.display = 'none'; treibNr = -1; } return; }
    const o = treibOrt(t.nr);
    if (treibNr !== t.nr) { treibNr = t.nr; kiste.position.set(o.x, Math.max(0, h.hoehe(o.x, o.z)) - 0.1, o.z); kiste.visible = true; }
    const p = h.weltZuBild(o.x, kiste.position.y + 2.6 + Math.sin(zeit * 3) * 0.25, o.z), sicht = h.frei();
    // liegt die Kiste außerhalb des Bilds, bleibt das Zeichen am Rand stehen (sonst fände man sie nie)
    const x = Math.min(innerWidth - 34, Math.max(34, p.x)), y = Math.min(innerHeight - 96, Math.max(120, p.y));
    marke.style.display = sicht ? 'block' : 'none'; if (sicht) marke.style.transform = `translate(${Math.round(x - 20)}px, ${Math.round(y - 20)}px)`;
  }

  // ---------- jede Sekunde: Punkte an den Knöpfen ----------
  function takt() {
    const zeigen = an() && !document.body.classList.contains('imStart') && (d.raubzuege ?? 0) >= 1;
    leiste.style.display = zeigen ? 'flex' : 'none'; if (!zeigen) return;
    $('mTag').classList.toggle('neu', tageslohn(d, h.jetzt()).frei);
    $('mHandel').classList.toggle('neu', haendler(d, h.jetzt()).some(a => !a.weg) && lies('vk_handelGesehen') !== tagNr(h.jetzt()));
  }
  const lies = k => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch (_) { return null; } }, merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  $('mHandel').addEventListener('click', () => merke('vk_handelGesehen', tagNr(h.jetzt())));

  // ---------- nach dem Laden vom Server ----------
  let tagGezeigt = false;
  function nachLaden(antwort) {
    if (!an()) return;
    if (antwort?.verst) h.kurz('⚔️ ' + (antwort.verst === 1 ? T('Ein Krieger aus deinem Clan verstärkt jetzt dein Dorf.') : T`${antwort.verst} Krieger aus deinem Clan verstärken jetzt dein Dorf.`));
    if (antwort?.saison && h.frei()) { const s = antwort.saison;
      h.hinweis(`${LIGA_BILD[s.liga]} ${T('Die Saison ist zu Ende')}`, T`Deine beste Liga war die <b>${LIGA_NAME[s.liga]}</b>. Dein Lohn:` + '<br>' + lohnHtml(s.lohn) + '<br>' + T('Eine neue Saison hat begonnen.')); h.klang('muenzen'); return; }
    // Gast: ab und zu daran erinnern, das Dorf zu sichern (höchstens einmal am Tag, erst wenn schon etwas zu verlieren ist)
    if (konto.istGast() && h.frei() && ((d.raubzuege ?? 0) >= 2 || d.stufe.langhaus >= 2) && lies('vk_gastErinnert') !== tagNr(h.jetzt())) {
      merke('vk_gastErinnert', tagNr(h.jetzt()));
      h.hinweis(T('Sichere dein Dorf'), T('Du spielst als Gast: Dein Dorf gibt es nur auf diesem Handy. Mit E-Mail und Passwort bleibt es dir auch bei einem neuen Handy erhalten.'),
        `<button id="gastJa">${T('Jetzt sichern')}</button><button class="zwei" id="fZu">${T('Später')}</button>`); $('gastJa').onclick = h.sichern; return; }
    // von selbst erst ab dem zweiten Raubzug: direkt nach dem ersten erklärt die Einführung, wie es weitergeht
    if (!tagGezeigt && h.frei() && (d.raubzuege ?? 0) >= 2 && tageslohn(d, h.jetzt()).frei) { tagGezeigt = true; zeigeTag(); }
  }
  // Was neue Spieler wissen sollten, als kurze Zeile fürs Truppe-Fenster
  const schonText = () => an() && schonzeit(d) ? T`Schonzeit: Bis dein Langhaus Stufe ${SCHON_BIS} hat, kommen alle Krieger vom Raubzug zurück.` : '';
  const zauberText = () => { if (!an()) return ''; const st = d.stufe.langhaus;
    return st < ZAUBER_AB.blitz ? T`Ab Langhaus Stufe ${ZAUBER_AB.blitz} kannst du im Kampf einen Blitz schleudern.` : st < ZAUBER_AB.heilung ? T`Ab Langhaus Stufe ${ZAUBER_AB.heilung} kannst du im Kampf deine Krieger heilen.` : ''; };

  setInterval(takt, 1000); takt();
  return { bild, nachLaden, zeigeTag, zeigeHandel, zeigeRang, schonText, zauberText, an, info: () => ({ leiste: leiste.style.display, kiste: kiste.visible, marke: marke.style.display }) };
}
