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
