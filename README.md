# NOVA — Knowledge Universe

Private Entwicklungsablage für NOVA 0.12 (Entwicklungsstand), ein lokal nutzbares Lernsystem. Der Stand ist ein Entwicklungsentwurf, nicht der abgeschlossene 10X-Ausbau.

## Starten

Repository herunterladen oder klonen und `index.html` im Browser öffnen. Die HTML-Seite lädt ausschließlich die mitgelieferten lokalen JavaScript- und CSS-Dateien. Keine API-Schlüssel oder kostenpflichtigen Dienste erforderlich.

Alternativ: `python scripts/build.py` erzeugt `NOVA.html` als einzelne Offline-Datei sowie den modularen Einstieg.

## Projektstruktur

- `app/`: HTML-Template, CSS, ursprüngliche Anwendungs- und Lernkomponenten; `runtime.js` ist daraus gebaut.
- `engine/`: ursprüngliche Lern- und Übungslogik.
- `atlas/`: kompletter eingebetteter Katalog und Wissensdaten aus NOVA 0.11, in kleine JS-Dateien aufgeteilt.
- `scripts/build.py`: Build und JSON-Export/Import ohne externe Abhängigkeiten.
- `docs/knowledge011-report.json`: dokumentierter Entwicklungsstand.

Zum Bearbeiten der Wissensdaten `python scripts/build.py export` ausführen. Die erzeugten `atlas/catalog.json` und `atlas/nodes.json` bearbeiten und anschließend `python scripts/build.py import` ausführen. Änderungen an den Anwendungsquellen werden mit `python scripts/build.py` neu gebaut.

## Stand 0.11 (historischer Ausgangspunkt)

100 Wissensgebiete, 1.238 Lernknoten, 4.158 Aufgaben und 165.246 dokumentierte Lehrwörter. Inhaltlicher Ausbau, fachliche Quellenprüfung und echtes FSRS bleiben offen. Die ursprünglichen Lerninhalte, Aufgaben-IDs und Anwendungslogik stammen aus der veröffentlichten lokalen 0.11-Datei.

## Importumfang

Wegen eines Verbindungslimits wurde die vollständige ausführbare Website in kleinere Dateien zerlegt. Das ursprüngliche Entwicklungsarchiv enthält darüber hinaus historische Produktionsskripte, TSV-Quelldaten, Testdateien, Screenshots und die vollständige Ausbaumatrix; diese zusätzlichen Dateien sind nicht Teil dieses Imports. Die ZIP-Datei aus dem Chat ist weiterhin die vollständige ursprüngliche Entwicklungsablage.

Persönliche Lernfortschritte werden im Browser gespeichert und sind nicht Bestandteil des Repositorys. Bei Wechsel von Speicherort oder Origin vorhandene Lernfortschritte vorher über die Anwendung exportieren und anschließend importieren.

Keine Veröffentlichung über GitHub Pages eingerichtet.

## Stand 0.12

Vier neue Lernmodule mit insgesamt 20 Aufgaben; bestehende Module bleiben erhalten. Die Live-Übersicht berechnet den Fortschritt aus den tatsächlich geladenen Daten statt aus dem historischen Bericht. Exakte Textwiederholungen werden bei der konservativen Wortzählung abgezogen. `node scripts/audit.cjs` prüft den Datenbestand; `node scripts/audit.cjs --require-targets` meldet ein Fehlerergebnis, solange die Zwischenziele nicht erreicht sind. Fachprüfung, vollständiger Ausbau und FSRS bleiben offen.

## Web- und Offline-Nutzung

Die auf GitHub Pages veröffentlichte modulare Website enthält ein Web-App-Manifest und einen Service Worker. Nach einem erfolgreichen vollständigen Online-Aufruf kann der Browser die statischen Lerninhalte auch offline laden. Installation als App hängt vom Browser und Betriebssystem ab. Persönliche Lernfortschritte bleiben lokal; weiterhin regelmäßig die Backup-Funktion nutzen. Die einzelne `NOVA.html` benötigt keinen Service Worker.

## NOVA 2X – aktuelles Ausbauziel

Der gemeinsame Browser-/Node-Audit nutzt feste Ziele: 200 Wissensgebiete, 4.500 Lernknoten, 14.400 konservativ gezählte Aufgaben, 3.800 Hauptthemen, 500.000 Lehrwörter nach Abzug identischer Textblöcke, 9.954 Lernabschnitte, 2.574 Selbstchecks und 40 Knoten mit Modellen. Das Dashboard unter Analyse zeigt den realen Bestand. `node scripts/audit.cjs --require-targets` überprüft den vollständigen Meilenstein; die normale CI prüft auch während des Ausbaus die Datenintegrität. Keine künstliche Aufblähung oder fachliche Freigabe durch bloße Mengenmessung.
