# F11Sb: „Noch einmal erklären“ nach Inhalten (Stand 25.12.2026)

## Was neu ist
In der Live-Ansicht der Lehrkraft nennt „Noch einmal erklären“ je Thema die Inhalte statt der Aufgabentitel, geordnet nach Begriffe, Theorie und Anwendung. Zu jedem Inhalt steht, wie viele unsicher sind, was verwechselt wurde und ob sich Klasse, Kleingruppe oder Einzelgespräch anbietet.
- „Mit der ganzen Klasse klären“: mindestens 5 Personen gemessen und mindestens die Hälfte unsicher.
- „Irrtum“: Eine falsche Aussage wurde für richtig gehalten.
- Auch die aufgeklappte Zeile einer Person und „Begleitung und Tutoren“ nennen jetzt Inhalte.
Grundlage ist der jeweils letzte Check-in und Check-out. Die Schülerseite ist unverändert.

## Dateien im Repo
Ersetzen: app.js, index.html, _quelle/app.js
Neu im Hauptordner: wiederholen.js, checkin-archiv.json

checkin-archiv.json enthält frühere Fassungen der Check-ins und Check-outs, damit ältere Ergebnisse lesbar bleiben. Werden die Dateien checkin2-*.js später geändert, muss die bisherige Fassung dort ergänzt werden (das übernimmt Claude).

## Firestore-Regeln
Keine Änderung nötig. Es werden keine neuen Daten gespeichert.
