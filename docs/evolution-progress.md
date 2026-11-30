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

## Checkpoint: Evolution-Batch 01
Commit `7a9ce5229c777e975c051b253f63ccbd7c60e60b`: 12 neue Lernknoten und Hauptthemen, 60 Aufgaben, 48 geführte Abschnitte mit Selbstchecks. Vollständige Atlas-Neuberechnung im Connector: 191289 einzigartige Lehrwörter (+2193), 1566 Lernknoten, 5458 Aufgaben, 1335 Themen, 3816 Lernabschnitte, 618 vollständige Selbstchecks. Strukturprüfung analog Engine.validate einschließlich eindeutiger IDs, Kurszuordnungen und Voraussetzungen: 0 Fehler. Quellenprüfung und tatsächliche Browser-/Node-CLI-Tests sind offen. Keine generierten Varianten als neue Aufgaben gezählt.

Technische Prävention: Startup-Fix aus dem Merge in die tatsächliche App-Quelldatei und HTML-Vorlage übernommen; erneutes Build kann den Fix somit nicht mehr entfernen. Quellcode-Rekonstruktion ergibt exakt das vorhandene runtime.js. Build erzeugt zukünftig eine gemeinsame inhaltsabhängige Cache-Version für lokale Assets und sortiert Datenchunks numerisch. Python-Build selbst noch nicht ausgeführt.

Nächster Arbeitsschritt: Phase 2 fortsetzen. Noch 58711 Lehrwörter, 684 Lernknoten, 1742 Aufgaben und 565 Themenbereiche; priorisiert nach `node scripts/audit.cjs --subjects`. Inhaltliche Überschneidungen und Quellen gesondert prüfen, anschließend Phase 3–8. Aktueller Branch bleibt nova-evolution; main bleibt unverändert.

## Project PLAY – erste integrierte Version
PR #4 wurde in main übernommen. Neun freiwillige Modi mit bestehenden Aufgaben, drei interaktive Labormodelle, optional deaktivierbare XP-Anzeige aus einzigartigen selbstständigen Antwortfamilien. Mastery berücksichtigt mindestens 24 Stunden Abstand und aktuelle Knotenversion. Expedition, Detective und Scenario verwenden vorhandene Aufgaben in Fachgruppen; ausgearbeitete eigene Geschichten fehlen. 10/20 Minuten als zusätzliche Lernzeitoptionen. Neun reine JS-Fixture-Prüfungen im Connector bestanden. Node-CLI und Browser nicht ausgeführt. Phase 2 bleibt offen; PLAY erhöht nicht künstlich die Inhaltskennzahlen.

## Adaptive Learning – Budget und Langzeitnachweise
Zeitbudget 5–60 Minuten inkl. individueller Dauer; dynamische, geschätzte Lerneinheit mit fälligen gespeicherten Wiederholungen, Fehlerkorrektur, neuen Lernabschnitten, Anwendung. Berücksichtigt pausierte Knoten, Lernziele und noch nicht erkundete Voraussetzungen; keine künstlichen Sperren. Empfehlungen nutzen aktuelle Knotenversion, jüngste bewertete Aufgabenfamilie und fällige Wiederholungen; Daten werden einmal indexiert statt pro Knoten wiederholt durchsucht. Erstmaliger unabhängiger Erfolg nach einem früheren Fehler wird nicht mehr als Wiederholung abgewertet. Verzögerte Abrufe nach mindestens 24 Stunden werden separat als vorläufige Langzeitnachweise erfasst. Der Scheduler bleibt ausdrücklich experimentell, kein FSRS; generierte Wiederholungskeys bleiben in der normalen Wiederholungsliste. Sieben reine Planungs-Fixtures im Connector bestanden; zusätzliche Node-Evidenztests gespeichert, aber noch nicht ausgeführt. Inhaltskennzahlen unverändert.

## Evolution-Batch 02
40 neue eigenständige Lernmodule in den Wissensgebieten 1–20, 120 Aufgaben, 120 geführte Abschnitte mit Selbstchecks. Inhalte und Aufgaben sind redaktionelle Entwürfe; keine generierten Varianten. Vollständige Quellenprüfung und globale Metrik-Neuberechnung ausstehend.

