# CLAUDE.md – Vikings

Allgemeine Regeln und Ort der Notizen: [`../CLAUDE.md`](../CLAUDE.md).

- `js/sim.js`, `js/wirtschaft.js` und `js/dorfserver.js` sind reine Rechnung: kein `Math.random`, kein `Date`, kein DOM.
- Regeln geändert: `REGELN` in `js/dorfserver.js` hochzählen und die Server-Funktion mit
  `werkzeug/funktion-buendeln.mjs` neu packen.
- Bild, Ton oder Modell unter gleichem Namen ersetzt: `FASSUNG` in `sw.js` hochzählen.
- Neue Texte: `werkzeug/texte.mjs`, dann alle Dateien in `sprachen/` ergänzen.
- Nur der öffentliche Supabase-Schlüssel darf im Spiel stehen, nie `service_role`.
- Vor jedem Commit mindestens die `tests/*.test.mjs` laufen lassen.
