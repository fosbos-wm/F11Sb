# F11Sb: Anmelde-Fix (18.12.2026)

Ursache: Im Repo lag die App-Datei der F12Sb (Firebase-Projekt f12sb-9f3db, Pseudonym-Domain pseudonym.f12sb.invalid).
Die Schülerkonten der 11Sb liegen aber in f11sb-62bae mit pseudonym.f11sb.invalid. Deshalb: "Pseudonym oder PIN stimmt nicht".

Im Repo ersetzen:
- app.js (neu aus _quelle/app.js gebaut, F11Sb)
- styles.css (bisherige Regeln bleiben, F11Sb-Regeln ergänzt)
- index.html (nur neue Versionsnummern)