## FSRS-6 und verifizierte Basis
CI-Lauf 46299675543 für dc70f72 bestand Node-Prüfungen, Build und Desktop-/Mobilbrowser-Smoke-Test. Atlas: 196013 einzigartige Lehrwörter, 1606 Knoten, 5578 Aufgaben, 1375 Hauptthemen, 3936 Lernabschnitte, 738 Selbstchecks, 571 URL-Hinweise. Alle 1606 Knoten sind Entwürfe. Rest: 53987 Wörter, 644 Knoten, 1622 Aufgaben, 525 Themen.
FSRS-6-Gedächtnisgleichungen nach veröffentlichter Dokumentation mit 21 Standardparametern, lokale NOVA-Terminregeln (Again 10 Minuten, fraktionale Tage, Obergrenze); Alttermine bleiben erhalten und migrieren erst beim nächsten echten Abruf. Keine persönliche Parameterschätzung, keine Behauptung vollständiger Parität zur Referenzbibliothek. Neue Tests für Kurve, Bewertungen, Altzustände und Versionswechsel.

## Evolution-Batch 03
20 eigenständige Module in den Fächern 21–40, 60 redaktionelle Aufgaben, 60 Selbstchecks. Fachlich noch nicht freigegeben; nach Möglichkeit vorhandene passende Voraussetzungen verlinkt. Keine generierten Varianten in der Zielzählung.

## Interaktive Aufgabenformate
Mehrfachauswahl, Reihenfolge, Zuordnung und Lückentext mit nativen Eingabeelementen, lokaler Antwortpersistenz, Vollständigkeitsprüfung, Auswertung und Trainingsfiltern. 20 neue redaktionelle Aufgaben in den zuletzt erweiterten Fächern 21–40. Diese strukturierten Aufgaben liefern vorsichtige Verständnisevidenz, keine unabhängigen Abrufnachweise, XP oder FSRS-Termine. Node- und Browser-Fixtures erweitert.

## Evolution-Batch 04
40 weitere eigenständige Lernmodule in Fächern 41–60, 120 Aufgaben und 120 Selbstchecks. Für ausgewählte juristische und völkerrechtliche Grundlagen wurden öffentliche Primärnormen verlinkt; auch diese Knoten bleiben redaktionelle Entwürfe. Keine fachliche Freigabe. Frühere CI-Ausführung 46300921988: fünf Node-Testgruppen, Strukturprüfung und Desktop-/Mobilbrowser einschließlich vier strukturierten Aufgabenformaten bestanden. Vor diesem Batch: 198161 einzigartige Lehrwörter, 1626 Knoten, 5658 Aufgaben, 1395 Hauptthemen, 798 Selbstchecks; Rest 51839 Wörter, 624 Knoten, 1542 Aufgaben, 505 Hauptthemen.

## Evolution-Batch 05
20 eigenständige Module in Fächern 61–80, 60 Aufgaben und 60 Selbstchecks. Anwendungsaufgaben erhalten fallbezogenes Feedback; offene Transferfragen sind Selbstbewertung. Alle Inhalte bleiben Entwürfe. Keine Varianten als neue Aufgaben gezählt. Quellenprüfung und CI ausstehend.

## Evolution-Batch 06
20 weitere Module in Fächern 81–100, 60 Aufgaben und 60 Selbstchecks. Damit sind alle 100 Fächer in dieser Evolution-Ausbaurunde berücksichtigt. Keine fachliche Freigabe und keine Erfüllung aller Ziele behauptet.

## Aktive Selbstchecks
Geführte Abschnitte erlauben freiwillige freie Antworten vor dem Musterlösungsvergleich, Rückkehr zum Abschnitt mit erhaltener Antwort und erneuten Versuch. Keine automatisierte Bewertung, kein XP, keine Änderung an FSRS oder Kompetenznachweisen. Browser-Smoke-Test für Eingabe, Lösung, Abschnittwechsel, Reset und unveränderte Lernstatistik ergänzt. CI noch ausstehend.

### Selbstcheck-Integration
CI 46405571108: Daten und Build bestanden; Browser scheiterte am nicht vorhandenen Eingabefeld, weil die aktuelle infinityView weiterhin das alte Details-Element renderte. Aktive infinityView auf guideCheck umgestellt; Eingabe wird wie reguläre Antwort im Sitzungs-Backup gesichert. Erneute CI erforderlich.

