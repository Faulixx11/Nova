# NOVA INTELLIGENCE

**Entdecken → Fach öffnen → Alle Themen und Unterthemen → Mit KI erweitern.**
Die Aktion steht auch im geführten Lernmodus und im Lehrbuch zur Verfügung. Beim Üben startet „KI zur Aufgabe fragen“ mit der Aufgabenstellung als Kontext.
Gespeicherte Erweiterungen erscheinen an der gewählten Sektion und sind über die Suche auffindbar.

Die Eingabe akzeptiert einen freien Bildungsauftrag. Optional lassen sich der Schwerpunkt,
das Niveau, der Sprachmodellanbieter und ein Durchlauf mit einem, zwei oder vier Kapiteln
wählen. Jedes validierte Kapitel wird einzeln gespeichert. Bei einem Abbruch bleiben bereits
gespeicherte Kapitel verfügbar. Weitere Durchläufe berücksichtigen die Titel früherer
Erweiterungen. In erzeugten Lektionen lässt sich die KI erneut aufrufen.

Die Recherche verwendet die MediaWiki Action API. NOVA übergibt den ausgewählten
Themennamen an Wikipedia und stellt passende, revisionsgebundene Auszüge als Kontext bereit.
Die freie Anfrage und der Abschnittskontext gehen an das gewählte lokale Modell. NOVA
übermittelt hierbei keine Lerndiagnosen, Notizen oder Profile. Das Modell läuft wahlweise als
WebLLM im Browser (Qwen 2.5 1,5B oder 3B) oder auf einem eigenen OpenAI-kompatiblen Loopback-Server. Aktuelle
Browser können den Zugriff auf lokale Netze von HTTPS-Seiten einschränken.
Vor Recherche und Modelldownload verlangt NOVA die Zustimmung im Formular.

Jedes Kapitel enthält einen Lehrtext, eine Auswahlfrage und eine interaktive Sortieraufgabe.
Die Validierung prüft unter anderem die Quelle der erwarteten Kurzantwort, Referenzen, Formate
und Textähnlichkeit. Diese Prüfungen begründen weder die fachliche Richtigkeit sämtlicher
Aussagen noch einen Kompetenznachweis. Die Aufgaben dienen der Selbstüberprüfung.

VAULT speichert Pakete und Themenreferenzen in IndexedDB. Der Papierkorb erhält die
Paket- und Lektionskennungen. In einer Sektion werden die Schritte zum Rückgängigmachen
und Wiederholen angeboten, wenn die nächste Änderung im gemeinsamen Verlauf zu ihr gehört.
Der ORIGIN-Bereich unterstützt Sicherungen und Import für gemeinsame Pakete. Die Sicherung
enthält den gespeicherten Löschstatus. Über „KI-Sektion exportieren“ lässt sich eine einzelne
Sektion mit ihren generierten Unterthemen und den nötigen übergeordneten Paketen exportieren.
Gespeicherte Inhalte sind auch offline verfügbar.

## Weiterentwicklung

Das erste integrierte Format ist auf kleine, quellenbasierte Kapitel beschränkt. Hochwertige
Kurse mit großen, automatisch geplanten Mengen, weitere Interaktionsformen, externe
Premium-Anbieter, eine semantische Prüfung und die Anbindung an GENESIS, ECHO und DEBUGGER
sind offene Arbeitspakete. Feste Zielgrößen aus der freien Texteingabe werden derzeit als
Wunsch an das Modell übergeben. Erweiterungen sind verknüpfte lokale Pakete und keine
redaktionellen ATLAS-Knoten.

Automatisierter Browser-Test mit kontrollierten Daten

```bash
NOVA_TEST_INTELLIGENCE_ONLY=1 node scripts/browser-smoke.cjs
```

Live-Tests können die echte Recherche und eine Modellantwort mit gespeicherter Themen-ID
prüfen. Ein laufender lokaler Modellserver wird vorausgesetzt.

```bash
NOVA_ORIGIN_LOCAL=http://127.0.0.1:8080 \
NOVA_ORIGIN_ATTACHMENT='{"target":"node:s1-n1","path":["Französisch","Zeitformen","Plus-que-parfait"],"request":"Erkläre die Vorvergangenheit anhand zweier zeitlich aufeinanderfolgender Ereignisse.","level":"Grundlagen","kind":"Ausgewogen"}' \
node scripts/live-origin.cjs 'Plus-que-parfait'
```

## Lehrtext und Übungen prüfen

Die ATLAS-Erweiterung ruft das Modell in zwei Schritten auf. Zuerst werden Lehrtext,
Lernziel und Quellenverweise geprüft. Erst danach erhält das Modell den Lehrtext als
Kontext für die Übungen. Eine fehlgeschlagene Prüfung löst höchstens einen weiteren
Aufruf für den betroffenen Schritt aus. Erst ein Kapitel mit beiden gültigen Teilen
wird gespeichert. Vorhandene Kapitel behalten ihren Status bei einem Abbruch.

Bei einer Folgegenerierung kann der Nutzer die Auszüge einer aktiven Erweiterung
derselben Sektion wiederverwenden. NOVA ruft dabei keine neuen Wikipedia-Quellen ab.
Die bis dahin gespeicherten Artikelrevisionen bleiben sichtbar.

Ein vom lokalen Modell erzeugtes Paket lässt sich zusätzlich im Browser prüfen.
Dieser Test öffnet die zugeordnete ATLAS-Sektion offline und prüft beide Übungen und
den Papierkorb.

```bash
NOVA_TEST_ORIGIN_ONLY=1 NOVA_ORIGIN_LIVE_PACKAGE=/pfad/zum/paket.json \
  node scripts/browser-smoke.cjs
```

Für einen Live-Test aus der NOVA-Oberfläche lässt sich der lokale
Modellserver direkt mit Chromium ansprechen. Die IDs 1, 13, 63, 71 und 21
wählen die fünf Fachbereiche der Abnahmeliste.

```bash
NOVA_INTELLIGENCE_LIVE_ENDPOINT=http://127.0.0.1:8080 \
NOVA_INTELLIGENCE_LIVE_SUBJECT=1 \
node scripts/browser-smoke.cjs
```
