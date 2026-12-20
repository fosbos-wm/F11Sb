# F11Sb: Übernahme aus der F12Sb – Stufe 1 (Stand 20.12.2026)

## Was neu ist
1. **Check-out schließt das Thema wieder ab.** In der F11Sb fehlte die Funktion `lxThemaAbschliessen`. Beim Abgeben eines Check-outs brach die App deshalb nach dem Speichern der Punkte ab, und das Thema wurde nicht als „abgeschlossen“ markiert. Die Funktion stammt aus der F12Sb.
2. **Meine Lernpfade als Wanderweg** (wie F12Sb): je Fach ein eigener Weg mit Figur, Fortschritt je Lernbereich, Feuerwerk am Ziel, „Lernpfad folgt“ bei Fächern ohne Pfad. Die Fächerliste der 11. Klasse bleibt: Pädagogik/Psychologie, Deutsch, Englisch, Mathematik, Geschichte, Sozialwirtschaft und Recht, Chemie, fpV, Wahlpflichtbereich.
3. **Ladehinweis:** erscheint, wenn die App nach 15 Sekunden noch nicht mit Firebase verbunden ist („Neu laden“-Knopf).

## Dateien im Repo ersetzen
- `app.js` (Hauptordner)
- `_quelle/app.js`
- `index.html` (Ladehinweis und neue Versionsnummer `app.js?v=20261220b`)

Firestore-Regeln: keine Änderung nötig. `styles.css`: keine Änderung nötig (die Wanderweg-Stile sind in der F11Sb schon vorhanden).