## Evolution-Batch 07
12 zusätzliche eigenständige Module (Sprachen und Mathematik), 48 Aufgaben und 6 zusätzliche Selbstchecks. Fachliche Freigabe offen. Adaptive Vorschau unterstützt einen gewählten Fachbereich und nennt geplante Themen, Zeitbedarf und Aufgabenanzahl. Rotation berücksichtigt unbearbeitete und ältere Aufgabenfamilien und verteilt die Übungsauswahl auf Lernknoten; keine Änderung am FSRS-Modell. Node- und Browser-Fixtures ergänzt. CI erforderlich.

## Evolution-Batch 08
8 weitere Lernmodule in Physik, Chemie, Biologie, Astronomie, Geowissenschaften, Meteorologie, Klimawissenschaft und Neurowissenschaften. 32 zusätzliche gespeicherte Aufgaben und 8 Selbstchecks. Inhalte sind redaktionelle Entwürfe. CI offen.

## Evolution-Batch 09
20 neue Module in den zehn niedrigsten Abdeckungsfächern der Audit-Auswertung; 60 gespeicherte Aufgaben und 20 Selbstchecks. Inhalte sind Entwürfe; keine unabhängige Freigabe. CI offen.

## Evolution-Batch 10
20 zusätzliche Module in Biochemie, Mikrobiologie, Botanik, Zoologie, Informatik, Programmierung, Web- und App-Entwicklung, KI und Data Science; 60 gespeicherte Aufgaben und 20 Selbstchecks. Inhalte sind Entwürfe. CI offen.

## Evolution-Batch 11
18 Module in Datenbanken, Softwareentwicklung, Robotik, Elektronik, Cloud Computing, Politik, internationalen Beziehungen, Diplomatie und Soziologie. 54 gespeicherte Aufgaben und 18 Selbstchecks. Inhalte sind Entwürfe. CI offen.

## Evolution-Batch 12
23 Module in Geschichte, Geografie, Kartografie, Psychologie und Philosophie. 69 gespeicherte Aufgaben und 23 Selbstchecks, vier Auswahloptionen je Anwendungsfrage, fachbezogene Voraussetzungen sofern eindeutige Referenz vorhanden. Inhalte sind Entwürfe. CI offen.


## Next Generation 01
Acht eigenständige redaktionelle Module in Musiktheorie, Design, Fotografie, Rhetorik, Kommunikation, Wissenschaftlichem Arbeiten, Kritischem Denken und Pädagogik; 24 Aufgaben und acht Selbstchecks. Inhalte bleiben Entwürfe. Neue Farb- und Typografiesprache (Waldgrün und Papier), bessere Lesebreiten, Fokusdarstellung, mobile Navigation und Atlas-Gruppierung. Bestehende Daten und Lernlogik unverändert. CI und visuelle Prüfung ausstehend; Ausbauziele weiterhin offen.

## Next Generation 02
Interaktiver Themenatlas mit Filter, echten Entdeckungszahlen und fälligen Wiederholungen, beschrifteter Evidenz und zugänglicher Listenstruktur. Lokale Suche über Lerntexte, Aufgabentexte und private Notizen; akzentunabhängige Normalisierung und Treffergewichtung. Direkter Aufgabenstart und Notiznavigation. Browser-Fixtures ergänzt; CI ausstehend.

## Next Generation 03
Manifest, eigenes SVG-App-Icon und versionsgebundener Service Worker für statische NOVA-Daten. Erster Online-Aufruf erforderlich; lokale Lernfortschrittsdaten bleiben unverändert und werden nicht im Service-Worker-Cache gespeichert. Offline-Browser-Fixture ergänzt; plattformübergreifende Installationsprüfung offen.

## Evolution-Batch 13
25 Module in Wirtschafts-, Gesundheits-, Musik-, Medien- und weiteren angewandten Wissensgebieten; 75 Aufgaben, 25 Selbstchecks, fachbezogene Voraussetzungen. Redaktionelle Entwürfe. CI offen.

## Evolution-Batch 14
24 zusätzliche Französisch- und Englischmodule mit Grammatik, Satzbildung, Vergleich, Register und Kontext; 72 Aufgaben, 24 Selbstchecks, fachbezogene Voraussetzungen und explizite Antwortalternativen. Redaktionelle Entwürfe. CI offen.

