# NOVA ORIGIN

**Heute**, **Lernen** und **Wissen** bieten den Einstieg zur KI-Recherche. Die App sendet den Suchbegriff nach Zustimmung an die MediaWiki Action API. Zwei Suchvarianten führen zu Artikelrevisionen. Die Pipeline filtert und bewertet Textabschnitte, markiert sie mit Revisions- und Abschnitts-IDs und übergibt nur diese Evidenz an das ausgewählte Modell.

## Anbieter

- **WebLLM** verwendet Qwen2.5-1.5B-Instruct-q4f16_1-MLC. Die Modellkonfiguration in WebLLM 0.2.89 nennt 1629,75 MB Grafikspeicher. Der Browser benötigt WebGPU und Shader-f16. Der erste Download erfolgt nur nach Zustimmung. Der Worker lädt die gepinnte Apache-2.0-WebLLM-Laufzeit und überlässt das Modell-Caching WebLLM. Die Gewichte liegen außerhalb des Repositories. Eine laufende Anfrage kann abgebrochen werden. Ein erfolgreich geladenes Modell bleibt für Folgeanfragen verfügbar, bis es freigegeben wird oder der Tab endet.
- **Lokaler Server** verwendet `/v1/models` und `/v1/chat/completions` an einer Loopback-Adresse. Der Server muss diesen Browser und seine Herkunft erlauben. Im Browser können lokale Netzwerkfreigabe, Mixed Content oder CORS eine Anfrage verhindern. Binde den Server an `127.0.0.1` und verwende bei Bedarf NOVA und den Modellserver im eigenen lokalen Netzaufbau mit passend begrenztem CORS. Ein CPU-Test läuft mit llama.cpp und Qwen2.5-1.5B-Instruct. Die Implementierung nutzt deren JSON-Schema-Erweiterung.

## Inhalt und Sicherheit

Die Quellen stammen von der deutschsprachigen Wikipedia. In der Lernansicht bleiben Titel, Auszug, Lizenz, Abrufdatum und ein Link zu der genauen Revision abrufbar. Mehrere Abschnitte einer einzigen Revision können beitragen. Jede Antwort wird als JSON-Daten ausgewertet und die Aktivitäten über fest definierte HTML-Formulare dargestellt. Quellen und Antworten können keine Aktionen auslösen.

SENTINEL prüft Format, fachliche Referenzen, Wortüberlappung zwischen Text und Quelle, eine wörtlich belegbare Antwortoption und Textähnlichkeit. Das ist eine Heuristik. Für generierte Sachbehauptungen, Ablenkantworten und Reihenfolgen ist eine fachliche Prüfung weiterhin erforderlich. Die Themen- und Anweisungsfilter sind sprachabhängig und können ungeeignete Inhalte übersehen. ORIGIN verwendet keine automatisch vergebenen Kompetenznachweise für diese Aufgaben.

VAULT nutzt die bestehende Datenbank, mit einem eigenen Eintrag für ORIGIN. Speicherung erfolgt erst nach der Prüfung und ist transaktional. Gespeicherte Lektionen funktionieren offline. Themenpakete lassen sich gemeinsam sichern. Der Import prüft Schema und Quellen-URL, überspringt identische Pakete und meldet Konflikte. Der Export enthält die Lektionen und Quellen. Der Undo-Verlauf bleibt im lokalen Profil. Die vorhandenen ATLAS-Module und FOUNDRY bleiben getrennt.

## Reproduzieren

```sh
python scripts/build.py
node scripts/test-origin.cjs
node scripts/browser-smoke.cjs
NOVA_ORIGIN_LOCAL=http://127.0.0.1:8080 node scripts/live-origin.cjs Astrolabium Sonnenuhr Heliogravüre
```

Der Browser-Integrationstest setzt ausdrücklich kontrollierte Antworten von Quellen und Modell ein. Der Live-Befehl verwendet das Internet und das reale lokale Modell. Modellgewichte und erzeugte Live-Ausgaben werden nicht in Git gespeichert. Sie dienen als lokale Prüfergebnisse.

## Weitere Abnahme

Der Kernumfang ist eine Lektion je Abruf mit zwei deklarativen Interaktionen. Es fehlen insbesondere eine voll ausgebaute Themenhierarchie mit GENESIS-Synchronisierung, getrennte Versionen pro Lernobjekt, Tutor-Dialoge, zusätzliche Rechercheanbieter, ein wesentlich breiteres Aktivitätenschema, belastbare Qualitätsprüfungen und Hardwaretests für WebLLM.
