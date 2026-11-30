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
  "id": "electricity-audit",
  "icon": "💡",
  "field": "Physik · Energie",
  "title": "Die Stromrechnung entschlüsseln",
  "goal": "Leistung und Energie in einem fiktiven Verbrauchsmodell unterscheiden.",
  "stages": [
   [
    "Gerätevergleich",
    "Zwei Geräte mit 60 W und 120 W laufen gleich lange.",
    "Welches der beiden Geräte verbraucht mehr Energie?",
    [
     "60 W",
     "120 W",
     "Beide gleich"
    ],
    1,
    [
     "Geringere Leistung bedeutet bei gleicher Dauer weniger Energie.",
     "Energie ist Leistung mal Zeit; 120 W sind doppelt so viel.",
     "Die unterschiedlichen Leistungen führen zu verschiedenen Energiemengen."
    ]
   ],
   [
    "Verbrauch",
    "Eine Lampe hat 20 W Leistung und leuchtet fünf Stunden.",
    "Wie viele Wattstunden benötigt die Lampe?",
    [
     "100 Wh",
     "4 Wh",
     "25 Wh"
    ],
    0,
    [
     "20 W mal fünf Stunden ergeben 100 Wh.",
     "Division durch Zeit ergibt keine Energiemenge.",
     "Leistung und Zeit können nicht addiert werden."
    ]
   ],
   [
    "Zwei Programme",
    "Gerät A: 100 W für zwei Stunden; Gerät B: 250 W für eine halbe Stunde.",
    "Welches Programm benötigt die größere Energiemenge?",
    [
     "B",
     "Beide gleich",
     "A"
    ],
    2,
    [
     "B braucht 125 Wh, A dagegen 200 Wh.",
     "125 Wh und 200 Wh sind verschieden.",
     "A benötigt 200 Wh, B benötigt 125 Wh."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein fiktiver Tarif kostet 0,30 € pro kWh. Ein Gerät benötigt 2 kWh.",
    "Wie hoch sind seine reinen Energiekosten?",
    [
     "0,60 €",
     "6 €",
     "0,15 €"
    ],
    0,
    [
     "2 kWh mal 0,30 Euro pro kWh ergeben 0,60 Euro.",
     "Sechs Euro wären bei einem zehnmal höheren Preis richtig.",
     "Der Preis pro Energieeinheit wird mit der Menge multipliziert."
    ]
   ]
  ]
 },
 {
  "id": "translation-editor",
  "icon": "🌐",
  "field": "Sprachwissenschaft · Übersetzung",
  "title": "Die Redaktion der Bedeutungen",
  "goal": "Mehrdeutigkeit erkennen und passende Übersetzungen begründen.",
  "stages": [
   [
    "Flussufer",
    "I sat on the bank and watched the river.",
    "Welche Bedeutung von bank passt zum Flusskontext?",
    [
     "Geldinstitut",
     "Ufer",
     "Bankkonto"
    ],
    1,
    [
     "Der Flusskontext spricht gegen die finanzielle Bedeutung.",
     "Die Person sitzt am Flussufer; der Satz löst die Mehrdeutigkeit.",
     "Ein Konto ist kein Ort, an dem die Person sitzt."
    ]
   ],
   [
    "Fehlender Satz",
    "Ein Zettel enthält nur das Wort light.",
    "Wie löst du die Mehrdeutigkeit von light zuverlässig?",
    [
     "Immer Licht wählen",
     "Immer leicht wählen",
     "Satz oder Situation erfragen"
    ],
    2,
    [
     "Licht ist möglich, aber nicht die einzige Bedeutung.",
     "Leicht ist möglich, ohne Kontext jedoch nicht sicher.",
     "Der Satz kann Wortart und Bedeutung präzisieren."
    ]
   ],
   [
    "Bitte",
    "In einer E-Mail steht Could you send me the file?",
    "Welche Übertragung erhält die höfliche Bitte?",
    [
     "Könntest du mir die Datei schicken?",
     "Du kannst eine Datei schicken.",
     "Du hast die Datei geschickt."
    ],
    0,
    [
     "Diese Formulierung erhält die höfliche Bitte.",
     "Eine Aussage über Fähigkeit ist keine gleichwertige Bitte.",
     "Die Vergangenheitsform ändert die Bedeutung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine einfache Aufgabe wird als a piece of cake beschrieben.",
    "Welche deutsche Übersetzung erhält die Bedeutung dieser Redewendung?",
    [
     "Ein Stück Kuchen",
     "Ganz einfach",
     "Eine Mahlzeit"
    ],
    1,
    [
     "Die wörtliche Übersetzung verfehlt hier die Redewendung.",
     "Die englische Redewendung bezeichnet etwas sehr Einfaches.",
     "Im gegebenen Kontext wird keine Mahlzeit beschrieben."
    ]
   ]
  ]
 },
 {
  "id": "design-studio-accessible",
  "icon": "🎨",
  "field": "Gestaltung · Barrierefreiheit",
  "title": "Das Plakat für alle",
  "goal": "Lesbarkeit, Hierarchie und redundante visuelle Hinweise prüfen.",
  "stages": [
   [
    "Entwurf",
    "Ort, Datum und Titel eines Plakats sind gleich groß.",
    "Wie verbesserst du die Informationshierarchie des Plakats?",
    [
     "Zufällig platzieren",
     "Titel hervorheben und Angaben gruppieren",
     "Alles kleiner schreiben"
    ],
    1,
    [
     "Zufällige Anordnung erschwert das Auffinden.",
     "Eine klare Hierarchie lenkt den Blick, Gruppierung erleichtert das Lesen.",
     "Kleinere Schrift löst das Hierarchieproblem nicht."
    ]
   ],
   [
    "Wegweiser",
    "Zwei Symbole unterscheiden sich ausschließlich durch Rot und Grün.",
    "Welche zusätzliche Kennzeichnung hilft unabhängig von Farbwahrnehmung?",
    [
     "Beschriftungen und unterschiedliche Symbole",
     "Ähnliche Farben",
     "Beschriftungen entfernen"
    ],
    0,
    [
     "Redundante Signale ermöglichen die Unterscheidung auch ohne Farben.",
     "Weitere ähnliche Farben lösen das Problem nicht.",
     "Beschriftungen tragen zur eindeutigen Interpretation bei."
    ]
   ],
   [
    "Mobilansicht",
    "Auf einem Smartphone überlagert ein langer Titel das Datum.",
    "Welche gezielte Layoutprüfung ist hier sinnvoll?",
    [
     "Nur Desktopansicht",
     "Nur Wortzahl",
     "Flexible Umbrüche in schmalen Ansichten"
    ],
    2,
    [
     "Der Fehler tritt gerade in der schmalen Ansicht auf.",
     "Wortzahl allein sagt nichts über das tatsächliche Layout.",
     "Flexible Darstellung und gezielte Tests decken den Fehler auf."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Quiz markiert richtige Antworten nur mit grünem Rahmen.",
    "Wie wird das Quizfeedback auch ohne Farbsignal verständlich?",
    [
     "Rahmen dünner machen",
     "Text Richtig und Symbol ergänzen",
     "Nur Hintergrund wechseln"
    ],
    1,
    [
     "Die Information bleibt weiterhin von Farbe abhängig.",
     "Text und Symbol vermitteln die Bedeutung unabhängig von Farbe.",
     "Ein anderer Hintergrund kann ebenfalls nur Farbinformation sein."
    ]
   ]
  ]
 },
 {
  "id": "water-lab",
  "icon": "💧",
  "field": "Chemie · Stofftrennung",
  "title": "Das Wasserproben-Labor",
  "goal": "Stofftrennung ausschließlich anhand sicherer Papiermodelle erklären.",
  "stages": [
   [
    "Modellgemisch",
    "Auf Papier sind Wasser, ungelöster Sand und gelöstes Salz dargestellt.",
    "Welches Verfahren trennt im Papiermodell den ungelösten Sand ab?",
    [
     "Filtration",
     "Magnettrennung",
     "Farbumschlag"
    ],
    0,
    [
     "Ein geeigneter Filter hält die Sandkörner zurück.",
     "Sand ist in diesem Modell nicht magnetisch.",
     "Ein Farbumschlag trennt keine Sandkörner ab."
    ]
   ],
   [
    "Gelöstes Salz",
    "Nach der modellierten Filtration bleibt Salz gelöst.",
    "Warum passiert das gelöste Salz einen gewöhnlichen Filter?",
    [
     "Es verschwindet",
     "Gelöste Teilchen gelangen mit der Flüssigkeit hindurch",
     "Der Filter zerstört das Salz"
    ],
    1,
    [
     "Gelöstes Salz bleibt Bestandteil der Lösung.",
     "Gewöhnliche Filter trennen größere ungelöste Teilchen, nicht gelöste Ionen.",
     "Es findet keine solche chemische Zerstörung statt."
    ]
   ],
   [
    "Massenverhältnis",
    "Modell A enthält 5 g Salz und 100 g Wasser; Modell B 10 g Salz und 100 g Wasser.",
    "Welche Modelllösung enthält relativ zum Wasser mehr Salz?",
    [
     "A",
     "Beide gleich",
     "B"
    ],
    2,
    [
     "Fünf Gramm sind bei gleicher Wassermenge weniger als zehn.",
     "Die Massenverhältnisse unterscheiden sich.",
     "Gleiche Wassermenge und mehr Salz bedeuten höheren Salzanteil."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Bild zeigt klares Wasser unbekannter Zusammensetzung nach Filtration.",
    "Was belegt die sichtbare Klarheit über die Trinkbarkeit?",
    [
     "Sichere Trinkbarkeit",
     "Keinen ausreichenden Nachweis",
     "Vollständige Entfernung gelöster Stoffe"
    ],
    1,
    [
     "Viele gelöste Stoffe oder Mikroorganismen sind nicht sichtbar.",
     "Klarheit allein ist kein ausreichender Nachweis der Trinkbarkeit.",
     "Gewöhnliche Filtration entfernt nicht zwingend gelöste Stoffe."
    ]
   ]
  ]
 },
 {
  "id": "budget-cooperative",
  "icon": "📊",
  "field": "Mathematik · Wirtschaft",
  "title": "Der Budgetrat der Bibliothek",
  "goal": "Fixe und variable Kosten in einem fiktiven Budget vergleichen.",
  "stages": [
   [
    "Kostenmodell",
    "Eine Veranstaltung kostet 30 € Raumpauschale plus 5 € Material je Person.",
    "Welcher Term beschreibt die Veranstaltungskosten für n Personen?",
    [
     "30 + 5n",
     "35n",
     "120 − 30n"
    ],
    0,
    [
     "Die Raumpauschale fällt einmal an, Material pro Person.",
     "Dieser Term würde die Pauschale pro Person berechnen.",
     "Dieser Term beschreibt nicht die angegebenen Kosten."
    ]
   ],
   [
    "Budgetgrenze",
    "Für die Veranstaltung stehen 120 € zur Verfügung.",
    "Wie viele Personen sind mit diesem Kostenmodell maximal finanzierbar?",
    [
     "24",
     "18",
     "30"
    ],
    1,
    [
     "24 Personen kosten allein 120 €, ohne Pauschale.",
     "Nach 30 € bleiben 90 €; geteilt durch fünf ergibt 18.",
     "30 Personen überschreiten die Budgetgrenze."
    ]
   ],
   [
    "Angebote",
    "A kostet 20 € plus 4 € je Person; B kostet 50 € pauschal. Zehn Personen kommen.",
    "Welches Angebot kostet bei zehn Personen weniger?",
    [
     "A",
     "Beide gleich",
     "B"
    ],
    2,
    [
     "A kostet 60 €, also mehr als B.",
     "60 Euro und 50 Euro sind nicht gleich.",
     "B kostet 50 €, A dagegen 60 €."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Dieselben Angebote gelten nun für fünf Personen.",
    "Welches Angebot ist bei fünf Personen günstiger?",
    [
     "A",
     "B",
     "Nicht vergleichbar"
    ],
    0,
    [
     "A kostet 40 €, B 50 €; die Menge verändert den Vergleich.",
     "Bei fünf Personen ist B teurer.",
     "Die Kostenangaben erlauben einen reinen Preisvergleich."
    ]
   ]
  ]
 },
 {
  "id": "historian-desk",
  "icon": "🗞️",
  "field": "Geschichte · Quellenkritik",
  "title": "Die Redaktion der Vergangenheit",
  "goal": "Beleg, Interpretation und Repräsentativität an fiktiven Quellen unterscheiden.",
  "stages": [
   [
    "Briefe",
    "Ein fiktiver Brief lobt eine Stadtfeier, ein anderer kritisiert den Lärm.",
    "Was belegen diese beiden Briefe über die Wahrnehmung der Feier?",
    [
     "Alle Einwohner waren begeistert",
     "Mindestens zwei unterschiedliche dokumentierte Perspektiven",
     "Die Feier fand sicher nie statt"
    ],
    1,
    [
     "Zwei Briefe belegen nicht die Meinung aller Einwohner.",
     "Die Dokumente belegen unterschiedliche Perspektiven ihrer Verfasser.",
     "Widersprüchliche Bewertungen beweisen nicht den Ausfall der Feier."
    ]
   ],
   [
    "Zeitabstand",
    "Ein Bericht entstand am Tag der Feier, einer vierzig Jahre später.",
    "Wie vergleichst du den zeitnahen Bericht und die spätere Erinnerung?",
    [
     "Entstehungssituation beider prüfen",
     "Spätere Quelle immer verwerfen",
     "Ältere Quelle immer für wahr halten"
    ],
    0,
    [
     "Beide Quellen haben unterschiedliche Stärken und mögliche Verzerrungen.",
     "Spätere Erinnerungen können nützlich sein, benötigen aber Kontext.",
     "Auch zeitnahe Berichte können einseitig oder fehlerhaft sein."
    ]
   ],
   [
    "Gegenprobe",
    "Ein Brief behauptet, die ganze Stadt habe teilgenommen.",
    "Welche Belege könnten die behauptete breite Teilnahme besser überprüfen?",
    [
     "Unbelegte Wiederholung",
     "Erfundene Zahl",
     "Unabhängige zeitgenössische Aufzeichnungen"
    ],
    2,
    [
     "Eine unbelegte Wiederholung ist kein unabhängiger Nachweis.",
     "Erfundene Zahlen sind keine historischen Belege.",
     "Unabhängige Quellen können die Aussage stützen, einschränken oder widerlegen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die Teilnehmerzahl bleibt nach der Recherche unbekannt.",
    "Welche Formulierung trennt Quellenbehauptung und gesichertes Wissen?",
    [
     "Alle waren dort",
     "Ein Brief behauptet breite Teilnahme; die genaue Zahl ist unbelegt",
     "Die Zahl war null"
    ],
    1,
    [
     "Eine Quellenbehauptung ist nicht automatisch eine Tatsache.",
     "Die Formulierung trennt belegten Quelleninhalt von der offenen Sachfrage.",
     "Unbekannt bedeutet nicht null."
    ]
   ]
  ]
 },
 {
  "id": "data-quality-lab",
  "icon": "🔍",
  "field": "Informatik · Datenqualität",
  "title": "Die rätselhafte Umfrage",
  "goal": "Fehlende Werte, unplausible Eingaben und Stichproben beurteilen.",
  "stages": [
   [
    "Leerer Wert",
    "Eine fiktive Umfrage erfasst Lesezeiten in Minuten. Ein Eintrag ist leer.",
    "Wie kennzeichnest du den leeren Eintrag der Lesezeit?",
    [
     "Als gemessene Null",
     "Als fehlenden Wert",
     "Als größte Zahl"
    ],
    1,
    [
     "Ein fehlender Wert ist nicht dasselbe wie eine gemessene Null.",
     "Die Kennzeichnung trennt Unbekanntes von erhobenen Daten.",
     "Der größte Wert wäre eine willkürliche Ergänzung."
    ]
   ],
   [
    "Unplausibel",
    "Ein Eintrag nennt minus 30 Minuten Lesezeit am Vortag.",
    "Was machst du mit dieser negativen Zeitangabe?",
    [
     "Markieren und Erhebung prüfen",
     "Vorzeichen automatisch entfernen",
     "Ohne Prüfung übernehmen"
    ],
    0,
    [
     "Eine negative Dauer ist hier unplausibel; die Ursache bleibt zu prüfen.",
     "Die automatische Änderung könnte den tatsächlichen Fehler verschleiern.",
     "Die Bedeutung der Variablen schließt negative Dauern aus."
    ]
   ],
   [
    "Stichprobe",
    "Befragt wurde ausschließlich eine freiwillige Lese-AG.",
    "Was begrenzt Rückschlüsse der Lese-AG-Umfrage auf alle Schüler?",
    [
     "Nur die Tabellenlänge",
     "Nur die Schriftgröße",
     "Mögliche Auswahlverzerrung"
    ],
    2,
    [
     "Eine größere selektive Stichprobe behebt Auswahlverzerrung nicht automatisch.",
     "Die Schriftgröße beeinflusst die Repräsentativität nicht.",
     "Teilnehmer einer Lese-AG können sich systematisch von anderen unterscheiden."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Fünf Werte fehlen, zwanzig sind gültig.",
    "Wie berichtest du den Datenumfang der Umfrage transparent?",
    [
     "Fehlende als Null zählen und verschweigen",
     "20 gültige und fünf fehlende Werte nennen",
     "Alle 25 als vollständig gemessen bezeichnen"
    ],
    1,
    [
     "Das würde eine nicht belegte Annahme verschweigen.",
     "Die Angabe beider Zahlen macht den Umfang nachvollziehbar.",
     "Die Datenerhebung war nicht vollständig."
    ]
   ]
  ]
 },
 {
  "id": "ecosystem-garden",
  "icon": "🌱",
  "field": "Biologie · Versuchsplanung",
  "title": "Das Gartenexperiment",
  "goal": "Kontrollierte Vergleiche, Wiederholungen und alternative Erklärungen verstehen.",
  "stages": [
   [
    "Forschungsfrage",
    "Ein Modellversuch untersucht unterschiedliche Beleuchtungsdauer und Pflanzenwachstum.",
    "Welche unabhängige Variable verändert das Gartenexperiment?",
    [
     "Pflanzenart und Boden gleichzeitig",
     "Beleuchtungsdauer",
     "Alle Bedingungen zufällig"
    ],
    1,
    [
     "Mehrere gleichzeitige Änderungen erschweren die Zuordnung.",
     "Die Beleuchtungsdauer ist die untersuchte unabhängige Variable.",
     "Zufälliges Ändern aller Faktoren beantwortet die konkrete Frage nicht."
    ]
   ],
   [
    "Vergleich",
    "Die Lichtdauer unterscheidet sich; Wasser, Pflanzenart und Temperatur bleiben vergleichbar.",
    "Warum bleiben diese anderen Bedingungen im Gartenmodell vergleichbar?",
    [
     "Alternative Erklärungen verringern",
     "Ein bestimmtes Ergebnis garantieren",
     "Jede Messunsicherheit beseitigen"
    ],
    0,
    [
     "Vergleichbare Bedingungen erleichtern die Zuordnung zur untersuchten Variable.",
     "Kontrollierte Bedingungen garantieren kein gewünschtes Resultat.",
     "Messfehler können trotz kontrollierter Bedingungen auftreten."
    ]
   ],
   [
    "Wiederholung",
    "Eine Pflanze pro Gruppe liefert unterschiedliche Höhen.",
    "Warum sind mehrere Pflanzen je Gruppe aussagekräftiger?",
    [
     "Wachstum wird immer gleich",
     "Messungen entfallen",
     "Individuelle Unterschiede lassen sich besser abschätzen"
    ],
    2,
    [
     "Wiederholungen beseitigen biologische Variation nicht.",
     "Wiederholungen erfordern zusätzliche Messungen.",
     "Mehrere Beobachtungen zeigen die Streuung innerhalb einer Gruppe."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein anderes Experiment verändert gleichzeitig Lichtdauer und Wassermenge.",
    "Was lässt sich über den isolierten Lichteffekt aus diesem Vergleich sagen?",
    [
     "Licht ist zweifelsfrei die einzige Ursache",
     "Die Einflüsse lassen sich allein daraus nicht trennen",
     "Wasser hat grundsätzlich keinen Einfluss"
    ],
    1,
    [
     "Die veränderte Wassermenge ist eine alternative Erklärung.",
     "Bei gemeinsam veränderten Faktoren ist ihre Einzelwirkung nicht identifizierbar.",
     "Wasser kann das Pflanzenwachstum beeinflussen."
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