Die 49 Module wurden ohne Überschreiben des parallel gemergten Next-Generation-Stands 01–03 integriert. Der Service-Worker-Cache erhält die neue Version und entdeckt den zusätzlichen Chunk über den Entry Point.

## Next Generation 04 – integriert
25 zusätzliche redaktionelle Module, 75 Aufgaben und 25 Selbstchecks; auf parallel veröffentlichten Evolution-14-Stand integriert. Keine fachliche Freigabe. CI und Metrik ausstehend.

## Evolution-Batch 15
22 Module in Politik, Verfassungs-, Verwaltungs-, Zivil- und Strafrecht sowie Menschenrechten. 66 Aufgaben und 22 Selbstchecks; amtliche Gesetzestexte als Primärquellen konsultiert. Redaktionelle Entwürfe, keine unabhängige fachliche Freigabe. Mit dem aktuellen Qualitätsdashboard integriert.


### Rechtsvertiefung – Next Generation 06
9 neue Knoten/Hauptthemen, 30 neue Aufgaben (27 in neuen Knoten und 3 in bestehenden Knoten) und 21 Selbstchecks. Drei fachliche Überschneidungen mit Evolution 15 wurden als Vertiefungen in bestehende Module integriert, nicht als neue Themen gezählt. Primärquellen sind dokumentiert, fachliche Freigabe steht aus.

## Evolution-Batch 16
29 eigenständige Module, 87 Aufgaben, 29 unterschiedliche Selbstchecks, fachbezogene Voraussetzungen und expliziter Quellenprüfstatus. Auf aktuellem Rechtsgrundlagen-Stand integriert; fachliche Freigabe offen.

## NOVA 2× – verbindliche Zielrevision (30.11.2026)
Die bisherigen Mindestziele werden verdoppelt: 200 Wissensgebiete, 4.500 Lernknoten, 14.400 exakt dublettenbereinigte Aufgaben, 3.800 Hauptthemen, 500.000 Lehrwörter ohne exakte Textblockwiederholungen. Ausgangsbasis (CI 46459546109): 100 Fächer, 1.949 Knoten, 6.636 gezählte Aufgaben, 1.718 Themen, 230.843 Lehrwörter. Neue Wissensgebiete nur mit tatsächlichen Lerninhalten. Erste 2×-Erweiterung: 12 neue Fächer mit je zwei eigenständigen Modulen (24 Knoten und Hauptthemen, 72 Aufgaben, 24 Transfer-Selbstchecks); Entwürfe, externe Quellenprüfung offen. Keine vollständige Fachcurriculumabdeckung behauptet. CI erforderlich.

## NOVA 2X – Inhaltspaket 02 (integriert)
12 zusätzliche Wissensgebiete und 26 Lernmodule mit 78 Aufgaben, 104 Lernabschnitten und 26 Selbstchecks. Sechs thematisch überschneidende Module aus dem parallelen Paket wurden bewusst nicht doppelt hinzugefügt. Bestehende IDs und Inhalte erhalten; neue IDs oberhalb 112. Alle zusätzlichen Inhalte sind redaktionelle Entwürfe. Ergänzende Zielwerte: 9.954 Lernabschnitte, 2.574 Selbstchecks und 40 Knoten mit interaktiven Modellen. Audit und UI verwenden dieselben Ziele. CI erforderlich.

## NOVA 2× – Tiefenausbau (integriert)
20 weitere Lernknoten und Hauptthemen, 60 Aufgaben und 20 Transfer-Selbstchecks. Zwölf bisherige Wissensgebiete und acht neu aufgenommene Fächer erhalten eine vertiefte Lektion mit fachbezogenen Voraussetzungen. Die Phonetik-Lektion wurde auf kontextabhängige Aspiration spezialisiert, damit sie die Einführung zu Phonemen und Minimalpaaren in Sprachwissenschaft ergänzt statt dupliziert. Alle parallel übernommenen Module und die acht Zielkennzahlen bleiben erhalten. Redaktionelle Entwürfe; externe Fachprüfung und CI ausstehend.

