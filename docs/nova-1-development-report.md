# NOVA – Entwicklungsbericht
## Stand 2. Dezember 2026

Ausgangspunkt war GitHub-Commit `16eb6d5`. Der bestehende Atlas, die vorhandenen IDs, Lerninhalte, Spiele und Profilstruktur wurden weiterverwendet. Der aktuelle Stand ist ein Entwicklungsinkrement zu NOVA 1.0. Vor der Veröffentlichung wurde der neuere Startpunkt `41e7a84` aus `main` integriert. Er enthält 52 regelbasierte Übungsfamilien.

### Messwerte

| Kennzahl | Ziel des Auftrags | Bestand | Prüfstand | Anteil am Ziel |
| --- | ---: | ---: | --- | ---: |
| Lehrwörter | 2.500.000 | 296.438 | Exakt wiederholte Lehrtextblöcke abgezogen | 11,86 % |
| Lernknoten | 22.500 | 2.409 | Atlas strukturell validiert | 10,71 % |
| Aufgaben | 72.000 | 8.228 | Exakt gleiche Aufgabensignaturen abgezogen | 11,43 % |
| Themenbereiche | 19.000 | 2.178 | Nichtleere Hauptthemen nach Fach und Titel | 11,46 % |
| Wissensgebiete | mindestens 100 | 222 | Alle Katalog-IDs erhalten | 222 % des Mindestwerts |
| Aufgabenformate | mindestens 30 | 9 Atlas-Typen | Bewertungs- oder Selbstkontrollpfade in vorhandenen Tests | 30,00 % für nachweisbare Atlas-Typen |

Karteikarten, interaktive Modelle, Fallstudien und Missionen ergänzen die neun Aufgabentypen des Atlas. Ein geprüftes Inventar aller pädagogisch unterschiedlichen Formate fehlt. Der Audit weist 2.409 Entwürfe, 0 fachlich freigegebene und 0 redaktionell zur Veröffentlichung freigegebene Lernknoten aus. Die Web-App stellt Entwürfe als solche bereit. Ein formaler Abschluss aller 222 Curricula ist nicht dokumentiert. Die strengeren bestehenden 10X-Ziele bleiben im Masteraudit erhalten.

Die redaktionellen Pakete Feldbuch und Werkstatt liefern zehn Lernknoten in acht Wissensgebieten, 37 Aufgaben, 40 Lehrabschnitte, zehn Selbstchecks und zehn Karteikarten. Der Audit zählt 1.741 zusätzliche Lehrwörter. Quellenhinweise stehen direkt an den Modulen. Die Importe meldeten keine ähnlichen Titel. Die unabhängige fachliche Prüfung steht aus.

### Funktionen und Abnahme

| Bereich | Ergebnis |
| --- | --- |
| ATLAS, SYNAPSE und ENCODE | Verweise auf Lernknoten werden geprüft. Voraussetzungen wirken auf Empfehlungen. Geführte Erklärungen und der zeitbegrenzte Übungsplan bleiben die Lernoberfläche. |
| Diagnostic Engine, Recommendation Engine und Mastery Engine | Wissenscheck mit bis zu fünf Aufgaben, Anpassung nach Antwort, Unterscheidung von übersprungenen und offenen Themen. Empfehlungen verwenden normalisierte Faktoren, drei Prioritätsprofile und den redaktionellen Freigabestatus. Das Profil zeigt Stufen 0–6, eigenständige Familien und verzögerten Abruf. |
| MEMORY und EVOLVE | FSRS-6 bleibt für Karten sowie freie und numerische Abrufe aktiv. Kurze Runden mischen fällige Aufgaben aus mehreren Fächern. EVOLVE besitzt noch keine validierten Vergleiche der Lernmethoden. |
| Exercise Engine und Knowledge Factory | Neun Atlas-Aufgabentypen, darunter ein Schätzbereich mit getrenntem Feedback zu Lage und Breite. Der Feldbuch-Batch und der Werkstatt-Batch nutzen die bestehende Importpipeline. Das Audit zählt Bestand, Dubletten und Status. |
| Knowledge Passport und Gamification | Das Profil zeigt historische Versuche und nachvollziehbare Kompetenznachweise. NOVA PLAY und die bestehenden XP bleiben freiwillig. Auf Wunsch erscheint ein wechselndes Thema auf der Heute-Seite. |
| NOVA Missions, Learning Playground und Wissensuniversum | Vier Stationen im Feldbuch verbinden Französisch, Ökologie, Kartografie und Barrierefreiheit. Die Mission nutzt Auswahl, Rechnungen und ein freies Abschlussproblem. Die bisherigen 58 Adventures, Modellansichten und Atlasansichten bleiben verfügbar. |
| Benutzeroberfläche | Sechs Hauptbereiche, untergeordnete Werkzeuge und Sprunglink. Chromium prüft Desktop und eine schmale mobile Ansicht. |
| Performance | Vorhandene Zielgrößen-Benchmarks des Planers und der Suche bestanden. Eine vollständige Messung des Starts mit 22.500 echten Lernknoten steht aus. |
| Daten und Synchronisierung | Backup-kompatible private TSV-Kartensets mit Dublettenprüfung, bestätigtem Import und Wiederholungsterminen. Sofortiges Neuladen und Import in ein getrenntes Profil im Browser geprüft. Konten, geräteübergreifende Synchronisierung und optionaler KI-Tutor stehen aus. |
| Veröffentlichung | Der modulare GitHub-Pages-Einstieg und das Offline-HTML wurden gebaut. Der Pull Request und der Pages-Deploymentlauf enthalten den verbindlichen Remote-Nachweis. |

