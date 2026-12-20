# Lernrallye-Vorlagen

`vorlagen.json` enthält fertige Lernrallyes als Liste (in der F11Sb noch leer). In der Lehrkraft-Ansicht eines Moduls „Lernrallye“ legt der Knopf
„📥 Stationen aus Vorlage laden“ alle Stationen einer Vorlage auf einmal an (neue Codes, danach wie gewohnt bearbeitbar).

## Felder je Vorlage
| Feld | Bedeutung |
| --- | --- |
| `id` | eindeutiger Schlüssel |
| `titel` | Titel des Moduls |
| `unter` | Untertitel in der Auswahl |
| `rModus` | `team` oder `einzeln` |
| `rFreischaltung` | `offen`, `reihe` oder `qr` |
| `stationen` | Liste der Stationen |

## Felder je Station
`titel`, `typ` (`info`, `wahl`, `kprim`, `text`, `zuordnen`, `frei`), `punkte`, `text` (Markdown), `frage`, `erklaerung`,
je nach Art `optionen` + `richtig` (Nummer ab 0), `aussagen` (`{t, ok}`), `antworten`, `paare` (`{l, r}`). `id` und `code` vergibt die App.
Lehrtexte aus Schulbüchern nicht in die Datei schreiben (das Repository ist öffentlich).
