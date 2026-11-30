# Redaktioneller Batch-Import (NOVA 10X)

Dieses Werkzeug importiert **eigenständig ausgearbeitete** Lernknoten in die bestehende Datenbank. Es erzeugt keine Lerninhalte, künstlichen Zielzahlen oder fachlichen Freigaben.

1. Aktuellen Hauptzweig auschecken, offene PRs prüfen, einen eigenen Batch-Namen wählen.
2. JSON-Datei nach dem Schema `{ "schemaVersion": 1, "id": "10x-batch-name", "nodes": [...] }` erstellen. Jeder Knoten erhält eine ID `s<Fach-ID>-<Batch-ID>-<Slug>`, die Felder des Atlas-Schemas, explizite Voraussetzungen und Verweise, mindestens drei unterschiedliche Lernabschnitte mit mindestens 100 Wörtern insgesamt, einen Selbstcheck und mindestens drei Aufgaben (Abruf, Verständnis/Anwendung, Transfer). Aufgaben-IDs und Familien beginnen mit der Knoten-ID. Quellenstatus bleibt unreviewed und Modulstatus draft.
3. `node scripts/import-batch.cjs /pfad/zum/batch.json` prüft ohne Schreibzugriff den Bestand, IDs, Referenzen, Aufgaben, Tiefe, exakte Duplikate und ähnliche Titel. Die Ausgabe enthält echte Mengenzuwächse und verbleibende Zielabstände.
4. Ähnliche Titel fachlich vergleichen. Nur nach dokumentierter redaktioneller Prüfung `--accept-similarity-review` verwenden. Der Titelvergleich ist eine einfache Wortmengen-Heuristik, keine semantische Prüfung.
5. Mit sauberem Atlas-Arbeitsbaum `node scripts/import-batch.cjs /pfad/zum/batch.json --apply` ausführen. Der Import bewahrt alte Datensätze, fügt einen neuen Chunk hinzu und baut die Website neu. Änderungen mit git diff prüfen; bei Buildfehlern nicht committen.
6. Pull Request erstellen, alle CI-Prüfungen abwarten. Bei parallelen Änderungen den Batch auf aktuellem main neu prüfen, nicht den Katalog eines älteren Zweigs überschreiben.

Der Import unterstützt neue Knoten in bestehenden Hauptthemen oder neuen Hauptthemen vorhandener Fächer. Bestehende Knoten und Nutzerfortschritt werden nicht verändert. Gezielte Knotenrevisionen und zusätzliche Fächer benötigen einen separaten kontrollierten Workflow. Die Mindestwortzahl ist eine Stub-Schranke, kein Qualitätsnachweis. Quellenkonsultation und unabhängige Freigabe bleiben getrennte redaktionelle Schritte. Keine Kosten oder API-Abhängigkeiten.

CI führt zusätzlich den ergänzenden 10X-Audit mit der fixierten historischen Git-Ausgangsbasis aus; noch nicht messbare Kategorien werden nicht als abgeschlossen gewertet.

## Nächster konkreter Schritt

Ein echtes Inhaltspaket für die schwächsten vorhandenen Fächer erstellen und im Dry-Run prüfen; anschließend importieren, auditieren und veröffentlichen. Die weiteren 10X-Mengen- und Funktionsziele sind offen.