### Technische Prüfungen

- 19 Skripte unter `scripts/test-*.cjs` liefen lokal erfolgreich. Dazu kamen die vier Audits für Atlas, 10X, Lernangebote und Masterziele sowie der Python-Build.
- Chromium prüfte Desktop, mobile Navigation, Offline-Wiederaufruf, Diagnose, Mission mit mehreren Formaten, Schätzbereich, tägliche Entdeckung, Fortsetzung nach einem sofortigen Neuladen und Export/Import in ein getrenntes Profil.
- Redaktioneller CLI-Import angewandt, JSON-Rundlauf geprüft und die Lösungsprüfung der neuen Aufgabentypen automatisiert.
- Codebereiche im Diff sind `app/`, `engine/core.js`, `atlas/`, die generierten Einstiege, `scripts/` und der bestehende Prüfworkflow.
- Ausgangsbranch aus `main` übernommen. Beim Start wurden keine offenen Pull Requests oder Issues gemeldet. Git meldete einen Konflikt in der generierten `index.html`. Der gemeinsame Build regenerierte den Einstieg aus beiden Änderungssätzen. Die Ergänzungen in `scripts/test-adaptive.cjs` wurden automatisch zusammengeführt.

### Fortsetzungspunkt

1. `docs/nova-1-coverage.md` als Arbeitsliste verwenden. Mit **NOVA-43** beginnen und eine nachvollziehbare Fachfreigabe für `docs/feldbuch-batch.json` und `docs/werkstatt-batch.json` einrichten. Für `scripts/import-batch.cjs` denselben Reviewdatensatz validieren und auf dem realen Atlas testen. Erst dann fachlich geprüfte Lektionen in automatischen Empfehlungen freigeben.
2. **NOVA-07** und **NOVA-35** an `atlas/catalog.js` fortführen. Für kleine Fächer zuerst konkrete Curriculumgrenzen und priorisierte Lernziele dokumentieren. Beim Französischen die A1–C2-Ziele gegen die tatsächlich vorhandenen Lese-, Hör-, Sprech- und Schreibaktivitäten abgleichen.
3. **NOVA-15**, **NOVA-16** und **NOVA-17** in `engine/core.js` und dem normalen Lernfluss fortführen. Als Nächstes zeitversetzte Anwendungsprüfungen hinterlegen, geeignete Vergleichsgruppen für Methoden bilden und die bestehenden Interaktionen mit Bewertungs- und Testnachweis katalogisieren.
4. **NOVA-47** und **NOVA-48** als eigenständige Vorhaben planen. Dazu gehören gleichzeitige Profiländerungen auf mehreren Geräten, ein optionales Konto und ein datensparsamer Tutor mit nachvollziehbaren Quellen.

Die [Abdeckungsmatrix](nova-1-coverage.md) erfasst alle 57 nummerierten Abschnitte des Entwicklungsauftrags. Die Werte lassen sich mit `node scripts/audit.cjs` und `node scripts/audit-master.cjs` reproduzieren.
