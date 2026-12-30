// Clans mit Chat (seit 7.12., Wunsch des Users: „feste Sätze und freier Chat“). Regeln und Schutz liegen in der
// Datenbank (supabase/clans.sql): höchstens 30 Mitglieder, Filter für Links/Nummern/Schimpfwörter, Tempo-Grenze,
// zwei Meldungen blenden aus. Hier nur die Fenster: Clan suchen/gründen, Chat mit festen Sätzen, Mitglieder.
// Blockierte Spieler stehen im Spielstand (dorf.blockiert) und werden nur auf diesem Konto ausgeblendet.
import * as konto from './konto.js';
import { T, TF, uhrzeitText, datumText } from './sprache.js';
import { neuerServer, clanZiel, CLAN_TRUHE, SPENDBAR, SPENDEN_AM_TAG, VERST_MAX } from './mehr.js';
import { EINHEITEN } from './sim.js';
import { ROHSTOFFE, tagNr, wocheNr } from './wirtschaft.js';
// Meldungen der Datenbank (clans.sql, clan_info) kommen deutsch mit dem Spielernamen vorn: hier übersetzen
const INFO = [
  [/^(.*) hat den Clan gegründet\.$/, n => T`${n} hat den Clan gegründet.`],
  [/^(.*) ist dem Clan beigetreten\.$/, n => T`${n} ist dem Clan beigetreten.`],
  [/^(.*) hat den Clan verlassen\.$/, n => T`${n} hat den Clan verlassen.`],
  [/^(.*) ist jetzt Anführer\.$/, n => T`${n} ist jetzt Anführer.`],
  [/^(.*) wurde aus dem Clan geworfen\.$/, n => T`${n} wurde aus dem Clan geworfen.`],
  [/^(.*) ⚔️→ (.*)$/, (a, b) => T`${a} hat ${b} einen Krieger geschickt. ⚔️`],
];
const infoText = t => { for (const [re, f] of INFO) { const m = re.exec(t ?? ''); if (m) return f(m[1], m[2]); } return t; };

// Feste Sätze: die Datenbank speichert nur die Nummer. Nur hinten anfügen, nie umstellen (alte Nachrichten!), höchstens 30.
export const SAETZE = [T('Hallo, Clan! 👋'), T('Gut gemacht! 💪'), T('Danke! 🙏'), T('Viel Glück beim Raubzug! ⚔️'), T('Wer hilft mir?'), T('Ich wurde überfallen! 😠'),
  T('Rache! 🔥'), T('Bin gleich zurück.'), T('Gute Nacht! 🌙'), T('Skål! 🍺'), T('Ja 👍'), T('Nein 👎')];
export const ZEICHEN = ['🐺', '🦅', '🐻', '🐉', '⚓', '🪓', '🛡️', '🔥', '🐗', '🌊'];
const MAX = 30, TAKT_CHAT = 4000, TAKT_ZAHL = 60000;
const NAME_REGEL = /^[A-Za-zÄÖÜäöüß0-9 _-]{3,20}$/;

const lies = (k, s) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? s; } catch (_) { return s; } };
const merke = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

