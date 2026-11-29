# Eingang (Vikings): Die Vorlagen liegen jetzt woanders

**Seit 29.11.2026 liegen alle Vorlagen im privaten Repository
[`almaz6380/Unleashed2`](https://github.com/almaz6380/Unleashed2) im Ordner `vorlagen/`**, mit denselben Dateinamen
wie früher hier. Die vollständige Liste (welche Datei was ist, woher sie kommt, mit welchem Schalter die Fassungen
gebaut werden) steht dort in `vorlagen/LIESMICH.md`.

Grund: Der Ordner war auf 711 MB gewachsen. GitHub Pages liefert alles auf `main` aus und erlaubt höchstens 1 GB; die
Spielseite braucht die Vorlagen nicht. Der User hat am 29.11. entschieden, sie in ein zweites Repository zu legen.

So geht es weiter:
- **Neue Vorlagen** (Tripo-Exporte, ZIPs für Mixamo, Mixamo-Bewegungen) kommen direkt nach `Unleashed2/vorlagen/`,
  nicht hierher. In einer neuen Sitzung das Repo mit `add_repo` (Zugriff „push“) hinzufügen.
- **Spiel-Fassungen** (`../modelle/`) entstehen mit `../werkzeug/figur-stufen.mjs` aus den Vorlagen und bleiben in
  diesem Repository.
- Die alten Dateien sind in der Geschichte dieses Repositorys noch enthalten (bis Commit `3ad8737`). Das Repo selbst
  wird dadurch nicht kleiner, nur die Spielseite.
