# Fix: Check-in und Check-out in der Lehrkraft-Ansicht bearbeiten (F11Sb, Stand 08.12.2026)

Bei den neuen Check-ins/Check-outs zeigte die Lehrkraft-Ansicht nur eine Vorschau. Jetzt gibt es Eingabefelder je Aufgabe (Zuordnung, Lückentext, Fall mit Antworten, Richtig/Falsch, Lernziel) sowie "Check-in/Check-out speichern" und "Auf Standard zurücksetzen". Gespeicherte Fragen ersetzen den Standard für alle.

## Dateien im Repo ersetzen
- app.js (Hauptordner)
- _quelle/app.js
- styles.css
- index.html (nur Versionsnummern 20261207a)

Firestore-Regeln: keine Änderung nötig.
