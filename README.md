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

## Aktuelles Ausbauziel: NOVA 2×
200 eigenständige Wissensgebiete, 4.500 Lernknoten, 14.400 exakt dublettenbereinigte Aufgaben, 3.800 Hauptthemen und 500.000 Lehrwörter. Der gemeinsame Browser-/CLI-Audit ist maßgeblich; die historischen Ausgangszahlen oben bleiben unverändert. Inhalte sind bis zur dokumentierten Fachfreigabe Lernentwürfe.

Ergänzende 2×-Ziele auf derselben festen CI-Ausgangsbasis: 9.954 Lernabschnitte, 2.574 Selbstchecks und 40 Knoten mit interaktiven Modellen. Diese Ziele werden im gemeinsamen Audit und auf der Analyse-Seite berechnet.

## NOVA 10X – fester Ausgangsbestand

Siehe [10X-Baseline](docs/10x-baseline.json) und [Fortschritt](docs/10x-progress.md). 10×-Ziele gelten ab Commit `8af2caa0ad01c92746071344371228b0e88ea745`: 21.440 Lernknoten, 72.200 exakt dublettenbereinigte Aufgaben, 19.130 Hauptthemen, 2.549.370 Lehrwörter, 57.330 Lernabschnitte, 14.820 Selbstchecks und 400 Knoten mit interaktivem Modell. Alle 205 bestehenden Wissensgebiete sind zu vertiefen. Die früheren 2×-Angaben sind historische Ziele. Ergänzende Kategorien werden mit `node scripts/audit-10x.cjs` aus der unveränderlichen Git-Baseline ermittelt; dafür muss diese in der lokalen Historie vorliegen. Fünf neue freiwillige Learning Adventures stehen unter NOVA PLAY als redaktionelle Entwürfe bereit. Das 10×-Ziel ist noch nicht abgeschlossen.

## NOVA 2.0

GENESIS, REALITY, DEBUGGER, FORGE und ECHO verwenden gemeinsame Lernknoten und Kompetenznachweise. Lernziele, Lernreisen, Simulationen und Werkstätten findest du unter **Entdecken**. Geplante Transfers stehen unter **Wiederholen**.

Der [Entwicklungsstand](docs/nova-2-development.md) enthält Build, Abnahme und Inhaltsprüfung. Der [Anforderungskatalog](docs/nova-2-progress.json) hält den Umsetzungsstand für NOVA 2.0 fest.

## Das Himmelsarchiv

Unter **Heute** und **Entdecken** startet ein lokales 3D-Aufbauspiel. Gelöste Aufgaben aus dem ATLAS liefern Baumaterial für acht Gebäudetypen und öffnen fünf Kapitel rund um ein verloren gegangenes Luftschiff. Die Karte lässt sich drehen, zoomen und im Vollbild öffnen. Der 4K-Schalter erhöht die tatsächliche WebGL-Auflösung bis zu 3.840 × 2.160 Pixeln, abhängig von Seitenverhältnis und Grafikgerät. Ohne WebGL sind dieselben Bau- und Lernaktionen über den Grundstücksplan erreichbar.

Der Spielstand verwendet das lokale NOVA-Profil. Der Renderer liegt inklusive MIT-Lizenz in `vendor/` und wird beim Öffnen des Spiels ausgeführt. Die modulare App speichert ihn über den Service Worker. Die vom Build erzeugte `NOVA.html` enthält den Renderer für eine vollständig eigenständige Offline-Datei.

## NOVA 3.0 · Themenlabor

Das [Themenlabor](docs/nova-3-foundry.md) erzeugt und speichert lokale Lernpakete aus ATLAS und INFINITY. Du erreichst es in einer Lektion unter **Wissen** oder über **Lernen**. Der [Anforderungskatalog](docs/nova-3-progress.json) trennt den geprüften Kernablauf von noch offenen Ausbauzielen.
