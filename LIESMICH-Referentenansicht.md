# Referentenansicht für Einführungen in die Unterrichtsstunde (F12Sb, Stand 08.12.2026)

## Verhalten
- Lehrkräfte: Klick auf einen Termin "Einführung: <Thema>" (Wochenansicht oder Planung) öffnet die Referentenansicht.
  Links die Tafel (Standard ein Drittel, wählbar: klein, 1/3, groß), rechts der Ablauf, der automatisch mitläuft:
  aktuelle Zeile (Zeit, Sozialform, Schritt, Impuls), Inhalt des Tafelbilds (Tafelergebnis bzw. Sicherung mit Definition),
  Ablauf gesamt mit Hervorhebung, Idee/Ziel/Material.
  Weiter und Zurück: Knöpfe, Pfeiltasten oder Leertaste. Am Ende eines Tafelbilds geht es zum nächsten.
- Schüler:innen: wie bisher nur die Tafel (eigene Ansicht zum Nachschauen), ohne Ablauf.
- Tafeln ohne Ablauf-Datei öffnen für alle wie bisher.

## Neue Einführung mit Ablauf anlegen
1. Tafeln wie bisher in tafeln-einstieg/lbX/... ablegen und in stundeneinstieg.js (TAFELN) eintragen.
2. Neben die Tafeln eine ablauf.json legen (Vorlage: tafeln-einstieg/lb2/lb2-01_persoenlichkeit/ablauf.json)
   und in der TAFELN-Zeile ergänzen: ablauf: "…/ablauf.json?v=1".
3. Version hinter stundeneinstieg.js in index.html erhöhen.

## Dateien im Repo ersetzen bzw. neu
- stundeneinstieg.js (ersetzen)
- app.js (ersetzen, enthält nur eine neue Zeile zur Rollenerkennung zusätzlich zu den früheren Änderungen)
- index.html (ersetzen, nur Versionsnummern 20261208b)
- styles.css (ersetzen, unverändert gegenüber der letzten Lieferung)
- tafeln-einstieg/lb2/lb2-01_persoenlichkeit/ablauf.json (NEU)

Firestore-Regeln: keine Änderung nötig.
