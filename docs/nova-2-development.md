# NOVA 2.0 – Entwicklungsstand

Ausgangspunkt ist `ff491e2` auf `main`. NOVA 2 baut auf den vorhandenen ATLAS-Knoten, dem Lernverlauf, FSRS, den lokalen Profilen und der statischen Web-App auf. Die sechs Hauptbereiche bleiben die Einstiegspunkte. Die neuen Aktivitäten laufen im Browser und im durch `python scripts/build.py` generierten Offline-HTML.

## Lernabläufe

- **GENESIS** erstellt Lernpfade anhand von 102 strukturierten Zielen, lokalen Freitextzuordnungen, Vorwissen und Voraussetzungen. Fünf Varianten gewichten Diagnose, Erklärung, Anwendung und Transfer unterschiedlich. Nutzende können Zeitbudget und Interessen wählen.
- **REALITY** bietet acht Welten mit 24 eigenständigen Szenarien. Entscheidungen verändern Modellzustände. Die Auswertung zeigt Lernfeedback, Modellgrenzen und Alternativen am selben Entscheidungspunkt.
- **DEBUGGER** bietet 190 redaktionell ausgearbeitete Fehlerprofile aus 84 Wissensgebieten mit insgesamt 760 Diagnose-, Kontrast-, Reparatur- und Transferaufgaben. Die lokale Bibliothek zeigt offene und bestätigte Prüfverläufe. Ein späterer, erfolgreicher Transfer kann einen Reparaturfall bestätigen.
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

Ein vorgeschlagenes JSON-Paket enthält `"version": 1` und je nach Bedarf die Listen `goals`, `errors`, `forge`, `reality`, `links`, `transfers` und `journeys`. Mit `node scripts/audit-knowledge-os.cjs --preview paket.json` wird es zusammen mit dem vorhandenen Bestand validiert. Der Befehl erzeugt einen Bericht und ändert die Quelldateien nicht. Mit `node scripts/import-knowledge-os.cjs --preview paket.json` lassen sich alle sieben Pakettypen prüfen. `--apply` übernimmt ausschließlich validierte, neue Einträge in die vorhandenen Module, prüft den resultierenden Katalog erneut und erzeugt den Build. Bei einem regulären Fehler stellt der Importer die geschriebenen Dateien wieder her. Nicht parallel mit anderen Autoren ausführen; Änderungen vor einem Commit im Diff kontrollieren. Die vorhandene Content Factory bleibt für ATLAS-Lernknoten und Lehrinhalte zuständig.

Für verpflichtende Voraussetzungen und Empfehlungsgewichte siehe [GENESIS](nova-2-genesis.md). Szenarien, Zustandsregeln und Bewertungsgrenzen stehen unter [REALITY](nova-2-reality.md).

## Freigabe und Fortsetzung

Der [Anforderungskatalog](nova-2-progress.json) führt NOVA2-001 bis NOVA2-110 mit Abnahmekriterien, Prüfnachweisen und Folgearbeit. Die Inhalte dieses Entwicklungsstands sind redaktionell ausgearbeitet und automatisiert geprüft. Eine unabhängige fachliche Begutachtung, umfassende Screenreader-Prüfung, Nutzungsstudie und Produktionsfreigabe stehen aus.

Vier kuratierte Fehlersignale aus drei FORGE-Aufgaben und einer REALITY-Entscheidung öffnen nun eine optionale, unsichere Diagnose im DEBUGGER. Die Aufgaben bleiben erhalten und können direkt wiederaufgenommen werden. Falsche oder unterstützte Versuche erzeugen dadurch keinen zusätzlichen Kompetenznachweis. Weitere Aktivitäten benötigen passende, fachlich begründete Signale; eine pauschale Fehlerdiagnose wird vermieden. Danach die veröffentlichten Inhalte anhand der Quellen einzeln fachlich abnehmen und die Ergebnisse im maschinenlesbaren Protokoll festhalten. Der lokale Profilstand bleibt über den bestehenden Backup-Export portabel.

## Zusammenführung paralleler NOVA-2-Arbeiten (2. Dezember 2026)

Der gemeinsame Branch enthält die 100 Fehlerprofile und die vier fachlich präzisen Aktivitätssignale aus main unverändert. Hinzu kommen 49 weitere eigenständige Fehlerprofile; das zusätzlich entworfene Sinusverhältnis-Profil wurde wegen fachlicher Überschneidung nicht übernommen. Die kombinierte Sammlung umfasst 149 Profile und 596 verschiedene Aufgabenprompts. Die 49 zusätzlichen Auslöser wurden mit der kombinierten Engine und dem vollständigen Profilkatalog auf korrekte Zuordnung geprüft. Beide ursprünglichen redaktionellen Batches bestanden zuvor 50/50 vollständige Diagnose-, Reparatur- und Transferzyklen gegen die tatsächlichen ATLAS-Referenzen. Der kombinierte CI-Nachweis steht aus.