// h: { fenster(html), hinweis(titel, html, knoepfe), schliesse(), schutz(text), bereit() → Promise<bool>, dorf, speichere(), wik, oben() }
export function clanTeil(h) {
  const $ = id => document.getElementById(id), S = h.schutz;
  const z = { clan: null, nachrichten: [], letzte: 0, takt: null, zahlTakt: null, reiter: 'chat', offenId: null, meldeId: null };
  const blockiert = () => (h.dorf.blockiert ?? []);
  const istBlockiert = id => blockiert().some(b => b.id === id);
  const gelesen = () => lies('vk_clanGelesen', 0);
  // Chat sichtbar? (nach dem Schließen bleibt der Inhalt im Fenster stehen, nur unsichtbar)
  const chatOffen = () => !!$('clanChat') && !!$('fenster')?.classList.contains('an');

  // ---------- Zahl ungelesener Nachrichten am Knopf ----------
  function zeigeZahl(n) { const e = $('clanZahl'); if (!e) return; e.textContent = n > 9 ? '9+' : n || ''; e.style.display = n ? 'grid' : 'none'; }
  async function zaehle() {
    if (!z.clan || chatOffen()) return zeigeZahl(0);
    const n = await konto.clanNachrichten(gelesen()); if (n?.fehler) return;
    zeigeZahl(n.filter(m => m.art !== 'info' && m.von !== z.clan.ich && !istBlockiert(m.von)).length);
  }
  // nach dem Laden des Wikingers: eigenen Clan holen, oben anzeigen, Zahl regelmäßig prüfen
  async function start() {
    const c = await konto.meinClan(); if (c?.fehler) return;
    setzeClan(c); zaehle(); clearInterval(z.zahlTakt); z.zahlTakt = setInterval(zaehle, TAKT_ZAHL);
    // über einen Einladungs-Link gekommen (dorf.html?clan=Name): einmal die Suche mit diesem Namen öffnen
    const ein = lies('vk_einladung', ''); if (ein) { merke('vk_einladung', ''); if (!c && !$('fenster')?.classList.contains('an')) zeigeSuche(String(ein).slice(0, 20)); }
  }
  function setzeClan(c) { z.clan = c ?? null; h.wik.clan = c ? { name: c.name, zeichen: c.zeichen } : null; h.oben(); }

  // ---------- Fenster ----------
  async function oeffne() {
    if (!(await h.bereit())) return;
    h.hinweis(T('Clan'), T('Einen Moment …'), `<button class="zwei" id="fZu">${T('Schließen')}</button>`);
    const c = await konto.meinClan();
    if (!$('fZu')) return;
    if (c?.fehler) return h.hinweis(T('Geht gerade nicht'), S(c.fehler));
    setzeClan(c);
    if (c) zeigeClan(); else zeigeSuche();
  }

  // Ohne Clan: Liste zum Beitreten, Suche, Gründen
  async function zeigeSuche(suche = '', meldung = '') {
    h.fenster(`<h2>${T('Clans')}</h2><p>${T('Schließ dich einem Clan an: zusammen chatten und Ruhm sammeln. Clan-Mitglieder überfallen sich nicht gegenseitig.')}</p>`
      + `<form id="clanSuche" class="zeile"><input id="clanSuchText" maxlength="20" placeholder="${T('Clan suchen')}" value="${S(suche)}"><button class="zwei">🔍</button></form>`
      + `<p class="grund" id="clanMeld">${S(meldung)}</p><div id="clanListe" class="liste"><p>${T('Einen Moment …')}</p></div>`
      + `<div class="knoepfe"><button id="clanGruenden">${T('➕ Clan gründen')}</button><button class="zwei" id="fZu">${T('Schließen')}</button></div>`);
    $('fZu').onclick = h.schliesse; $('clanGruenden').onclick = () => zeigeGruenden();
    $('clanSuche').onsubmit = e => { e.preventDefault(); zeigeSuche($('clanSuchText').value.trim()); };
    const l = await konto.clanListe(suche); if (!$('clanListe')) return;
    if (l?.fehler) { $('clanListe').innerHTML = `<p class="grund">${S(l.fehler)}</p>`; return; }
    $('clanListe').innerHTML = l.length ? l.map(c => `<button class="eintrag" data-clan="${+c.id}" ${c.mitglieder >= MAX ? 'disabled' : ''}>${S(c.zeichen)} <b>${S(c.name)}</b>`
      + `<br><small>👥 ${c.mitglieder}/${MAX} · 🏆 ${T`${c.ruhm} Ruhm`}${c.mitglieder >= MAX ? T(' · voll') : ''}</small></button>`).join('')
      : `<p>${suche ? T('Kein Clan mit diesem Namen.') : T('Noch gibt es keinen Clan. Gründe den ersten!')}</p>`;
    for (const b of $('clanListe').querySelectorAll('[data-clan]')) b.onclick = () => {
      const c = l.find(x => x.id == b.dataset.clan);
      h.hinweis(`${S(c.zeichen)} ${S(c.name)}`, T`👥 ${c.mitglieder}/${MAX} Wikinger · 🏆 ${c.ruhm} Ruhm` + '<br>' + T('Willst du diesem Clan beitreten?'),
        `<button id="clanJa">${T('Beitreten')}</button><button class="zwei" id="clanZurueck">${T('Zurück')}</button>`);
      $('clanZurueck').onclick = () => zeigeSuche(suche);
      $('clanJa').onclick = async () => { $('clanJa').disabled = true; const a = await konto.clanBeitreten(c.id);
        if (!a.ok) return zeigeSuche(suche, a.fehler); merke('vk_clanGelesen', 0); oeffne(); };
    };
  }

  function zeigeGruenden(meldung = '', name = '', zeichen = ZEICHEN[0]) {
    h.fenster(`<h2>${T('Clan gründen')}</h2><p>${T('Du wirst Anführer: Du darfst Wikinger aus dem Clan werfen und Nachrichten löschen.')}</p>`
      + `<form id="clanForm" class="konto" novalidate><label>${T('Name des Clans')}<input id="clanName" maxlength="20" value="${S(name)}" autocapitalize="words"></label>`
      + '<div class="zeichen">' + ZEICHEN.map(x => `<button type="button" data-zeichen="${x}" class="${x === zeichen ? 'an' : ''}">${x}</button>`).join('') + '</div>'
      + `<p id="clanMeld" class="grund">${S(meldung)}</p><div class="knoepfe"><button type="submit" id="clanLos">${T('Gründen')}</button><button type="button" class="zwei" id="clanZurueck">${T('Zurück')}</button></div></form>`);
    let wahl = zeichen;
    for (const b of document.querySelectorAll('[data-zeichen]')) b.onclick = () => { wahl = b.dataset.zeichen; for (const x of document.querySelectorAll('[data-zeichen]')) x.classList.toggle('an', x === b); };
    $('clanZurueck').onclick = () => zeigeSuche();
    $('clanForm').onsubmit = async e => { e.preventDefault(); const n = $('clanName').value.trim().replace(/\s+/g, ' ');
      if (!NAME_REGEL.test(n)) { $('clanMeld').textContent = T('3 bis 20 Zeichen: Buchstaben, Ziffern, Leerzeichen, - und _.'); return; }
      $('clanLos').disabled = true; $('clanMeld').textContent = T('Einen Moment …');
      const a = await konto.clanGruenden(n, wahl); if (!$('clanLos')) return;
      if (!a.ok) return zeigeGruenden(a.fehler, n, wahl);
      merke('vk_clanGelesen', 0); oeffne(); };
  }

  // Mit Clan: Kopf, Reiter Chat/Mitglieder
  function kopf() {
    const c = z.clan, ruhm = c.mitglieder.reduce((a, m) => a + (m.ruhm ?? 0), 0);
    return `<h2 class="clanKopf">${S(c.zeichen)} ${S(c.name)} <small>👥 ${c.mitglieder.length}/${MAX} · 🏆 ${ruhm}</small></h2>`
      + `<div class="reiter"><button data-reiter="chat" class="${z.reiter === 'chat' ? 'an' : ''}">${T('💬 Chat')}</button><button data-reiter="leute" class="${z.reiter === 'leute' ? 'an' : ''}">${T('👥 Mitglieder')}</button>`
      + (neuerServer(h.dorf) ? `<button data-reiter="ziel" class="${z.reiter === 'ziel' ? 'an' : ''}">${T('🎯 Ziel')}</button>` : '')
      + '<button class="zwei" id="fZu">✕</button></div>';
  }
  function verbinde() {
    $('fZu').onclick = () => { stopp(); h.schliesse(); zaehle(); };
    for (const b of document.querySelectorAll('[data-reiter]')) b.onclick = () => { z.reiter = b.dataset.reiter; zeigeClan(); };
  }
  function zeigeClan() {
    if (z.reiter === 'leute') return zeigeLeute();
    if (z.reiter === 'ziel' && neuerServer(h.dorf)) return zeigeZiel();
    h.fenster(kopf() + '<div id="clanChat"></div><div id="clanSaetze">' + SAETZE.map((t, i) => `<button type="button" data-satz="${i}">${S(t)}</button>`).join('') + '</div>'
      + `<form id="clanSchreib" class="zeile"><input id="clanText" maxlength="200" placeholder="${T('Nachricht an den Clan …')}" autocomplete="off" enterkeyhint="send"><button id="clanSenden">${T('Senden')}</button></form>`
      + '<p class="grund" id="clanMeld"></p>');
    document.getElementById('fensterInhalt').classList.add('clanFenster');
    verbinde(); z.nachrichten = []; z.letzte = 0; z.offenId = null; z.meldeId = null;
    const sende = async (art, inhalt) => { $('clanMeld').textContent = ''; const a = await konto.clanSenden(art, inhalt);
      if (!$('clanChat')) return false; if (!a.ok) { $('clanMeld').textContent = a.fehler; return false; } await hole(); return true; };
    for (const b of document.querySelectorAll('[data-satz]')) b.onclick = () => sende('satz', b.dataset.satz);
    $('clanSchreib').onsubmit = async e => { e.preventDefault(); const t = $('clanText').value.trim(); if (!t) return;
      $('clanSenden').disabled = true; const ok = await sende('text', t); if (!$('clanSenden')) return; $('clanSenden').disabled = false; if (ok) $('clanText').value = ''; };
    zeigeNachrichten(); hole(); stopp(); z.runde = 0;
    z.takt = setInterval(async () => { if (!chatOffen()) return stopp(); await hole();
      // alle 16 Sekunden: noch im Clan? (wer hinausgeworfen wurde, sieht die Nachricht darüber nicht mehr)
      if (++z.runde % 4 === 0 && chatOffen()) { const c = await konto.meinClan(); if (c === null && chatOffen()) { stopp(); setzeClan(null); zeigeSuche('', T('Du bist nicht mehr in diesem Clan.')); } } }, TAKT_CHAT);
  }
  function stopp() { clearInterval(z.takt); z.takt = null; }
  async function hole() {
    const n = await konto.clanNachrichten(z.letzte); if (!chatOffen() || n?.fehler || !n.length) return;
    const neu = n.filter(m => !z.nachrichten.some(x => x.id === m.id)); if (!neu.length) return;
    z.nachrichten = [...z.nachrichten, ...neu].slice(-120); z.letzte = Math.max(z.letzte, ...neu.map(m => m.id));
    merke('vk_clanGelesen', Math.max(gelesen(), z.letzte)); zeigeZahl(0);
    // wer gerade beigetreten oder gegangen ist, steht in einer Info: Mitglieder neu holen
    if (neu.some(m => m.art === 'info')) { const c = await konto.meinClan(); if (c && !c.fehler) { setzeClan(c); const k = document.querySelector('h2.clanKopf'); if (k) k.outerHTML = kopf().split('<div class="reiter">')[0]; } else if (c === null) { stopp(); setzeClan(null); return zeigeSuche('', T('Du bist nicht mehr in diesem Clan.')); } }
    zeigeNachrichten(true);
  }
  const uhr = t => { const d = new Date(t), heute = new Date().toDateString() === d.toDateString();
    return heute ? uhrzeitText(d) : datumText(d, { day: 'numeric', month: 'numeric' }); };
  function zeigeNachrichten(nachUnten = true) {
    const box = $('clanChat'); if (!box) return; const fuehrer = z.clan.anfuehrer === z.clan.ich;
    const unten = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    box.innerHTML = `<div class="msg info">${T('Sei freundlich. Links, Telefonnummern und Schimpfwörter werden ausgeblendet. Gib nie deine Adresse oder Nummer weiter. Tippe auf eine Nachricht, um sie zu melden.')}</div>`
      + z.nachrichten.filter(m => !istBlockiert(m.von)).map(m => {
        if (m.art === 'info') return `<div class="msg info">${S(infoText(m.inhalt))}</div>`;
        const ich = m.von === z.clan.ich, text = m.art === 'satz' ? (SAETZE[+m.inhalt] ?? '…') : m.inhalt;
        let aktion = '';
        if (z.offenId === m.id && z.meldeId === m.id) aktion = `<div class="aktion">${T('Warum?')} ` + [['Beleidigung', T('Beleidigung')], ['Unangemessen', T('Unangemessen')], ['Spam', T('Spam')]].map(([g, n]) => `<button data-grund="${g}">${n}</button>`).join('') + '</div>';
        else if (z.offenId === m.id) aktion = '<div class="aktion">' + (ich ? '' : `<button data-melde>${T('⚠️ Melden')}</button><button data-block>${T('🚫 Blockieren')}</button>`) + (fuehrer ? `<button data-weg>${T('🗑️ Löschen')}</button>` : '') + '</div>';
        return `<div class="msg${ich ? ' ich' : ''}${m.art === 'satz' ? ' satz' : ''}" data-msg="${+m.id}"><b>${S(m.von_name)}</b> ${S(text)} <small>${uhr(m.zeit)}</small>${aktion}</div>`;
      }).join('');
    if (nachUnten && (unten || !box.dataset.gezeigt)) box.scrollTop = box.scrollHeight; box.dataset.gezeigt = '1';
    for (const d of box.querySelectorAll('[data-msg]')) d.onclick = e => {
      const id = +d.dataset.msg, m = z.nachrichten.find(x => x.id === id); if (e.target.closest('.aktion')) return;
      if (m.von === z.clan.ich && z.clan.anfuehrer !== z.clan.ich) return;
      z.offenId = z.offenId === id ? null : id; z.meldeId = null; zeigeNachrichten(false); };
    for (const b of box.querySelectorAll('[data-melde]')) b.onclick = () => { z.meldeId = z.offenId; zeigeNachrichten(false); };
    for (const b of box.querySelectorAll('[data-grund]')) b.onclick = async () => { const id = z.offenId; z.offenId = z.meldeId = null;
      const a = await konto.clanMelden(id, b.dataset.grund); if (!$('clanChat')) return;
      $('clanMeld').textContent = a.ok ? T('Danke, die Nachricht ist gemeldet.') : a.fehler; zeigeNachrichten(false); };
    for (const b of box.querySelectorAll('[data-block]')) b.onclick = () => { const m = z.nachrichten.find(x => x.id === z.offenId); z.offenId = null; blockiere(m.von, m.von_name);
      $('clanMeld').textContent = T`${m.von_name} ist blockiert. Freigeben unter „Mitglieder“.`; zeigeNachrichten(false); };
    for (const b of box.querySelectorAll('[data-weg]')) b.onclick = async () => { const id = z.offenId; z.offenId = null;
      const a = await konto.clanLoeschen(id); if (!$('clanChat')) return;
      if (a.ok) z.nachrichten = z.nachrichten.filter(x => x.id !== id); else $('clanMeld').textContent = a.fehler; zeigeNachrichten(false); };
  }
  function blockiere(id, name) { if (!id || istBlockiert(id)) return; h.dorf.blockiert = [...blockiert(), { id, name }].slice(-100); h.speichere(); }
  function gibFrei(id) { h.dorf.blockiert = blockiert().filter(b => b.id !== id); h.speichere(); }

  function zeigeLeute(meldung = '') {
    stopp(); const c = z.clan, fuehrer = c.anfuehrer === c.ich;
    const zeile = m => { const ich = m.id === c.ich, b = istBlockiert(m.id);
      return `<div class="leute"><span>${m.id === c.anfuehrer ? '👑 ' : ''}<b>${S(m.name)}</b>${ich ? T(' (du)') : ''} <small>🏆 ${m.ruhm ?? 0}</small></span>`
        + (ich || !neuerServer(h.dorf) ? '' : `<button data-spende="${S(m.id)}">⚔️</button>`)
        + (ich ? '' : (b ? `<button class="zwei" data-frei="${S(m.id)}">${T('Freigeben')}</button>` : `<button class="zwei" data-sperr="${S(m.id)}">${T('Blockieren')}</button>`)
          + (fuehrer ? `<button class="zwei" data-raus="${S(m.id)}">${T('Rauswerfen')}</button>` : '')) + '</div>'; };
    const fremdeBlockiert = blockiert().filter(b => !c.mitglieder.some(m => m.id === b.id));
    h.fenster(kopf() + `<div id="clanLeute">${c.mitglieder.map(zeile).join('')}`
      + (fremdeBlockiert.length ? `<h3>${T('Blockiert')}</h3>` + fremdeBlockiert.map(b => `<div class="leute"><span>${S(b.name)}</span><button class="zwei" data-frei="${S(b.id)}">${T('Freigeben')}</button></div>`).join('') : '')
      + `</div><p class="grund" id="clanMeld">${S(meldung)}</p><div class="knoepfe"><button class="zwei" id="clanGehen">${T('Clan verlassen')}</button></div>`
      + `<p class="recht">${T('Blockierte Wikinger siehst du im Chat nicht mehr. Der Anführer kann Wikinger hinauswerfen.')}</p>`);
    document.getElementById('fensterInhalt').classList.add('clanFenster');
    verbinde();
    for (const b of document.querySelectorAll('[data-sperr]')) b.onclick = () => { const m = c.mitglieder.find(x => x.id === b.dataset.sperr); blockiere(m.id, m.name); zeigeLeute(); };
    for (const b of document.querySelectorAll('[data-spende]')) b.onclick = () => zeigeSpende(c.mitglieder.find(x => x.id === b.dataset.spende));
    for (const b of document.querySelectorAll('[data-frei]')) b.onclick = () => { gibFrei(b.dataset.frei); zeigeLeute(); };
    for (const b of document.querySelectorAll('[data-raus]')) b.onclick = () => { const m = c.mitglieder.find(x => x.id === b.dataset.raus);
      h.hinweis(T('Rauswerfen?'), T`<b>${S(m.name)}</b> aus dem Clan werfen?`, `<button id="clanJa">${T('Rauswerfen')}</button><button class="zwei" id="clanZurueck">${T('Zurück')}</button>`);
      $('clanZurueck').onclick = () => zeigeLeute();
      $('clanJa').onclick = async () => { const a = await konto.clanRauswerfen(m.id); const n = await konto.meinClan(); if (n && !n.fehler) setzeClan(n); zeigeLeute(a.ok ? T`${m.name} ist nicht mehr im Clan.` : a.fehler); }; };
    $('clanGehen').onclick = () => {
      const allein = c.mitglieder.length === 1;
      h.hinweis(T('Clan verlassen?'), allein ? T('Du bist der Letzte: Der Clan wird dann samt Chat gelöscht.') : (fuehrer ? T('Der Wikinger, der am längsten dabei ist, wird Anführer.') : T('Du kannst danach einem anderen Clan beitreten.')),
        `<button id="clanJa">${T('Verlassen')}</button><button class="zwei" id="clanZurueck">${T('Zurück')}</button>`);
      $('clanZurueck').onclick = () => zeigeLeute();
      $('clanJa').onclick = async () => { const a = await konto.clanVerlassen(); if (!a.ok) return zeigeLeute(a.fehler); setzeClan(null); merke('vk_clanGelesen', 0); zeigeSuche(); };
    };
  }

  // ---------- Krieger schicken (seit Regeln 12): ein fertiger Krieger verstärkt die Dorfwache eines Clan-Mitglieds ----------
  const lohnHtml = l => ROHSTOFFE.filter(r => l?.[r] > 0).map(r => `<span class="lohn">${h.rohBild(r)} ${l[r].toLocaleString('de')}</span>`).join(' ');
  function zeigeSpende(m, meldung = '') {
    stopp(); const f = h.dorf.krieger?.fertig ?? {}, heute = h.dorf.spenden?.tag === tagNr(h.jetzt()) ? h.dorf.spenden.zahl : 0, da = SPENDBAR.filter(t => f[t] > 0);
    h.fenster(`<h2>⚔️ ${T`Krieger zu ${S(m.name)} schicken`}</h2><p>${T`Der Krieger verstärkt die Dorfwache und kämpft beim nächsten Überfall mit. Ein Dorf nimmt höchstens ${VERST_MAX} auf. Für jeden bekommst du 2 Gold.`}</p>`
      + `<p><small>${T`Heute geschickt: ${heute} von ${SPENDEN_AM_TAG}`}</small></p><div id="spendeListe">`
      + (da.length ? da.map(t => `<button data-typ="${t}" ${heute >= SPENDEN_AM_TAG ? 'disabled' : ''}><b>${TF(EINHEITEN[t].name)}</b><small>${T`${f[t]} bereit`}</small></button>`).join('') : `<p>${T('Du hast gerade keinen fertigen Krieger. Bilde unter „Truppe“ welche aus.')}</p>`)
      + `</div><p class="grund" id="clanMeld">${S(meldung)}</p><div class="knoepfe"><button class="zwei" id="clanZurueck">${T('Zurück')}</button></div>`);
    document.getElementById('fensterInhalt').classList.add('clanFenster'); $('clanZurueck').onclick = () => zeigeLeute();
    for (const b of document.querySelectorAll('[data-typ]')) b.onclick = async () => { for (const x of document.querySelectorAll('[data-typ]')) x.disabled = true; $('clanMeld').textContent = T('Einen Moment …');
      const a = await h.tuServer('spenden', { an: m.id, typ: b.dataset.typ }); if (!$('spendeListe')) return;
      zeigeSpende(m, a.ok ? T`Dein Krieger ist unterwegs zu ${m.name}.` : TF(a.fehler)); };
  }
  // ---------- Ziel der Woche, Truhe, Rangliste der Clans, Einladen ----------
  // Clan gegen Clan: Gegner der Woche mit beiden Ständen, darunter das Ergebnis der letzten Woche. Kennt der Server das noch nicht, steht hier nichts.
  function duellHtml(du, c) {
    if (!du || typeof du !== 'object') return '';
    const g = du.gegner, l = du.letzte, summe = Math.max(1, du.punkte + (g?.punkte ?? 0));
    return `<h3>⚔️ ${T('Clan gegen Clan')} <small>🏆 ${du.siege ?? 0}</small></h3>`
      + (g ? `<p>${T('Diese Woche tretet ihr gegeneinander an. Wer bis Sonntag mehr Runen sammelt, gewinnt.')}</p>`
          + `<div class="duell"><span>${S(c.zeichen)} <b>${S(c.name)}</b></span><span>${S(g.zeichen)} <b>${S(g.name)}</b></span></div>`
          + `<div class="balken duellBalken"><i style="width:${Math.round(100 * du.punkte / summe)}%"></i><span>◆ ${du.punkte} : ${g.punkte} ◆</span></div>`
        : `<p class="grund">${T('Diese Woche hat euer Clan keinen Gegner. Am Montag wird neu gelost.')}</p>`)
      + (l && l.name ? `<p class="grund">${l.sieg ? '🏆 ' : ''}${T`Letzte Woche gegen ${l.name}: ${l.wir ?? 0} : ${l.sie ?? 0}`}</p>` : '');
  }
  async function zeigeZiel(meldung = '') {
    stopp(); const c = z.clan;
    h.fenster(kopf() + `<div id="clanZiel"><p>${T('Einen Moment …')}</p></div><p class="grund" id="clanMeld">${S(meldung)}</p>`);
    document.getElementById('fensterInhalt').classList.add('clanFenster'); verbinde();
    const [st, rang, du] = await Promise.all([konto.clanZiel(), konto.clanRangliste(), konto.clanDuell().catch(() => null)]); if (!$('clanZiel')) return;
    if (!st || st.fehler) { $('clanZiel').innerHTML = `<p class="grund">${S(st?.fehler ?? T('Das Ziel der Woche ist noch nicht eingerichtet.'))}</p>`; return; }
    const ziel = clanZiel(st.mitglieder), voll = st.punkte >= ziel, geholt = h.dorf.truhe === wocheNr(h.jetzt());
    $('clanZiel').innerHTML = `<h3>🎯 ${T('Ziel der Woche')}</h3><p>${T('Jede Rune aus einem Raubzug oder Überfall zählt für den ganzen Clan. Ist das Ziel erreicht, holt sich jeder die Truhe.')}</p>`
      + `<div class="balken"><i style="width:${Math.min(100, Math.round(100 * st.punkte / ziel))}%"></i><span>◆ ${st.punkte} / ${ziel}</span></div>`
      + `<p>🧰 ${lohnHtml(CLAN_TRUHE)}</p><div class="knoepfe">${geholt ? `<span class="grund">${T('Truhe für diese Woche geholt. ✓')}</span>` : `<button id="clanTruhe" ${voll ? '' : 'disabled'}>${T('Truhe öffnen')}</button>`}`
      + `<button class="zwei" id="clanEinladen">${T('➕ Einladen')}</button></div>`
      + duellHtml(du, c)
      + `<h3>🏆 ${T('Die besten Clans der Woche')}</h3><div id="rangListe">` + (Array.isArray(rang) && rang.length ? rang.map((r, i) => `<div class="${r.id === c.id ? 'ich' : ''}"><span class="nr">${i + 1}</span><span class="wer">${S(r.zeichen)} <b>${S(r.name)}</b> <small>👥 ${r.mitglieder}</small></span><span>◆ ${r.punkte}</span></div>`).join('') : `<p>${T('Noch hat kein Clan Runen gesammelt.')}</p>`) + '</div>';
    if ($('clanTruhe')) $('clanTruhe').onclick = async () => { $('clanTruhe').disabled = true; const a = await h.tuServer('truhe', {}); if (!$('clanZiel')) return; if (a.ok) h.klang('muenzen'); zeigeZiel(a.ok ? T('Die Truhe ist dein!') : TF(a.fehler)); };
    $('clanEinladen').onclick = async () => { const link = konto.einladung(c.name), text = T`Komm in meinen Clan „${c.name}“ bei Vikings: Unleashed Kingdom!`;
      try { if (navigator.share) { await navigator.share({ text, url: link }); return; } await navigator.clipboard.writeText(text + ' ' + link); $('clanMeld').textContent = T('Der Link ist kopiert. Schick ihn deinen Freunden.'); }
      catch (_) { $('clanMeld').textContent = link; } };
  }

  return { start, oeffne, zaehle, info: () => ({ clan: z.clan, nachrichten: z.nachrichten.length, takt: !!z.takt }) };
}