## NOVA 2× – Interaktive Wissensgebiete 03
20 weitere Wissensgebiete mit jeweils einer ausgearbeiteten ersten Lektion (20 Knoten und Hauptthemen, 60 Aufgaben, 20 Selbstchecks). 20 neue eigenständige interaktive Lehrmodelle mit Slider, Diagramm, dynamischer Ergebnisbeschreibung und expliziter Modellgrenze. Testet alle Parameterbereiche, Datenreferenzen und die bisherige Browserfunktion. Quellenprüfung und Fachfreigabe offen; keine vollständigen Fachcurricula behauptet. CI erforderlich.

## NOVA 2X – Inhaltspaket 04 (integriert)
22 zusätzliche Wissensgebiete, 49 Lernknoten und Hauptthemen, 147 gespeicherte Aufgaben, 196 Lernabschnitte und 49 Selbstchecks. Drei Fächer aus dem parallelen Paket (Mathematische Optimierung, Demografie, Computergraphik) wurden zusammengeführt; die bereits vorhandene Alpha-Komposition wurde nicht dupliziert. Alle 20 parallel hinzugefügten Modelle und vorhandenen IDs bleiben unverändert. Neue Inhalte sind redaktionelle Entwürfe; keine vollständige Curriculumabdeckung oder unabhängige Fachprüfung behauptet. Browser-Test für den erweiterten Katalog ergänzt. CI erforderlich.

## NOVA 2× – Katalogausbau 05 (integriert)
56 eigenständige Lernmodule mit 168 Aufgaben, 56 Selbstchecks und 224 Lernabschnitten. 39 weitere Wissensgebiete, 17 bereits parallel aufgenommene Fächer erhalten eine zusätzliche Lektion. Elf inhaltliche Überschneidungen wurden durch fachlich neue Themen ersetzt; alle veröffentlichten IDs und Inhalte bleiben unverändert. Zielbestand: 205 Fächer mit tatsächlichen Lerninhalten. Keine vollständigen Fachcurricula behauptet. Redaktionelle Entwürfe; fachliche Quellenprüfung offen; CI erforderlich.

## NOVA 2X – Inhaltspaket 05 (integriert)
17 weitere Wissensgebiete, 55 Lernknoten und Hauptthemen, 165 gespeicherte Aufgaben, 220 Lernabschnitte und 55 Selbstchecks. 17 Fächer mit parallel entwickelten Fächern zusammengeführt; 13 inhaltlich überschneidende Module nicht erneut angelegt. Alle 39 parallel veröffentlichten Fächer und ihre Inhalte bleiben erhalten. Kombinierter Katalog umfasst 222 belegte Wissensgebiete. Browser-Test für Fach 222 ergänzt. Umfangsziele sind keine fachliche Freigabe; neue Module bleiben Entwürfe. CI erforderlich.

## NOVA 2X – Inhaltspaket 06: Vertiefung mit Quellen
11 vertiefende Lernknoten und Hauptthemen in Numerischer Mathematik, Rechnernetzen, digitaler Barrierefreiheit, Softwaretest, Compilerbau und Webentwicklung. 44 Aufgaben, 44 Lernabschnitte, 22 zusätzliche Selbstchecks. Fachbezogene Voraussetzungen und konkrete konsultierte Referenzseiten dokumentiert; Originalbeispiele und Rückmeldungen. Alle Module bleiben Entwürfe, keine unabhängige fachliche Freigabe. CI erforderlich.

Das Paket wurde nach der parallelen NOVA-10X-Foundation-Änderung integriert; aktuelle 10X-Ziele, Quellcode, Abenteuer und Design bleiben unverändert. Die 2X-Kennzahlen sind historische Vergleichsziele, keine neue Zielrevision.

## NOVA – Tiefenausbau 06 (integriert)
24 vorhandene kurze Kurse erhalten je eine weitere fachlich spezialisierte Lektion: 24 Knoten und Hauptthemen, 96 Aufgaben, 48 separate Selbstchecks und 96 Lernabschnitte. Die numerische Mathematik behandelt Simpsonquadratur statt der parallel veröffentlichten Trapezregel. Alle veröffentlichten Daten, Quellennachweise und die 10X-Zielrevision bleiben unverändert. Redaktionelle Entwürfe; Einzelquellenprüfung offen.


