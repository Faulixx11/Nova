# NOVA REALITY

REALITY stellt acht Simulationswelten mit je drei Szenarien bereit. Jedes Szenario hat ein eigenes Lernziel, einen Atlas-Lernknoten und einen Abschluss mit Reflexionsfrage. Die Engine rekonstruiert den Modellzustand aus dem Startwert, dem Seed und den Entscheidungen. Die Auswertung kann alternative Entscheidungen bei demselben vorherigen Zustand vergleichen.

## Szenarien ergänzen

Die Szenarien liegen in `atlas/reality-content.js`. Die dortige Funktion `scenario()` baut aus Einstiegsstation, Folgestationen und Abschluss den Standardablauf. Für andere Abläufe kann ein Szenariomanifest unmittelbar dieselbe Datenstruktur verwenden.

| Feld | Inhalt |
| --- | --- |
| `schema`, `revision` | `schema: 1` bezeichnet das Datenformat. Erhöhe die Revision bei geänderten Übergängen, Stadtwerten oder Bewertungsregeln, wenn ein gespeicherter Durchlauf dadurch eine andere Bedeutung bekäme. |
| `id`, `world`, `node`, `title`, `minutes` | Dauerhafte Szenario-ID, referenzierte Welt und vorhandene Atlas-Lernknoten-ID, Titel und Minutenbudget. |
| `goal`, `intro`, `model`, `sources`, `reflection` | Konkret überprüfbares Lernziel, Einstieg, Modellannahmen und Grenzen, fachliche Grundlagen und Abschlussfrage. |
| `variables` | Zustandsgrößen mit `label`, `initial`, `min` und `max`. Effekte verändern diese Größen innerhalb ihrer Grenzen. |
| `derived` | Weitere Größen mit `label`, `op` und `args`. Eine Formel kann Konstanten, Zustandsgrößen und zuvor definierte abgeleitete Werte verwenden. |
| `levels` | Optionale Startwerte für `guided`, `standard` oder `challenge`. |
| `start`, `stages` | Einstieg und Stationen, jeweils mit Text in `prompt`. Eine Abschlussstation enthält `terminal: true`. |
| `hints`, `options` | Gestufte Hinweise und Entscheidungen einer Station. Jede Entscheidung enthält ihre ID, Beschriftung, Folgestation, Rückmeldung und fachliche Bewertung als `true`, `false` oder `null`. |
| `when`, `effect`, `event` | Optionale Bedingungen mit `metric`, `op` (`gte`, `lte`, `eq`) und `value`, additive Änderungen und ein Zufallsereignis mit Wahrscheinlichkeit, Effekt und Rückmeldung. |
| `text`, `hidden` | Bewertbare Texte mit akzeptierten Alternativen oder Zahlenwerte mit Modellausdruck und Toleranz. `hidden` blendet Zielwerte bis zum Abschluss aus. `keepHidden` blendet Hilfsgrößen auch in der Auswertung aus. |

Rechne bei einer Ergänzung zunächst die erwarteten Konsequenzen unabhängig aus. Prüfe mindestens einen nachvollziehbaren Erfolg, eine plausible Fehlentscheidung, jede neue Bedingung sowie das Verhalten mit und ohne Zufallsereignis. Die Katalogprüfung verfolgt erreichbare Pfade über alle Startbedingungen. Tests erkennen unter anderem fehlende Atlas-Referenzen, doppelte IDs, falsche Übergänge, Zyklen, nicht erreichbare Entscheidungen und erreichbare Zustände ohne vertretbare Lösung.

```sh
node scripts/test-reality.cjs
python scripts/build.py
```

## Gespeicherte Bewertung

Ein abgeschlossener Durchlauf schreibt eine eindeutige Evidenz-ID in das zentrale Lernprofil. Ein Durchlauf mit vollständig richtigen, selbstständig berechneten Antworten kann als unabhängige Anwendung zählen. Auswahlbasierte und unterstützte Ergebnisse erhalten geringeres Gewicht. Die freie Reflexion bleibt im Profil und dient der Selbstüberprüfung.

Die Inhalte und Modellrechnungen sind strukturell und mit Erwartungswerten geprüft. Die Punktwerte vereinfachter Welten dienen dem Vergleichen innerhalb des jeweiligen Modells. Die unabhängige fachliche Begutachtung der 24 Szenarien steht aus.
