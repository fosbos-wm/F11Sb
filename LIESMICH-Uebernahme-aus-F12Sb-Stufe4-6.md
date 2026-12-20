# F11Sb: Übernahme aus der F12Sb, Stufe 4 bis 6 (Stand 20.12.2026)

Dieses Paket enthält alles aus Stufe 1 bis 6 zusammen. Wer Stufe 3 schon hochgeladen hat, ersetzt dieselben Dateien noch einmal und legt die neuen Ordner an.

## Wichtige Korrektur zu Stufe 3
In Stufe 3 fehlte die Trennung der Anwesenheits-Einträge von den Terminen. Dadurch wären Anwesenheiten als Termine erschienen und das Raster „Anwesenheit Lehrkräfte“ hätte sie nicht gefunden. Das ist jetzt behoben (`lxWaLadenRoh`).

## Neu
**Block-Feedback**
- Lehrkraft: Im Termin-Formular gibt es die Art „Block-Feedback“. Die Auswertung (ohne Namen, mit Mittelwerten, Arbeitsaufwand, Unklarheiten, offenen Antworten) steht unten auf der Seite „Team“.
- Schüler:innen: Am Termin erscheint „Feedback geben“ (Skala 1 bis 5, Aufwand, Unklarheiten, Freitext).
- Firestore: Sammlung `blockFeedback` ist in den Regeln schon vorhanden.

**Lernrallye-Vorlagen**
- Neuer Knopf „Stationen aus Vorlage laden“ in der Lehrkraft-Ansicht eines Rallye-Moduls.
- `lernrallye/vorlagen.json` ist in der F11Sb noch leer (`"vorlagen": []`). Eigene Vorlagen trägst du dort ein, Aufbau siehe `lernrallye/README.md`.

**Blockfall (Lernspiel)**
- Neuer Modultyp „Blockfall (Lernspiel)“, Tetris mit Fragen bei vollen Reihen.
- `blockfall/aufgaben.json` ist in der F11Sb noch leer (`"themen": []`). Die Karten der 12. Klasse wurden bewusst nicht übernommen. Aufbau siehe `blockfall/README.md`.

**Lehrkraft-Ansicht Lernstände**
- Die Übersicht „Personen × Themen“ nutzt jetzt dieselbe Messung wie die Schüler-Lernstände (Check-in, Check-out, deine Schwellen) und die gemerkte Namenszuordnung.

**Namenszuordnung (nur Lehrkraft)**
- Die geladene CSV bleibt auf diesem Gerät gespeichert (nie in der Cloud) und wird beim Laden ähnlichen Pseudonymen zugeordnet (Tippfehler).
- Beim Abmelden bleibt sie erhalten; „Zuordnung entfernen“ löscht sie.

**Laden**
- Gleichzeitige Ladeaufrufe für Lernpfade, Module und Wochenaufträge werden zusammengefasst.

## Dateien im Repo
Ersetzen: `app.js`, `_quelle/app.js`, `index.html` (app.js?v=20261220e)
Neu anlegen: `blockfall/blockfall.html`, `blockfall/aufgaben.json`, `blockfall/README.md`, `lernrallye/vorlagen.json`, `lernrallye/README.md`
Unverändert: `styles.css`, `lernstand.js`, `firestore.rules`

## Bewusst nicht enthalten
- Der Firestore-Lesepuffer (`fsPuffer`) und das Zwischenspeichern von Dateien (`dateiMerken`) der F12Sb: tief in die Firebase-Anbindung eingebaut, ohne Live-Test zu riskant.
- Selbstlernkurs als Reiter auf der Themenseite und die Bibliothek „Mx“: Die Themenseite ist in beiden Apps unterschiedlich aufgebaut.
- Inhalte der 12. Klasse (Unterricht-Plan, Abschluss, Transferaufgaben, Freud-Karten und -Rallye).
