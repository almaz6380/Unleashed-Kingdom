// nachgespieltes Supabase für die Edge Function „dorf“: spielstand mit Version, spieler, RPCs
import http from 'http';
import { neuerSpielstand } from '../../js/wirtschaft.js';
import { botStand } from '../../js/bots.js';
const J = Date.now(), A = '00000000-0000-0000-0000-00000000000a', B = '00000000-0000-0000-0000-00000000000b';
const st = neuerSpielstand(J); Object.assign(st.stufe, { langhaus: 3, schmiede: 3, trainingsplatz: 3, werft: 3, kaserne: 3, vorratshaus: 3, holzfaeller: 1, lehmgrube: 1, eisenmine: 1 });
st.raubzuege = 1; st.schritte = { holzfaeller: true, lehmgrube: true, eisenmine: true, vorratshaus: true };
const bs = botStand(42, J);
const spielstand = { [A]: { daten: st, version: 3 }, [B]: { daten: { ...bs, server: 1 }, version: 1 } };
const spieler = { [A]: { id: A, name: 'Ragnar', ruhm: 0, schutz_bis: new Date(J - 1000).toISOString(), dorf: null, lager: null },
  [B]: { id: B, name: 'Astrid', ruhm: 50, schutz_bis: new Date(J - 1000).toISOString(), dorf: { orte: bs.orte, stufe: bs.stufe }, lager: bs.roh, gesperrt_von: A, gesperrt_bis: new Date(J + 6 * 60e3).toISOString(), ziel_abbild: null } };
const log = []; let konflikt = 0;
http.createServer((q, s) => { let d = ''; q.on('data', c => d += c); q.on('end', () => {
  const u = new URL(q.url, 'http://x'), j = (c, o) => { s.writeHead(c, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
  if (u.pathname === '/zustand') return j(200, { spielstand, spieler, log });
  if (u.pathname === '/konflikt') { konflikt = 1; return j(200, {}); }
  if (u.pathname === '/auth/v1/user') return q.headers.authorization === 'Bearer gut' ? j(200, { id: A }) : j(401, {});
  if (q.headers.apikey !== 'dienst') return j(401, { message: 'kein Dienst' });
  const id = (u.searchParams.get('id') ?? u.searchParams.get('nutzer') ?? '').replace('eq.', '');
  if (u.pathname === '/rest/v1/spieler') return j(200, spieler[id] ? [spieler[id]] : []);
  if (u.pathname === '/rest/v1/spielstand') return j(200, spielstand[id] ? [spielstand[id]] : []);
  const b = d ? JSON.parse(d) : {}; log.push(u.pathname.split('/').pop());
  if (u.pathname === '/rest/v1/rpc/nimm_stand') { const z = spielstand[b.nutzer];
    if (konflikt && b.nutzer === A) { konflikt = 0; z.version++; return j(200, null); }
    if ((z?.version ?? 0) !== b.alte_version) return j(200, null);
    spielstand[b.nutzer] = { daten: b.daten, version: b.alte_version + 1 }; if (spieler[b.nutzer]) Object.assign(spieler[b.nutzer], { dorf: b.dorf, lager: b.lager }); return j(200, b.alte_version + 1); }
  if (u.pathname === '/rest/v1/rpc/melde_ueberfall_geprueft') { const o = spieler[b.opfer]; if (o.gesperrt_von !== b.angreifer) return j(400, { message: 'kein laufender Überfall' });
    const erlaubt = Object.fromEntries(['holz', 'lehm', 'eisen', 'gold'].map(k => [k, Math.min(b.beute[k] ?? 0, Math.floor((o.lager[k] ?? 0) * 0.2))]));
    o.gesperrt_von = null; spieler[b.angreifer].ruhm += 10 * b.runen; return j(200, { runen: b.runen, beute: erlaubt }); }
  if (u.pathname === '/rest/v1/rpc/melde_bot_sieg_geprueft') { spieler[b.wer].ruhm += 10 * b.runen; return j(200, spieler[b.wer].ruhm); }
  j(404, {}); }); }).listen(8799, () => console.log('mock bereit'));
