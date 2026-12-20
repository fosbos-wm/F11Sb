# F11Sb: Übernahme aus der F12Sb, Stufe 3 (Stand 20.12.2026)

Dieses Paket enthält Stufe 1, 2 und 3 zusammen. Wer Stufe 2 schon hochgeladen hat, ersetzt einfach dieselben drei Dateien noch einmal.

## Neu in Stufe 3

**Startseite der Schüler:innen**
- Neue Wochenansicht „Meine Woche“ (aufklappbar) mit Projektbalken, Terminen und Uhrzeiten; Kürzel der anwesenden Lehrkräfte oben rechts in der Stunde.
- Auftragskarten nach Fach gruppiert mit Rang (1 zuerst). Ein Klick startet den Auftrag oder zeigt den Hinweis der Lehrkraft.
- Optionale Aufgaben als eigener Bereich.
- News-Banner oben (News der letzten 14 Tage).
- Weiterhin keine automatischen Aufträge: Nur was eine Lehrkraft veröffentlicht, erscheint.

**Lehrkraft, Arbeitsauftrag und Wochenplanung**
- Arbeitsauftrag mit optionalen Aufgaben (Übungsaufgabe nach AFB, Nachbereitung Schulaufgabe/Kurzarbeit, weitere Arten).
- „Reihenfolge (Rang) per Drag & Drop“ und Knopf „Reihenfolge ändern“ auf der Startseite.
- Raster „Gemeinsame Unterrichtszeit / Anwesenheit Lehrkräfte“: Stunden anklicken oder ziehen, Datum und Uhrzeit werden übernommen; eigene Anwesenheit mit Kürzel eintragen.
- News lassen sich bearbeiten (Knopf „Bearbeiten“).
- Lernübersichten werden beim Bereitstellen mit ihren Themen verknüpft, sofern in der Datei Themen (`kw`) angegeben sind.
- Lernpfade: Fächerreiter mit Fachfarben, Punkte je Thema berücksichtigen den Selbstlernkurs.
- Nachträglich aus Stufe 2: Klick auf die Lernbereiche unter „Für die Schulaufgabe lernen“.

## Dateien im Repo ersetzen
- `app.js`
- `_quelle/app.js`
- `index.html` (app.js?v=20261220d)

`styles.css`, `lernstand.js` und die Firestore-Regeln bleiben unverändert (alle benötigten Sammlungen sind in den Regeln schon vorhanden).

## Bewusst noch nicht enthalten
- Selbstlernkurs als Reiter auf der Themenseite (die Empfehlung „Selbstlernkurs“ öffnet den Bereich mit dem Selbstlernkurs weiterhin dort, wo er jetzt steht).
- Übungs-Bibliothek „Mx“ und die geteilten Check-in-Dateien der F12Sb.
- Blockfeedback, Blockfall, Lernrallye-Vorlagen, Ladegeschwindigkeit, Merken der Zuordnung.
- Farbige Lernstand-Übersicht „Personen × Themen“ für Lehrkräfte.
