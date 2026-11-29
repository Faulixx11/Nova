# NOVA Project Evolution — Entwicklungsprotokoll
Basis: main `c035465b19837a3aefc02d25c55e9e78265e20ba`. Gemeinsamer Entwicklungszweig: nova-evolution. 0.14-Inhalte wurden bereits in 0.13 übernommen; keine separate Weiterentwicklung notwendig.

## Phase 1 — Bestandsaufnahme
Am 29.11.2026 aus allen 18 geladenen Atlasdateien berechnet:
| Kennzahl | Ausgang | Mindestziel | Lücke |
|---|---:|---:|---:|
| Wissensgebiete | 100 | 100 | 0 |
| Einzigartige Lehrwörter | 189096 | 250000 | 60904 |
| Lernknoten | 1554 | 2250 | 696 |
| Gespeicherte Aufgaben | 5398 | 7200 | 1802 |
| Hauptthemen | 1323 | 1900 | 577 |

3768 Lernabschnitte, 570 Selbstchecks (vorherige Zählung nach vorhandenem check-Feld), 571 Knoten mit URL-Quellenhinweis, 0 fachlich freigegebene Knoten. Quellenhinweise sind keine geprüften Einzelbelege.

Priorisierung nach tatsächlicher Abdeckung statt nur globaler Gesamtmenge. Pro Fach: 22,5 Knoten, 72 Aufgaben, 19 Themen und 2500 Wörter als rechnerischer Richtwert, nicht als starres Curriculum. `node scripts/audit.cjs --subjects` liefert die vollständige Matrix. `--require-targets` gibt bei Zielverfehlung einen Fehlerstatus zurück. `node scripts/test-metrics.cjs` prüft die Messlogik an einem kleinen Testdatensatz.

## Phasen
- [x] Ausgangszahlen aus tatsächlichem Datenbestand berechnen.
- [x] Fortschrittsmatrix und priorisierte Fachübersicht implementieren.
- [ ] Phase 2: quantitative Lücken mit eigenständigen Lehrmodulen schließen, Quellenprüfung separat dokumentieren.
- [ ] Phase 3: Tiefe, Voraussetzungen, Transfer, Aufgabenfeedback und Qualität verbessern.
- [ ] Phase 4: Lernsteuerung, evidenzbasiertes Wiederholungssystem einschließlich FSRS-Prüfung.
- [ ] Phase 5: freiwillige PLAY-Modi, keine Zwangsserien oder Strafmechanik.
- [ ] Phase 6: Dashboard, Wissenskarte, mobile Bedienung und Barrierefreiheit.
- [ ] Phase 7: Fachprüfung, automatisierte Tests, Browsertests.
- [ ] Phase 8: Pull Request prüfen, Veröffentlichung und Live-Funktion verifizieren.

Keine künstliche Erfüllung der Zahlen durch generierte Varianten oder wiederholte Textblöcke. Quantitative Zielerreichung und Produktreife getrennt behandeln. Teststatus dieses Schritts: Messfunktion am Testdatensatz im Connector ausgeführt; Node-CLI und Browser nicht ausgeführt.
