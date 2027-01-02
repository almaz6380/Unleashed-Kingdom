// Vikings – Offline-Speicher der Web-App (seit 2.12., Wunsch des Users: „als richtige Webapp auf meinem Homescreen“).
// Seiten und Code: zuerst aus dem Netz (Neuerungen kommen sofort an), ohne Netz aus dem Speicher.
// Modelle, Bilder, three.js: beim ersten Laden gespeichert, danach aus dem Speicher (schneller, spart Daten).
// Neue FASSUNG löscht die alten Speicher.
const FASSUNG = 'vikings-27';   // 27: Vibration, Waffenspur, Schadenszahlen (2.1.); 26: neues App-Symbol (31.12.); 24: Regeln 12 (Tageslohn, Liga, Zauber, sechs Musikstücke; 30.12.); 23: Speerschleuder Stufe 1, Bogen vorn (27.12.); 22: Schmuckteile leichter (26.12.); 21: Startbild (22.12.); 19: neue Gebäudestufen aus Tripo (21.12.); 18: Shop, Rechtsseiten (15.12.); 17: 21 Sprachen (14.12.); 16: Laden mit zweitem Versuch, Hinweis bei fehlenden Dateien (11.12.); 15: Vorratshaus Stufe 3, Platz 8 m (11.12.); 14: Trainingsplatz Stufe 2 (11.12.); 13: Einführung für Neue, Gebäude Stufe 2 (11.12.); 12: Dorf auf dem Server (10.12., neue Programmteile); 11: Kartenbild Kapitel 2 gemalt vom User (Gemini, 10.12.); 10: Kartenbild Kapitel 3 gemalt vom User (Gemini, 10.12.); 9: Kapitel 3 mit Drache, Seeschlange, Karte 3, neue Geräusche (10.12.); 8: andere Dorfmusik, vom User gewählt; 7: Musik und Geräusche (kie.ai, 9.12.); 6: Kartenbild Kapitel 2, neue Seiten (9.12.); 5: Rohstoff-Bilder gemalt vom User (Gemini, 9.12.); 4: Kartenbilder gemalt vom User (Gemini, 7.12.); 2: Holzfällerlager Stufe 2 ohne Erdplatte (2.12.); 3: Hauptmann mit Schwert-Hieben neu gebaut (5.12.)
const SCHWER = /\.(glb|webp|png|jpg|jpeg|mp3)$|\/lib\//;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(FASSUNG).then(c => c.addAll(['bilder/start.webp', 'dorf.html', 'index.html', 'manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== FASSUNG).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (SCHWER.test(u.pathname)) {
    e.respondWith(caches.open(FASSUNG).then(async c => { const da = await c.match(r); if (da) return da;
      const neu = await fetch(r); if (neu.ok) c.put(r, neu.clone()); return neu; }));
    return;
  }
  e.respondWith(fetch(r).then(neu => { if (neu.ok) { const k = neu.clone(); caches.open(FASSUNG).then(c => c.put(r, k)); } return neu; })
    .catch(() => caches.match(r, { ignoreSearch: true })));
});
