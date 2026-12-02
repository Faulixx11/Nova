# NOVA 2.0 – Entwicklungsstand

Ausgangspunkt ist `ff491e2` auf `main`. NOVA 2 baut auf den vorhandenen ATLAS-Knoten, dem Lernverlauf, FSRS, den lokalen Profilen und der statischen Web-App auf. Die sechs Hauptbereiche bleiben die Einstiegspunkte. Die neuen Aktivitäten laufen im Browser und im durch `python scripts/build.py` generierten Offline-HTML.

## Lernabläufe

- **GENESIS** erstellt Lernpfade anhand von 102 strukturierten Zielen, lokalen Freitextzuordnungen, Vorwissen und Voraussetzungen. Fünf Varianten gewichten Diagnose, Erklärung, Anwendung und Transfer unterschiedlich. Nutzende können Zeitbudget und Interessen wählen.
- **REALITY** bietet acht Welten mit 24 eigenständigen Szenarien. Entscheidungen verändern Modellzustände. Die Auswertung zeigt Lernfeedback, Modellgrenzen und Alternativen am selben Entscheidungspunkt.
- **DEBUGGER** verbindet mögliche Fehlerursachen mit konkreten Diagnose-, Kontrast-, Reparatur- und Transferaufgaben. Die lokale Bibliothek zeigt offene und bestätigte Prüfverläufe. Ein späterer, erfolgreicher Transfer kann einen Reparaturfall bestätigen.
- **FORGE** enthält 80 eigenständige Konstruktionsaufgaben in acht Werkstätten. Konstruktionen können schrittweise validiert, gespeichert, rückgängig gemacht und mit alternativen Lösungen verglichen werden.
- **ECHO** verbindet MEMORY und FSRS mit 54 Transferaktivitäten und 103 fachübergreifenden Verbindungen. Fälligkeit, Hinweise, bisheriger Kontext und neue Aufgabenfamilien gehen in die Planung ein.

Zehn geführte Lernreisen verbinden Inhalte aus dem ATLAS mit mehreren der neuen Systeme. Die Wirtschaftsreise prüft wechselnde Prozentgrundwerte, differenziert mögliche Fehlerursachen, verknüpft ein konstruiertes Marktmodell mit einer Stadtsimulation und setzt eine spätere Prozentanwendung im Energiekontext an.

## Daten und Bewertung

Die vorhandene Profilversion bleibt gültig. Das optionale Feld `knowledgeOS` speichert Lernziele, Fortsetzpunkte, Bearbeitungen und Fehlerfälle. Bewertete Aktivitäten werden in `state.attempts` geführt. Die Ereignis-ID verhindert eine doppelte Verbuchung. Die Bewertungsdimension, Aufgabenfamilie, genutzte Hilfe, Ergebnis und gegebenenfalls der frühere unabhängige Versuch werden gespeichert. Offen bewertete Antworten und persönliche Reflexionen bleiben für die Selbstkontrolle sichtbar. Das Profil enthält weder API-Schlüssel noch eine verpflichtende externe Bewertung.

Die Planung für komplexe Fähigkeiten nutzt frühere Nachweise und geplante Überprüfungen. Faktenabruf und Vokabeln verwenden die bestehende FSRS-Implementierung. Die freiwillige Auswertung in **Profil → Analyse** zeigt beobachtete zeitversetzte Ergebnisse nach vorheriger Lernaktivität. Bei wenigen Beobachtungen und unterschiedlichen Themen sind die Gruppen nur deskriptiv vergleichbar.

## Prüfungen

```sh
python scripts/build.py
node scripts/audit-knowledge-os.cjs
node scripts/test-knowledge-os.cjs
node scripts/test-journeys.cjs
node scripts/browser-smoke.cjs
```