Der bestehende Import wurde konsolidiert statt dupliziert: `node scripts/import-knowledge-os.cjs --preview paket.json` validiert in einer temporären Kopie; `--apply` schreibt erst nach erfolgreichen Engine-/Katalog-/Build-Prüfungen. Identische Pakete sind ein No-op, abweichende bestehende IDs ein Konflikt. Neue Transfers und Lernreisen brauchen unabhängige Prüffälle in `checks.transfers` bzw. `checks.journeys`. Alle sieben bisherigen Pakettypen bleiben erhalten. Die vollständige CI, Browser- und Fachabnahme bleiben Voraussetzungen einer Veröffentlichung.

Kombinierte Prüfung: 49/49 zusätzliche vollständige Lernzyklen, 15 direkte Importassertionen und Runtime-Syntaxprüfung bestanden. Der Cache-Key des modularen Einstiegs wurde aus den 70 tatsächlichen Assets neu berechnet. Vollständige Node/Python-/Playwright-CI und unabhängige fachliche Prüfung noch offen.

## Konfliktauflösung #79

Auf dem bereits mit main konsolidierten #77-Stand (149 Profile) wurden 39 eigenständige Profile aus #79 ergänzt. 188 aktive Profile, 752 unterschiedliche Aufgabenprompts. 11 Profile mit Überschneidungen bleiben vollständig in `nova-2-debugger-overlap-reserve.json` erhalten; sie werden nicht doppelt gezählt. Das ursprüngliche Integrationspaket bleibt als historische Reserve erhalten. Die präzise FORGE-/REALITY-Diagnose und der transaktionale Import aus #77 bleiben bestehen; ergänzt werden der numerische Release-Gate (`node scripts/audit-knowledge-os.cjs --require-targets`), weitere Referenzprüfungen und ein Test für explizit ungültige Listen. 88 zusätzliche Lernzyklen beider Branches wurden im kombinierten Katalog geprüft. CI und unabhängige fachliche Freigabe ausstehend.


## Fortsetzung nach #79

- **Lernreise und Wiederholung**. Begonnene ATLAS-Aufgaben behalten Antworten und Feedback beim Wechsel zwischen Lernzielen. ECHO öffnet fällige ATLAS-Übungen, Karteikarten und Transferaufgaben aus demselben Zeitplan.
- **Werkstätten und Diagnose**. FORGE-Reihenfolgen lassen sich per Tastatur, Schaltfläche und Drag-and-drop ändern. Die Reflexion wird lokal gespeichert und zählt als Selbstkontrolle. DEBUGGER bietet eine Erklärung für übersprungene Antworten, deren Bewertung offen bleibt. Zwei neue Fehlerprofile verbinden die Median-Werkstatt und das virtuelle Pflanzenexperiment mit gezielten Folgeaufgaben.
- **Profil**. IndexedDB übernimmt die Änderungen eines Tabs auf Basis des zuletzt gespeicherten Profils. Eigenständige Ereignis-IDs und getrennte Wiederholungs- oder Aktivitätsentwürfe bleiben erhalten. Bei zwei Änderungen am selben Eintrag gilt der zuletzt gespeicherte Stand. Nach Datenlöschung oder Backup-Ersatz können veraltete Tabs den früheren Stand nicht erneut speichern.
- **Prüfung**. Der Workflow führt die numerische Inhaltsabnahme, den Paketimporttest, den Vergleich des generierten Einstiegs und die neue [Barrierefreiheitsprüfung](nova-2-accessibility.md) aus. Chromium prüft außerdem parallele Versuche aus zwei Tabs, die Profillöschung, die fortgesetzte Wirtschaftsreise und die gebündelte Offline-Datei ohne externe Assets.

Offen bleiben insbesondere die Prüfung mit tatsächlichen Screenreadern, die unabhängige fachliche Begutachtung der 190 Profile und der anderen neuen Inhalte sowie die Untersuchung zeitversetzter Lernwirkung mit Teilnehmenden. Die gleichzeitige Bearbeitung desselben Entwurfs wird lokal auf Ebene des einzelnen Eintrags aufgelöst. Die GitHub-Prüfung läuft am [Pull Request #80](https://github.com/Faulixx11/Nova/pull/80).
