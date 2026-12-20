# F11Sb: Übernahme aus der F12Sb, Stufe 2 (Stand 20.12.2026)

Dieses Paket enthält Stufe 1 (Wanderweg-Lernpfade, Abschluss-Fix, Ladehinweis) und Stufe 2 zusammen.

## Neu in Stufe 2

**Lernstände**
- Lehrkraft: Tabs „Live“, „Themenüberblick“, „Tests verwalten“; Klassenübersicht je Thema; Erklärtext „Was wird hier gemessen?“.
- Schüler:innen: „Meine Lernstände“ mit Liste „Als Nächstes“, Stand je Thema (Check-in, Übungen, Check-out, Zuwachs), „Bearbeitete Themen“ und „Für die Schulaufgabe lernen“.
- Fächerübersicht „Alle Fächer“ mit der Treppe.
- Transfer-Aufgabe (AFB III) mit Selbstcheck und Bestätigung durch die Lehrkraft: Der Ablauf ist da, die Liste der Aufgaben (`LSX_TRANSFER`) ist für die 11. Klasse noch leer.

**Empfehlung nach Check-in/Check-out mit Hinweis-Schwelle**
- Karte „Dein nächster Schritt“ mit sechs Stufen (Infotexte, Lernvideo, Selbstlernkurs, AFB I bis III) statt der drei Lernwege.
- Standard: Hinweis-Schwelle 45 %. Einstellbar in der Live-Ansicht unter „Schwellen“ (Firestore: `checkoutEinstellungen/empfehlung`, Feld `basis`).
- Texte ohne Wertung („Das kannst du als Nächstes tun“, „noch offen“).
- Ampelfarben im Check-out folgen jetzt den eingestellten Schwellen.

## Dateien im Repo ersetzen
- `app.js`
- `_quelle/app.js`
- `index.html` (app.js?v=20261220c)

`styles.css`, `lernstand.js` und die Firestore-Regeln bleiben unverändert.

## Bewusst noch nicht enthalten
- Lernstand-Übersicht (Heatmap) der Lehrkraft rechnet noch nach der bisherigen F11-Logik (Stufe 3).
- Themenseite mit Selbstlernkurs-Reitern, neue Startseite, Blockfeedback, Blockfall, Lernrallye-Vorlagen, Ladegeschwindigkeit.
