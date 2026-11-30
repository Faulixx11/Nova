function planPlay(mode,nodes,state,subject,count=8,now=Date.now(),random=Math.random){
 const available=nodes.filter(n=>!state.paused.includes(n.id)&&!['needs_review','archived','rejected'].includes(n.status)),last=new Map();
 for(const a of state.attempts){let k=a.node+'\0'+a.item,p=last.get(k);if(!p||Date.parse(a.at)>=Date.parse(p.at))last.set(k,a)}
 const pools={expedition:[16,17,36,95,96],detective:[55,58,59,92,95,96],scenario:[61,62,70,71,77,99]};
 if(mode==='mystery'){let seen=new Set([...Object.keys(state.seen),...state.attempts.map(a=>a.node)]),ns=available.filter(n=>!seen.has(n.id));let outside=ns.filter(n=>!state.goals.includes(n.subject));if(outside.length)ns=outside;return {node:ns[Math.floor(random()*ns.length)]?.id,tasks:[]}}
 if(!['quest','boss','mastery','expedition','detective','scenario','mixed'].includes(mode))return {tasks:[]};
 let pool=available.filter(n=>['quest','boss','mastery'].includes(mode)?n.subject===Number(subject):pools[mode]?pools[mode].includes(n.subject):true).flatMap(n=>n.items.map(q=>({node:n.id,item:q.id,subject:n.subject,family:q.family||q.id,type:q.type,dimension:q.dimension,version:n.version})));
 if(mode==='mastery')pool=pool.filter(x=>{let a=last.get(x.node+'\0'+x.item);return a?.score===1&&!a.hint&&a.version===x.version&&now-Date.parse(a.at)>=86400000&&['free','number'].includes(x.type)});
 if(['boss','detective','scenario'].includes(mode))pool=pool.filter(x=>['Anwendung','Transfer','Verständnis'].includes(x.dimension));
 if(mode==='mixed')pool=pool.filter(x=>x.type!=='open');
 const rank=x=>{let a=last.get(x.node+'\0'+x.item);return ['boss','scenario'].includes(mode)?x.dimension==='Transfer'?0:x.dimension==='Anwendung'?1:2:a?.score===0?0:!a?1:2};
 pool=pool.map(x=>({...x,rank:rank(x),tie:random()}));const chosen=[],families=new Set(),perNode=new Map(),perSubject=new Map();
 const compare=(a,b)=>(perSubject.get(a.subject)||0)-(perSubject.get(b.subject)||0)||(perNode.get(a.node)||0)-(perNode.get(b.node)||0)||a.rank-b.rank||a.tie-b.tie;
 // Stable linear selection avoids sorting the full candidate pool for every task.
 while(chosen.length<Math.max(1,Math.min(20,Number(count)||8))){let x=null;for(const candidate of pool){if(families.has(candidate.family))continue;if(x===null||compare(candidate,x)<0)x=candidate;}if(x===null)break;chosen.push(x);families.add(x.family);perNode.set(x.node,(perNode.get(x.node)||0)+1);perSubject.set(x.subject,(perSubject.get(x.subject)||0)+1)}
 if(['boss','detective','scenario'].includes(mode)&&chosen.length&&!chosen.some(x=>x.dimension==='Transfer')){let t=pool.find(x=>x.dimension==='Transfer'&&!families.has(x.family));if(t)chosen[chosen.length-1]=t}
 return {node:chosen[0]?.node,tasks:chosen.map(({node,item})=>({node,item}))};
}

function playPoints(nodes,state){
 const items=new Map(nodes.flatMap(n=>n.items.map(q=>[n.id+'\0'+q.id,{n,q}]))),families=new Set(),subjects=new Set();
 for(const a of state.attempts){let p=items.get(a.node+'\0'+a.item);if(!p||a.score!==1||a.hint||!['free','number'].includes(p.q.type))continue;families.add(p.n.id+'\0'+p.q.family);subjects.add(p.n.subject)}
 let xp=families.size*10;return {xp,level:Math.floor(xp/100)+1,progress:xp%100,count:families.size,subjects:subjects.size};
}

function labModel(kind,x){
 if(kind==='parabola'){let a=Math.max(-2,Math.min(2,Number(x)||0));return {x:a,points:Array.from({length:41},(_,i)=>{let t=-2+i/10;return [t,a*t*t]}),answer:'Bei x = 2 ist y = '+Number((4*a).toFixed(2)).toLocaleString('de-DE')+'.',why:'Das Vorzeichen legt die Öffnungsrichtung fest, der Betrag bestimmt die Steilheit; bei a = 0 entsteht eine horizontale Gerade.'}}
 if(kind==='probability'){let p=Math.max(0,Math.min(1,Number(x)||0));return {x:p,points:[[0,(1-p)**2],[1,2*p*(1-p)],[2,p*p]],answer:'Genau ein Treffer: '+(200*p*(1-p)).toFixed(1).replace('.',',')+' %.',why:'Treffer–Fehler und Fehler–Treffer sind disjunkte Fälle. Bei unabhängigen Versuchen addieren sich ihre Wahrscheinlichkeiten.'}}
 let k=Math.max(.5,Math.min(3,Number(x)||.5));return {x:k,points:[[0,0],[k,0],[k,k],[0,k],[0,0]],answer:'Fläche: '+Number((k*k).toFixed(2)).toLocaleString('de-DE')+' Flächeneinheiten.',why:'Längen werden mit k multipliziert, Flächen mit k².'};
}
const PLAY_MODES=[["quest","Knowledge Quest","Fachmission mit unterschiedlichen Konzepten."],["expedition","Knowledge Expedition","Zahlen, Daten und wissenschaftliche Belege in fünf Fächern."],["boss","Boss Challenge","Anwendung und Transfer im gewählten Fach."],["detective","Detective Mode","Quellen, historische Aussagen und Argumente prüfen."],["lab","Knowledge Lab","Drei interaktive mathematische Modelle erkunden."],["mixed","Mixed Challenge","Ein abwechslungsreicher fachübergreifender Quizmix."],["mystery","Mystery Topic","Ein noch nicht entdecktes Lernmodul kennenlernen."],["scenario","Scenario Mode","Wissen zu Raum, Ressourcen, Entscheidungen und Umwelt anwenden."],["mastery","Mastery Challenge","Frühere selbstständige Lösungen nach mindestens einem Tag erneut abrufen."]];

let labKind='parabola',labValue=1,labPrediction='',labRevealed=false;
const playEnabled=()=>state.playEnabled!==false;
const playName=mode=>PLAY_MODES.find(m=>m[0]===String(mode).replace(/^play-/,''))?.[1]||'NOVA PLAY';

