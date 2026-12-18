# Beamer: Verbindung hält und baut sich selbst wieder auf (11Sb)

Dateien im Repo ersetzen:
- stundeneinstieg.js
- beamer.html
- index.html (enthält jetzt beide Versionsnummern: app.js/styles.css ?v=20261218a und stundeneinstieg.js ?v=20261218a; ersetzt die index.html aus dem Login-Fix)

Was neu ist:
- Reißt die Verbindung ab, steht am Laptop "Beamer getrennt - verbinde neu ..." und die App nimmt die laufende Präsentation selbst wieder auf (bis zu 20 Versuche, ohne Auswahlfenster). Die Tafel am Beamer bleibt währenddessen stehen.
- Klick auf "Tafel auf Beamer" nimmt zuerst die bestehende Präsentation wieder auf; erst wenn das nicht geht, wird sauber neu gestartet (die alte Verbindung wird vorher beendet).
- Laptop und Beamer-Seite halten den Bildschirm wach, solange verbunden ist.
- beamer.html: abgerissene Verbindungen werden aussortiert.
