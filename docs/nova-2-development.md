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

## Ergänzung: aktivitätsübergreifende Fehlerdiagnose
FORGE meldet explizite widersprüchliche Verbindungen oder fehlerhaft ausgefüllte Strukturteile; ausgelassene Verbindungen allein lösen keinen Fehlerfall aus. REALITY erzeugt bei regelbasiert falschen Entscheidungen je Durchlauf/Station einen idempotenten Fehlerfall, auch wenn die Gesamtauswertung gemischt ist. Die Fälle verwenden vorhandene gleichknotige DEBUGGER-Profile als offene Hypothesen und schreiben keine zusätzlichen Kompetenzereignisse. Aus der Fehleransicht lässt sich die ursprüngliche Aktivität wieder öffnen. Eine fachlich präzise Zuordnung einzelner Fehlersignale und die erweiterte Browserprüfung bleiben offen. Neue Assertions sind in test-knowledge-os.cjs enthalten, CI steht aus. Der Cache-Token im modularen Einstieg wurde für die geänderten Assets erhöht; build.py erzeugt beim regulären Build den kanonischen Hash.

## Schreibender, wiederholbarer Inhaltsimport

`node scripts/import-knowledge-os.cjs --preview paket.json` validiert neue Inhalte in einer temporären Kopie, prüft alle fünf Systemtests sowie Lernreisen und erzeugt einen Build, ohne das Arbeitsverzeichnis zu ändern. `--apply` übernimmt erst nach erfolgreichen Prüfungen Kataloge und regenerierte HTML-Einstiege; vorhandene IDs werden nicht überschrieben. Identische Pakete sind wiederholbar (keine weiteren Änderungen). Für neue ECHO-Aktivitäten muss `checks.transfers` pro Aktivitäts-ID eine unabhängig berechnete erwartete Antwort als String enthalten. Für neue Lernreisen enthält `checks.journeys` pro Reise-ID einen unabhängigen Bereitschaftsprüffall: `{kind:"atlas",answer:"..." }` bzw. `diagnostic`, `{kind:"forge",draft:{...}}` oder `{kind:"reality",seed:1,level:"standard",actions:[{kind:"choice",value:"..."}],reflection:"..."}`. IDs, Referenzen, Lösungen und bestehende Tests werden vor Schreibzugriff geprüft. Neue fachliche Prüffälle ersetzen keine externe fachliche Begutachtung. Das CLI sichert ursprüngliche Dateiinhalte und prüft während der Validierung entstandene Änderungen; parallele Prozesse sollten dennoch nicht gleichzeitig in denselben Arbeitsbaum importieren. Ausführen mit Node 22 und Python 3; bei Bedarf PYTHON setzen.

## DEBUGGER-Inhaltsausbau
Der letzte erfolgreiche main-Audit zählte 50 Fehlerprofile in 34 Wissensgebieten. Dieser Entwicklungsbranch ergänzt 25 eigenständige Profile mit konkret referenzierten vorhandenen ATLAS-Aufgaben, alternativen Erklärungen, Gegenbeispielen, Diagnose, Kontrast, Reparatur und verzögerter Transferaufgabe. Die Profile sind redaktionelle Entwürfe; der erneute Katalogaudit und die fachliche Freigabe bleiben offen. Es werden keine neuen ATLAS-Knoten oder Aufgaben in den globalen 10x-Zähler eingerechnet.

Der zweite redaktionelle Batch ergänzt 25 weitere Profile (100 insgesamt). Enthalten sind u. a. Sprachzeitbezüge, euklidischer Algorithmus, Kreisgleichungen, Riemann-Summen, Kovarianz, Fallunterscheidung, Strahlungs- und Bilanzmodelle, Datenqualität und Softwarebarrierefreiheit. Der erste Batch wurde separat über den tatsächlich gespeicherten DEBUGGER-Modulcode und die referenzierten ATLAS-Knoten im JavaScript-Kontext ausgeführt: 25/25 Diagnose–Kontrast–Reparatur–Transfer-Zyklen erfolgreich, keine Validatorprobleme und 300 unterschiedliche Aufgabenprompts im 75er-Katalog. Vollständige CI und fachliche Begutachtung bleiben getrennte Freigabeschritte.

## Verifikation des Entwicklungsbranchs (2. Dezember 2026)

Beide neuen Batches wurden anhand des gespeicherten Modulcodes und der realen ATLAS-Auslöser separat ausgeführt: 50 von 50 vollständigen Diagnose-, Kontrast-, Reparatur- und Transferzyklen bestanden; beide Validatorläufe ohne Fehler; 100 Profile und 400 unterschiedliche Aufgabenprompts im Gesamtkatalog. Neun direkte Integrationsassertionen und neun Importassertionen bestanden. Die generierte runtime.js stimmt byteinhaltlich mit der Zusammensetzung nach build.py überein; der Cache-Key wurde aus allen 70 Assets entsprechend dem SHA-256-Verfahren des Builds abgeleitet. Die vollständige Node/Python-/Playwright-CI und fachliche Abnahme stehen weiter aus. Der letzte grüne main-Lauf ist 46899982896; dieser belegt nicht die neuen Änderungen.