Der Katalogaudit zählt Zielvorlagen, Varianten, Szenarien, Werkstätten, Fehlerprofile, Transferverbindungen, Transferaktivitäten und Lernreisen. Er prüft deren ATLAS-Referenzen und Dubletten. Der Entwicklungsworkflow prüft außerdem bestehende Lern-, Gedächtnis-, Inhalts-, Import- und Navigationstests sowie die neuen Modulprüfungen. Der Browserablauf prüft die Wirtschaftsreise mit Tastaturbedienung, schmalem Viewport, Neustarts und einer kontrolliert vorgestellten Uhr für den verspäteten Transfer.

## Neue Inhalte prüfen und ergänzen

Ein vorgeschlagenes JSON-Paket enthält `"version": 1` und je nach Bedarf die Listen `goals`, `errors`, `forge`, `reality`, `links`, `transfers` und `journeys`. Mit `node scripts/audit-knowledge-os.cjs --preview paket.json` wird es zusammen mit dem vorhandenen Bestand validiert. Der Befehl erzeugt einen Bericht und ändert die Quelldateien nicht. Verwendbare Inhalte werden in die passenden Module unter `atlas/` übernommen und mit denselben Prüfschritten erneut geprüft. Die vorhandene Content Factory bleibt für ATLAS-Lernknoten und Lehrinhalte zuständig.

Für verpflichtende Voraussetzungen und Empfehlungsgewichte siehe [GENESIS](nova-2-genesis.md). Szenarien, Zustandsregeln und Bewertungsgrenzen stehen unter [REALITY](nova-2-reality.md).

## Freigabe und Fortsetzung

Der [Anforderungskatalog](nova-2-progress.json) führt NOVA2-001 bis NOVA2-110 mit Abnahmekriterien, Prüfnachweisen und Folgearbeit. Die Inhalte dieses Entwicklungsstands sind redaktionell ausgearbeitet und automatisiert geprüft. Eine unabhängige fachliche Begutachtung, umfassende Screenreader-Prüfung, Nutzungsstudie und Produktionsfreigabe stehen aus.

Als Nächstes lohnt sich die Prüfung der Zuordnung von Fehlersignalen zu einzelnen FORGE- und REALITY-Entscheidungen. Dazu zuerst einen realen Fehlversuch im jeweiligen Aktivitätstyp als Fixture erfassen, die zugehörige Diagnose verknüpfen und ihre Unsicherheit und verzögerte Verifikation prüfen. Danach die veröffentlichten Inhalte anhand der Quellen einzeln fachlich abnehmen und die Ergebnisse im maschinenlesbaren Protokoll festhalten. Für paralleles Schreiben in mehreren Tabs fehlt ein zusammengeführtes Profilprotokoll. Die getestete Fortsetzung nutzt einen lokalen Tab mit IndexedDB und den bestehenden Backup-Export.

## Validierter additiver Import und Zielprüfung

`node scripts/import-knowledge-os.cjs --preview paket.json` prüft neue Inhalte zusammen mit dem Bestand. `--apply` übernimmt die Inhalte in vorhandene ATLAS-Module, lehnt abweichende bestehende IDs ab, überspringt identische Wiederholungen und prüft das Ergebnis erneut. Danach `python scripts/build.py` ausführen und die erzeugte `index.html` mitcommitten. Der Import ist für einen einzelnen lokalen Arbeitsbereich vorgesehen; bei einem Prozessabbruch vor dem Abschluss muss der Git-Diff kontrolliert werden. `node scripts/audit-knowledge-os.cjs --require-targets` liefert zusätzlich einen Fehlercode, wenn die numerischen Mindestziele noch fehlen. Eine erfolgreiche Strukturprüfung ist keine Fachfreigabe.

Der Folgebranch ergänzt 50 Fehlerprofile (200 Aufgaben) und erreicht damit das numerische Ziel von 100 Profilen. Alle neuen Profile wurden mit gezielten Referenzprüfungen und vollständigen Diagnose-, Reparatur- und verzögerten Verifikations-Fixtures geprüft; die gesamte CI und unabhängige fachliche Freigabe bleiben getrennt zu prüfen.
