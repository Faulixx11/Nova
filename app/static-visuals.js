/* Authored, static educational diagrams. No remote assets, user markup or script. */
const NOVA_STATIC_DIAGRAMS=[
 {
  "id": "critical-path",
  "node": "s166-2x04-critical-path",
  "title": "Zwei parallele Projektpfade",
  "purpose": "Erklärt den längsten abhängigen Weg und den zeitlichen Puffer.",
  "alt": "Start verzweigt zu A drei Tage und B zwei Tage. Beide führen zu C einem Tag. Der längere Pfad A und C dauert vier Tage, B besitzt einen Tag Puffer.",
  "caption": "A und B können gleichzeitig beginnen. C wartet auf beide; der längere Pfad bestimmt die früheste Gesamtdauer.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M58 90 L125 43 M58 90 L125 137 M232 43 L304 90 M232 137 L304 90 M383 90 H430\"/><path d=\"M58 90 L125 43 M232 43 L304 90 M383 90 H430\" stroke=\"var(--accent)\" stroke-width=\"4\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\"><rect x=\"4\" y=\"72\" width=\"54\" height=\"36\" rx=\"8\"/><rect x=\"125\" y=\"22\" width=\"107\" height=\"42\" rx=\"8\"/><rect x=\"125\" y=\"116\" width=\"107\" height=\"42\" rx=\"8\"/><rect x=\"304\" y=\"70\" width=\"79\" height=\"40\" rx=\"8\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"31\" y=\"94\">Start</text><text x=\"179\" y=\"47\">A · 3 Tage</text><text x=\"179\" y=\"141\">B · 2 Tage</text><text x=\"344\" y=\"94\">C · 1 Tag</text><text x=\"408\" y=\"72\">Ende</text><text x=\"220\" y=\"185\">Kritischer Pfad A + C = 4 Tage</text></g>"
 },
 {
  "id": "open-interval",
  "node": "s176-2x05-open-sets",
  "title": "Offenes Intervall und innere Umgebung",
  "purpose": "Zeigt den Unterschied zwischen einem offenen Rand und einem inneren Punkt.",
  "alt": "Zahlengerade von null bis vier. Offene Kreise bei eins und drei markieren das offene Intervall. Punkt zwei liegt darin, mit kleiner Umgebung von 1,5 bis 2,5.",
  "caption": "Für den inneren Punkt 2 existiert eine vollständig enthaltene Umgebung. Die Randpunkte 1 und 3 gehören nicht zum offenen Intervall.",
  "svg": "<path d=\"M30 105 H410\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M125 105 H315\" stroke=\"var(--accent)\" stroke-width=\"5\"/><path d=\"M172.5 68 H267.5 M172.5 63 V73 M267.5 63 V73\" stroke=\"currentColor\" stroke-width=\"2\"/><g fill=\"var(--card)\" stroke=\"var(--accent)\" stroke-width=\"3\"><circle cx=\"125\" cy=\"105\" r=\"7\"/><circle cx=\"315\" cy=\"105\" r=\"7\"/></g><circle cx=\"220\" cy=\"105\" r=\"5\" fill=\"currentColor\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"30\" y=\"135\">0</text><text x=\"125\" y=\"135\">1</text><text x=\"220\" y=\"135\">2</text><text x=\"315\" y=\"135\">3</text><text x=\"410\" y=\"135\">4</text><text x=\"220\" y=\"54\">Umgebung (1,5; 2,5)</text><text x=\"220\" y=\"165\">Offenes Intervall (1; 3)</text></g>"
 },
 {
  "id": "lake-zones",
  "node": "s155-2x04-thermal",
  "title": "Thermische Schichtung eines Sees",
  "purpose": "Verknüpft Wasserschichten mit dem typischen sommerlichen Temperaturgradienten.",
  "alt": "Seequerschnitt mit oberem warmem Epilimnion, mittlerem Metalimnion mit starkem Temperaturabfall und tiefem kühlerem Hypolimnion. Schematisch, ohne konkrete Messwerte.",
  "caption": "Schematischer sommerlicher Schichtungsfall: Die Temperatur nimmt besonders stark in der Sprungschicht ab. Die tatsächliche Schichtung hängt von See und Jahreszeit ab.",
  "svg": "<path d=\"M40 25 H400 L365 162 Q220 193 75 162 Z\" fill=\"#276d9e\" opacity=\".55\" stroke=\"currentColor\" stroke-width=\"2\"/><path d=\"M40 25 H400 L389 65 H51 Z\" fill=\"#e3a34d\" opacity=\".75\"/><path d=\"M51 65 H389 L376 111 H64 Z\" fill=\"#6ba6c7\" opacity=\".8\"/><path d=\"M64 111 H376 L365 162 Q220 193 75 162 Z\" fill=\"#3c70a9\" opacity=\".6\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"220\" y=\"50\">Epilimnion · wärmer</text><text x=\"220\" y=\"91\">Metalimnion · Sprungschicht</text><text x=\"220\" y=\"143\">Hypolimnion · kühler</text></g><path d=\"M51 65 H389 M64 111 H376\" stroke=\"currentColor\" stroke-dasharray=\"4 4\" opacity=\".6\"/>"
 },
 {
  "id": "raster-vector",
  "node": "s215-2x05-vector-raster",
  "title": "Dasselbe Gebiet als Vektor und Raster",
  "purpose": "Vergleicht eine kontinuierliche Polygongeometrie mit diskreten Zellen.",
  "alt": "Links ein dreieckiges Vektorpolygon mit drei Eckpunkten, rechts ein quadratisches Raster aus sechs mal sechs Zellen, in denen das Dreieck nur angenähert dargestellt ist.",
  "caption": "Vektordaten speichern Eckpunkte und Geometrie, Rasterdaten Zellwerte. Die Rasterdarstellung hängt von Zellgröße und Zuordnungsregel ab.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><rect x=\"20\" y=\"25\" width=\"156\" height=\"156\"/><rect x=\"260\" y=\"25\" width=\"156\" height=\"156\"/><path d=\"M286 25V181 M312 25V181 M338 25V181 M364 25V181 M390 25V181 M260 51H416 M260 77H416 M260 103H416 M260 129H416 M260 155H416\" opacity=\".45\"/></g><path d=\"M46 155 L150 155 L98 51 Z\" fill=\"var(--accent)\" fill-opacity=\".26\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"46\" cy=\"155\" r=\"4\"/><circle cx=\"150\" cy=\"155\" r=\"4\"/><circle cx=\"98\" cy=\"51\" r=\"4\"/><path d=\"M312 77H364V103H390V155H286V103H312Z\" opacity=\".7\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"98\" y=\"15\">Vektorpolygon</text><text x=\"338\" y=\"15\">Raster (schematisch)</text></g>"
 },
 {
  "id": "insect-regions",
  "node": "s182-2x05-segments",
  "title": "Drei Körperabschnitte eines Insekts",
  "purpose": "Veranschaulicht Kopf, Thorax, Abdomen und die Anordnung der drei Beinpaare.",
  "alt": "Schematisches Insekt von der Seite. Kopf mit Fühlern, Thorax mit drei Beinpaaren, Abdomen hinten. Flügel sind nicht dargestellt.",
  "caption": "Die drei Beinpaare setzen am Thorax an. Der Kopf trägt unter anderem Sinnesorgane; das Abdomen enthält zahlreiche innere Organe. Vereinfachte Darstellung.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\" stroke-width=\"2.5\"><path d=\"M90 73 L53 37 L35 35 M90 84 L49 62 L30 63\"/><path d=\"M150 103 L112 151 L83 160 M180 110 L169 157 L145 175 M208 110 L243 156 L270 165\"/><path d=\"M150 101 L121 133 L103 141 M180 105 L188 135 L170 147 M208 105 L250 135 L273 140\" stroke-dasharray=\"4 3\"/></g><g stroke=\"currentColor\" stroke-width=\"2\"><ellipse cx=\"92\" cy=\"90\" rx=\"36\" ry=\"29\" fill=\"var(--accent)\" fill-opacity=\".35\"/><ellipse cx=\"180\" cy=\"91\" rx=\"55\" ry=\"34\" fill=\"var(--accent)\" fill-opacity=\".20\"/><ellipse cx=\"318\" cy=\"93\" rx=\"85\" ry=\"42\" fill=\"var(--accent)\" fill-opacity=\".10\"/></g><circle cx=\"76\" cy=\"85\" r=\"5\" fill=\"currentColor\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"92\" y=\"48\">Kopf</text><text x=\"180\" y=\"42\">Thorax</text><text x=\"318\" y=\"43\">Abdomen</text><text x=\"220\" y=\"194\">3 Beinpaare am Thorax</text></g>"
 },
 {
  "id": "group-cosets",
  "node": "s207-2x05-group",
  "title": "Addition modulo vier als endliche Gruppe",
  "purpose": "Zeigt den zyklischen Übergang durch Addition von eins und die Rückkehr zum neutralen Element.",
  "alt": "Vier Elemente null, eins, zwei und drei auf einem Kreis. Pfeilrichtung von null über eins und zwei zu drei und zurück zu null, jeweils plus eins modulo vier.",
  "caption": "In der Gruppe der Restklassen modulo 4 ist 0 das neutrale Element. Viermal +1 führt wieder zur Ausgangsklasse.",
  "svg": "<g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"><path d=\"M244 25 Q320 25 330 78 l-10 -9 m10 9 l5 -13 M330 112 Q320 169 244 169 l12 -7 m-12 7 l12 6 M196 169 Q120 169 110 112 l10 9 m-10 -9 l-5 13 M110 78 Q120 25 196 25 l-12 7 m12 -7 l-12 -6\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><circle cx=\"220\" cy=\"25\" r=\"22\"/><circle cx=\"330\" cy=\"95\" r=\"22\"/><circle cx=\"220\" cy=\"169\" r=\"22\"/><circle cx=\"110\" cy=\"95\" r=\"22\"/></g><g fill=\"currentColor\" font-size=\"16\" text-anchor=\"middle\"><text x=\"220\" y=\"31\">0</text><text x=\"330\" y=\"101\">1</text><text x=\"220\" y=\"175\">2</text><text x=\"110\" y=\"101\">3</text><text x=\"220\" y=\"95\">+1 mod 4</text></g>"
 },
 {
  "id": "ndvi-bands",
  "node": "s139-10x08-ndvi",
  "title": "Rote und nahinfrarote Reflexion",
  "purpose": "Zeigt den Kontrast zweier Reflexionswerte und die NDVI-Berechnung.",
  "alt": "Zwei Balken auf einer Reflexionsskala von 0 bis 1: Rot 0,2 und nahes Infrarot 0,6. NDVI gleich 0,5.",
  "caption": "Bei diesen beispielhaften Reflexionswerten beträgt (0,6 − 0,2) / (0,6 + 0,2) = 0,5. Der Index ist kein direkter Biomassenachweis.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><path d=\"M75 20V140H405 M75 80H405 M75 20H405\" opacity=\".5\"/></g><rect x=\"123\" y=\"116\" width=\"82\" height=\"24\" fill=\"#b84a50\"/><rect x=\"266\" y=\"68\" width=\"82\" height=\"72\" fill=\"var(--accent)\"/><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"50\" y=\"144\">0</text><text x=\"50\" y=\"84\">0,5</text><text x=\"50\" y=\"24\">1</text><text x=\"164\" y=\"108\">0,2</text><text x=\"307\" y=\"60\">0,6</text><text x=\"164\" y=\"158\">Rot</text><text x=\"307\" y=\"158\">Nahes IR</text><text x=\"220\" y=\"189\">NDVI = 0,5</text></g>"
 },
 {
  "id": "bezier-tangent",
  "node": "s144-10x08-cubic-bezier",
  "title": "Kontrollpunkte und Endtangenten",
  "purpose": "Unterscheidet Kurvenendpunkte von den zwei inneren Kontrollpunkten.",
  "alt": "Eine kubische Bézier-Kurve führt von P0 links unten zu P3 rechts unten. P1 und P2 liegen oben. Gestrichelte Segmente bilden das Kontrollpolygon; Endtangenten folgen P0–P1 und P2–P3.",
  "caption": "Die Kurve verläuft durch P0 und P3, im Allgemeinen nicht durch P1 und P2. Die äußeren Segmente des Kontrollpolygons geben die Endtangentenrichtungen an.",
  "svg": "<path d=\"M45 150 L125 25 L315 25 L395 150\" fill=\"none\" stroke=\"currentColor\" stroke-dasharray=\"5 5\" opacity=\".65\"/><path d=\"M45 150 C125 25 315 25 395 150\" stroke=\"var(--accent)\" stroke-width=\"4\" fill=\"none\"/><g fill=\"currentColor\"><circle cx=\"45\" cy=\"150\" r=\"5\"/><circle cx=\"125\" cy=\"25\" r=\"5\"/><circle cx=\"315\" cy=\"25\" r=\"5\"/><circle cx=\"395\" cy=\"150\" r=\"5\"/></g><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"45\" y=\"171\">P0</text><text x=\"125\" y=\"15\">P1</text><text x=\"315\" y=\"15\">P2</text><text x=\"395\" y=\"171\">P3</text><text x=\"220\" y=\"115\">Bézier-Kurve</text><text x=\"220\" y=\"190\">Gestrichelt: Kontrollpolygon</text></g>"
 },
 {
  "id": "markov-balance",
  "node": "s180-10x08-stationary-distribution",
  "title": "Stationäre Flüsse zwischen zwei Zuständen",
  "purpose": "Veranschaulicht die Gleichheit der Übergangsflüsse im stationären Zweizustandsmodell.",
  "alt": "Zustand A mit Anteil 0,6 wechselt mit Wahrscheinlichkeit 0,2 nach B. B mit Anteil 0,4 wechselt mit Wahrscheinlichkeit 0,3 nach A. Beide Übergangsflüsse sind 0,12. Selbstübergänge sind 0,8 und 0,7.",
  "caption": "Die Verteilung (0,6; 0,4) bleibt erhalten, weil 0,6 × 0,2 = 0,4 × 0,3. Einzelne Pfade können weiterhin wechseln.",
  "svg": "<g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><circle cx=\"92\" cy=\"92\" r=\"40\"/><circle cx=\"348\" cy=\"92\" r=\"40\"/></g><g fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2.5\"><path d=\"M131 76H307 l-9 -5 m9 5 l-9 5 M309 108H133 l9 -5 m-9 5 l9 5\"/><path d=\"M68 60 Q10 0 110 18 L111 52 l-6 -9 m6 9 l5 -9 M324 60 Q270 0 365 18 L367 52 l-6 -9 m6 9 l5 -9\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"92\" y=\"89\">A</text><text x=\"92\" y=\"104\">0,6</text><text x=\"348\" y=\"89\">B</text><text x=\"348\" y=\"104\">0,4</text><text x=\"220\" y=\"66\">0,2</text><text x=\"220\" y=\"126\">0,3</text><text x=\"59\" y=\"15\">0,8</text><text x=\"311\" y=\"15\">0,7</text><text x=\"220\" y=\"175\">Beide Flüsse: 0,12</text></g>"
 },
 {
  "id": "area-species-curve",
  "node": "s185-10x08-species-area",
  "title": "Artenzahl und Fläche im Potenzmodell",
  "purpose": "Zeigt das nichtlineare Wachstum der Artenzahl bei wachsender Fläche.",
  "alt": "Schematischer Graph von S = 10 mal Quadratwurzel A. Markierte Punkte (1,10), (4,20), (9,30). Die Kurve steigt mit abnehmender Steigung.",
  "caption": "Die dargestellte Arten-Areal-Kurve ist ein Modellbeispiel, keine Vorhersage realer Artenzahlen für ein beliebiges Gebiet.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\"><path d=\"M65 15V155H405\"/><path d=\"M65 115H405 M65 75H405 M65 35H405\" opacity=\".25\"/></g><path d=\"M65 155 Q65 135 103 115 Q154 89 216 75 Q300 50 405 35\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"103\" cy=\"115\" r=\"5\"/><circle cx=\"216\" cy=\"75\" r=\"5\"/><circle cx=\"405\" cy=\"35\" r=\"5\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"103\" y=\"171\">1</text><text x=\"216\" y=\"171\">4</text><text x=\"405\" y=\"171\">9</text><text x=\"45\" y=\"119\">10</text><text x=\"45\" y=\"79\">20</text><text x=\"45\" y=\"39\">30</text><text x=\"23\" y=\"13\">S</text><text x=\"235\" y=\"192\">Fläche A</text><text x=\"292\" y=\"25\">S = 10√A</text></g>"
 },
 {
  "id": "rna-exon-paths",
  "node": "s187-10x08-alternative-splicing",
  "title": "Zwei reife RNAs aus einem Vorläufer",
  "purpose": "Verdeutlicht, wie eine alternative Exonwahl verschiedene RNA-Varianten ergibt.",
  "alt": "Oben Vorläufer-RNA mit Exons A, B, C und zwei Introns. Unten Variante 1 A–B–C, Variante 2 A–C.",
  "caption": "Die Exonauswahl kann die reife RNA verändern. Ob sich ein Protein verändert, hängt von den betroffenen RNA-Abschnitten ab.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M26 50H414 M220 64V78 M220 78L115 103 M220 78L325 103\"/></g><g fill=\"#7399d0\"><rect x=\"40\" y=\"34\" width=\"80\" height=\"32\"/><rect x=\"180\" y=\"34\" width=\"80\" height=\"32\"/><rect x=\"320\" y=\"34\" width=\"80\" height=\"32\"/><rect x=\"20\" y=\"115\" width=\"55\" height=\"30\"/><rect x=\"75\" y=\"115\" width=\"55\" height=\"30\"/><rect x=\"130\" y=\"115\" width=\"55\" height=\"30\"/><rect x=\"270\" y=\"115\" width=\"55\" height=\"30\"/><rect x=\"325\" y=\"115\" width=\"55\" height=\"30\"/></g><g fill=\"#111827\" font-size=\"13\" text-anchor=\"middle\"><text x=\"80\" y=\"55\">A</text><text x=\"220\" y=\"55\">B</text><text x=\"360\" y=\"55\">C</text><text x=\"47\" y=\"135\">A</text><text x=\"102\" y=\"135\">B</text><text x=\"157\" y=\"135\">C</text><text x=\"297\" y=\"135\">A</text><text x=\"352\" y=\"135\">C</text></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"220\" y=\"17\">Vorläufer-RNA</text><text x=\"150\" y=\"44\">Intron</text><text x=\"290\" y=\"44\">Intron</text><text x=\"103\" y=\"168\">Variante 1</text><text x=\"325\" y=\"168\">Variante 2</text></g>"
 },
 {
  "id": "merge-sort-tree",
  "node": "s193-10x08-merge-sort",
  "title": "Teilen und sortiert zusammenführen",
  "purpose": "Zeigt die zwei unterschiedlichen Phasen von Mergesort am Beispiel von vier Werten.",
  "alt": "Oben 7, 2, 5, 1. Aufgeteilt in 7,2 und 5,1. Sortierte Teilfolgen 2,7 und 1,5. Zusammengeführt ergibt 1,2,5,7.",
  "caption": "Die Teilfolgen werden rekursiv sortiert und anschließend in sortierter Reihenfolge zusammengeführt. Teilung allein sortiert nicht.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" opacity=\".7\"><path d=\"M220 33L110 52 M220 33L330 52 M110 75V108 M330 75V108 M110 132L220 153 M330 132L220 153\"/></g><g stroke=\"currentColor\" fill=\"var(--card)\"><rect x=\"155\" y=\"9\" width=\"130\" height=\"24\" rx=\"5\"/><rect x=\"65\" y=\"52\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"285\" y=\"52\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"65\" y=\"108\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"285\" y=\"108\" width=\"90\" height=\"24\" rx=\"5\"/><rect x=\"155\" y=\"153\" width=\"130\" height=\"25\" rx=\"5\" stroke=\"var(--accent)\" stroke-width=\"2\"/></g><g fill=\"currentColor\" font-size=\"13\" text-anchor=\"middle\"><text x=\"220\" y=\"25\">7, 2, 5, 1</text><text x=\"110\" y=\"68\">7, 2</text><text x=\"330\" y=\"68\">5, 1</text><text x=\"110\" y=\"124\">2, 7</text><text x=\"330\" y=\"124\">1, 5</text><text x=\"220\" y=\"170\">1, 2, 5, 7</text><text x=\"220\" y=\"95\">rekursiv sortieren</text><text x=\"220\" y=\"193\">sortiert zusammenführen</text></g>"
 },
 {
  "id": "cosets-mod6",
  "node": "s207-10x09-cosets",
  "title": "Drei Nebenklassen in Z modulo 6",
  "purpose": "Zeigt die Zerlegung einer endlichen Gruppe in disjunkte gleich große Nebenklassen.",
  "alt": "Drei Kästen enthalten jeweils 0 und 3, 1 und 4, sowie 2 und 5. Alle sechs Restklassen erscheinen genau einmal.",
  "caption": "Die Untergruppe H = {0, 3} hat Ordnung 2. Die drei Nebenklassen haben jeweils zwei Elemente; 6 = 3 × 2.",
  "svg": "<g stroke=\"currentColor\" fill=\"var(--card)\" stroke-width=\"2\"><rect x=\"22\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/><rect x=\"160\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/><rect x=\"298\" y=\"50\" width=\"120\" height=\"105\" rx=\"10\"/></g><g fill=\"var(--accent)\" opacity=\".55\"><circle cx=\"60\" cy=\"108\" r=\"20\"/><circle cx=\"104\" cy=\"108\" r=\"20\"/><circle cx=\"198\" cy=\"108\" r=\"20\"/><circle cx=\"242\" cy=\"108\" r=\"20\"/><circle cx=\"336\" cy=\"108\" r=\"20\"/><circle cx=\"380\" cy=\"108\" r=\"20\"/></g><g fill=\"currentColor\" font-size=\"14\" text-anchor=\"middle\"><text x=\"82\" y=\"76\">H</text><text x=\"220\" y=\"76\">1 + H</text><text x=\"358\" y=\"76\">2 + H</text><text x=\"60\" y=\"113\">0</text><text x=\"104\" y=\"113\">3</text><text x=\"198\" y=\"113\">1</text><text x=\"242\" y=\"113\">4</text><text x=\"336\" y=\"113\">2</text><text x=\"380\" y=\"113\">5</text><text x=\"220\" y=\"184\">3 Nebenklassen × 2 Elemente</text></g>"
 },
 {
  "id": "entropy-tree",
  "node": "s178-10x09-conditional-entropy",
  "title": "Zwei Bit werden zu einem Bit",
  "purpose": "Veranschaulicht, wie Gruppeninformation die verbleibende Unsicherheit verringert.",
  "alt": "Vier gleich wahrscheinliche Nachrichten A, B, C, D. Ein Signal unterscheidet die Gruppen AB und CD. In jeder Gruppe bleiben zwei gleich wahrscheinliche Nachrichten.",
  "caption": "Vorher H(X) = 2 Bit. Ist nur die Gruppe bekannt, verbleibt H(X|Y) = 1 Bit. Die gegenseitige Information beträgt 1 Bit.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M220 35L115 66 M220 35L325 66 M115 94L65 127 M115 94L165 127 M325 94L275 127 M325 94L375 127\"/></g><g fill=\"var(--card)\" stroke=\"var(--accent)\" stroke-width=\"2\"><rect x=\"155\" y=\"10\" width=\"130\" height=\"25\" rx=\"5\"/><rect x=\"65\" y=\"66\" width=\"100\" height=\"28\" rx=\"5\"/><rect x=\"275\" y=\"66\" width=\"100\" height=\"28\" rx=\"5\"/><circle cx=\"65\" cy=\"140\" r=\"13\"/><circle cx=\"165\" cy=\"140\" r=\"13\"/><circle cx=\"275\" cy=\"140\" r=\"13\"/><circle cx=\"375\" cy=\"140\" r=\"13\"/></g><g fill=\"currentColor\" font-size=\"12\" text-anchor=\"middle\"><text x=\"220\" y=\"27\">4 Möglichkeiten</text><text x=\"115\" y=\"84\">Gruppe AB</text><text x=\"325\" y=\"84\">Gruppe CD</text><text x=\"65\" y=\"144\">A</text><text x=\"165\" y=\"144\">B</text><text x=\"275\" y=\"144\">C</text><text x=\"375\" y=\"144\">D</text><text x=\"220\" y=\"185\">Nach Gruppeninformation: 2 Möglichkeiten</text></g>"
 },
 {
  "id": "control-chart-limits",
  "node": "s221-10x09-process-variation",
  "title": "Regelkarte mit zeitlicher Variation",
  "purpose": "Unterscheidet beobachtete Messwerte von modellabhängigen Eingriffsgrenzen.",
  "alt": "Eine schematische Messreihe mit sechs Werten innerhalb zweier gestrichelter Eingriffsgrenzen. Eine Mittellinie liegt dazwischen. Die x-Achse zeigt die Reihenfolge.",
  "caption": "Ein einzelner Wert innerhalb der Grenzen ist kein Beweis für Prozessstabilität. Auch Muster und der Erhebungskontext müssen geprüft werden; Spezifikationsgrenzen sind hier nicht dargestellt.",
  "svg": "<g fill=\"none\" stroke=\"currentColor\"><path d=\"M45 20V160H415\"/><path d=\"M45 85H415\" opacity=\".7\"/><path d=\"M45 35H415 M45 135H415\" stroke-dasharray=\"5 4\"/></g><path d=\"M70 97L132 75L194 104L256 65L318 92L380 53\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"3\"/><g fill=\"var(--accent)\"><circle cx=\"70\" cy=\"97\" r=\"4\"/><circle cx=\"132\" cy=\"75\" r=\"4\"/><circle cx=\"194\" cy=\"104\" r=\"4\"/><circle cx=\"256\" cy=\"65\" r=\"4\"/><circle cx=\"318\" cy=\"92\" r=\"4\"/><circle cx=\"380\" cy=\"53\" r=\"4\"/></g><g fill=\"currentColor\" font-size=\"12\"><text x=\"48\" y=\"30\">Obere Eingriffsgrenze</text><text x=\"48\" y=\"80\">Mittellinie</text><text x=\"48\" y=\"151\">Untere Eingriffsgrenze</text><text x=\"185\" y=\"186\">Messreihenfolge →</text></g>"
 },
 {
  "id": "moving-mean",
  "node": "s140-10x02-filters",
  "title": "Gleitender Mittelwert und kurzer Impuls",
  "purpose": "Vergleicht eine diskrete Spitze mit einem nachlaufenden Mittelwert der Länge drei.",
  "alt": "Oben diskrete Werte 0,0,9,0,0,0; unten ab vollständigem Fenster die gleitenden Mittelwerte 3,3,3,0. Die Spitze wird niedriger und zeitlich breiter.",
  "caption": "Bei einem Dreierfenster verteilt sich ein einzelner Impuls über drei Ausgabewerte. Die ersten beiden Mittelwerte bleiben ohne festgelegte Randbehandlung undefiniert.",
  "svg": "<g stroke=\"currentColor\" fill=\"none\"><path d=\"M65 20V78H405 M65 108V165H405\"/></g><g stroke=\"var(--accent)\" stroke-width=\"3\"><path d=\"M210 78V33 M210 165V150 M270 165V150 M330 165V150\"/></g><g fill=\"var(--accent)\"><circle cx=\"90\" cy=\"78\" r=\"4\"/><circle cx=\"150\" cy=\"78\" r=\"4\"/><circle cx=\"210\" cy=\"33\" r=\"4\"/><circle cx=\"270\" cy=\"78\" r=\"4\"/><circle cx=\"330\" cy=\"78\" r=\"4\"/><circle cx=\"390\" cy=\"78\" r=\"4\"/><circle cx=\"210\" cy=\"150\" r=\"4\"/><circle cx=\"270\" cy=\"150\" r=\"4\"/><circle cx=\"330\" cy=\"150\" r=\"4\"/><circle cx=\"390\" cy=\"165\" r=\"4\"/></g><g fill=\"currentColor\" font-size=\"12\"><text x=\"75\" y=\"15\">Original</text><text x=\"47\" y=\"37\">9</text><text x=\"47\" y=\"82\">0</text><text x=\"75\" y=\"103\">Mittelwert, Fenster 3</text><text x=\"47\" y=\"154\">3</text><text x=\"47\" y=\"169\">0</text><text x=\"78\" y=\"147\">noch undef.</text><text x=\"250\" y=\"190\">Zeit →</text></g>"
 }
];
const STATIC_DIAGRAM_BY_NODE=new Map(NOVA_STATIC_DIAGRAMS.map(d=>[d.node,d]));
function staticDiagramMetrics(catalog,data,diagrams=NOVA_STATIC_DIAGRAMS){
 const reachable=new Set(data.nodes.filter(n=>!['rejected','archived','needs_review'].includes(n.status)).map(n=>n.id));
 const courses=new Set(catalog.subjects.flatMap(s=>(s.courses||[]).flatMap(c=>c.nodeIds||[])));
 const ids=new Set(),images=new Set(),nodes=new Set();
 for(const d of diagrams){
  if(!d||!/^[-a-z0-9]+$/.test(d.id)||ids.has(d.id)||nodes.has(d.node)||!reachable.has(d.node)||!courses.has(d.node)||!['title','purpose','alt','caption','svg'].every(k=>typeof d[k]==='string'&&d[k].trim())||/<(?:script|foreignObject|iframe|image|use|a)\b|\bon\w+\s*=|(?:href|src)\s*=/i.test(d.svg))throw Error('Invalid static diagram '+d?.id);
  ids.add(d.id);nodes.add(d.node);images.add(d.svg.trim().replace(/\s+/g,' '));
 }
 return images.size;
}
function staticDiagramView(n){
 const d=STATIC_DIAGRAM_BY_NODE.get(n.id);if(!d)return '';
 return '<figure class="card static-diagram" data-diagram="'+esc(d.id)+'" style="margin:12px 0"><h3>'+esc(d.title)+'</h3><p>'+esc(d.purpose)+'</p><svg viewBox="0 0 440 200" width="100%" role="img" aria-label="'+esc(d.alt)+'">'+d.svg+'</svg><figcaption>'+esc(d.caption)+'</figcaption><details><summary>Textalternative</summary><p>'+esc(d.alt)+'</p></details></figure>';
}
if(typeof module!=='undefined'&&module.exports)module.exports={NOVA_STATIC_DIAGRAMS,staticDiagramMetrics};