## NOVA 10X – Tiefenausbau 07
Zwölf eigenständige Lektionen in Trigonometrie, Differentialgleichungen, Messtechnik, Akustik, Optik, Thermodynamik, Strömungsmechanik, Elektrotechnik, Energietechnik, Verkehrswissenschaft, Operations Research und Finanzmathematik. 48 gespeicherte Aufgaben, 48 Lernabschnitte, 24 getrennte Selbstchecks; fachbezogene Voraussetzungen und Kursintegration. Entwürfe ohne unabhängige Quellenprüfung. 10X-Ziele unverändert; CI erforderlich.

## NOVA 10X – Inhaltspaket 08: schwach ausgebaute Fächer
Acht eigenständige Vertiefungsmodule mit 32 Aufgaben, 32 Lernabschnitten, acht Selbstchecks und konkreten Quellenhinweisen. Aufgabenformate umfassen Freitext, numerische Aufgaben, Single Choice, Multiple Choice, Reihenfolge, Zuordnung, Lückentext und offenen Transfer. Voraussetzungen verweisen auf vorhandene Einführungsknoten. Alle Module bleiben Entwürfe. Der Replay-Test prüft die tatsächlichen Knoten mit dem redaktionellen Batch-Import gegen den unveränderlichen Ausgangsstand. Keine künstliche Vervielfachung oder unabhängige fachliche Freigabe.

## NOVA 10X – Tiefenausbau 08 (PR #38, erneuter Abgleich)
Auf aktuellen main-Stand d5e5b21d66631f8a9a988bff8b1fb54a1c705fbe integriert. Sieben eigenständige Lektionen (Spektrale Bandbreite und spektrale Auflösung; Affine Kombination und konvexe Hülle; Rumänischer unbestimmter Artikel im Singular; Zwei-Schritt-Übergänge einer Markov-Kette; Metamorphe Gefüge und Foliation; Randeffekte in fragmentierten Lebensräumen; Deskriptive und normative Aussagen über Religion), 28 gespeicherte Aufgaben, 28 Lernabschnitte, 7 Selbstchecks. Vier überschneidende Themen (Nyquist/Abtastung, alternatives Spleißen, Membrantransport, offene/geschlossene Weltannahme) nicht erneut angelegt; Originale bleiben im PR-Commit 2afc6a45e50d8e6e94ee501e50af1dbabbbc06fe erhalten. Sämtliche main-Daten, Flashcards und Active Learning bleiben unverändert. Strukturprüfungen der neuen Katalog-IDs, Voraussetzungen, Aufgaben-IDs und Chunk-Rundreise bestanden; vollständiger Audit, CI und unabhängige fachliche Prüfung noch offen.

## NOVA 10X – Tiefenausbau 09: aktive Aufgaben und Karteikarten
13 eigenständige Lektionen in bislang nur zweiknotigen Fächern, 52 gespeicherte Aufgaben (davon 13 Mehrfachauswahl, 12 Reihenfolge und eine Zuordnung), 65 Lernabschnitte, 26 separate Selbstchecks und 26 redaktionelle Karteikarten. 2333 Lehrwörter in den neuen Abschnitten, paketlokal ohne exakte Wiederholung. Alle Module bleiben Entwürfe. Originale redaktionelle Inhalte, bestehende Katalog- und Lernzustände erhalten. Vollständiges Audit und CI erforderlich. Unveränderte 10X-Ziele.

Für alle 13 Lektionen wurden thematisch passende Referenzseiten recherchiert und als Quellenhinweise verlinkt; die Volltextprüfung jeder Aussage und unabhängige Freigabe bleiben offen. Die Positionen korrekter Mehrfachauswahlantworten wurden variiert. Der Batch-Replay prüft vollständigen Ausgangsatlas, Dubletten, Karteikarten, Aufgabenbewertung und tatsächliche Integration.


## Depth 09 – reconciled with vocabulary expansion
Ten distinct draft lessons, 50 exercises, 50 sections, 20 checks and 20 flashcards from PR #45 integrated with the 13 lessons and the separate vocabulary package already present in main. All ten reference URLs verified as relevant source pages; no independent factual review claimed. All baseline IDs retained. Full CI required.


## Depth 12 and unified master audit
Five distinct draft lessons in previously two-node domains; 25 exercises, 25 sections, five self-checks and ten cards. Five concrete reference links. The unified audit preserves all frozen targets, lists missing subject IDs and reports unmeasured metrics explicitly. See docs/masterprompt-status.md. Independent review remains open.
