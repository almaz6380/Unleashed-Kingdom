// Szenen des Werbespots (siehe spot.cjs). Reihenfolge = Schnittfolge; „text“ (weißer Teil, goldener Teil) gilt, bis ein neuer kommt.
// ton: [Datei aus vikings/ton, Sekunden nach Szenenbeginn, Lautstärke]
const F = 0.3;   // Kamera-Abstand: so nah, wie ein Spieler im Kampf heranzoomen kann (0,3 × der Abstand, bei dem die ganze Karte passt)
module.exports = [
  { name: '1-drachenfeuer', text: ['Ein Drache', 'greift an!'], seite: 'index.html?schlacht=20', seed: 7, ab: { art: 'feuer', nr: 1 }, vor: 1.0, dauer: 2.0, kam: { f: F, zumEreignis: 0.5, dz: -2.5, hochkant: { zumEreignis: 0.72, dx: -1.5 } }, ton: [['drache', 0, 0.9], ['feuer', 1.0, 1]] },
  { name: '2-dorf-klein', text: ['Baue dein', 'Wikingerdorf'], dorf: 'mittel', dauer: 1.5, kam: { abstand: 80, ziel: [1, 0], hochkant: { abstand: 128, ziel: [1, 0] } } },
  { name: '3-dorf-gross', dorf: 'voll', dauer: 2.0, kam: { abstand: 104, ziel: [0, -12], hochkant: { abstand: 150, ziel: [0, -17] } } },
  { name: '4-sturm', text: ['Überfalle', 'fremde Dörfer'], seite: 'index.html?dorf=10', seed: 7, ab: { art: 'einsturz', nr: 1 }, vor: 1.2, dauer: 2.0, kam: { f: F, wer: 0, dx: 4, dz: 1.5 }, ton: [['horn', 0, 0.7], ['einsturz', 1.2, 0.8]] },
  { name: '5-katapult', seite: 'index.html?dorf=19', seed: 7, ab: { art: 'einschlag', nr: 2 }, vor: 1.1, dauer: 2.0, kam: { f: F, zumEreignis: 0.7 }, ton: [['einsturz', 1.1, 1]] },
  { name: '6-schnee', text: ['Stell dich dem', 'Frostriesen'], seite: 'index.html?schlacht=8', seed: 7, ab: { art: 'tod', nr: 1 }, vor: 1.3, dauer: 1.8, kam: { f: F, zumEreignis: 0.3 }, ton: [['horn', 0, 0.6]] },
  { name: '7-keule', seite: 'index.html?schlacht=8', seed: 7, ab: { art: 'wucht', nr: 2 }, vor: 0.8, dauer: 2.0, kam: { f: F, zumEreignis: 0.6, dz: -1 }, ton: [['riese', 0, 0.9], ['einsturz', 0.8, 1]] },
  { name: '8-drache', text: ['Besiege', 'den Drachen'], seite: 'index.html?schlacht=20', seed: 7, ab: { art: 'feuer', nr: 2 }, vor: 1.0, dauer: 2.0, kam: { f: F, zumEreignis: 0.5, dz: -2.5, hochkant: { zumEreignis: 0.72, dx: 1 } }, ton: [['drache', 0.1, 0.9], ['feuer', 1.0, 1]] },
];