/* Curated scenario learning: real authored decisions, not inferred mastery. */
const LEARNING_ADVENTURES=[
 {
  "id": "paris",
  "icon": "🇫🇷",
  "field": "Französisch · A1",
  "title": "Ein Tag in Paris",
  "goal": "Höflich fragen, Fahrkarten verstehen und einfache Alltagssituationen bewältigen.",
  "stages": [
   [
    "Am Bahnhof",
    "Du möchtest eine Fahrkarte nach Lyon kaufen.",
    "Welche Bitte passt am Schalter?",
    [
     "Je voudrais un billet pour Lyon, s’il vous plaît.",
     "Je suis un billet pour Lyon.",
     "Je voudrais Lyon une gare."
    ],
    0,
    [
     "Je voudrais ist eine höfliche Wunschformel; un billet pour Lyon nennt das Ziel.",
     "Je suis bedeutet ich bin, nicht ich möchte.",
     "Die Wortstellung ergibt keine passende Bitte."
    ]
   ],
   [
    "Die Abfahrtsanzeige",
    "Auf der Anzeige steht: Départ 14 h 20, quai 3.",
    "Was bedeutet quai 3?",
    [
     "Der Preis ist 3 Euro.",
     "Der Zug fährt von Bahnsteig 3.",
     "Die Fahrt dauert drei Stunden."
    ],
    1,
    [
     "Ein Preis würde typischerweise mit Euro angegeben.",
     "Quai bedeutet im Bahnhofskontext Bahnsteig.",
     "Für die Dauer wären Angaben wie trois heures üblich."
    ]
   ],
   [
    "Nach dem Weg fragen",
    "Du suchst die Metrostation und sprichst eine fremde Person an.",
    "Welche Frage passt?",
    [
     "Où est la station de métro, s’il vous plaît ?",
     "Quel âge a la station ?",
     "Je ne suis pas la station."
    ],
    0,
    [
     "Où est leitet eine Ortsfrage ein; s’il vous plaît macht sie höflich.",
     "Quel âge fragt nach dem Alter.",
     "Das ist eine Verneinung, keine Frage nach dem Weg."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du stehst nun in einem Café und möchtest ein Wasser bestellen.",
    "Welche neue Bitte nutzt dasselbe sprachliche Muster?",
    [
     "Je voudrais une eau, s’il vous plaît.",
     "Où est une eau ?",
     "Je suis une eau."
    ],
    0,
    [
     "Die höfliche Wunschformel funktioniert auch beim Bestellen.",
     "Das fragt nach einem Ort statt nach einer Bestellung.",
     "Je suis bedeutet ich bin."
    ]
   ]
  ]
 },
 {
  "id": "forest",
  "icon": "🌿",
  "field": "Biologie · Ökologie",
  "title": "Das Waldlabor",
  "goal": "Nahrungsketten, limitierende Faktoren und ökologische Zusammenhänge untersuchen.",
  "stages": [
   [
    "Die Energiequelle",
    "Du beobachtest Gras, einen Pflanzenfresser und einen Fuchs.",
    "Welche Rolle hat das Gras in dieser Nahrungskette?",
    [
     "Produzent",
     "Konsument zweiter Ordnung",
     "Destruent"
    ],
    0,
    [
     "Pflanzen bauen durch Fotosynthese organische Stoffe aus anorganischen Ausgangsstoffen auf.",
     "Ein Konsument zweiter Ordnung frisst andere Konsumenten.",
     "Destruenten zersetzen organisches Material."
    ]
   ],
   [
    "Eine Veränderung",
    "Über längere Zeit nimmt das Nahrungsangebot für die Pflanzenfresser ab.",
    "Welche Aussage ist unter sonst ähnlichen Bedingungen am besten begründet?",
    [
     "Die Population wächst automatisch unbegrenzt.",
     "Weniger Nahrung kann das Populationswachstum begrenzen.",
     "Die Nahrung hat grundsätzlich keinen Einfluss."
    ],
    1,
    [
     "Ressourcen begrenzen Wachstum; unbegrenztes Wachstum ist nicht zu erwarten.",
     "Nahrung ist eine Ressource und kann Überleben und Fortpflanzung begrenzen.",
     "Das Nahrungsangebot kann einen wichtigen limitierenden Faktor darstellen."
    ]
   ],
   [
    "Ein zweiter Faktor",
    "Neben der Nahrung verändert sich auch die Temperatur.",
    "Wie untersuchst du den Einfluss der Nahrung möglichst sauber?",
    [
     "Alle Bedingungen gleichzeitig verändern.",
     "Nur einen einzelnen zufälligen Tag betrachten.",
     "Nahrungsangebot variieren und vergleichbare übrige Bedingungen anstreben."
    ],
    2,
    [
     "Gleichzeitige Veränderungen erschweren eine eindeutige Zuordnung.",
     "Eine einzelne Beobachtung kann zufällig oder untypisch sein.",
     "Ein kontrollierter Vergleich hilft, den Einfluss der untersuchten Variable zu trennen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In einem Modell sinkt die Zahl einer Beuteart. Ein Räuber kann aber auch andere Beutearten nutzen.",
    "Welche Schlussfolgerung ist angemessen?",
    [
     "Die Räuberpopulation muss sofort verschwinden.",
     "Die Folgen hängen unter anderem von alternativer Nahrung ab.",
     "Beute und Räuber sind niemals miteinander verbunden."
    ],
    1,
    [
     "Die Annahme ignoriert alternative Nahrung und zeitverzögerte Reaktionen.",
     "Nahrungsnetze enthalten alternative Verbindungen; daraus folgt keine eindeutige Sofortprognose.",
     "Räuber-Beute-Beziehungen sind ökologische Wechselwirkungen."
    ]
   ]
  ]
 },
 {
  "id": "city",
  "icon": "🌧️",
  "field": "Geographie · Stadtplanung",
  "title": "Eine Stadt für Regen",
  "goal": "Oberflächenabfluss, Nutzungskonflikte und begründete Planungsentscheidungen verstehen.",
  "stages": [
   [
    "Das Quartier",
    "Nach starkem Regen sammelt sich Wasser auf versiegelten Flächen.",
    "Welche Maßnahme kann die Versickerung vor Ort verbessern?",
    [
     "Weitere undurchlässige Parkplätze bauen.",
     "Geeignete unversiegelte Grünflächen schaffen.",
     "Alle Grünflächen betonieren."
    ],
    1,
    [
     "Undurchlässige Beläge fördern gewöhnlich den direkten Abfluss.",
     "Geeignete Böden und Grünflächen können Wasser aufnehmen; die Wirkung hängt vom Standort ab.",
     "Betonierung reduziert in der Regel die Versickerungsmöglichkeit."
    ]
   ],
   [
    "Die Karte",
    "Zwei Flächen haben je 1.000 m². Auf jede fallen 10 mm Regen.",
    "Wie viel Regen fällt insgesamt auf beide Flächen?",
    [
     "2 m³",
     "20 m³",
     "200 m³"
    ],
    1,
    [
     "0,01 m mal 2.000 m² sind nicht 2 m³.",
     "2.000 m² mal 0,01 m ergeben 20 m³.",
     "200 m³ entsprächen bei 2.000 m² einer Regenhöhe von 100 mm."
    ]
   ],
   [
    "Interessen abwägen",
    "Ein Platz soll Aufenthaltsqualität bieten und zugleich Starkregen bewältigen helfen.",
    "Welcher Vorschlag berücksichtigt beide Ziele?",
    [
     "Bäume, Sitzplätze und geeignete versickerungsfähige Flächen prüfen.",
     "Nur das Aussehen bewerten.",
     "Nur eine Kennzahl betrachten und alle anderen Bedürfnisse ignorieren."
    ],
    0,
    [
     "Eine Mehrzielplanung verbindet Nutzbarkeit mit Wasserbewirtschaftung.",
     "Ästhetik allein sagt nichts über den Wasserabfluss aus.",
     "Ein einzelnes Kriterium bildet Nutzungskonflikte nicht vollständig ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderer Stadtteil besitzt schlecht durchlässigen Boden.",
    "Was ist bei der Übertragung deiner Planung wichtig?",
    [
     "Dieselben Maßnahmen garantieren dieselbe Wirkung.",
     "Boden, Gefälle und Ableitung vor einer Entscheidung prüfen.",
     "Die Regenmenge ist grundsätzlich unwichtig."
    ],
    1,
    [
     "Standortbedingungen können die Wirksamkeit verändern.",
     "Die lokale Prüfung verhindert eine unzulässige Übertragung von Ergebnissen.",
     "Regenmenge beeinflusst die zu bewältigende Wassermenge."
    ]
   ]
  ]
 },
 {
  "id": "market",
  "icon": "🧮",
  "field": "Mathematik · Wirtschaft",
  "title": "Der kleine Buchladen",
  "goal": "Stückkosten, Erlös, Gewinn und die Grenzen einfacher Modelle unterscheiden.",
  "stages": [
   [
    "Einkaufen",
    "Ein fiktiver Buchladen kauft 20 Notizbücher für insgesamt 60 €.",
    "Wie hoch sind die variablen Einkaufskosten je Stück?",
    [
     "3 €",
     "20 €",
     "1.200 €"
    ],
    0,
    [
     "60 € geteilt durch 20 ergeben 3 € je Stück.",
     "20 ist die Anzahl, nicht der Stückpreis.",
     "Hier wäre Multiplikation statt Division die falsche Operation."
    ]
   ],
   [
    "Verkaufen",
    "Alle 20 Notizbücher werden zu jeweils 5 € verkauft.",
    "Wie hoch ist der Erlös?",
    [
     "40 €",
     "100 €",
     "60 €"
    ],
    1,
    [
     "40 € ist die Differenz zwischen Erlös und Einkaufskosten.",
     "20 mal 5 € sind 100 € Erlös.",
     "60 € sind die Einkaufskosten."
    ]
   ],
   [
    "Die Rechnung",
    "Es fallen zusätzlich 25 € fixe Kosten an.",
    "Wie groß ist der Gewinn im vereinfachten Modell?",
    [
     "40 €",
     "15 €",
     "75 €"
    ],
    1,
    [
     "40 € berücksichtigt die zusätzlichen Fixkosten noch nicht.",
     "100 € minus 60 € minus 25 € ergeben 15 €.",
     "75 € zieht nur die Fixkosten vom Erlös ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein vergleichbarer Laden hat 50 € fixe Kosten und 2 € Deckungsbeitrag je verkauftem Stück.",
    "Wie viele Stücke müssen verkauft werden, um im Modell die Gewinnschwelle zu erreichen?",
    [
     "25",
     "50",
     "100"
    ],
    0,
    [
     "50 € geteilt durch 2 € je Stück ergeben 25 Stück.",
     "50 Stück würden bereits 100 € Deckungsbeitrag liefern.",
     "100 Stück würden die Fixkosten deutlich übersteigen."
    ]
   ]
  ]
 },
 {
  "id": "archive",
  "icon": "📚",
  "field": "Geschichte · Quellenkritik",
  "title": "Das Archiv der Stimmen",
  "goal": "Perspektiven, Entstehungskontexte und Belege anhand fiktiver Quellen unterscheiden.",
  "stages": [
   [
    "Zwei Berichte",
    "In einem fiktiven Archiv beschreiben eine Händlerin und ein Stadtrat dasselbe Marktgesetz unterschiedlich.",
    "Wie gehst du zuerst vor?",
    [
     "Einen Bericht allein wegen seiner Länge auswählen.",
     "Entstehungszeit, Rolle und Absicht beider Verfasser untersuchen.",
     "Alle Unterschiede als Fehler behandeln."
    ],
    1,
    [
     "Die Länge einer Quelle belegt nicht ihre Verlässlichkeit.",
     "Äußere und innere Quellenkritik berücksichtigen Entstehung und Perspektive.",
     "Verschiedene Perspektiven können unterschiedliche Erfahrungen sichtbar machen."
    ]
   ],
   [
    "Die Behauptung",
    "Ein Bericht nennt eine Verdopplung der Marktbesucher, ohne Zahlen anzugeben.",
    "Was wäre ein passender zusätzlicher Beleg?",
    [
     "Zeitnahe Besucherstatistiken mit vergleichbarer Erhebungsmethode.",
     "Eine spätere Zeichnung ohne Mengenangaben.",
     "Ein weiteres unüberprüftes Gerücht."
    ],
    0,
    [
     "Vergleichbare Statistiken können die konkrete Mengenbehauptung prüfen.",
     "Eine Zeichnung zeigt keine zuverlässigen Besucherzahlen.",
     "Ein Gerücht ersetzt keinen unabhängigen Mengenbeleg."
    ]
   ],
   [
    "Die Lücke",
    "Aus einer Woche sind keine Unterlagen erhalten.",
    "Wie gehst du mit dieser Lücke um?",
    [
     "Fehlende Zahlen nach Belieben ergänzen.",
     "Die Lücke benennen und die Schlussfolgerung begrenzen.",
     "Annehmen, dass in dieser Woche nichts geschah."
    ],
    1,
    [
     "Erfundene Angaben sind keine Belege.",
     "Quellenkritik macht Unsicherheiten sichtbar und vermeidet Überinterpretation.",
     "Nicht dokumentiert bedeutet nicht automatisch nicht geschehen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei spätere Bücher wiederholen denselben ursprünglichen Bericht.",
    "Wie viele unabhängige ursprüngliche Belege liegen damit allein vor?",
    [
     "Drei",
     "Zwei",
     "Einer"
    ],
    2,
    [
     "Die Wiederholung erzeugt keine unabhängigen Ursprungsquellen.",
     "Die beiden Bücher stützen sich auf denselben Bericht.",
     "Gemeinsame Herkunft begrenzt die Unabhängigkeit der Belege."
    ]
   ]
  ]
 },
 {
  "id": "museum-label",
  "icon": "🏛️",
  "field": "Museologie · Quellenkritik",
  "title": "Das Rätsel der Museumsvitrine",
  "goal": "Objektgeschichte, Belege und Unsicherheit in einer Ausstellung unterscheiden.",
  "stages": [
   [
    "Eine alte Karte",
    "Ein Museum erhält eine Karte. Auf der Rückseite steht 1890; das Papier wurde noch nicht untersucht.",
    "Welche Aussage ist derzeit am besten belegt?",
    [
     "Die Karte wurde sicher 1890 hergestellt.",
     "Auf der Rückseite steht die Jahreszahl 1890.",
     "Das Papier stammt sicher aus derselben Zeit."
    ],
    1,
    [
     "Die Aufschrift kann nachträglich hinzugefügt worden sein.",
     "Das ist eine dokumentierbare Beobachtung ohne unbelegte Datierung.",
     "Die Materialdatierung ist noch nicht erfolgt."
    ]
   ],
   [
    "Zwei Quellen",
    "Ein Inventar von 1950 nennt die Karte. Eine jüngere Broschüre zitiert ausschließlich dieses Inventar.",
    "Wie viele unabhängige Belege für den Inventareintrag liegen hier vor?",
    [
     "Ein ursprünglicher Beleg.",
     "Zwei unabhängige Belege.",
     "Kein Beleg, weil das Inventar alt ist."
    ],
    0,
    [
     "Die Broschüre hängt vom Inventar ab und bestätigt es nicht unabhängig.",
     "Eine abgeleitete Quelle ist kein weiterer unabhängiger Ursprungsbeleg.",
     "Das Alter allein macht ein Dokument nicht wertlos."
    ]
   ],
   [
    "Die Beschriftung",
    "Die Herkunft vor 1950 ist unbekannt. Die Ausstellung soll trotzdem verständlich bleiben.",
    "Welche Beschriftung ist angemessen?",
    [
     "Unbekannte Herkunft als erwiesene Fälschung bezeichnen.",
     "Das fehlende Wissen verschweigen.",
     "Seit 1950 dokumentiert; frühere Herkunft ungeklärt."
    ],
    2,
    [
     "Fehlende Provenienz ist kein automatischer Fälschungsnachweis.",
     "Das würde die Beleglage unzutreffend darstellen.",
     "Die Beschriftung trennt dokumentiertes Wissen von einer offenen Frage."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Bei einem anderen Exponat nennt ein Händler 1870 als Entstehungsjahr, ohne Unterlagen vorzulegen.",
    "Wie gehst du mit dieser Angabe in der Ausstellung um?",
    [
     "Als Händlerangabe kennzeichnen und weitere Belege suchen.",
     "Als gesicherte Datierung übernehmen.",
     "Automatisch eine Datierung auf 1950 setzen."
    ],
    0,
    [
     "Die Quelle bleibt nachvollziehbar und die Unsicherheit sichtbar.",
     "Eine unbestätigte Angabe ist noch keine gesicherte Datierung.",
     "Eine andere willkürliche Jahreszahl verbessert die Beleglage nicht."
    ]
   ]
  ]
 },
 {
  "id": "chart-detective",
  "icon": "📊",
  "field": "Statistik · Datenkompetenz",
  "title": "Das Diagramm-Detektivbüro",
  "goal": "Bezugsgrößen, Diagrammskalen und voreilige Schlüsse prüfen.",
  "stages": [
   [
    "Der Vergleich",
    "Ein Schulprojekt zählt 20 Teilnehmende im Kurs A mit 40 Plätzen und 30 im Kurs B mit 100 Plätzen.",
    "Welcher Kurs hat den höheren Teilnahmeanteil?",
    [
     "Kurs A mit 50 Prozent.",
     "Kurs B mit 30 Prozent.",
     "Beide haben 25 Prozent."
    ],
    0,
    [
     "20 von 40 sind 50 Prozent; 30 von 100 sind 30 Prozent.",
     "Die absolute Zahl ist größer, aber der Anteil ist kleiner.",
     "Die beiden unterschiedlichen Bezugsgrößen ergeben verschiedene Anteile."
    ]
   ],
   [
    "Das Balkendiagramm",
    "Zwei Werte betragen 98 und 100. Ein Balkendiagramm beginnt bei 97.",
    "Welches Problem entsteht?",
    [
     "Beide Werte werden mathematisch gleich.",
     "Der sichtbare Längenvergleich übertreibt den Wertunterschied.",
     "Die Werte sind wegen der Achse automatisch falsch gemessen."
    ],
    1,
    [
     "Die Werte bleiben unterschiedlich, auch wenn die Achse verändert wird.",
     "Balkenlängen von eins und drei suggerieren ein Verhältnis, das für 98 und 100 nicht gilt.",
     "Eine ungeeignete Visualisierung ändert nicht automatisch die Messdaten."
    ]
   ],
   [
    "Die Erklärung",
    "In einer Beobachtung lernen Personen mit mehr Lernzeit im Mittel bessere Ergebnisse. Die Gruppen wurden nicht zufällig zugeteilt.",
    "Was folgt aus den Daten allein?",
    [
     "Mehr Lernzeit verursacht in jedem Fall bessere Ergebnisse.",
     "Alle anderen Einflussgrößen wurden ausgeschlossen.",
     "Es besteht ein beobachteter Zusammenhang; Kausalität ist noch offen."
    ],
    2,
    [
     "Vorwissen und andere Faktoren können den Zusammenhang beeinflussen.",
     "Ohne weitere Untersuchungen lassen sich Alternativerklärungen nicht ausschließen.",
     "Die Formulierung unterscheidet beobachtete Assoziation von einer kausalen Erklärung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In zwei Bibliotheken steigen Ausleihen von 100 auf 120 und von 400 auf 440.",
    "Welche Bibliothek hat relativ den größeren Zuwachs?",
    [
     "Die zweite, weil 40 größer als 20 ist.",
     "Die erste, weil 20 Prozent größer als 10 Prozent sind.",
     "Beide haben denselben prozentualen Zuwachs."
    ],
    1,
    [
     "Das verwechselt absoluten Zuwachs mit relativer Veränderung.",
     "20 geteilt durch 100 und 40 geteilt durch 400 ergeben 20 und 10 Prozent.",
     "Für den relativen Vergleich müssen die jeweiligen Ausgangswerte berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "project-studio",
  "icon": "🗂️",
  "field": "Projektmanagement · Planung",
  "title": "Eine Ausstellung entsteht",
  "goal": "Abhängigkeiten, parallele Arbeit und überprüfbare Risiken erkennen.",
  "stages": [
   [
    "Die Aufgaben",
    "Texte dauern drei Tage, Bilder zwei Tage. Beides kann unabhängig beginnen; das Layout dauert danach einen Tag.",
    "Was ist die frühestmögliche Gesamtdauer?",
    [
     "Sechs Tage.",
     "Vier Tage.",
     "Zwei Tage."
    ],
    1,
    [
     "Das addiert Aufgaben, die parallel laufen können.",
     "Der längere parallele Weg dauert drei Tage, anschließend kommt ein Layouttag hinzu.",
     "Das Layout muss auf beide Vorarbeiten warten."
    ]
   ],
   [
    "Der Engpass",
    "Die Texte brauchen einen Tag länger. Alle übrigen Dauern und Abhängigkeiten bleiben gleich.",
    "Wie verschiebt sich der frühestmögliche Abschluss?",
    [
     "Gar nicht.",
     "Um drei Tage.",
     "Um einen Tag."
    ],
    2,
    [
     "Texte liegen auf dem längsten abhängigen Weg und besitzen hier keinen Puffer.",
     "Die Verzögerung beträgt einen Tag, nicht die ursprüngliche Textdauer.",
     "Der Textweg wächst von drei auf vier Tage und verschiebt den Abschluss entsprechend."
    ]
   ],
   [
    "Das Risiko",
    "Die Bilddateien könnten verspätet eintreffen. Das Team möchte rechtzeitig reagieren.",
    "Welcher Eintrag ist am hilfreichsten?",
    [
     "Bilder fehlen eventuell; Status zwei Tage vor Übergabe prüfen, zuständige Person benennen.",
     "Alles wird bestimmt rechtzeitig fertig.",
     "Risiko ohne Verantwortlichkeit oder Prüftermin notieren."
    ],
    0,
    [
     "Ein konkreter Auslöser, Prüftermin und eine Verantwortung ermöglichen gezieltes Handeln.",
     "Optimismus allein macht eine Verzögerung nicht überprüfbar.",
     "Ohne Zuständigkeit und Prüftermin kann das Risiko unbemerkt bleiben."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderes Projekt hat zwei unabhängige Wege von zwei und fünf Tagen, danach folgt ein gemeinsamer Abschlusstag.",
    "Wie viel Puffer hat der kürzere Weg im vereinfachten Plan?",
    [
     "Einen Tag.",
     "Drei Tage.",
     "Fünf Tage."
    ],
    1,
    [
     "Der Abschlusstag ist für beide Wege gleich und bestimmt nicht den Unterschied.",
     "Der kurze Weg kann sich um fünf minus zwei Tage verzögern, bevor er den Abschluss verschiebt.",
     "Fünf Tage sind die Dauer des längeren Weges, nicht der Puffer."
    ]
   ]
  ]
 },
 {
  "id": "logic-archive",
  "icon": "🧩",
  "field": "Logik · Argumentation",
  "title": "Das Archiv der Schlussfolgerungen",
  "goal": "Notwendige Bedingungen, gültige Schlüsse und Gegenmodelle unterscheiden.",
  "stages": [
   [
    "Der Archivcode",
    "Für jedes freigegebene Dokument gilt: Es besitzt eine Kennnummer. Ein Dokument besitzt eine Kennnummer.",
    "Welche Aussage ist zwingend?",
    [
     "Das Dokument ist freigegeben.",
     "Das Dokument ist gesperrt.",
     "Aus der Kennnummer allein folgt die Freigabe nicht."
    ],
    2,
    [
     "Eine Kennnummer kann auch bei nicht freigegebenen Dokumenten vorhanden sein.",
     "Die Regel erlaubt keinen Schluss auf eine Sperre.",
     "Die Kennnummer ist in der Regel notwendig, aber nicht als hinreichend festgelegt."
    ]
   ],
   [
    "Die fehlende Nummer",
    "Dieselbe Regel gilt. Ein Dokument besitzt keine Kennnummer.",
    "Was folgt logisch?",
    [
     "Es ist nicht freigegeben.",
     "Es ist freigegeben.",
     "Die Regel sagt nichts darüber."
    ],
    0,
    [
     "Wenn Freigabe eine Nummer voraussetzt, schließt die fehlende Nummer Freigabe aus.",
     "Das widerspricht der angegebenen notwendigen Bedingung.",
     "Die Kontraposition der Regel erlaubt gerade diesen Schluss."
    ]
   ],
   [
    "Ein Gegenmodell",
    "Jemand behauptet: Alle freigegebenen Dokumente haben eine Nummer, also sind alle nummerierten Dokumente freigegeben.",
    "Welche Beobachtung widerlegt diese Schlussform?",
    [
     "Ein freigegebenes Dokument mit Nummer.",
     "Ein nicht freigegebenes Dokument mit Nummer, während alle freigegebenen eine Nummer haben.",
     "Ein Dokument ohne Nummer, über dessen Freigabe nichts bekannt ist."
    ],
    1,
    [
     "Das ist mit beiden Behauptungen vereinbar und widerlegt die Umkehrung nicht.",
     "Die ursprüngliche Regel bleibt wahr, während ihre Umkehrung falsch ist.",
     "Ohne Freigabestatus liefert die Beobachtung kein passendes Gegenmodell."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Wenn eine Zahl durch vier teilbar ist, ist sie gerade. Die Zahl 14 ist gerade.",
    "Welche Schlussfolgerung ist korrekt?",
    [
     "14 ist durch vier teilbar.",
     "Jede gerade Zahl ist durch vier teilbar.",
     "Geradheit allein reicht nicht aus, um Teilbarkeit durch vier zu folgern."
    ],
    2,
    [
     "Vier passt nicht ganzzahlig in 14; die Regel ist nicht umkehrbar.",
     "14 ist ein Gegenbeispiel zur behaupteten allgemeinen Umkehrung.",
     "Die notwendige Bedingung Geradheit ist nicht automatisch hinreichend."
    ]
   ]
  ]
 },
 {
  "id": "map-library",
  "icon": "🗺️",
  "field": "Geoinformatik · Daten",
  "title": "Die Bibliothekskarte",
  "goal": "Räumliche Zuordnung und Erreichbarkeit unterscheiden.",
  "stages": [
   [
    "Daten verbinden",
    "Bibliotheken liegen als Punkte vor, Stadtteile als Flächen.",
    "Welche Beziehung verknüpft die Datensätze fachlich?",
    [
     "Alphabetische Reihenfolge",
     "Lage der Punkte in den Flächen",
     "Zeilennummern"
    ],
    1,
    [
     "Namen geben keine notwendige Lagebeziehung an.",
     "Die räumliche Verknüpfung nutzt die Lage der Einrichtungen.",
     "Unabhängige Tabellen müssen nicht dieselbe Reihenfolge besitzen."
    ]
   ],
   [
    "Grenzfälle",
    "Ein Punkt liegt genau auf einer gemeinsamen Stadtteilgrenze.",
    "Was muss vor der Zählung festgelegt werden?",
    [
     "Eine dokumentierte Zuordnungsregel",
     "Immer doppelt zählen",
     "Immer löschen"
    ],
    0,
    [
     "Eine klare Regel verhindert willkürliche Zuordnung.",
     "Doppelte Zählung kann die Gesamtsumme verfälschen.",
     "Grenzlage bedeutet nicht, dass die Einrichtung fehlt."
    ]
   ],
   [
    "Bezugsgrößen",
    "A hat vier Bibliotheken für 10.000 Menschen, B sechs für 30.000.",
    "Wo ist die Rate je 10.000 Einwohner größer?",
    [
     "B mit sechs",
     "Beide mit vier",
     "A mit vier gegenüber zwei"
    ],
    2,
    [
     "Sechs ist die absolute Anzahl, nicht die Rate.",
     "In B ergibt sechs geteilt durch drei den Wert zwei.",
     "Die Rate berücksichtigt die unterschiedliche Einwohnerzahl."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Karte soll zeigen, ob Einwohner ihre Bibliothek gut erreichen.",
    "Welche Zusatzdaten sind am hilfreichsten?",
    [
     "Fußwege und Wohnorte",
     "Dateinamen der Karten",
     "Farben der Stadtteilgrenzen"
    ],
    0,
    [
     "Erreichbarkeit hängt von Wegen und räumlicher Bevölkerungsverteilung ab.",
     "Dateinamen liefern keine Information zu den Wegen.",
     "Grenzfarben verändern die Darstellung, nicht den Zugang."
    ]
   ]
  ]
 },
 {
  "id": "sound-studio",
  "icon": "🎼",
  "field": "Musik · Akustik",
  "title": "Das Klangstudio",
  "goal": "Frequenz, Amplitude und Klangfarbe auseinanderhalten.",
  "stages": [
   [
    "Schwingung",
    "Ein Signal wiederholt sich 440-mal pro Sekunde.",
    "Welche Frequenz hat es?",
    [
     "220 Hz",
     "440 Hz",
     "880 Hz"
    ],
    1,
    [
     "220 Hz bedeutet 220 Perioden pro Sekunde.",
     "Hertz gibt die Zahl der Perioden pro Sekunde an.",
     "880 Hz wären doppelt so viele Perioden."
    ]
   ],
   [
    "Amplitude",
    "Zwei Sinustöne haben dieselbe Frequenz, aber der zweite eine größere Amplitude.",
    "Welche Eigenschaft ändert sich?",
    [
     "Periodendauer halbiert sich",
     "Tonhöhe steigt eine Oktave",
     "Auslenkung steigt, Frequenz bleibt gleich"
    ],
    2,
    [
     "Die Periodendauer ist der Kehrwert der Frequenz.",
     "Eine Oktave würde doppelte Frequenz erfordern.",
     "Amplitude und Frequenz sind unabhängige Schwingungseigenschaften."
    ]
   ],
   [
    "Intervall",
    "Ein Ton steigt von 330 auf 660 Hz.",
    "Welches Intervall entspricht diesem Verhältnis?",
    [
     "Oktave",
     "Reine Quinte",
     "Halbton"
    ],
    0,
    [
     "Das Verhältnis zwei zu eins kennzeichnet eine Oktave.",
     "Eine reine Quinte besitzt das Verhältnis drei zu zwei.",
     "Ein Halbton hat ein wesentlich kleineres Frequenzverhältnis."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Instrumente spielen dieselbe Tonhöhe, klingen aber unterschiedlich.",
    "Was kann den Unterschied erklären?",
    [
     "Grundfrequenzen müssen verschieden sein",
     "Obertöne und zeitliche Klangentwicklung",
     "Tonhöhe bestimmt alle Klangeigenschaften"
    ],
    1,
    [
     "Unterschiedliche Klangfarben können dieselbe Tonhöhe besitzen.",
     "Spektrum und zeitlicher Verlauf tragen zur Klangfarbe bei.",
     "Tonhöhe ist nur eine Dimension der Klangwahrnehmung."
    ]
   ]
  ]
 },
 {
  "id": "debug-library",
  "icon": "💻",
  "field": "Informatik · Testen",
  "title": "Der verschwundene Suchtreffer",
  "goal": "Fehler reproduzieren und Regressionstests entwerfen.",
  "stages": [
   [
    "Fehlerbericht",
    "Eine Suche findet Haus, aber nicht haus.",
    "Welcher erste Schritt grenzt das Problem ein?",
    [
     "Alles neu schreiben",
     "Beide Eingaben mit gleichen Daten reproduzieren",
     "Bericht löschen"
    ],
    1,
    [
     "Ein lokaler Fehler rechtfertigt keinen vollständigen Neubau.",
     "Der kontrollierte Vergleich isoliert die unterschiedliche Schreibweise.",
     "Eine funktionierende Variante widerlegt den Fehler nicht."
    ]
   ],
   [
    "Ursache",
    "Die Suche soll Groß- und Kleinschreibung ignorieren, vergleicht aber exakt.",
    "Welche Änderung passt?",
    [
     "Nur Suchbegriff normalisieren",
     "Index löschen",
     "Suchbegriff und Vergleichstext gleich normalisieren"
    ],
    2,
    [
     "Einseitige Normalisierung kann weiterhin unterschiedliche Werte erzeugen.",
     "Ohne Daten kann die Suche nicht funktionieren.",
     "Beide Seiten brauchen dieselbe Vergleichsregel."
    ]
   ],
   [
    "Testfall",
    "Nun sollen Haus, haus und ein nicht vorhandener Begriff geprüft werden.",
    "Welches Ergebnis ist zu erwarten?",
    [
     "Beide Schreibweisen treffen, fremder Begriff nicht",
     "Alles trifft",
     "Nur Haus trifft"
    ],
    0,
    [
     "Positive und negative Fälle prüfen Korrektur und Abgrenzung.",
     "Beliebige Treffer würden falsche Ergebnisse verdecken.",
     "Das widerspricht der gewünschten Schreibweisenunabhängigkeit."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Später sollen Akzente bei der Suche berücksichtigt werden.",
    "Wie schützt du bestehende Funktionen?",
    [
     "Alle alten Tests löschen",
     "Alte Tests erhalten und neue Sprachfälle ergänzen",
     "Nur das Aussehen prüfen"
    ],
    1,
    [
     "Vorher funktionierende Fälle könnten unbemerkt ausfallen.",
     "Regressionstests schützen bestehendes Verhalten; neue Fälle prüfen die Erweiterung.",
     "Die Darstellung allein prüft keine Suchlogik."
    ]
   ]
  ]
 },
 {
  "id": "policy-workshop",
  "icon": "🏫",
  "field": "Politik · Evaluation",
  "title": "Die offene Schulbibliothek",
  "goal": "Leistungen und Wirkungen eines fiktiven Programms unterscheiden.",
  "stages": [
   [
    "Ziel",
    "Eine Schule erweitert die Öffnungszeiten, um Lernmaterial besser zugänglich zu machen.",
    "Was beschreibt unmittelbar eine angebotene Leistung?",
    [
     "Zusätzliche Öffnungsstunden",
     "Spätere Lernkompetenz",
     "Ursprüngliche Zahl der Klassen"
    ],
    0,
    [
     "Öffnungsstunden sind eine unmittelbar bereitgestellte Leistung.",
     "Kompetenzentwicklung wäre eine mögliche Wirkung.",
     "Die Klassenzahl ist eine Rahmenbedingung."
    ]
   ],
   [
    "Nutzung",
    "Die Besucherzahl steigt, Lernfortschritte wurden nicht erfasst.",
    "Welche Aussage ist belegt?",
    [
     "Alle haben bessere Noten",
     "Nutzung steigt; Lernwirkung bleibt unklar",
     "Keine Wirkung möglich"
    ],
    1,
    [
     "Dafür fehlen Messungen zur Lernentwicklung.",
     "Die Daten zeigen Nutzung, nicht automatisch Lernerfolg.",
     "Nicht gemessene Wirkungen sind weder belegt noch widerlegt."
    ]
   ],
   [
    "Zugang",
    "Ein Teil der Schüler kann die neuen Zeiten wegen Busverbindungen nicht nutzen.",
    "Welche Auswertung macht die Hürde sichtbar?",
    [
     "Nur die Gesamtsumme veröffentlichen",
     "Nichtbesucher als uninteressiert einstufen",
     "Zugangsbedingungen verschiedener Gruppen prüfen"
    ],
    2,
    [
     "Gesamtsummen können Unterschiede verdecken.",
     "Äußere Hindernisse können die Nutzung begrenzen.",
     "Die Auswertung prüft, für wen das Angebot erreichbar ist."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderer Standort meldet bessere Lernresultate, hatte aber gleichzeitig zusätzliche Nachhilfe.",
    "Was ist bei der Bewertung wichtig?",
    [
     "Nachhilfe als möglichen Einfluss berücksichtigen",
     "Alles den Öffnungszeiten zurechnen",
     "Messungen ignorieren"
    ],
    0,
    [
     "Gleichzeitige Änderungen erschweren eine eindeutige kausale Zuordnung.",
     "Die Daten trennen die beiden Einflüsse nicht automatisch.",
     "Die Messungen sind informativ, auch wenn ihre Interpretation begrenzt ist."
    ]
   ]
  ]
 },
 {
  "id": "fraction-kitchen",
  "icon": "🥣",
  "field": "Mathematik · Alltagskompetenz",
  "title": "Das Rezeptlabor",
  "goal": "Verhältnisse und Einheiten in fiktiven Rezeptmengen anwenden.",
  "stages": [
   [
    "Verhältnis",
    "Ein Rezeptmodell enthält 300 g Mehl für sechs Portionen.",
    "Wie viel Mehl entspricht drei Portionen?",
    [
     "100 g",
     "150 g",
     "200 g"
    ],
    1,
    [
     "100 g sind ein Drittel der Ausgangsmenge.",
     "Drei ist die Hälfte von sechs; entsprechend halbiert sich die Menge.",
     "200 g entsprechen zwei Dritteln der Ausgangsmenge."
    ]
   ],
   [
    "Skalierung",
    "Das Verhältnis Wasser zu Mehl ist 180:300.",
    "Wie viel Wasser entspricht 500 g Mehl?",
    [
     "180 g",
     "320 g",
     "300 g"
    ],
    2,
    [
     "180 g gehört zur ursprünglichen Mehlmenge.",
     "320 g entsprechen einem anderen Verhältnis.",
     "180 geteilt durch 300 mal 500 ergibt 300."
    ]
   ],
   [
    "Einheiten",
    "Eine weitere Zutat ist mit 0,25 kg angegeben.",
    "Wie viele Gramm sind das?",
    [
     "250 g",
     "25 g",
     "2.500 g"
    ],
    0,
    [
     "Ein Viertel von tausend Gramm sind 250 Gramm.",
     "25 g entsprechen 0,025 kg.",
     "2.500 g entsprechen 2,5 kg."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Das Rezept wird verdoppelt, die Schüssel bleibt gleich groß.",
    "Welche Aussage unterscheidet Rechnung und Praxis?",
    [
     "Schüsselvolumen verdoppelt sich",
     "Mengen skalieren proportional; Gefäßkapazität gesondert prüfen",
     "Alle Randbedingungen skalieren linear"
    ],
    1,
    [
     "Das Gefäß behält sein Volumen.",
     "Die Mengenrechnung garantiert keine passende Gefäßgröße.",
     "Nicht jede praktische Eigenschaft wächst proportional."
    ]
   ]
  ]
 },
 {
  "id": "planetarium",
  "field": "Astronomie",
  "icon": "🌙",
  "title": "Nachts im Planetarium",
  "goal": "Beleuchtung, Mondphasen und Beobachtungsperspektiven unterscheiden.",
  "stages": [
   [
    "Modell",
    "Eine Lampe beleuchtet eine Kugel im dunklen Raum.",
    "Wie viel der Kugeloberfläche wird idealisiert direkt beleuchtet?",
    [
     "Ungefähr die Hälfte",
     "Nur der von dir sichtbare Teil",
     "Die ganze Kugel"
    ],
    0,
    [
     "Eine Lichtquelle beleuchtet die zugewandte Hälfte.",
     "Sichtbarkeit hängt von deiner Blickrichtung ab, Beleuchtung von der Lichtquelle.",
     "Die Rückseite erhält kein direktes Licht."
    ]
   ],
   [
    "Perspektive",
    "Du gehst um die beleuchtete Kugel herum.",
    "Was verändert sich für dich?",
    [
     "Der Durchmesser der Kugel",
     "Der sichtbare Anteil der beleuchteten Hälfte",
     "Die Leistung der Lampe"
    ],
    1,
    [
     "Die Kugel bleibt gleich groß.",
     "Die Blickrichtung bestimmt, wie viel der hellen Hälfte sichtbar ist.",
     "Die Lampe bleibt bei diesem Modell unverändert."
    ]
   ],
   [
    "Erklärung",
    "Ein Besucher meint, jede Mondphase sei der Erdschatten.",
    "Wie korrigierst du das?",
    [
     "Die Sonne verändert täglich ihre Größe.",
     "Der Mond erzeugt wechselnd eigenes Licht.",
     "Die Phasen entstehen durch wechselnde Beleuchtungsansicht; Erdschatten verursacht Mondfinsternisse."
    ],
    2,
    [
     "Die Sonne muss ihre Größe nicht ändern.",
     "Der Mond reflektiert vor allem Sonnenlicht.",
     "Mondphase und Finsternis sind unterschiedliche geometrische Situationen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Bei Vollmond ist die erdzugewandte Mondseite fast vollständig hell.",
    "Warum findet nicht jeden Vollmond eine Finsternis statt?",
    [
     "Die Mondbahn ist gegen die Erdbahnebene geneigt.",
     "Die Erde wirft nie einen Schatten.",
     "Vollmond tritt nur bei Neumond auf."
    ],
    0,
    [
     "Meist verläuft der Mond oberhalb oder unterhalb des Erdschattens.",
     "Die Erde wirft einen Schatten, der bei einer Finsternis relevant ist.",
     "Vollmond und Neumond sind verschiedene Phasen."
    ]
   ]
  ]
 },
 {
  "id": "survey-room",
  "field": "Statistik",
  "icon": "📊",
  "title": "Die Schulumfrage",
  "goal": "Stichprobenverzerrung, Bezugsgrößen und Schlussfolgerungen erkennen.",
  "stages": [
   [
    "Auswahl",
    "Eine Schule möchte die Zufriedenheit aller Jahrgänge untersuchen.",
    "Welche Stichprobe ist eher geeignet?",
    [
     "Nur Mitglieder der Schülervertretung",
     "Zufällig ausgewählte Personen aus allen Jahrgängen",
     "Nur freiwillige besonders unzufriedene Personen"
    ],
    1,
    [
     "Die Schülervertretung kann andere Erfahrungen als die übrigen Schüler haben.",
     "Die geschichtete Zufallsauswahl verbessert die Abdeckung der Jahrgänge.",
     "Selbstselektion kann die Ergebnisse systematisch verzerren."
    ]
   ],
   [
    "Rücklauf",
    "Von 100 eingeladenen Personen antworten 40.",
    "Was ist die Rücklaufquote?",
    [
     "100 %",
     "60 %",
     "40 %"
    ],
    2,
    [
     "Nicht alle eingeladenen Personen haben geantwortet.",
     "60 Prozent ist der Anteil ohne Antwort.",
     "40 geteilt durch 100 entspricht 40 Prozent."
    ]
   ],
   [
    "Auswertung",
    "30 von 40 Antwortenden sind zufrieden.",
    "Welche Aussage ist direkt durch die Daten gedeckt?",
    [
     "75 % der Antwortenden sind zufrieden.",
     "75 % der gesamten Schule sind sicher zufrieden.",
     "30 % der Antwortenden sind zufrieden."
    ],
    0,
    [
     "30 von 40 entspricht 75 Prozent; die Bezugsgruppe ist entscheidend.",
     "Die Übertragung auf die ganze Schule erfordert zusätzliche Annahmen.",
     "Die Prozentzahl bezieht sich auf 40 Antworten, nicht 100 Einladungen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In einem Jahrgang antworten besonders wenige Personen.",
    "Wie berichtest du das?",
    [
     "Den Jahrgang ohne Hinweis entfernen",
     "Unsicherheit und unterschiedliche Rückläufe offenlegen",
     "Fehlende Antworten als zufrieden zählen"
    ],
    1,
    [
     "Eine stille Entfernung verändert die Grundgesamtheit.",
     "Die unterschiedliche Beteiligung begrenzt die Aussagekraft des Vergleichs.",
     "Fehlende Werte sind keine beobachteten positiven Antworten."
    ]
   ]
  ]
 },
 {
  "id": "heat-house",
  "field": "Physik · Wärmelehre",
  "icon": "🏠",
  "title": "Das Modellhaus",
  "goal": "Wärmeübertragung und faire Experimente beurteilen.",
  "stages": [
   [
    "Vergleich",
    "Zwei gleich warme Modellhäuser stehen in einem kühleren Raum; eines ist gedämmt.",
    "Was bewirkt eine geeignete Dämmung?",
    [
     "Sie erzeugt selbst dauerhaft Energie.",
     "Sie verhindert jeden Wärmeaustausch.",
     "Sie verringert die Rate des Wärmeverlustes."
    ],
    2,
    [
     "Dämmung ist keine Energiequelle.",
     "Reale Dämmung verhindert Wärmeübertragung nicht vollständig.",
     "Die Temperatur des gedämmten Modells fällt unter gleichen Bedingungen langsamer."
    ]
   ],
   [
    "Messung",
    "Beide Modelle sollen verglichen werden.",
    "Welche Startbedingung ist sinnvoll?",
    [
     "Gleiche Ausgangstemperatur und gleicher Raum",
     "Unterschiedliche Starttemperaturen ohne Korrektur",
     "Ein Modell in einen anderen Raum stellen"
    ],
    0,
    [
     "Vergleichbare Bedingungen isolieren die Wirkung der Dämmung.",
     "Unterschiede am Anfang erschweren die Zuordnung.",
     "Eine andere Umgebung führt zusätzliche Einflussgrößen ein."
    ]
   ],
   [
    "Bilanz",
    "Ein Sensor meldet nach zehn Minuten 24 statt 20 Grad im gedämmten Modell.",
    "Was folgt aus der Messung allein?",
    [
     "Die Dämmung spart exakt 50 % Heizenergie.",
     "Das gedämmte Modell ist zu diesem Zeitpunkt wärmer.",
     "Das Ergebnis gilt für jedes reale Haus."
    ],
    1,
    [
     "Für Energieeinsparung fehlen Energieflüsse und weitere Daten.",
     "Die gemessenen Temperaturen erlauben genau diesen Vergleich.",
     "Maßstab und Randbedingungen begrenzen die Übertragbarkeit."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Haus verliert zusätzlich Wärme durch Luftaustausch.",
    "Welche Modellgrenze sollte untersucht werden?",
    [
     "Nur die Farbe des Sensors",
     "Ob Celsius in Minuten umgerechnet werden kann",
     "Der Beitrag von Luftwechsel zusätzlich zur Wärmeleitung"
    ],
    2,
    [
     "Die Sensorfarbe beschreibt den Luftwechsel nicht.",
     "Temperatur und Zeit sind verschiedene Größen.",
     "Wärmeleitung und Luftaustausch sind getrennte Verlustmechanismen."
    ]
   ]
  ]
 },
 {
  "id": "water-lab",
  "field": "Chemie · Stoffe",
  "icon": "🧪",
  "title": "Das Wasserprotokoll",
  "goal": "Lösen, Stoffmenge und Trennprinzipien verstehen.",
  "stages": [
   [
    "Lösung",
    "In einem Gedankenexperiment lösen sich 5 g Salz in Wasser.",
    "Wo befindet sich das gelöste Salz?",
    [
     "Als verteilte Ionen in der Lösung",
     "Es ist aus dem Stoffsystem verschwunden.",
     "Nur als sichtbare Körner am Boden"
    ],
    0,
    [
     "Bei Natriumchlorid verteilen sich hydratisierte Ionen im Wasser.",
     "Lösen beseitigt die Stoffmenge nicht.",
     "Eine homogene Lösung enthält keine sichtbaren Salzkörner."
    ]
   ],
   [
    "Konzentration",
    "Die 5 g befinden sich in 0,5 L fertiger Lösung.",
    "Wie groß ist die Massenkonzentration?",
    [
     "2,5 g/L",
     "10 g/L",
     "0,1 g/L"
    ],
    1,
    [
     "Masse mal Volumen liefert nicht die Massenkonzentration.",
     "5 g geteilt durch 0,5 L ergibt 10 g/L.",
     "Die richtige Einheit entsteht durch Masse geteilt durch Volumen."
    ]
   ],
   [
    "Trennung",
    "Eine Probe enthält gelöstes Salz und sichtbare Sandkörner.",
    "Was kann ein gewöhnlicher Papierfilter trennen?",
    [
     "Salzionen aus der Lösung",
     "Wasser in Wasserstoff und Sauerstoff",
     "Die ausreichend großen Sandpartikel"
    ],
    2,
    [
     "Gelöste Ionen passieren üblicherweise einen solchen Filter.",
     "Filtration trennt keine chemischen Elemente aus Wasser.",
     "Suspensionspartikel können im Filter zurückbleiben."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei klare Proben sehen gleich aus, enthalten aber verschieden viel gelöstes Salz.",
    "Welche Aussage trifft zu?",
    [
     "Klarheit allein beweist gleiche Zusammensetzung nicht.",
     "Gleiche Farbe beweist gleiche Konzentration.",
     "Klare Flüssigkeiten sind stets reines Wasser."
    ],
    0,
    [
     "Optische Beobachtung allein reicht für die Bestimmung gelöster Stoffe nicht.",
     "Farblose Lösungen können verschiedene Konzentrationen haben.",
     "Auch Lösungen vieler Stoffe sind durchsichtig."
    ]
   ]
  ]
 },
 {
  "id": "gene-library",
  "field": "Biologie · Genetik",
  "icon": "🧬",
  "title": "Die Bibliothek der Zelle",
  "goal": "DNA, RNA und Proteine funktional unterscheiden.",
  "stages": [
   [
    "Information",
    "Eine Körperzelle besitzt DNA, RNA und Proteine.",
    "Welche Rolle hat DNA im Grundmodell?",
    [
     "Sie ist ausschließlich Brennstoff.",
     "Sie speichert genetische Information.",
     "Sie ist identisch mit jedem Protein."
    ],
    1,
    [
     "DNA erfüllt primär eine Informationsfunktion.",
     "Die Basenfolge trägt genetische Information.",
     "Proteine bestehen aus Aminosäuren, DNA aus Nukleotiden."
    ]
   ],
   [
    "Abschrift",
    "Ein proteinkodierender Abschnitt wird transkribiert.",
    "Was entsteht zunächst?",
    [
     "Ein vollständiger neuer Zellkern",
     "Ein fertiges Protein unmittelbar aus DNA",
     "Ein RNA-Transkript"
    ],
    2,
    [
     "Transkription kopiert einen Informationsabschnitt.",
     "Die Proteinherstellung benötigt einen weiteren Übersetzungsschritt.",
     "Die RNA wird anhand der DNA-Vorlage synthetisiert."
    ]
   ],
   [
    "Übersetzung",
    "Ein Ribosom liest eine reife Boten-RNA.",
    "Welche Bausteine werden bei der Translation verknüpft?",
    [
     "Aminosäuren",
     "DNA-Doppelstränge",
     "Fettsäuren als notwendige Proteinbausteine"
    ],
    0,
    [
     "Aminosäuren bilden die Polypeptidkette.",
     "DNA wird bei der Translation nicht als Produkt verknüpft.",
     "Fettsäuren sind keine normalen Proteinbausteine."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Zelltypen besitzen weitgehend dieselbe DNA, produzieren aber unterschiedliche Proteine.",
    "Welche Erklärung ist möglich?",
    [
     "Jede Zelle besitzt zwingend völlig andere Gene.",
     "Unterschiedliche Gene werden unterschiedlich stark exprimiert.",
     "DNA hat mit der Proteinproduktion nichts zu tun."
    ],
    1,
    [
     "Verschiedene Zelltypen können dasselbe Genom besitzen.",
     "Regulation der Genexpression ermöglicht unterschiedliche Zellfunktionen.",
     "Die Information der Gene beeinflusst die Proteinbildung."
    ]
   ]
  ]
 },
 {
  "id": "translation-desk",
  "field": "Englisch",
  "icon": "🇬🇧",
  "title": "Der englische Reiseführer",
  "goal": "Zeitbezüge, Anweisungen und Bedeutungsunterschiede im Kontext erkennen.",
  "stages": [
   [
    "Ankunft",
    "Ein Hinweis lautet: The museum opens at nine.",
    "Welche Information steht dort?",
    [
     "Das Museum schließt um neun.",
     "Das Museum ist seit neun Jahren geöffnet.",
     "Das Museum öffnet um neun."
    ],
    2,
    [
     "Opens bedeutet öffnet, nicht schließt.",
     "At nine bezeichnet hier eine Uhrzeit.",
     "Das Simple Present beschreibt hier einen Öffnungszeitpunkt."
    ]
   ],
   [
    "Rückblick",
    "Im Reisebericht steht: We visited the gallery yesterday.",
    "Welche Zeitform ist das?",
    [
     "Simple Past",
     "Present Progressive",
     "Future mit will"
    ],
    0,
    [
     "Visited und yesterday markieren einen abgeschlossenen vergangenen Vorgang.",
     "Die Form be visiting fehlt.",
     "Es steht kein will im Satz."
    ]
   ],
   [
    "Bitte",
    "Du brauchst einen Stadtplan am Informationsschalter.",
    "Welche höfliche Frage ist idiomatisch?",
    [
     "I am a map, please.",
     "Could I have a map, please?",
     "Where yesterday a map?"
    ],
    1,
    [
     "I am beschreibt, was jemand ist.",
     "Could I have bittet höflich um etwas.",
     "Die dritte Wortfolge bildet keine sinnvolle Frage."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Schild sagt: The gallery is closed until Monday.",
    "Was ist die passende Interpretation?",
    [
     "Die Galerie ist nur montags geschlossen.",
     "Die Galerie schließt erst am Montag.",
     "Bis Montag ist die Galerie geschlossen."
    ],
    2,
    [
     "Until beschreibt hier das Ende eines Zeitraums.",
     "Is closed bezeichnet den bestehenden Zustand.",
     "Der geschlossene Zeitraum reicht bis Montag."
    ]
   ]
  ]
 },
 {
  "id": "logic-circuit",
  "field": "Informatik · Boolesche Logik",
  "icon": "💡",
  "title": "Die digitale Ausstellung",
  "goal": "Bedingungen, Wahrheitstabellen und Testfälle modellieren.",
  "stages": [
   [
    "Regel",
    "Ein Informationsbildschirm soll nur leuchten, wenn A und B wahr sind.",
    "Welcher Operator passt?",
    [
     "AND",
     "OR",
     "NOT A"
    ],
    0,
    [
     "AND ist nur bei zwei wahren Eingaben wahr.",
     "OR genügt bereits eine wahre Eingabe.",
     "NOT A ignoriert B vollständig."
    ]
   ],
   [
    "Testfall",
    "A ist wahr, B ist falsch.",
    "Welchen Wert hat A AND B?",
    [
     "Wahr",
     "Falsch",
     "Nicht definiert"
    ],
    1,
    [
     "Eine wahre Eingabe allein reicht nicht aus.",
     "Mindestens eine falsche Eingabe macht AND falsch.",
     "Boolesche Operatoren sind hier vollständig definiert."
    ]
   ],
   [
    "Alternative",
    "Ein Hinweis soll erscheinen, wenn mindestens einer der Sensorwerte wahr ist.",
    "Welche Bedingung passt?",
    [
     "A AND B",
     "NOT (A OR B)",
     "A OR B"
    ],
    2,
    [
     "AND verlangt beide Eingaben.",
     "Die Negation von OR ist nur bei beiden falschen Eingaben wahr.",
     "Das inklusive OR umfasst auch zwei wahre Eingaben."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du willst eine Regel mit zwei booleschen Eingaben vollständig testen.",
    "Wie viele verschiedene Eingabekombinationen gibt es?",
    [
     "Vier",
     "Zwei",
     "Acht"
    ],
    0,
    [
     "Zwei unabhängige binäre Eingaben ergeben 2² Kombinationen.",
     "Zwei Kombinationen decken nicht die gesamte Wahrheitstabelle.",
     "Acht Kombinationen wären für drei binäre Eingaben passend."
    ]
   ]
  ]
 },
 {
  "id": "museum-time",
  "field": "Geschichte · Chronologie",
  "icon": "🏛️",
  "title": "Die Zeitleiste im Museum",
  "goal": "Zeitabstände, Periodisierung und Kausalität unterscheiden.",
  "stages": [
   [
    "Ordnung",
    "Eine Ausstellung zeigt Dokumente von 1848, 1871 und 1919.",
    "Welche Reihenfolge ist chronologisch?",
    [
     "1919, 1848, 1871",
     "1848, 1871, 1919",
     "1871, 1919, 1848"
    ],
    1,
    [
     "1919 ist das jüngste genannte Jahr.",
     "Die Jahreszahlen steigen in dieser Reihenfolge.",
     "1848 muss am Beginn der Zeitleiste stehen."
    ]
   ],
   [
    "Abstand",
    "Die Kuratorin vergleicht 1848 mit 1871.",
    "Wie viele Jahre liegen zwischen den Jahreszahlen?",
    [
     "13",
     "33",
     "23"
    ],
    2,
    [
     "1871 minus 1848 ist nicht 13.",
     "Die Differenz beträgt weniger als drei Jahrzehnte.",
     "1871 − 1848 ergibt 23 Jahre."
    ]
   ],
   [
    "Quelle",
    "Eine rückblickende Erinnerung von 1970 schildert ein Ereignis aus 1919.",
    "Was ist bei der Datierung wichtig?",
    [
     "Ereigniszeit und Entstehungszeit unterscheiden.",
     "Die Quelle ist automatisch 1919 entstanden.",
     "Rückblicke sind grundsätzlich wertlos."
    ],
    0,
    [
     "Entstehungszeit und berichtete Zeit erfüllen verschiedene Funktionen.",
     "Die Erinnerung wurde erst 1970 aufgezeichnet.",
     "Rückblicke können wertvoll sein, müssen aber kontextualisiert werden."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Ereignis A liegt zeitlich vor B.",
    "Welche Schlussfolgerung ist allein daraus zulässig?",
    [
     "A hat B definitiv verursacht.",
     "A geht B zeitlich voraus; die Kausalität bleibt zu prüfen.",
     "B hat immer dieselbe Ursache wie A."
    ],
    1,
    [
     "Zeitliche Reihenfolge allein belegt keine Ursache.",
     "Für Kausalität sind weitere Belege und Mechanismen nötig.",
     "Eine Reihenfolge beweist keine gemeinsame Ursache."
    ]
   ]
  ]
 },
 {
  "id": "market-budget",
  "field": "Wirtschaft · Kosten",
  "icon": "🧾",
  "title": "Der Messestand",
  "goal": "Fixkosten, variable Kosten und Kostendeckung berechnen.",
  "stages": [
   [
    "Stand",
    "Ein fiktiver Messestand kostet 60 Euro, jedes Produkt weitere 2 Euro.",
    "Welche Kostenfunktion gilt bei x Stück?",
    [
     "2 + 60x",
     "60 + x",
     "60 + 2x"
    ],
    2,
    [
     "Hier wären die variablen und fixen Kosten vertauscht.",
     "Pro Stück fallen zwei statt eines Euro an.",
     "Die Fixkosten bleiben konstant, die Stückkosten wachsen linear."
    ]
   ],
   [
    "Menge",
    "Es werden 20 Stück hergestellt.",
    "Wie hoch sind die Gesamtkosten?",
    [
     "100 Euro",
     "40 Euro",
     "120 Euro"
    ],
    0,
    [
     "60 + 2 mal 20 ergibt 100 Euro.",
     "40 Euro sind nur die variablen Kosten.",
     "Die Fixkosten betragen 60 Euro; hinzu kommen 40 Euro."
    ]
   ],
   [
    "Erlös",
    "Der Verkaufspreis beträgt 5 Euro pro Stück; jedes Stück wird verkauft.",
    "Wie viel trägt ein zusätzliches Stück nach variablen Kosten zur Fixkostendeckung bei?",
    [
     "5 Euro",
     "3 Euro",
     "7 Euro"
    ],
    1,
    [
     "Der Erlös allein ignoriert die variablen Kosten.",
     "5 minus 2 ergibt einen Stückdeckungsbeitrag von 3 Euro.",
     "Variable Kosten werden abgezogen und nicht addiert."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Alle Annahmen bleiben gleich.",
    "Bei welcher verkauften Stückzahl sind Erlös und Gesamtkosten gleich?",
    [
     "12",
     "30",
     "20"
    ],
    2,
    [
     "12 Stück decken bei 3 Euro Beitrag nur 36 Euro Fixkosten.",
     "30 Stück ergeben bereits einen positiven Überschuss.",
     "60 geteilt durch 3 ergibt 20 Stück."
    ]
   ]
  ]
 },
 {
  "id": "library-debate",
  "field": "Philosophie · Argumentation",
  "icon": "💬",
  "title": "Das Argumentationsforum",
  "goal": "Behauptungen, Gründe und Einwände auseinanderhalten.",
  "stages": [
   [
    "These",
    "In einer Debatte heißt es: Die Bibliothek sollte länger öffnen.",
    "Welche Formulierung ist ein möglicher Grund?",
    [
     "Viele Lernende können sie erst am späten Nachmittag nutzen.",
     "Die Bibliothek sollte länger öffnen, weil sie länger öffnen sollte.",
     "Die Bibliothek hat ein Dach."
    ],
    0,
    [
     "Der Grund stellt einen Bezug zum Zugang der Lernenden her.",
     "Die Begründung wiederholt die These zirkulär.",
     "Die Dachinformation stützt die Öffnungsforderung nicht ohne weitere Verbindung."
    ]
   ],
   [
    "Einwand",
    "Längere Öffnung erfordert zusätzliches Personal.",
    "Welche Reaktion nimmt den Einwand ernst?",
    [
     "Personal spielt niemals eine Rolle.",
     "Kosten und Nutzen verschiedener Öffnungszeiten vergleichen.",
     "Die Person, die den Einwand nennt, abwerten."
    ],
    1,
    [
     "Die Ressourcenfrage ist für die Umsetzung relevant.",
     "Der Vergleich macht den Zielkonflikt überprüfbar.",
     "Ein Angriff auf die Person beantwortet das Argument nicht."
    ]
   ],
   [
    "Beleg",
    "Eine Umfrage zeigt, dass viele Teilnehmer längere Öffnung wünschen.",
    "Was stützt der Befund unmittelbar?",
    [
     "Die Kosten sind garantiert null.",
     "Jede einzelne Person befürwortet die Änderung.",
     "Unter den Befragten besteht entsprechendes Interesse."
    ],
    2,
    [
     "Eine Präferenzumfrage misst keine Personalkosten.",
     "Die Aussage über viele gilt nicht automatisch für alle.",
     "Die Reichweite des Belegs entspricht zunächst der befragten Gruppe."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine neue Regel erlaubt zwei zusätzliche Stunden an einem Wochentag.",
    "Wie lässt sich der Vorschlag fair bewerten?",
    [
     "Vorab Kriterien festlegen und tatsächliche Nutzung sowie Aufwand prüfen.",
     "Erfolg einfach voraussetzen.",
     "Jede Änderung wegen eines möglichen Einwands ausschließen."
    ],
    0,
    [
     "Vorab festgelegte Kriterien verbinden Ziele, Daten und Umsetzung.",
     "Eine Annahme ersetzt keine Auswertung.",
     "Ein Einwand kann auch durch eine begrenzte Alternative berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "color-gallery",
  "field": "Kunst · Farbgestaltung",
  "icon": "🎨",
  "title": "Das Farbarchiv",
  "goal": "Farbton, Helligkeit und Kontrast als Gestaltungsmittel unterscheiden.",
  "stages": [
   [
    "Auswahl",
    "Zwei Farbflächen sind gleich hell, erscheinen aber blau und orange.",
    "Welche Eigenschaft unterscheidet sie unmittelbar?",
    [
     "Das Papierformat",
     "Der Farbton",
     "Die Pixelanzahl"
    ],
    1,
    [
     "Das Format erklärt die unterschiedlichen Farben nicht.",
     "Blau und Orange sind verschiedene Farbtöne.",
     "Die Anzahl der Pixel bestimmt nicht allein den Farbton."
    ]
   ],
   [
    "Lesbarkeit",
    "Eine Infotafel hat sehr ähnlichen Text- und Hintergrundhelligkeitswert.",
    "Welche Änderung kann die Lesbarkeit verbessern?",
    [
     "Textgröße halbieren",
     "Nur den Dateinamen ändern",
     "Deutlicheren Helligkeitskontrast herstellen"
    ],
    2,
    [
     "Kleinerer Text kann die Lesbarkeit weiter reduzieren.",
     "Der Dateiname beeinflusst die visuelle Darstellung nicht.",
     "Helligkeitsunterschiede helfen, Schrift und Hintergrund zu trennen."
    ]
   ],
   [
    "Signal",
    "Eine Legende verwendet nur Rot und Grün als Unterscheidung.",
    "Welche Ergänzung ist zugänglicher?",
    [
     "Symbole oder Textbezeichnungen zusätzlich verwenden.",
     "Alle Beschriftungen entfernen.",
     "Nur noch ähnlichere Farben verwenden."
    ],
    0,
    [
     "Mehrere Kodierungen vermitteln Bedeutung auch ohne Farberkennung.",
     "Ohne Beschriftung fehlen alternative Hinweise.",
     "Ähnlichere Farben erschweren eine Unterscheidung weiter."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Dasselbe Plakat wirkt auf einem anderen Bildschirm anders.",
    "Was sollte bei der Beurteilung geprüft werden?",
    [
     "Nur der Dateiname",
     "Darstellung, Lichtbedingungen und Kontrast auf mehreren Geräten",
     "Ob alle Bildschirme dieselbe Größe haben"
    ],
    1,
    [
     "Der Name sagt nichts über Farbwiedergabe aus.",
     "Geräteeigenschaften und Umgebung können die wahrgenommene Darstellung beeinflussen.",
     "Die Bildschirmgröße allein erfasst keine Farbabweichungen."
    ]
   ]
  ]
 },
 {
  "id": "transport-grid",
  "field": "Mathematik · Netzwerke",
  "icon": "🚉",
  "title": "Das fiktive Liniennetz",
  "goal": "Wege, Kantengewichte und Erreichbarkeit unterscheiden.",
  "stages": [
   [
    "Netz",
    "A ist mit B verbunden, B mit C; direkte Verbindung A–C fehlt.",
    "Wie erreicht man C von A?",
    [
     "Gar nicht",
     "Nur über C selbst",
     "Über B"
    ],
    2,
    [
     "Die zwei vorhandenen Kanten bilden einen Weg.",
     "C ist das Ziel, nicht der notwendige Zwischenpunkt.",
     "A–B–C ist ein Weg mit zwei Kanten."
    ]
   ],
   [
    "Gewichte",
    "A–B dauert 4 Minuten, B–C 7 Minuten.",
    "Wie lang dauert der Weg ohne Wartezeit?",
    [
     "11 Minuten",
     "28 Minuten",
     "3 Minuten"
    ],
    0,
    [
     "Die Kantengewichte werden entlang des Weges addiert.",
     "Multiplikation beschreibt nicht die Gesamtzeit eines Weges.",
     "Die Differenz der Gewichte ist nicht die Wegdauer."
    ]
   ],
   [
    "Alternative",
    "Eine direkte Verbindung A–C benötigt 15 Minuten.",
    "Welche Verbindung ist unter den Annahmen schneller?",
    [
     "Die direkte, weil sie nur eine Kante hat.",
     "Die Verbindung über B mit 11 Minuten.",
     "Beide sind gleich schnell."
    ],
    1,
    [
     "Weniger Kanten bedeuten bei unterschiedlichen Gewichten nicht weniger Zeit.",
     "11 Minuten sind kürzer als 15 Minuten.",
     "Die beiden Wegzeiten unterscheiden sich um vier Minuten."
    ]
   ],
   [
    "Abschluss · Transfer",
    "An B entstehen zusätzlich 6 Minuten Wartezeit.",
    "Welche Wahl ist nun schneller?",
    [
     "Immer noch über B mit 11 Minuten",
     "Beide dauern 15 Minuten.",
     "Direkt A–C mit 15 statt 17 Minuten"
    ],
    2,
    [
     "Die Wartezeit muss zur ursprünglichen Wegdauer addiert werden.",
     "Über B entstehen 11 + 6 = 17 Minuten.",
     "Mit der zusätzlichen Wartezeit ist der direkte Weg kürzer."
    ]
   ]
  ]
 },
 {
  "id": "weather-office",
  "field": "Meteorologie",
  "icon": "☁️",
  "title": "Das Wetterbüro",
  "goal": "Wetter und Klimastatistik unterscheiden.",
  "stages": [
   [
    "Tagesbericht",
    "Eine Station meldet heute 12 °C und Regen.",
    "Welche Zeitskala beschreibt diese Messung?",
    [
     "Klima",
     "Wetter"
    ],
    1,
    [
     "Ein Tag genügt nicht für eine Klimastatistik.",
     "Der Messwert beschreibt den aktuellen atmosphärischen Zustand."
    ]
   ],
   [
    "Messreihe",
    "Die Station hat tägliche Messungen über 30 Jahre gesammelt.",
    "Was lässt sich anhand dieser Reihe untersuchen?",
    [
     "Langfristige lokale Temperaturverteilungen",
     "Ein exakter Regentag im nächsten Jahr"
    ],
    0,
    [
     "Viele Beobachtungen erlauben Aussagen über typische Werte.",
     "Eine historische Verteilung bestimmt keinen einzelnen zukünftigen Tag."
    ]
   ],
   [
    "Vergleich",
    "In einem wärmeren Monat fällt ein besonders kalter Tag auf.",
    "Widerspricht der kalte Tag einem höheren Monatsmittel?",
    [
     "Ja, jeder Tag müsste wärmer sein.",
     "Nein, beide sind miteinander vereinbar."
    ],
    1,
    [
     "Mittelwerte lassen Abweichungen einzelner Beobachtungen zu.",
     "Das Mittel hängt von allen Tageswerten ab."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Stationen haben unterschiedliche Höhenlagen.",
    "Was gehört in einen vorsichtigen Temperaturvergleich?",
    [
     "Standort, Zeitraum und Messbedingungen",
     "Nur der höchste einzelne Messwert"
    ],
    0,
    [
     "Die Höhenlage und Messpraxis beeinflussen den Vergleich.",
     "Ein Extremwert repräsentiert keinen vollständigen Temperaturvergleich."
    ]
   ]
  ]
 },
 {
  "id": "number-workshop",
  "field": "Mathematik · Algebra",
  "icon": "🔢",
  "title": "Die Zahlenwerkstatt",
  "goal": "Gleichungen modellieren und Lösungen kontrollieren.",
  "stages": [
   [
    "Auftrag",
    "Zwei gleich teure Hefte und ein Stift für 3 Euro kosten zusammen 11 Euro.",
    "Welche Gleichung beschreibt den Heftpreis x?",
    [
     "2x + 3 = 11",
     "3x + 2 = 11"
    ],
    0,
    [
     "Zwei Hefte kosten 2x; hinzu kommt der feste Stiftpreis.",
     "Anzahl der Hefte und Stiftpreis sind vertauscht."
    ]
   ],
   [
    "Umformung",
    "Du ziehst auf beiden Seiten der Gleichung 3 ab.",
    "Welche Gleichung entsteht dabei?",
    [
     "x = 8",
     "2x = 8"
    ],
    1,
    [
     "Der Faktor zwei verschwindet erst durch Division.",
     "Elf minus drei ergibt acht; der Faktor bleibt erhalten."
    ]
   ],
   [
    "Probe",
    "Ein Heft kostet nach der Rechnung 4 Euro.",
    "Welche Rechnung prüft die ursprüngliche Kaufbedingung?",
    [
     "2 · 4 + 3 = 11",
     "4 + 3 = 7"
    ],
    0,
    [
     "Die eingesetzte Lösung erfüllt die Ausgangsgleichung.",
     "Hier fehlt das zweite gleich teure Heft."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Drei Hefte und derselbe Stift kosten 18 Euro.",
    "Welcher neue Heftpreis folgt aus diesen Angaben?",
    [
     "6 Euro",
     "5 Euro"
    ],
    1,
    [
     "Achtzehn geteilt durch drei berücksichtigt den Stift nicht.",
     "Nach Abzug des Stiftpreises bleiben fünfzehn Euro für drei Hefte."
    ]
   ]
  ]
 },
 {
  "id": "map-scale",
  "field": "Kartografie",
  "icon": "🗺️",
  "title": "Die Ausstellungskarte",
  "goal": "Maßstäbe, Einheiten und Kartenverallgemeinerung anwenden.",
  "stages": [
   [
    "Legende",
    "Ein Plan hat den Maßstab 1:10.000.",
    "Was entspricht einem Zentimeter auf diesem Plan?",
    [
     "10 Meter",
     "100 Meter"
    ],
    1,
    [
     "Zehntausend Zentimeter entsprechen hundert Metern.",
     "Die Maßstabszahl gibt das Verhältnis gleichartiger Längeneinheiten an."
    ]
   ],
   [
    "Distanz",
    "Eine gerade Strecke misst auf dem Plan 3 cm.",
    "Wie lang ist die abgebildete Strecke in Wirklichkeit?",
    [
     "300 m",
     "3 km"
    ],
    0,
    [
     "Drei Zentimeter mal hundert Meter je Zentimeter ergibt dreihundert Meter.",
     "Drei Kilometer würden dreißig Zentimetern auf dem Plan entsprechen."
    ]
   ],
   [
    "Kartenauswahl",
    "Ein Gebäude soll mit seinen Eingängen dargestellt werden.",
    "Welche der beiden Karten kann mehr Gebäudedetails zeigen?",
    [
     "Eine grobe Weltübersicht",
     "Ein detaillierter Gebäudeplan"
    ],
    1,
    [
     "Eine Weltübersicht generalisiert kleine Strukturen stark.",
     "Ein großer Maßstab ermöglicht die Darstellung kleiner Details."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die geplante Route folgt kurvigen Wegen.",
    "Warum genügt die Luftlinienentfernung zur Weglängenbestimmung nicht?",
    [
     "Der tatsächliche Weg kann länger sein.",
     "Der Maßstab gilt nur für gerade Wege."
    ],
    0,
    [
     "Kurven und Hindernisse beeinflussen die Länge der Route.",
     "Ein Kartenmaßstab gilt auch für gekrümmte Strecken, die entsprechend gemessen werden."
    ]
   ]
  ]
 },
 {
  "id": "audio-editor",
  "field": "Musik · Akustik",
  "icon": "🎼",
  "title": "Die Partitur im Tonstudio",
  "goal": "Frequenz, Amplitude und musikalische Intervalle unterscheiden.",
  "stages": [
   [
    "Ton",
    "Ein idealer Ton hat 220 Hz, ein zweiter 440 Hz.",
    "Welcher Ton hat die höhere Grundfrequenz?",
    [
     "Der erste",
     "Der zweite"
    ],
    1,
    [
     "Zweihundertzwanzig ist kleiner als vierhundertvierzig.",
     "Vierhundertvierzig Schwingungen pro Sekunde sind doppelt so viele."
    ]
   ],
   [
    "Intervall",
    "Die Frequenz des zweiten Tons ist doppelt so hoch.",
    "Welches musikalische Intervall entspricht 2:1?",
    [
     "Oktave",
     "Quinte"
    ],
    0,
    [
     "Das Frequenzverhältnis einer Oktave beträgt zwei zu eins.",
     "Eine reine Quinte besitzt das Verhältnis drei zu zwei."
    ]
   ],
   [
    "Signal",
    "Ein digitales Modell vergrößert die Amplitude bei konstanter Frequenz.",
    "Welche Größe verändert die Amplitudenskalierung direkt?",
    [
     "Grundfrequenz",
     "Signalstärke"
    ],
    1,
    [
     "Die Zahl der Schwingungen pro Sekunde bleibt vorgegeben.",
     "Die Amplitude verändert die Signalstärke, nicht die vorgegebene Frequenz."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei Instrumente spielen dieselbe Grundfrequenz und klingen verschieden.",
    "Welche Eigenschaft erklärt unterschiedliche Klangfarben?",
    [
     "Obertonspektrum und zeitlicher Verlauf",
     "Nur die Grundfrequenz"
    ],
    0,
    [
     "Spektrum und Einschwingvorgang prägen den Klangcharakter.",
     "Sie ist gleich und reicht daher nicht zur Erklärung aus."
    ]
   ]
  ]
 },
 {
  "id": "database-desk",
  "field": "Informatik · Datenbanken",
  "icon": "🗃️",
  "title": "Der digitale Katalog",
  "goal": "Schlüssel, Beziehungen und Filter verstehen.",
  "stages": [
   [
    "Bestand",
    "Eine Bibliothek führt zwei Bücher mit gleichem Titel.",
    "Was identifiziert jeden Buchdatensatz eindeutig?",
    [
     "Stabile Buch-ID",
     "Der Titel allein"
    ],
    0,
    [
     "Ein eindeutiger Schlüssel unterscheidet Datensätze dauerhaft.",
     "Der Titel ist hier ausdrücklich nicht eindeutig."
    ]
   ],
   [
    "Beziehung",
    "Eine Ausleihtabelle soll auf ein Buch verweisen.",
    "Welche Information stellt die Beziehung her?",
    [
     "Anzahl aller Bücher",
     "Buch-ID als Fremdschlüssel"
    ],
    1,
    [
     "Eine Gesamtzahl identifiziert kein bestimmtes Buch.",
     "Der Fremdschlüssel verweist auf den zugehörigen Primärschlüssel."
    ]
   ],
   [
    "Filter",
    "Du suchst alle Bücher mit Erscheinungsjahr größer als 2000.",
    "Welche Bedingung schließt genau das Jahr 2000 aus, aber 2001 ein?",
    [
     "Jahr > 2000",
     "Jahr ≥ 2000"
    ],
    0,
    [
     "Ein strenger Größenvergleich schließt die Grenze selbst aus.",
     "Diese Bedingung schließt das Grenzjahr mit ein."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Der Titel eines Buchs wird korrigiert.",
    "Wie bleibt der Bezug bestehender Ausleihen stabil?",
    [
     "Fremdschlüssel auf den Titel umstellen",
     "Die unveränderte Buch-ID weiterverwenden"
    ],
    1,
    [
     "Titel sind nicht zwingend eindeutig oder unveränderlich.",
     "Eine stabile ID trennt Identität von veränderlichen Eigenschaften."
    ]
   ]
  ]
 },
 {
  "id": "language-pattern",
  "field": "Französisch · Grammatik",
  "icon": "🇫🇷",
  "title": "Der französische Tagesbericht",
  "goal": "Zeitformen in Alltagsberichten kontextbezogen einsetzen.",
  "stages": [
   [
    "Gestern",
    "Hier, j’ai visité le musée.",
    "Welche Form beschreibt den abgeschlossenen Museumsbesuch?",
    [
     "Imparfait",
     "Passé composé"
    ],
    1,
    [
     "Das Verb steht hier mit avoir und Partizip.",
     "Avoir im Präsens plus Partizip bildet hier das passé composé."
    ]
   ],
   [
    "Hintergrund",
    "Il faisait beau quand je suis arrivé.",
    "Welcher Satzteil liefert die Wetterbeschreibung im Hintergrund?",
    [
     "Il faisait beau",
     "Je suis arrivé"
    ],
    0,
    [
     "Das imparfait beschreibt hier die Wetterlage im Hintergrund.",
     "Das passé composé markiert hier das Eintreffen."
    ]
   ],
   [
    "Plan",
    "Demain, je vais prendre le train.",
    "Welche Konstruktion drückt den Reiseplan aus?",
    [
     "Avoir plus Partizip",
     "Aller im Präsens plus Infinitiv"
    ],
    1,
    [
     "Diese Konstruktion bildet häufig das passé composé.",
     "Je vais prendre ist ein futur proche."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du berichtest: Als ich ankam, regnete es.",
    "Welche französische Variante verbindet vergangenes Ereignis und Hintergrund passend?",
    [
     "Quand je suis arrivé, il pleuvait.",
     "Quand je vais arriver, il pleut."
    ],
    0,
    [
     "Passé composé bezeichnet das Ankommen; imparfait das Wetter.",
     "Das futur proche passt nicht zu einem bereits geschehenen Ereignis."
    ]
   ]
  ]
 },
 {
  "id": "feedback-studio",
  "field": "Psychologie · Lernen",
  "icon": "🧠",
  "title": "Das Lernexperiment",
  "goal": "Abrufübung, Rückmeldung und faire Lernvergleiche verstehen.",
  "stages": [
   [
    "Methode",
    "Zwei Gruppen lernen dieselben Begriffe. Eine liest erneut, die andere versucht sie abzurufen.",
    "Was kennzeichnet die Abrufgruppe?",
    [
     "Sie produziert Antworten aus dem Gedächtnis.",
     "Sie hat keine Lernziele."
    ],
    0,
    [
     "Aktiver Abruf unterscheidet sich vom erneuten Lesen der Vorlage.",
     "Beide Gruppen arbeiten an denselben Begriffen."
    ]
   ],
   [
    "Rückmeldung",
    "Ein Lernender ruft einen Begriff falsch ab.",
    "Welche Rückmeldung hilft bei der Fehlerkorrektur?",
    [
     "Die falsche Antwort als richtig bestätigen",
     "Die richtige Lösung mit Erklärung vergleichen"
    ],
    1,
    [
     "Falsches Feedback kann einen Irrtum verstärken.",
     "Korrigierendes Feedback macht Fehlvorstellungen sichtbar."
    ]
   ],
   [
    "Messung",
    "Du willst langfristiges Behalten vergleichen.",
    "Welcher zusätzliche Messzeitpunkt ist dafür relevant?",
    [
     "Ein Test nach einer Verzögerung",
     "Nur unmittelbar vor dem Lernen"
    ],
    0,
    [
     "Der verzögerte Test erfasst längerfristige Abrufleistung.",
     "Vorwissen misst nicht den späteren Lernzuwachs."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Methode wirkt in einer kleinen Untersuchung besser.",
    "Welche Reichweite hat dieser Befund?",
    [
     "Garantierter Erfolg für alle Personen",
     "Ein Hinweis unter den untersuchten Bedingungen"
    ],
    1,
    [
     "Lernwirkung variiert zwischen Personen und Situationen.",
     "Ein einzelnes Experiment stützt eine begrenzte Aussage; Replikation stärkt die Evidenz."
    ]
   ]
  ]
 },
 {
  "id": "paper-bridge",
  "field": "Technik · Konstruktion",
  "icon": "🏗️",
  "title": "Das digitale Brückenmodell",
  "goal": "Lastverteilung, Modellvergleich und Randbedingungen verstehen.",
  "stages": [
   [
    "Modell",
    "Eine virtuelle Brücke liegt an beiden Enden auf Auflagern.",
    "Welche physikalische Größe beschreibt eine aufgebrachte mechanische Last?",
    [
     "Dateigröße",
     "Kraft"
    ],
    1,
    [
     "Die Dateigröße ist keine mechanische Größe.",
     "Mechanische Lasten werden unter anderem durch Kräfte beschrieben."
    ]
   ],
   [
    "Vergleich",
    "Zwei Varianten unterscheiden sich nur in der Querschnittsform.",
    "Warum ist ein solcher kontrollierter Modellvergleich hilfreich?",
    [
     "Der Einfluss der Form lässt sich besser isolieren.",
     "Alle Materialien werden dadurch gleich steif."
    ],
    0,
    [
     "Konstante übrige Bedingungen erleichtern die Zuordnung.",
     "Steifigkeit hängt auch von Materialeigenschaften ab."
    ]
   ],
   [
    "Auswertung",
    "Variante A biegt sich bei derselben Modelllast weniger durch.",
    "Welche Aussage ist unmittelbar durch die Simulation belegt?",
    [
     "A ist für jede reale Brücke geeignet.",
     "A zeigt in diesem Modell geringere Durchbiegung."
    ],
    1,
    [
     "Reale Konstruktionen erfordern viele weitere Nachweise.",
     "Die Aussage bleibt auf die untersuchte Modellbedingung beschränkt."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du änderst im Modell die Position der Last.",
    "Warum muss die Brückensimulation erneut ausgewertet werden?",
    [
     "Lastposition kann Kräfte und Verformungen verändern.",
     "Die Maßeinheiten ändern sich zwangsläufig."
    ],
    0,
    [
     "Geometrie und Lastposition beeinflussen die mechanische Antwort.",
     "Eine Ortsänderung ändert nicht automatisch eine Maßeinheit."
    ]
   ]
  ]
 },
 {
  "id": "ecosystem-pond",
  "field": "Ökologie · Gewässer",
  "icon": "🐟",
  "title": "Das Teichmodell",
  "goal": "Nahrungsnetze, Ressourcen und Mehrfachursachen untersuchen.",
  "stages": [
   [
    "Beobachtung",
    "In einem Teichmodell steigt die Zahl der Algen bei mehr verfügbaren Nährstoffen.",
    "Welche Hypothese zum Algenwachstum passt zum Befund?",
    [
     "Nährstoffe können limitierend sein.",
     "Nährstoffe sind grundsätzlich bedeutungslos."
    ],
    0,
    [
     "Wenn Nährstoffe limitieren, kann mehr Angebot Wachstum ermöglichen.",
     "Der beobachtete Unterschied spricht gegen die pauschale Behauptung."
    ]
   ],
   [
    "Nacht",
    "Im Modell betreiben Algen nachts keine lichtabhängige Fotosynthese.",
    "Welcher biologische Prozess kann nachts Sauerstoff verbrauchen?",
    [
     "Direkte Sonneneinstrahlung",
     "Zellatmung"
    ],
    1,
    [
     "In der Nachtsituation fehlt diese Einstrahlung.",
     "Organismen können bei der Zellatmung auch ohne Licht Sauerstoff verbrauchen."
    ]
   ],
   [
    "Vergleich",
    "Zwei Modellteiche haben unterschiedliche Temperaturen und Nährstoffmengen.",
    "Was erschwert die Zuordnung der Wachstumsunterschiede?",
    [
     "Zwei Einflussgrößen verändern sich gleichzeitig.",
     "Beide Teiche besitzen Wasser."
    ],
    0,
    [
     "Ohne weitere Tests lassen sich die Wirkungen nicht trennen.",
     "Gemeinsame Eigenschaften sind nicht das zentrale Problem des Vergleichs."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein dritter Modelllauf hält die Temperatur konstant und variiert Nährstoffe.",
    "Welchen Effekt isoliert der neue Modelllauf besser?",
    [
     "Nur den Einfluss der Temperatur",
     "Den Nährstoffeffekt bei gleicher Temperatur"
    ],
    1,
    [
     "Die Temperatur wird hier gerade nicht verändert.",
     "Die kontrollierte Variation reduziert eine wichtige Störgröße."
    ]
   ]
  ]
 },
 {
  "id": "newsroom",
  "field": "Medienkompetenz",
  "icon": "📰",
  "title": "Die fiktive Redaktion",
  "goal": "Quelle, Beleg und Überschrift kritisch abgleichen.",
  "stages": [
   [
    "Meldung",
    "Die Überschrift Alle Stadtbewohner unterstützen den Park beruht auf einer Umfrage unter 25 Parkbesuchern.",
    "Welches methodische Problem hat diese Überschrift?",
    [
     "Umfragen sind grundsätzlich unbrauchbar.",
     "Sie verallgemeinert über die befragte Gruppe hinaus."
    ],
    1,
    [
     "Befragungen können begrenzte Aussagen stützen.",
     "Parkbesucher repräsentieren nicht automatisch alle Stadtbewohner."
    ]
   ],
   [
    "Quelle",
    "Eine zweite Seite zitiert lediglich dieselbe erste Umfrage.",
    "Ist das eine unabhängige Bestätigung der Ergebnisse?",
    [
     "Nein, beide beruhen auf derselben Erhebung.",
     "Ja, es sind zwei Webseiten."
    ],
    0,
    [
     "Mehrfaches Zitieren schafft keine unabhängige Datengrundlage.",
     "Unabhängigkeit hängt von der zugrunde liegenden Quelle ab."
    ]
   ],
   [
    "Überarbeitung",
    "Du willst die Parkmeldung präziser formulieren.",
    "Welche Überschrift begrenzt die Aussage auf ihre tatsächliche Bezugsgruppe?",
    [
     "Die Stadt ist ausnahmslos dafür.",
     "Befragte Parkbesucher äußern sich positiv."
    ],
    1,
    [
     "Die Grundgesamtheit wurde nicht ausreichend untersucht.",
     "Die Aussage benennt die tatsächlich Befragten."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine neue repräsentativ angelegte Umfrage erscheint mit dokumentierter Methode.",
    "Was prüfst du vor der Aktualisierung der Parkmeldung?",
    [
     "Stichprobe, Fragen, Datum und Unsicherheit",
     "Nur ob das Ergebnis zur alten Überschrift passt"
    ],
    0,
    [
     "Diese Merkmale bestimmen die Reichweite und Qualität des Befunds.",
     "Auch widersprechende Ergebnisse müssen berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "space-archive",
  "field": "Geometrie · Körper",
  "icon": "📦",
  "title": "Das Verpackungsarchiv",
  "goal": "Volumen, Oberfläche und Skalierung unterscheiden.",
  "stages": [
   [
    "Würfel",
    "Eine würfelförmige Schachtel hat 4 cm Kantenlänge.",
    "Welches Innenvolumen hat der ideale Würfel?",
    [
     "64 cm³",
     "16 cm³"
    ],
    0,
    [
     "Vier hoch drei ergibt vierundsechzig Kubikzentimeter.",
     "Sechzehn Quadratzentimeter ist die Fläche einer Seite."
    ]
   ],
   [
    "Fläche",
    "Der Würfel hat sechs gleich große quadratische Flächen.",
    "Wie groß ist die gesamte Oberfläche dieses Würfels?",
    [
     "64 cm²",
     "96 cm²"
    ],
    1,
    [
     "Vierundsechzig Kubikzentimeter beschreibt das Volumen.",
     "Sechs mal vier zum Quadrat ergibt sechsundneunzig Quadratzentimeter."
    ]
   ],
   [
    "Skalierung",
    "Alle Kanten werden verdoppelt.",
    "Mit welchem Faktor wächst dadurch das Würfelvolumen?",
    [
     "8",
     "4"
    ],
    0,
    [
     "Zwei hoch drei entspricht der Vergrößerung in drei Raumrichtungen.",
     "Vier ist der Faktor für die Oberfläche, nicht das Volumen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Verpackung soll doppeltes Volumen erhalten, ihre Form aber behalten.",
    "Welcher lineare Skalierungsfaktor verdoppelt das Volumen?",
    [
     "2",
     "Kubikwurzel aus 2"
    ],
    1,
    [
     "Der Kantenfaktor zwei würde das Volumen verachtfachen.",
     "Der Faktor k muss die Gleichung k³ = 2 erfüllen."
    ]
   ]
  ]
 },
 {
  "id": "resource-studio",
  "field": "Nachhaltigkeit · Lebenszyklus",
  "icon": "♻️",
  "title": "Das Materialstudio",
  "goal": "Vergleichseinheiten, Nutzungsdauer und Systemgrenzen beurteilen.",
  "stages": [
   [
    "Vergleich",
    "Zwei fiktive Produkte erfüllen dieselbe Funktion, halten aber unterschiedlich lange.",
    "Welche Vergleichseinheit berücksichtigt ihre unterschiedliche Lebensdauer?",
    [
     "Ein Produkt unabhängig von der Haltbarkeit",
     "Dieselbe erbrachte Nutzung, etwa 100 Anwendungen"
    ],
    1,
    [
     "Die erbrachte Nutzung unterscheidet sich bei diesem Vergleich.",
     "Eine gemeinsame Funktionseinheit berücksichtigt unterschiedliche Lebensdauern."
    ]
   ],
   [
    "Bilanz",
    "Produkt A benötigt in der Herstellung 20 fiktive Energieeinheiten und hält 100 Nutzungen.",
    "Wie viel Herstellungsenergie entfällt rechnerisch auf eine Anwendung von A?",
    [
     "0,2 Einheiten",
     "20 Einheiten"
    ],
    0,
    [
     "Zwanzig geteilt durch hundert ergibt null Komma zwei.",
     "Zwanzig Einheiten entfallen auf die gesamte Herstellung."
    ]
   ],
   [
    "Grenze",
    "Produkt B benötigt zusätzlich während jeder Nutzung Energie.",
    "Welche Phasen sind für eine vollständigere Energiebilanz relevant?",
    [
     "Nur die Herstellung",
     "Herstellung und Nutzung nach gleichen Bilanzgrenzen"
    ],
    1,
    [
     "Das lässt die zusätzliche Energie während der Nutzung aus.",
     "Die Nutzungsenergie kann die Gesamtbilanz wesentlich verändern."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die Lebensdauer ist unbekannt.",
    "Wie lässt sich diese Unsicherheit in der Produktbilanz darstellen?",
    [
     "Mehrere plausible Lebensdauerannahmen vergleichen",
     "Eine beliebige Lebensdauer als sichere Tatsache angeben"
    ],
    0,
    [
     "Eine Sensitivitätsanalyse zeigt die Abhängigkeit von der Annahme.",
     "Eine ungeprüfte Annahme ist keine gesicherte Beobachtung."
    ]
   ]
  ]
 }
];
let adventureOpenId=null;
// Persist a separate local draft per scenario; never treat it as mastery.
function checkedAdventureRun(run,a){
 if(!run||!a||run.version!==(a.version||1)||!Array.isArray(run.answers)||run.answers.length>a.stages.length)return null;
 const valid=(v,i)=>Number.isInteger(v)&&v>=0&&v<a.stages[i][3].length;
 if(!run.answers.every((v,i)=>valid(v,i)))return null;
 if(run.picked!==null&&(run.answers.length===a.stages.length||!valid(run.picked,run.answers.length)))return null;
 return run;
}
const savedAdventure=a=>checkedAdventureRun(state.adventureRuns?.[a.id],a);
function saveAdventure(a,run){state={...state,adventureRuns:{...state.adventureRuns,[a.id]:run}};persist();}
function adventureButton(a){
 const r=savedAdventure(a);
 if(!r)return button('Adventure starten','playAdventureStart','primary',a.id);
 const done=r.answers.length===a.stages.length;
 return '<small>'+ (done?'Abgeschlossen · freiwillige Auswertung':r.answers.length+' / '+a.stages.length+' Entscheidungen abgeschlossen')+'</small>'+button(done?'Auswertung ansehen':'Adventure fortsetzen','playAdventureResume','primary',a.id);
}
function adventureCards(){return '<section class="nova-adventures"><div class="eyebrow">NOVA · Learning Adventures</div><h2>Wissen erleben</h2><p>Entscheide in einer zusammenhängenden Situation und erhalte erklärendes Feedback. Ohne Zeitdruck.</p><div class="play-grid">'+LEARNING_ADVENTURES.map(a=>'<article class="card nova-adventure"><span class="adventure-icon" aria-hidden="true">'+esc(a.icon)+'</span><div class="eyebrow">'+esc(a.field)+'</div><h3>'+esc(a.title)+'</h3><p>'+esc(a.goal)+'</p><small>'+a.stages.length+' Entscheidungen · Lernentwurf</small>'+adventureButton(a)+'</article>').join('')+'</div></section>';}
function adventureView(){
 const a=LEARNING_ADVENTURES.find(x=>x.id===adventureOpenId),r=a&&savedAdventure(a);if(!r){adventureOpenId=null;return playView()}
 const i=r.answers.length,total=a.stages.length;
 const back=button('‹ Alle Missionen','playAdventureBack','ghost');
 if(i===total){const right=r.answers.filter((v,j)=>v===a.stages[j][4]).length;return back+heading('Learning Adventure · Abschluss',a.title,right+' von '+total+' Entscheidungen richtig. Die Ergebnisse dienen deiner Selbstkontrolle.')+'<section class="card"><h2>Dein Rückblick</h2>'+a.stages.map((s,j)=>'<div class="line"><strong>'+esc(s[0])+'</strong><p>'+esc(s[5][r.answers[j]])+'</p><small>Passende Lösung: '+esc(s[3][s[4]])+'</small></div>').join('')+'<p class="muted">Keine XP und kein Langzeit-Kompetenznachweis für diese Auswahlaufgaben. Trainiere anschließend selbstständigen Abruf im Lernsystem.</p><div class="actions">'+button('Adventure wiederholen','playAdventureStart','primary',a.id)+button('Weitere Lerngebiete','nav','ghost','entdecken')+'</div></section>'}
 const [title,context,prompt,options,correct,feedback]=a.stages[i];
 return back+heading(a.field+' · Learning Adventure',a.title,a.goal)+'<section class="card adventure-stage"><div class="row between"><span class="eyebrow">Abschnitt '+(i+1)+' / '+total+'</span><span class="pill">'+esc(title)+'</span></div><div class="bar" role="progressbar" aria-label="Adventure-Fortschritt" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+i+'"><span style="width:'+100*i/total+'%"></span></div><p class="adventure-context">'+esc(context)+'</p><h2>'+esc(prompt)+'</h2>'+(r.picked===null?options.map((o,j)=>button(o,'playAdventureChoose','option',j)).join(''):'<div class="callout" id="adventureFeedback" role="status"><strong>'+ (r.picked===correct?'Passende Entscheidung':'Noch nicht passend')+'</strong><p>'+esc(feedback[r.picked])+'</p><p><strong>Passende Lösung:</strong> '+esc(options[correct])+'</p>'+button(i===total-1?'Auswertung ansehen':'Weiter','playAdventureNext','primary')+'</div>')+'</section><p class="muted">Freiwilliger Lernentwurf · keine automatische Kompetenzbewertung.</p>';
}
function adventureAction(action,id){
 if(!action.startsWith('playAdventure'))return false;
 if(action==='playAdventureStart'||action==='playAdventureResume'){
  const a=LEARNING_ADVENTURES.find(x=>x.id===id);
  if(a){
   if(action==='playAdventureStart')saveAdventure(a,{version:a.version||1,answers:[],picked:null});
   if(savedAdventure(a)){adventureOpenId=a.id;render();window.scrollTo(0,0)}
  }return true;
 }
 if(action==='playAdventureBack'){adventureOpenId=null;render();return true}
 const a=LEARNING_ADVENTURES.find(x=>x.id===adventureOpenId),r=a&&savedAdventure(a),s=r&&a.stages[r.answers.length];if(!s)return true;
 if(action==='playAdventureChoose'&&r.picked===null){const i=Number(id);if(Number.isInteger(i)&&i>=0&&i<s[3].length){saveAdventure(a,{...r,picked:i});render()}}
 if(action==='playAdventureNext'&&r.picked!==null){saveAdventure(a,{...r,answers:[...r.answers,r.picked],picked:null});render()}
 return true;
}
function playView(){
 if(!playEnabled())return heading('NOVA PLAY','Spielmodus deaktiviert','Dein Lernfortschritt bleibt erhalten.')+button('Einstellungen','nav','primary','settings');
 if(adventureOpenId)return adventureView();
 let p=playPoints(nodes,state);
 return heading('NOVA PLAY','Dein Wissensabenteuer','Freiwillige Missionen ohne Zeitdruck, Strafmechanismen oder tägliche Pflicht.')+
 '<section class="card play-hero"><div><div class="eyebrow">Entdecken · Anwenden · Meistern</div><h2>Level '+p.level+'</h2><p>'+p.xp+' XP aus '+p.count+' unterschiedlichen selbstständig richtig gelösten Aufgabenfamilien.</p><div class="bar" role="progressbar" aria-label="XP zum nächsten Level" aria-valuenow="'+p.progress+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+p.progress+'%"></span></div><small>'+p.progress+' / 100 XP · '+p.subjects+' Wissensgebiete mit selbstständigen Lösungen</small></div><span class="play-orbit" aria-hidden="true">✦</span></section>'+
 '<div class="card play-controls"><div><label for="playSubject">Fach für Quest, Boss und Mastery</label><select id="playSubject">'+subjects.map(s=>'<option value="'+s.id+'" '+(state.goals[0]===s.id?'selected':'')+'>'+esc(s.title)+'</option>').join('')+'</select></div><div><label for="playCount">Aufgaben pro Mission</label><select id="playCount"><option value="5">5</option><option value="8" selected>8</option><option value="12">12</option></select></div></div>'+
 adventureCards()+'<h2>Missionen</h2><div class="play-grid">'+PLAY_MODES.map(([id,t,d],i)=>'<article class="card play-mode"><span class="eyebrow">MISSION '+String(i+1).padStart(2,'0')+'</span><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p>'+button('Öffnen','playLaunch','primary',id)+'</article>').join('')+'</div>'+
 '<h2>Persönliche Meilensteine</h2><div class="grid">'+[[p.count>=1,'Erster Funke','Eine Aufgabenfamilie selbstständig richtig gelöst.'],[p.count>=10,'Wissenssammler','Zehn unterschiedliche Aufgabenfamilien.'],[p.subjects>=5,'Brückenbauer','Eigenständige Lösungen in fünf Wissensgebieten.']].map(([done,t,d])=>'<div class="card"><small>'+(done?'✓ Erreicht':'Optionales Ziel')+'</small><h3>'+esc(t)+'</h3><p>'+esc(d)+'</p></div>').join('')+'</div><p class="muted">XP zählen nur unterschiedliche Aufgabenfamilien mit selbstständigen freien oder numerischen richtigen Antworten. Keine XP für Wiederholungsklicks, Auswahlfragen oder offene Selbstkontrolle. XP sind kein wissenschaftlich zertifizierter Kompetenznachweis.</p>';
}
function labView(){
 if(!playEnabled())return playView();
 const configs={parabola:['Parabel','Koeffizient a',-2,2,.25,'Was ist y bei x = 2?','s14-n1'],probability:['Zwei unabhängige Versuche','Trefferwahrscheinlichkeit p',0,1,.05,'Wie groß ist die Wahrscheinlichkeit für genau einen Treffer?','s17-k14-total-probability-lesson'],scale:['Flächenskalierung','Seitenlänge / Streckfaktor k',.5,3,.25,'Welche Fläche besitzt das Quadrat?','s13-k14-similarity-coordinate-lesson']};
 const [t,label,min,max,step,prompt,lesson]=configs[labKind],m=labModel(labKind,labValue),sx=x=>labKind==='parabola'?150+x*60:labKind==='probability'?50+x*100:45+x*70,sy=y=>labKind==='parabola'?110-y*12:labKind==='probability'?190-y*145:200-y*50;
 const graph=labKind==='probability'?m.points.map(([x,y])=>'<rect x="'+(sx(x)-25)+'" y="'+sy(y)+'" width="50" height="'+(190-sy(y))+'" rx="4" fill="var(--accent)"/><text x="'+sx(x)+'" y="211" text-anchor="middle" fill="currentColor">'+x+'</text>').join(''):'<polyline points="'+m.points.map(([x,y])=>sx(x)+','+sy(y)).join(' ')+'" fill="'+(labKind==='scale'?'var(--surface2)':'none')+'" stroke="var(--accent)" stroke-width="3"/>';
 const axes=labKind==='parabola'?'<path d="M20 110H280M150 12V208" stroke="var(--muted)" stroke-width="1"/>':'<path d="M25 200H280M25 15V200" stroke="var(--muted)" stroke-width="1"/>';
 return heading('NOVA PLAY · LAB','Knowledge Lab','Verändere einen Modellparameter, stelle eine Vermutung auf und prüfe sie.')+'<div class="actions">'+button('‹ Alle Missionen','nav','ghost','play')+Object.entries(configs).map(([k,v])=>button(v[0],'playLabKind',k===labKind?'primary':'',k)).join('')+'</div><section class="card play-lab"><h2>'+esc(t)+'</h2><label for="playLabSlider">'+esc(label)+': <output id="playLabOutput">'+m.x.toLocaleString('de-DE')+'</output></label><input id="playLabSlider" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+m.x+'"><svg viewBox="0 0 300 220" role="img" aria-label="'+esc(t)+' – Modellgrafik">'+axes+graph+'</svg><h3>'+esc(prompt)+'</h3><label for="playPrediction">Deine Vermutung (optional)</label><input id="playPrediction" autocomplete="off" value="'+esc(labPrediction)+'" placeholder="Vermutung eingeben">'+button(labRevealed?'Lösung verbergen':'Modell auswerten','playReveal','primary')+(labRevealed?'<div class="callout"><strong>'+esc(m.answer)+'</strong><p>'+esc(m.why)+'</p></div>':'')+(node(lesson)?'<div class="actions">'+button('Passende Lektion öffnen','start','ghost',lesson)+'</div>':'')+'<small>Exploration ohne Bewertung. Kompetenznachweise entstehen in der passenden Lektion.</small></section>';
}
function playAction(action,id){
 if(action==='playToggle'){state={...state,playEnabled:!playEnabled()};persist();render();return true}
 if(!action.startsWith('play'))return false;if(!playEnabled())return true;if(adventureAction(action,id))return true;
 if(action==='playLaunch'){
  if(id==='lab'){labKind='parabola';labValue=1;labPrediction='';labRevealed=false;nav('lab');return true}
  let p=planPlay(id,nodes,state,$('playSubject')?.value,$('playCount')?.value);
  if(!p.node){msg(id==='mastery'?'Noch keine geeigneten selbstständigen Lösungen von vor mindestens einem Tag in diesem Fach.':'Keine passenden unpausierten Lerninhalte verfügbar.');return true}
  msg('');if(id==='mystery'){start(p.node);return true}start(p.node,'play-'+id,null,p.tasks);return true;
 }
 if(action==='playLabKind'&&['parabola','probability','scale'].includes(id)){labKind=id;labValue=id==='probability'?.5:1;labPrediction='';labRevealed=false;render();return true}
 if(action==='playReveal'){labRevealed=!labRevealed;render();return true}return true;
}
function playSummary(s,top){
 let p=playPoints(nodes,state),right=s.answers.filter(x=>x===1).length,wrong=s.answers.filter(x=>x===0).length;
 return top+heading('NOVA PLAY',playName(s.mode)+' abgeschlossen','Deine Mission ist beendet. Nutze das Feedback oder lege eine Pause ein.')+'<div class="grid">'+metric('Richtig',right,'Automatisch bewertete Lösungen')+metric('Noch nicht richtig',wrong,'Gelegenheit zur Verbesserung')+metric('Offen / übersprungen',s.answers.length-right-wrong,'Keine automatische Bewertung')+'</div><div class="card"><h3>Dein Wissenslevel: '+p.level+'</h3><p>'+p.xp+' XP. Geeignete Wiederholungen wurden im Lernsystem eingeplant.</p><div class="actions">'+button('Missionen','nav','primary','play')+button('Wiederholungen','nav','ghost','wiederholen')+button('Zum Lernraum','nav','ghost','heute')+'</div></div></div>';
}
if(typeof module!=='undefined'&&module.exports)module.exports={planPlay,playPoints,labModel,LEARNING_ADVENTURES,checkedAdventureRun};
