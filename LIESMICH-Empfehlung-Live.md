# F11Sb: Empfehlung nach Check-in/Check-out und neue Live-Ansicht (Stand 02.12.2026)

## Was neu ist
**Schülerseite:** Unter dem Ergebnis von Check-in und Check-out erscheint eine Karte "Empfehlung für dich" mit Weg (A Grundlagen, B Festigen, C Anwenden), kurzer Begründung aus den falsch beantworteten Lernzielen und dem Hinweis, dass die Lernenden selbst entscheiden. Die Wahl wird gespeichert. Es zählt immer der erste Versuch. Der Selbstlernkurs wird nur als ein Niveau genannt.

**Lehrkraft, Live-Ansicht:** Tabelle je Thema mit Pseudonym (und Name, wenn der Klassenschlüssel geladen und eingeschaltet ist), Aktivität, Check-in 1. Versuch, empfohlenem und gewähltem Weg, Übungen, Check-out 1. Versuch, Zuwachs und Hinweisen. Dazu Filter "Braucht Unterstützung", Rot zuerst, Klassenprofil (häufigste Lernziel-Lücken) und einstellbare Schwellen.

## Schwellen (Standard)
rot unter 40 %, gelb 40 bis 74 %, grün ab 75 %. Die Lehrkraft stellt sie in der Live-Ansicht unter "Schwellen" ein. Gespeichert in Firestore: checkoutEinstellungen/empfehlung (Felder rot, gruen).

## Geänderte Dateien
app.js, styles.css, index.html (Versionsnummer 20261202a), _quelle/app.js, _quelle/styles.css

## Firestore-Regeln
Keine Änderung nötig. Neu genutzt: Feld weg in lehrplanFortschritt/{uid}_{themaId} (Schüler schreibt selbst) und das Dokument checkoutEinstellungen/empfehlung (nur Lehrkraft schreibt).

## Hinweis zu _quelle
Die ausgelieferte app.js war schon neuer als _quelle/app.js (z. B. Klassenschlüssel-Dialog). Der neue Block steht in beiden Dateien, _quelle ist aber weiterhin nicht komplett auf dem Stand von app.js.
