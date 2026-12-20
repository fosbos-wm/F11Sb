# Blockfall (Lernspiel, Tetris-Prinzip)

Immer wenn eine Reihe voll ist, hält das Spiel an und stellt pro Reihe eine Frage (Begriff zu Definition oder umgekehrt).

## Dateien
- `blockfall/blockfall.html`  das Spiel (eigenständig, lädt `aufgaben.json` und `../logo.jpg`)
- `blockfall/aufgaben.json`   die Karten, **in der F11Sb noch leer** (`"themen": []`)

## Karten anlegen
In `aufgaben.json` unter `themen` ein Themenpaket anlegen:

    { "id": "beispiel", "titel": "Mein Thema", "lb": "LB 11.1", "quelle": ["Lehrtext X"],
      "karten": [ { "begriff": "Bindung", "definition": "..." }, ... ] }

Mindestens 5, besser 8 oder mehr Karten je Thema, damit die falschen Antworten aus demselben Thema stammen.
Begriffe dürfen sich innerhalb der Datei nicht wiederholen. Definitionen am besten wörtlich aus den Lehrtexten.

## Spielregeln
- Richtig: Reihe löst sich auf, 100 Punkte mal Level.
- Falsch: Reihe löst sich trotzdem auf, keine Punkte. Die Karte kommt nach 3 weiteren Fragen erneut.
- Mehrere Reihen gleichzeitig: eine Frage pro Reihe. Spielende: Zusammenfassung „Das solltest du wiederholen“.
- Steuerung: Klick/Tipp dreht, Ziehen verschiebt, nach unten wischen lässt fallen; Tasten unter dem Feld; Tastatur: Pfeile, Leertaste, P = Pause.

## Testen
Nicht per Doppelklick öffnen, sondern über GitHub Pages oder lokal mit `python3 -m http.server` und `/blockfall/blockfall.html`.
