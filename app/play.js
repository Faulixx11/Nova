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
     "Die ganze Kugel",
     "Ungefähr die Hälfte",
     "Nur der von dir sichtbare Teil"
    ],
    1,
    [
     "Die Rückseite erhält kein direktes Licht.",
     "Eine Lichtquelle beleuchtet die zugewandte Hälfte.",
     "Sichtbarkeit hängt von deiner Blickrichtung ab, Beleuchtung von der Lichtquelle."
    ]
   ],
   [
    "Perspektive",
    "Du gehst um die beleuchtete Kugel herum.",
    "Was verändert sich für dich?",
    [
     "Der sichtbare Anteil der beleuchteten Hälfte",
     "Die Leistung der Lampe",
     "Der Durchmesser der Kugel"
    ],
    0,
    [
     "Die Blickrichtung bestimmt, wie viel der hellen Hälfte sichtbar ist.",
     "Die Lampe bleibt bei diesem Modell unverändert.",
     "Die Kugel bleibt gleich groß."
    ]
   ],
   [
    "Erklärung",
    "Ein Besucher meint, jede Mondphase sei der Erdschatten.",
    "Wie korrigierst du das?",
    [
     "Der Mond erzeugt wechselnd eigenes Licht.",
     "Die Phasen entstehen durch wechselnde Beleuchtungsansicht; Erdschatten verursacht Mondfinsternisse.",
     "Die Sonne verändert täglich ihre Größe."
    ],
    1,
    [
     "Der Mond reflektiert vor allem Sonnenlicht.",
     "Mondphase und Finsternis sind unterschiedliche geometrische Situationen.",
     "Die Sonne muss ihre Größe nicht ändern."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Bei Vollmond ist die erdzugewandte Mondseite fast vollständig hell.",
    "Warum findet nicht jeden Vollmond eine Finsternis statt?",
    [
     "Die Erde wirft nie einen Schatten.",
     "Vollmond tritt nur bei Neumond auf.",
     "Die Mondbahn ist gegen die Erdbahnebene geneigt."
    ],
    2,
    [
     "Die Erde wirft einen Schatten, der bei einer Finsternis relevant ist.",
     "Vollmond und Neumond sind verschiedene Phasen.",
     "Meist verläuft der Mond oberhalb oder unterhalb des Erdschattens."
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
     "Nur freiwillige besonders unzufriedene Personen",
     "Nur Mitglieder der Schülervertretung",
     "Zufällig ausgewählte Personen aus allen Jahrgängen"
    ],
    2,
    [
     "Selbstselektion kann die Ergebnisse systematisch verzerren.",
     "Die Schülervertretung kann andere Erfahrungen als die übrigen Schüler haben.",
     "Die geschichtete Zufallsauswahl verbessert die Abdeckung der Jahrgänge."
    ]
   ],
   [
    "Rücklauf",
    "Von 100 eingeladenen Personen antworten 40.",
    "Was ist die Rücklaufquote?",
    [
     "60 %",
     "40 %",
     "100 %"
    ],
    1,
    [
     "60 Prozent ist der Anteil ohne Antwort.",
     "40 geteilt durch 100 entspricht 40 Prozent.",
     "Nicht alle eingeladenen Personen haben geantwortet."
    ]
   ],
   [
    "Auswertung",
    "30 von 40 Antwortenden sind zufrieden.",
    "Welche Aussage ist direkt durch die Daten gedeckt?",
    [
     "75 % der gesamten Schule sind sicher zufrieden.",
     "30 % der Antwortenden sind zufrieden.",
     "75 % der Antwortenden sind zufrieden."
    ],
    2,
    [
     "Die Übertragung auf die ganze Schule erfordert zusätzliche Annahmen.",
     "Die Prozentzahl bezieht sich auf 40 Antworten, nicht 100 Einladungen.",
     "30 von 40 entspricht 75 Prozent; die Bezugsgruppe ist entscheidend."
    ]
   ],
   [
    "Abschluss · Transfer",
    "In einem Jahrgang antworten besonders wenige Personen.",
    "Wie berichtest du das?",
    [
     "Unsicherheit und unterschiedliche Rückläufe offenlegen",
     "Fehlende Antworten als zufrieden zählen",
     "Den Jahrgang ohne Hinweis entfernen"
    ],
    0,
    [
     "Die unterschiedliche Beteiligung begrenzt die Aussagekraft des Vergleichs.",
     "Fehlende Werte sind keine beobachteten positiven Antworten.",
     "Eine stille Entfernung verändert die Grundgesamtheit."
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
     "Sie verhindert jeden Wärmeaustausch.",
     "Sie verringert die Rate des Wärmeverlustes.",
     "Sie erzeugt selbst dauerhaft Energie."
    ],
    1,
    [
     "Reale Dämmung verhindert Wärmeübertragung nicht vollständig.",
     "Die Temperatur des gedämmten Modells fällt unter gleichen Bedingungen langsamer.",
     "Dämmung ist keine Energiequelle."
    ]
   ],
   [
    "Messung",
    "Beide Modelle sollen verglichen werden.",
    "Welche Startbedingung ist sinnvoll?",
    [
     "Ein Modell in einen anderen Raum stellen",
     "Gleiche Ausgangstemperatur und gleicher Raum",
     "Unterschiedliche Starttemperaturen ohne Korrektur"
    ],
    1,
    [
     "Eine andere Umgebung führt zusätzliche Einflussgrößen ein.",
     "Vergleichbare Bedingungen isolieren die Wirkung der Dämmung.",
     "Unterschiede am Anfang erschweren die Zuordnung."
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
     "Ob Celsius in Minuten umgerechnet werden kann",
     "Der Beitrag von Luftwechsel zusätzlich zur Wärmeleitung",
     "Nur die Farbe des Sensors"
    ],
    1,
    [
     "Temperatur und Zeit sind verschiedene Größen.",
     "Wärmeleitung und Luftaustausch sind getrennte Verlustmechanismen.",
     "Die Sensorfarbe beschreibt den Luftwechsel nicht."
    ]
   ]
  ]
 },
 {
  "id": "water-solution-lab",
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
     "Es ist aus dem Stoffsystem verschwunden.",
     "Nur als sichtbare Körner am Boden",
     "Als verteilte Ionen in der Lösung"
    ],
    2,
    [
     "Lösen beseitigt die Stoffmenge nicht.",
     "Eine homogene Lösung enthält keine sichtbaren Salzkörner.",
     "Bei Natriumchlorid verteilen sich hydratisierte Ionen im Wasser."
    ]
   ],
   [
    "Konzentration",
    "Die 5 g befinden sich in 0,5 L fertiger Lösung.",
    "Wie groß ist die Massenkonzentration?",
    [
     "10 g/L",
     "0,1 g/L",
     "2,5 g/L"
    ],
    0,
    [
     "5 g geteilt durch 0,5 L ergibt 10 g/L.",
     "Die richtige Einheit entsteht durch Masse geteilt durch Volumen.",
     "Masse mal Volumen liefert nicht die Massenkonzentration."
    ]
   ],
   [
    "Trennung",
    "Eine Probe enthält gelöstes Salz und sichtbare Sandkörner.",
    "Was kann ein gewöhnlicher Papierfilter trennen?",
    [
     "Die ausreichend großen Sandpartikel",
     "Salzionen aus der Lösung",
     "Wasser in Wasserstoff und Sauerstoff"
    ],
    0,
    [
     "Suspensionspartikel können im Filter zurückbleiben.",
     "Gelöste Ionen passieren üblicherweise einen solchen Filter.",
     "Filtration trennt keine chemischen Elemente aus Wasser."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Zwei klare Proben sehen gleich aus, enthalten aber verschieden viel gelöstes Salz.",
    "Welche Aussage trifft zu?",
    [
     "Klare Flüssigkeiten sind stets reines Wasser.",
     "Klarheit allein beweist gleiche Zusammensetzung nicht.",
     "Gleiche Farbe beweist gleiche Konzentration."
    ],
    1,
    [
     "Auch Lösungen vieler Stoffe sind durchsichtig.",
     "Optische Beobachtung allein reicht für die Bestimmung gelöster Stoffe nicht.",
     "Farblose Lösungen können verschiedene Konzentrationen haben."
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
     "Ein RNA-Transkript",
     "Ein vollständiger neuer Zellkern",
     "Ein fertiges Protein unmittelbar aus DNA"
    ],
    0,
    [
     "Die RNA wird anhand der DNA-Vorlage synthetisiert.",
     "Transkription kopiert einen Informationsabschnitt.",
     "Die Proteinherstellung benötigt einen weiteren Übersetzungsschritt."
    ]
   ],
   [
    "Übersetzung",
    "Ein Ribosom liest eine reife Boten-RNA.",
    "Welche Bausteine werden bei der Translation verknüpft?",
    [
     "Fettsäuren als notwendige Proteinbausteine",
     "Aminosäuren",
     "DNA-Doppelstränge"
    ],
    1,
    [
     "Fettsäuren sind keine normalen Proteinbausteine.",
     "Aminosäuren bilden die Polypeptidkette.",
     "DNA wird bei der Translation nicht als Produkt verknüpft."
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
     "Das Museum ist seit neun Jahren geöffnet.",
     "Das Museum öffnet um neun.",
     "Das Museum schließt um neun."
    ],
    1,
    [
     "At nine bezeichnet hier eine Uhrzeit.",
     "Das Simple Present beschreibt hier einen Öffnungszeitpunkt.",
     "Opens bedeutet öffnet, nicht schließt."
    ]
   ],
   [
    "Rückblick",
    "Im Reisebericht steht: We visited the gallery yesterday.",
    "Welche Zeitform ist das?",
    [
     "Future mit will",
     "Simple Past",
     "Present Progressive"
    ],
    1,
    [
     "Es steht kein will im Satz.",
     "Visited und yesterday markieren einen abgeschlossenen vergangenen Vorgang.",
     "Die Form be visiting fehlt."
    ]
   ],
   [
    "Bitte",
    "Du brauchst einen Stadtplan am Informationsschalter.",
    "Welche höfliche Frage ist idiomatisch?",
    [
     "Where yesterday a map?",
     "I am a map, please.",
     "Could I have a map, please?"
    ],
    2,
    [
     "Die dritte Wortfolge bildet keine sinnvolle Frage.",
     "I am beschreibt, was jemand ist.",
     "Could I have bittet höflich um etwas."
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
     "Nicht definiert",
     "Wahr",
     "Falsch"
    ],
    2,
    [
     "Boolesche Operatoren sind hier vollständig definiert.",
     "Eine wahre Eingabe allein reicht nicht aus.",
     "Mindestens eine falsche Eingabe macht AND falsch."
    ]
   ],
   [
    "Alternative",
    "Ein Hinweis soll erscheinen, wenn mindestens einer der Sensorwerte wahr ist.",
    "Welche Bedingung passt?",
    [
     "A OR B",
     "A AND B",
     "NOT (A OR B)"
    ],
    0,
    [
     "Das inklusive OR umfasst auch zwei wahre Eingaben.",
     "AND verlangt beide Eingaben.",
     "Die Negation von OR ist nur bei beiden falschen Eingaben wahr."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du willst eine Regel mit zwei booleschen Eingaben vollständig testen.",
    "Wie viele verschiedene Eingabekombinationen gibt es?",
    [
     "Acht",
     "Vier",
     "Zwei"
    ],
    1,
    [
     "Acht Kombinationen wären für drei binäre Eingaben passend.",
     "Zwei unabhängige binäre Eingaben ergeben 2² Kombinationen.",
     "Zwei Kombinationen decken nicht die gesamte Wahrheitstabelle."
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
     "23",
     "13",
     "33"
    ],
    0,
    [
     "1871 − 1848 ergibt 23 Jahre.",
     "1871 minus 1848 ist nicht 13.",
     "Die Differenz beträgt weniger als drei Jahrzehnte."
    ]
   ],
   [
    "Quelle",
    "Eine rückblickende Erinnerung von 1970 schildert ein Ereignis aus 1919.",
    "Was ist bei der Datierung wichtig?",
    [
     "Rückblicke sind grundsätzlich wertlos.",
     "Ereigniszeit und Entstehungszeit unterscheiden.",
     "Die Quelle ist automatisch 1919 entstanden."
    ],
    1,
    [
     "Rückblicke können wertvoll sein, müssen aber kontextualisiert werden.",
     "Entstehungszeit und berichtete Zeit erfüllen verschiedene Funktionen.",
     "Die Erinnerung wurde erst 1970 aufgezeichnet."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Ereignis A liegt zeitlich vor B.",
    "Welche Schlussfolgerung ist allein daraus zulässig?",
    [
     "B hat immer dieselbe Ursache wie A.",
     "A hat B definitiv verursacht.",
     "A geht B zeitlich voraus; die Kausalität bleibt zu prüfen."
    ],
    2,
    [
     "Eine Reihenfolge beweist keine gemeinsame Ursache.",
     "Zeitliche Reihenfolge allein belegt keine Ursache.",
     "Für Kausalität sind weitere Belege und Mechanismen nötig."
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
     "120 Euro",
     "100 Euro",
     "40 Euro"
    ],
    1,
    [
     "Die Fixkosten betragen 60 Euro; hinzu kommen 40 Euro.",
     "60 + 2 mal 20 ergibt 100 Euro.",
     "40 Euro sind nur die variablen Kosten."
    ]
   ],
   [
    "Erlös",
    "Der Verkaufspreis beträgt 5 Euro pro Stück; jedes Stück wird verkauft.",
    "Wie viel trägt ein zusätzliches Stück nach variablen Kosten zur Fixkostendeckung bei?",
    [
     "7 Euro",
     "5 Euro",
     "3 Euro"
    ],
    2,
    [
     "Variable Kosten werden abgezogen und nicht addiert.",
     "Der Erlös allein ignoriert die variablen Kosten.",
     "5 minus 2 ergibt einen Stückdeckungsbeitrag von 3 Euro."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Alle Annahmen bleiben gleich.",
    "Bei welcher verkauften Stückzahl sind Erlös und Gesamtkosten gleich?",
    [
     "20",
     "12",
     "30"
    ],
    0,
    [
     "60 geteilt durch 3 ergibt 20 Stück.",
     "12 Stück decken bei 3 Euro Beitrag nur 36 Euro Fixkosten.",
     "30 Stück ergeben bereits einen positiven Überschuss."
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
     "Die Bibliothek sollte länger öffnen, weil sie länger öffnen sollte.",
     "Die Bibliothek hat ein Dach.",
     "Viele Lernende können sie erst am späten Nachmittag nutzen."
    ],
    2,
    [
     "Die Begründung wiederholt die These zirkulär.",
     "Die Dachinformation stützt die Öffnungsforderung nicht ohne weitere Verbindung.",
     "Der Grund stellt einen Bezug zum Zugang der Lernenden her."
    ]
   ],
   [
    "Einwand",
    "Längere Öffnung erfordert zusätzliches Personal.",
    "Welche Reaktion nimmt den Einwand ernst?",
    [
     "Die Person, die den Einwand nennt, abwerten.",
     "Personal spielt niemals eine Rolle.",
     "Kosten und Nutzen verschiedener Öffnungszeiten vergleichen."
    ],
    2,
    [
     "Ein Angriff auf die Person beantwortet das Argument nicht.",
     "Die Ressourcenfrage ist für die Umsetzung relevant.",
     "Der Vergleich macht den Zielkonflikt überprüfbar."
    ]
   ],
   [
    "Beleg",
    "Eine Umfrage zeigt, dass viele Teilnehmer längere Öffnung wünschen.",
    "Was stützt der Befund unmittelbar?",
    [
     "Unter den Befragten besteht entsprechendes Interesse.",
     "Die Kosten sind garantiert null.",
     "Jede einzelne Person befürwortet die Änderung."
    ],
    0,
    [
     "Die Reichweite des Belegs entspricht zunächst der befragten Gruppe.",
     "Eine Präferenzumfrage misst keine Personalkosten.",
     "Die Aussage über viele gilt nicht automatisch für alle."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine neue Regel erlaubt zwei zusätzliche Stunden an einem Wochentag.",
    "Wie lässt sich der Vorschlag fair bewerten?",
    [
     "Erfolg einfach voraussetzen.",
     "Jede Änderung wegen eines möglichen Einwands ausschließen.",
     "Vorab Kriterien festlegen und tatsächliche Nutzung sowie Aufwand prüfen."
    ],
    2,
    [
     "Eine Annahme ersetzt keine Auswertung.",
     "Ein Einwand kann auch durch eine begrenzte Alternative berücksichtigt werden.",
     "Vorab festgelegte Kriterien verbinden Ziele, Daten und Umsetzung."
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
     "Die Pixelanzahl",
     "Das Papierformat",
     "Der Farbton"
    ],
    2,
    [
     "Die Anzahl der Pixel bestimmt nicht allein den Farbton.",
     "Das Format erklärt die unterschiedlichen Farben nicht.",
     "Blau und Orange sind verschiedene Farbtöne."
    ]
   ],
   [
    "Lesbarkeit",
    "Eine Infotafel hat sehr ähnlichen Text- und Hintergrundhelligkeitswert.",
    "Welche Änderung kann die Lesbarkeit verbessern?",
    [
     "Nur den Dateinamen ändern",
     "Deutlicheren Helligkeitskontrast herstellen",
     "Textgröße halbieren"
    ],
    1,
    [
     "Der Dateiname beeinflusst die visuelle Darstellung nicht.",
     "Helligkeitsunterschiede helfen, Schrift und Hintergrund zu trennen.",
     "Kleinerer Text kann die Lesbarkeit weiter reduzieren."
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
     "Darstellung, Lichtbedingungen und Kontrast auf mehreren Geräten",
     "Ob alle Bildschirme dieselbe Größe haben",
     "Nur der Dateiname"
    ],
    0,
    [
     "Geräteeigenschaften und Umgebung können die wahrgenommene Darstellung beeinflussen.",
     "Die Bildschirmgröße allein erfasst keine Farbabweichungen.",
     "Der Name sagt nichts über Farbwiedergabe aus."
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
     "Nur über C selbst",
     "Über B",
     "Gar nicht"
    ],
    1,
    [
     "C ist das Ziel, nicht der notwendige Zwischenpunkt.",
     "A–B–C ist ein Weg mit zwei Kanten.",
     "Die zwei vorhandenen Kanten bilden einen Weg."
    ]
   ],
   [
    "Gewichte",
    "A–B dauert 4 Minuten, B–C 7 Minuten.",
    "Wie lang dauert der Weg ohne Wartezeit?",
    [
     "28 Minuten",
     "3 Minuten",
     "11 Minuten"
    ],
    2,
    [
     "Multiplikation beschreibt nicht die Gesamtzeit eines Weges.",
     "Die Differenz der Gewichte ist nicht die Wegdauer.",
     "Die Kantengewichte werden entlang des Weges addiert."
    ]
   ],
   [
    "Alternative",
    "Eine direkte Verbindung A–C benötigt 15 Minuten.",
    "Welche Verbindung ist unter den Annahmen schneller?",
    [
     "Beide sind gleich schnell.",
     "Die direkte, weil sie nur eine Kante hat.",
     "Die Verbindung über B mit 11 Minuten."
    ],
    2,
    [
     "Die beiden Wegzeiten unterscheiden sich um vier Minuten.",
     "Weniger Kanten bedeuten bei unterschiedlichen Gewichten nicht weniger Zeit.",
     "11 Minuten sind kürzer als 15 Minuten."
    ]
   ],
   [
    "Abschluss · Transfer",
    "An B entstehen zusätzlich 6 Minuten Wartezeit.",
    "Welche Wahl ist nun schneller?",
    [
     "Direkt A–C mit 15 statt 17 Minuten",
     "Immer noch über B mit 11 Minuten",
     "Beide dauern 15 Minuten."
    ],
    0,
    [
     "Mit der zusätzlichen Wartezeit ist der direkte Weg kürzer.",
     "Die Wartezeit muss zur ursprünglichen Wegdauer addiert werden.",
     "Über B entstehen 11 + 6 = 17 Minuten."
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
     "Nur der höchste einzelne Messwert",
     "Standort, Zeitraum und Messbedingungen"
    ],
    1,
    [
     "Ein Extremwert repräsentiert keinen vollständigen Temperaturvergleich.",
     "Die Höhenlage und Messpraxis beeinflussen den Vergleich."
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
     "3x + 2 = 11",
     "2x + 3 = 11"
    ],
    1,
    [
     "Anzahl der Hefte und Stiftpreis sind vertauscht.",
     "Zwei Hefte kosten 2x; hinzu kommt der feste Stiftpreis."
    ]
   ],
   [
    "Umformung",
    "Du ziehst auf beiden Seiten der Gleichung 3 ab.",
    "Welche Gleichung entsteht dabei?",
    [
     "2x = 8",
     "x = 8"
    ],
    0,
    [
     "Elf minus drei ergibt acht; der Faktor bleibt erhalten.",
     "Der Faktor zwei verschwindet erst durch Division."
    ]
   ],
   [
    "Probe",
    "Ein Heft kostet nach der Rechnung 4 Euro.",
    "Welche Rechnung prüft die ursprüngliche Kaufbedingung?",
    [
     "4 + 3 = 7",
     "2 · 4 + 3 = 11"
    ],
    1,
    [
     "Hier fehlt das zweite gleich teure Heft.",
     "Die eingesetzte Lösung erfüllt die Ausgangsgleichung."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Drei Hefte und derselbe Stift kosten 18 Euro.",
    "Welcher neue Heftpreis folgt aus diesen Angaben?",
    [
     "5 Euro",
     "6 Euro"
    ],
    0,
    [
     "Nach Abzug des Stiftpreises bleiben fünfzehn Euro für drei Hefte.",
     "Achtzehn geteilt durch drei berücksichtigt den Stift nicht."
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
     "100 Meter",
     "10 Meter"
    ],
    0,
    [
     "Die Maßstabszahl gibt das Verhältnis gleichartiger Längeneinheiten an.",
     "Zehntausend Zentimeter entsprechen hundert Metern."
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
     "Der Maßstab gilt nur für gerade Wege.",
     "Der tatsächliche Weg kann länger sein."
    ],
    1,
    [
     "Ein Kartenmaßstab gilt auch für gekrümmte Strecken, die entsprechend gemessen werden.",
     "Kurven und Hindernisse beeinflussen die Länge der Route."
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
     "Quinte",
     "Oktave"
    ],
    1,
    [
     "Eine reine Quinte besitzt das Verhältnis drei zu zwei.",
     "Das Frequenzverhältnis einer Oktave beträgt zwei zu eins."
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
     "Nur die Grundfrequenz",
     "Obertonspektrum und zeitlicher Verlauf"
    ],
    1,
    [
     "Sie ist gleich und reicht daher nicht zur Erklärung aus.",
     "Spektrum und Einschwingvorgang prägen den Klangcharakter."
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
     "Buch-ID als Fremdschlüssel",
     "Anzahl aller Bücher"
    ],
    0,
    [
     "Der Fremdschlüssel verweist auf den zugehörigen Primärschlüssel.",
     "Eine Gesamtzahl identifiziert kein bestimmtes Buch."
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
     "Aller im Präsens plus Infinitiv",
     "Avoir plus Partizip"
    ],
    0,
    [
     "Je vais prendre ist ein futur proche.",
     "Diese Konstruktion bildet häufig das passé composé."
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
     "Die richtige Lösung mit Erklärung vergleichen",
     "Die falsche Antwort als richtig bestätigen"
    ],
    0,
    [
     "Korrigierendes Feedback macht Fehlvorstellungen sichtbar.",
     "Falsches Feedback kann einen Irrtum verstärken."
    ]
   ],
   [
    "Messung",
    "Du willst langfristiges Behalten vergleichen.",
    "Welcher zusätzliche Messzeitpunkt ist dafür relevant?",
    [
     "Nur unmittelbar vor dem Lernen",
     "Ein Test nach einer Verzögerung"
    ],
    1,
    [
     "Vorwissen misst nicht den späteren Lernzuwachs.",
     "Der verzögerte Test erfasst längerfristige Abrufleistung."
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
     "Kraft",
     "Dateigröße"
    ],
    0,
    [
     "Mechanische Lasten werden unter anderem durch Kräfte beschrieben.",
     "Die Dateigröße ist keine mechanische Größe."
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
     "Nährstoffe sind grundsätzlich bedeutungslos.",
     "Nährstoffe können limitierend sein."
    ],
    1,
    [
     "Der beobachtete Unterschied spricht gegen die pauschale Behauptung.",
     "Wenn Nährstoffe limitieren, kann mehr Angebot Wachstum ermöglichen."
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
     "Beide Teiche besitzen Wasser.",
     "Zwei Einflussgrößen verändern sich gleichzeitig."
    ],
    1,
    [
     "Gemeinsame Eigenschaften sind nicht das zentrale Problem des Vergleichs.",
     "Ohne weitere Tests lassen sich die Wirkungen nicht trennen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein dritter Modelllauf hält die Temperatur konstant und variiert Nährstoffe.",
    "Welchen Effekt isoliert der neue Modelllauf besser?",
    [
     "Den Nährstoffeffekt bei gleicher Temperatur",
     "Nur den Einfluss der Temperatur"
    ],
    0,
    [
     "Die kontrollierte Variation reduziert eine wichtige Störgröße.",
     "Die Temperatur wird hier gerade nicht verändert."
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
     "Ja, es sind zwei Webseiten.",
     "Nein, beide beruhen auf derselben Erhebung."
    ],
    1,
    [
     "Unabhängigkeit hängt von der zugrunde liegenden Quelle ab.",
     "Mehrfaches Zitieren schafft keine unabhängige Datengrundlage."
    ]
   ],
   [
    "Überarbeitung",
    "Du willst die Parkmeldung präziser formulieren.",
    "Welche Überschrift begrenzt die Aussage auf ihre tatsächliche Bezugsgruppe?",
    [
     "Befragte Parkbesucher äußern sich positiv.",
     "Die Stadt ist ausnahmslos dafür."
    ],
    0,
    [
     "Die Aussage benennt die tatsächlich Befragten.",
     "Die Grundgesamtheit wurde nicht ausreichend untersucht."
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
     "96 cm²",
     "64 cm²"
    ],
    0,
    [
     "Sechs mal vier zum Quadrat ergibt sechsundneunzig Quadratzentimeter.",
     "Vierundsechzig Kubikzentimeter beschreibt das Volumen."
    ]
   ],
   [
    "Skalierung",
    "Alle Kanten werden verdoppelt.",
    "Mit welchem Faktor wächst dadurch das Würfelvolumen?",
    [
     "4",
     "8"
    ],
    1,
    [
     "Vier ist der Faktor für die Oberfläche, nicht das Volumen.",
     "Zwei hoch drei entspricht der Vergrößerung in drei Raumrichtungen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine Verpackung soll doppeltes Volumen erhalten, ihre Form aber behalten.",
    "Welcher lineare Skalierungsfaktor verdoppelt das Volumen?",
    [
     "Kubikwurzel aus 2",
     "2"
    ],
    0,
    [
     "Der Faktor k muss die Gleichung k³ = 2 erfüllen.",
     "Der Kantenfaktor zwei würde das Volumen verachtfachen."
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
     "Herstellung und Nutzung nach gleichen Bilanzgrenzen",
     "Nur die Herstellung"
    ],
    0,
    [
     "Die Nutzungsenergie kann die Gesamtbilanz wesentlich verändern.",
     "Das lässt die zusätzliche Energie während der Nutzung aus."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Die Lebensdauer ist unbekannt.",
    "Wie lässt sich diese Unsicherheit in der Produktbilanz darstellen?",
    [
     "Eine beliebige Lebensdauer als sichere Tatsache angeben",
     "Mehrere plausible Lebensdauerannahmen vergleichen"
    ],
    1,
    [
     "Eine ungeprüfte Annahme ist keine gesicherte Beobachtung.",
     "Eine Sensitivitätsanalyse zeigt die Abhängigkeit von der Annahme."
    ]
   ]
  ]
 },
 {
  "id": "civic-budget",
  "field": "Politische Bildung",
  "icon": "🏛️",
  "title": "Der fiktive Jugendrat",
  "goal": "Zuständigkeiten, Zielkonflikte und transparente Entscheidungen unterscheiden.",
  "stages": [
   [
    "Antrag",
    "Ein Jugendrat kann über ein fiktives Projektbudget von 1.000 Euro beraten.",
    "Was sollte vor einem Projektbeschluss geklärt werden?",
    [
     "Nur welches Projekt den schönsten Namen hat",
     "Zuständigkeit, Budget und Entscheidungskriterien"
    ],
    1,
    [
     "Ein Name beschreibt weder Nutzen noch Kosten.",
     "Die Entscheidung braucht einen klaren Rahmen und vergleichbare Kriterien."
    ]
   ],
   [
    "Priorisierung",
    "Projekt A kostet 600 Euro, Projekt B 500 Euro. Beide sind nicht teilbar.",
    "Kann der Rat beide aus dem Budget finanzieren?",
    [
     "Nein, zusammen kosten sie 1.100 Euro.",
     "Ja, jedes einzelne Projekt ist günstiger als 1.000 Euro."
    ],
    0,
    [
     "Das verfügbare Budget würde um 100 Euro überschritten.",
     "Die gemeinsame Finanzierung hängt von der Summe ab."
    ]
   ],
   [
    "Beratung",
    "Zwei Gruppen gewichten Zugänglichkeit und Reichweite unterschiedlich.",
    "Wie kann der Rat den Zielkonflikt transparent machen?",
    [
     "Eine unterschiedliche Gewichtung als Rechenfehler behandeln",
     "Kriterien, Gewichtung und Begründung offenlegen"
    ],
    1,
    [
     "Die Wahl der Kriterien und ihrer Bedeutung enthält Wertentscheidungen.",
     "So können die Beteiligten die Entscheidung nachvollziehen und diskutieren."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Nach der Entscheidung liegen neue Informationen zu einem Projekt vor.",
    "Wie kann ein vorher festgelegtes Überprüfungsverfahren helfen?",
    [
     "Neue Belege anhand derselben Kriterien bewerten",
     "Neue Daten unabhängig von ihrer Relevanz ignorieren"
    ],
    0,
    [
     "Transparente Kriterien erlauben nachvollziehbare Korrekturen.",
     "Entscheidungen können durch wesentlich veränderte Tatsachen überprüfungsbedürftig werden."
    ]
   ]
  ]
 },
 {
  "id": "contract-model",
  "field": "Rechtskunde · Grundbegriffe",
  "icon": "⚖️",
  "title": "Der fiktive Büchertausch",
  "goal": "Tatsachen, Normen und rechtliche Schlussfolgerungen in einem abstrakten Beispiel trennen.",
  "stages": [
   [
    "Sachverhalt",
    "In einem erfundenen Regelsystem gilt: Wer ein Buch ausleiht, muss es am vereinbarten Tag zurückgeben. Mia vereinbart Freitag.",
    "Was ist im Beispiel eine Tatsache?",
    [
     "Mia vereinbart Freitag als Rückgabetag.",
     "Alle Ausleihenden sind zur Rückgabe verpflichtet."
    ],
    0,
    [
     "Die Vereinbarung ist Teil des beschriebenen Sachverhalts.",
     "Das ist die abstrakte Regel, nicht die einzelne Tatsache."
    ]
   ],
   [
    "Norm",
    "Die Modellregel verlangt Rückgabe am vereinbarten Tag.",
    "Was beschreibt diese Regel?",
    [
     "Eine allgemeine Anforderung an Ausleihende",
     "Einen Bericht über Mias tatsächliches Verhalten"
    ],
    0,
    [
     "Die Regel legt fest, was bei einer Ausleihe geschehen soll.",
     "Die Regel sagt nicht, wann Mia das Buch tatsächlich zurückgibt."
    ]
   ],
   [
    "Anwendung",
    "Mia gibt das Buch am Samstag zurück; eine Ausnahme ist im Modell nicht vorgesehen.",
    "Wie ist der Fall nach der Modellregel einzuordnen?",
    [
     "Es liegt zwingend ein tatsächlicher Straftatbestand vor.",
     "Die vereinbarte Frist wurde überschritten."
    ],
    1,
    [
     "Die fiktive Rückgaberegel trifft keine solche strafrechtliche Aussage.",
     "Samstag liegt nach dem vereinbarten Freitag."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine zweite Modellregel erlaubt ausdrücklich eine vereinbarte Fristverlängerung.",
    "Was muss für den neuen Fall zusätzlich geklärt werden?",
    [
     "Ob das Buch einen blauen Einband hat",
     "Ob eine wirksame Verlängerung nach den Modellregeln vereinbart wurde"
    ],
    1,
    [
     "Die Farbe ist nach den beschriebenen Regeln unerheblich.",
     "Die Ausnahme kann die anzuwendende Frist verändern."
    ]
   ]
  ]
 },
 {
  "id": "data-distribution",
  "field": "Statistik · Lageparameter",
  "icon": "📈",
  "title": "Das Wartezeitenlabor",
  "goal": "Mittelwert und Median in kleinen Datenreihen interpretieren.",
  "stages": [
   [
    "Daten",
    "Fünf fiktive Wartezeiten sind 2, 3, 3, 4 und 18 Minuten.",
    "Welcher Wert ist der Median der fünf Zeiten?",
    [
     "3 Minuten",
     "6 Minuten"
    ],
    0,
    [
     "Der mittlere Wert der sortierten Reihe ist die dritte Beobachtung.",
     "Sechs Minuten ist hier das arithmetische Mittel."
    ]
   ],
   [
    "Mittelwert",
    "Die Summe der fünf Werte beträgt 30 Minuten.",
    "Welches arithmetische Mittel ergibt die Wartezeitreihe?",
    [
     "3 Minuten",
     "6 Minuten"
    ],
    1,
    [
     "Das ist der Median, nicht die Summe geteilt durch fünf.",
     "Dreißig geteilt durch fünf ergibt sechs Minuten."
    ]
   ],
   [
    "Ausreißer",
    "Der größte Wert wird von 18 auf 38 Minuten geändert.",
    "Was geschieht mit dem Median dieser Reihe?",
    [
     "Er wächst um 20 Minuten.",
     "Er bleibt bei 3 Minuten."
    ],
    1,
    [
     "Der Median übernimmt nicht einfach die Änderung eines Extremwerts.",
     "Die mittlere Position in der sortierten Reihe verändert sich nicht."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du möchtest typische Wartezeit und seltene lange Wartezeit gemeinsam sichtbar machen.",
    "Welche Darstellung liefert mehr Information?",
    [
     "Median, Mittelwert und Verteilung der Beobachtungen",
     "Nur ein Mittelwert ohne weitere Angaben"
    ],
    0,
    [
     "Diese Kombination zeigt typische Werte und ungewöhnlich lange Wartezeiten.",
     "Ein einzelner Lageparameter verdeckt die Verteilung."
    ]
   ]
  ]
 },
 {
  "id": "search-sort",
  "field": "Informatik · Algorithmen",
  "icon": "🔎",
  "title": "Die Nummernkartei",
  "goal": "Lineare und binäre Suche an einer sortierten Liste vergleichen.",
  "stages": [
   [
    "Kartei",
    "Die Liste enthält 2, 5, 8, 12, 17, 21, 29.",
    "Welche Voraussetzung erfüllt sie für eine klassische binäre Suche?",
    [
     "Die Zahlen sind aufsteigend sortiert.",
     "Alle Zahlen besitzen dieselbe Stellenzahl."
    ],
    0,
    [
     "Die Sortierung erlaubt es, nach einem Vergleich eine Hälfte auszuschließen.",
     "Binäre Suche benötigt keine einheitliche Stellenzahl."
    ]
   ],
   [
    "Erster Schritt",
    "Der gesuchte Wert ist 21; zuerst wird der mittlere Wert 12 geprüft.",
    "Welche Hälfte enthält den gesuchten Wert?",
    [
     "Die linke Hälfte mit kleineren Zahlen",
     "Die rechte Hälfte mit größeren Zahlen"
    ],
    1,
    [
     "Ein Wert größer als zwölf liegt nicht in dieser Hälfte.",
     "Die Ordnung erlaubt das Ausschließen der kleineren Werte."
    ]
   ],
   [
    "Zweiter Schritt",
    "Die rechte Hälfte enthält 17, 21, 29.",
    "Was ergibt der Vergleich mit ihrem mittleren Wert?",
    [
     "Der Wert wurde gefunden.",
     "Die gesamte Liste muss neu sortiert werden."
    ],
    0,
    [
     "Der mittlere Wert stimmt mit dem Suchziel überein.",
     "Die vorhandene Sortierung reicht bereits für den Treffer aus."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine andere Kartei ist nicht sortiert und soll nur einmal durchsucht werden.",
    "Welche Strategie benötigt keine vorausgehende Sortierung?",
    [
     "Unveränderte binäre Suche",
     "Lineare Suche"
    ],
    1,
    [
     "Ohne Ordnung lässt sich keine Hälfte zuverlässig ausschließen.",
     "Ein sequentieller Vergleich kann unsortierte Einträge prüfen."
    ]
   ]
  ]
 },
 {
  "id": "energy-balance",
  "field": "Physik · Energie",
  "icon": "⚡",
  "title": "Das virtuelle Energiekonto",
  "goal": "Energieformen, Umwandlungen und Wirkungsgrad bilanzieren.",
  "stages": [
   [
    "Modell",
    "Ein virtuelles Gerät nimmt 100 J Energie auf und gibt 70 J in der gewünschten Form ab.",
    "Wie groß ist sein Wirkungsgrad im betrachteten Betrieb?",
    [
     "30 Prozent",
     "70 Prozent"
    ],
    1,
    [
     "Das ist der Anteil, der nicht in der gewünschten Form abgegeben wird.",
     "Siebzig Joule geteilt durch hundert Joule ergibt 0,7."
    ]
   ],
   [
    "Bilanz",
    "Die übrigen 30 J werden als Wärme an die Umgebung übertragen.",
    "Was geschieht mit dieser Energie?",
    [
     "Sie wurde im Gerät vernichtet.",
     "Sie erscheint als andere Energieabgabe in der Bilanz."
    ],
    1,
    [
     "Die Energiebilanz berücksichtigt auch nicht gewünschte Energieformen.",
     "Energie verschwindet nicht, wenn sie in einer anderen Form abgegeben wird."
    ]
   ],
   [
    "Vergleich",
    "Ein zweites Modell erhält 200 J und gibt 150 J in gewünschter Form ab.",
    "Welches Modell nutzt den größeren Anteil der Eingangsenergie?",
    [
     "Das erste mit 70 Prozent",
     "Das zweite mit 75 Prozent"
    ],
    1,
    [
     "Das zweite erreicht 150 geteilt durch 200, also 75 Prozent.",
     "Sein Verhältnis gewünschter Ausgabe zu Eingang ist größer."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du vergleichst Geräte mit unterschiedlicher gewünschter Funktion.",
    "Was ist vor einem Wirkungsgradvergleich zu definieren?",
    [
     "Welche Energieausgabe als nützlich gilt und welche Systemgrenze verwendet wird",
     "Nur die Farbe der Geräte"
    ],
    0,
    [
     "Die Definition des Nutzens beeinflusst den berechneten Wirkungsgrad.",
     "Die Farbe definiert weder Nutzen noch Bilanzgrenze."
    ]
   ]
  ]
 },
 {
  "id": "plant-window",
  "field": "Biologie · Pflanzenphysiologie",
  "icon": "🌱",
  "title": "Das Gewächshausmodell",
  "goal": "Fotosynthese, Zellatmung und limitierende Faktoren verstehen.",
  "stages": [
   [
    "Licht",
    "In einem Modell erhalten zwei Pflanzen dieselbe Wassermenge, aber unterschiedlich viel Licht.",
    "Welche Funktion erfüllt Licht bei der Fotosynthese?",
    [
     "Es liefert direkt alle Kohlenstoffatome.",
     "Es liefert Energie für die lichtabhängigen Prozesse."
    ],
    1,
    [
     "Kohlenstoff für Zucker stammt hauptsächlich aus aufgenommenem Kohlenstoffdioxid.",
     "Lichtenergie ermöglicht die Umwandlung in chemisch gebundene Energie."
    ]
   ],
   [
    "Kohlenstoff",
    "Die Pflanzen nehmen Kohlenstoffdioxid aus der Umgebung auf.",
    "Wofür wird der Kohlenstoff im Grundmodell verwendet?",
    [
     "Zum Aufbau organischer Verbindungen",
     "Nur für die Bildung von Sauerstoffgas"
    ],
    0,
    [
     "Fixierter Kohlenstoff kann in Zucker und weiteren organischen Stoffen gespeichert werden.",
     "Das Kohlenstoffatom ist kein Bestandteil eines Sauerstoffmoleküls."
    ]
   ],
   [
    "Dunkelheit",
    "Ein Modelllauf betrachtet die Pflanze bei Dunkelheit.",
    "Welche Aussage über ihre Zellatmung ist richtig?",
    [
     "Zellatmung findet grundsätzlich nur bei direkter Sonneneinstrahlung statt.",
     "Sie kann auch bei Dunkelheit weiter stattfinden."
    ],
    1,
    [
     "Das verwechselt Zellatmung mit lichtabhängigen Prozessen der Fotosynthese.",
     "Zellatmung benötigt nicht unmittelbar Licht."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Mehr Licht steigert die Fotosyntheserate im Modell nicht weiter.",
    "Welche zusätzliche Hypothese ist plausibel?",
    [
     "Ein anderer Faktor wie CO₂-Angebot kann limitieren.",
     "Licht hat bei Fotosynthese niemals eine Funktion."
    ],
    0,
    [
     "Mehrere Faktoren können die erreichbare Fotosyntheserate begrenzen.",
     "Der Befund betrifft einen bestimmten Bereich der Bedingungen."
    ]
   ]
  ]
 },
 {
  "id": "grammar-editor",
  "field": "Deutsch · Textanalyse",
  "icon": "📝",
  "title": "Die Textredaktion",
  "goal": "Aussage, Begründung und sprachliche Wirkung untersuchen.",
  "stages": [
   [
    "Text",
    "Ein Entwurf beginnt: Die Schulbibliothek braucht einen ruhigen Arbeitsbereich.",
    "Welche Funktion erfüllt dieser Satz im argumentativen Text?",
    [
     "Eine These oder Forderung",
     "Ein konkreter empirischer Nachweis"
    ],
    0,
    [
     "Der Satz formuliert den Standpunkt, der begründet werden soll.",
     "Der Satz enthält keine Daten oder Beobachtung als Beleg."
    ]
   ],
   [
    "Begründung",
    "Die nächste Zeile lautet: Viele Lernende arbeiten dort an längeren Texten.",
    "Welche Beziehung kann sie zur These herstellen?",
    [
     "Sie beweist automatisch alle Behauptungen des Textes.",
     "Sie liefert einen möglichen Grund für konzentriertes Arbeiten."
    ],
    1,
    [
     "Eine einzelne Begründung belegt nicht jeden weiteren Satz.",
     "Der genannte Bedarf kann die Forderung nach Ruhe stützen."
    ]
   ],
   [
    "Sprache",
    "Der Autor schreibt: Die Bibliothek ist ein Hafen der Ruhe.",
    "Welches Stilmittel wird hier verwendet?",
    [
     "Eine Metapher",
     "Eine wörtliche Ortsbeschreibung eines Seehafens"
    ],
    0,
    [
     "Das Bild überträgt die Vorstellung von Schutz und Ruhe auf die Bibliothek.",
     "Der Bibliothek wird bildlich eine Eigenschaft eines Hafens zugeordnet."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Gegenargument weist auf den Bedarf an Gruppenarbeit hin.",
    "Wie wird der Text differenzierter?",
    [
     "Den Einwand aufgreifen und getrennte Arbeitszonen erwägen",
     "Das Gegenargument ohne Begründung streichen"
    ],
    0,
    [
     "Der Vorschlag nimmt beide Bedürfnisse in die Argumentation auf.",
     "Ein relevanter Einwand sollte sachlich behandelt werden."
    ]
   ]
  ]
 },
 {
  "id": "time-zone-model",
  "field": "Geographie · Erdrotation",
  "icon": "🌍",
  "title": "Die Weltuhr-Ausstellung",
  "goal": "Längengrade, Rotation und vereinfachte Zeitmodelle verstehen.",
  "stages": [
   [
    "Rotation",
    "Die Erde dreht sich näherungsweise in 24 Stunden einmal um ihre Achse.",
    "Wie viele Längengrade entsprechen im idealisierten Modell einer Stunde?",
    [
     "24 Grad",
     "15 Grad"
    ],
    1,
    [
     "Die Stundenzahl ist nicht die Zahl der Längengrade pro Stunde.",
     "Dreihundertsechzig Grad geteilt durch vierundzwanzig ergibt fünfzehn."
    ]
   ],
   [
    "Modellzeit",
    "Ort B liegt im Modell 30 Grad östlich von Ort A.",
    "Wie groß ist der idealisierte Unterschied der lokalen Sonnenzeit?",
    [
     "Zwei Stunden",
     "Eine Stunde"
    ],
    0,
    [
     "Weiter östlich wird derselbe Sonnenstand im Tagesverlauf früher erreicht.",
     "Dreißig Grad entsprechen bei fünfzehn Grad pro Stunde zwei Stunden."
    ]
   ],
   [
    "Zeitzone",
    "Reale Staaten verwenden gesetzlich festgelegte Zeitzonen.",
    "Warum kann die amtliche Zeit vom reinen Längengradmodell abweichen?",
    [
     "Die Erdrotation hält an Staatsgrenzen an.",
     "Zeitzonengrenzen berücksichtigen politische und praktische Entscheidungen."
    ],
    1,
    [
     "Die physikalische Rotation ist nicht von Staatsgrenzen abhängig.",
     "Die gesetzliche Zeit muss nicht exakt der lokalen Sonnenzeit entsprechen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Eine fiktive Uhr zeigt UTC+2, eine andere UTC−3.",
    "Wie groß ist die Differenz der angezeigten Ortszeiten zum selben Zeitpunkt?",
    [
     "Fünf Stunden",
     "Eine Stunde"
    ],
    0,
    [
     "Zwei minus minus drei ergibt fünf Stunden Differenz.",
     "Die Vorzeichen der beiden UTC-Abweichungen müssen berücksichtigt werden."
    ]
   ]
  ]
 },
 {
  "id": "museum-symmetry",
  "field": "Mathematik · Symmetrie",
  "icon": "🪞",
  "title": "Die Ornamentwerkstatt",
  "goal": "Spiegelung, Drehung und Invarianten erkennen.",
  "stages": [
   [
    "Muster",
    "Ein geometrisches Quadrat wird an einer Diagonalen gespiegelt.",
    "Bleibt seine Form als Ganzes unverändert?",
    [
     "Nein, es wird zu einem Rechteck mit ungleichen Seiten.",
     "Ja, die Diagonale ist eine Symmetrieachse des Quadrats."
    ],
    1,
    [
     "Eine Spiegelung erhält Längen und Winkel.",
     "Die Spiegelung bildet das Quadrat auf sich selbst ab."
    ]
   ],
   [
    "Drehung",
    "Das Quadrat wird um seinen Mittelpunkt gedreht.",
    "Welcher Winkel ist eine nichttriviale Drehsymmetrie?",
    [
     "90 Grad",
     "45 Grad"
    ],
    0,
    [
     "Jede Vierteldrehung bildet das Quadrat auf sich selbst ab.",
     "Eine Drehung um 45 Grad bildet die ursprüngliche Ausrichtung nicht auf sich ab."
    ]
   ],
   [
    "Vergleich",
    "Ein Rechteck hat unterschiedliche Seitenlängen.",
    "Welche Drehung um den Mittelpunkt bildet es auf sich selbst ab?",
    [
     "180 Grad",
     "90 Grad"
    ],
    0,
    [
     "Eine halbe Drehung erhält die Lage des Rechtecks als Ganzes.",
     "Eine Vierteldrehung vertauscht die unterschiedlich langen Seitenrichtungen."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Ornament besteht aus einer Form und ihrem Spiegelbild.",
    "Welche Größe bleibt bei der Spiegelung des einzelnen Elements gleich?",
    [
     "Orientierung im Sinn einer Händigkeit",
     "Flächeninhalt"
    ],
    1,
    [
     "Eine Spiegelung kann die Orientierung umkehren.",
     "Spiegelungen sind längen- und flächenerhaltende Abbildungen."
    ]
   ]
  ]
 },
 {
  "id": "measurement-lab",
  "field": "Messtechnik",
  "icon": "📏",
  "title": "Das Präzisionslabor",
  "goal": "Auflösung, Wiederholbarkeit und systematische Abweichung unterscheiden.",
  "stages": [
   [
    "Geräte",
    "Zwei virtuelle Anzeigen geben 10,2 cm und 10,24 cm aus.",
    "Was beschreibt die zusätzliche Dezimalstelle zunächst?",
    [
     "Automatisch einen kleineren systematischen Fehler",
     "Eine feinere angezeigte Auflösung"
    ],
    1,
    [
     "Die Abweichung von einer Referenz muss gesondert geprüft werden.",
     "Mehr Stellen unterscheiden kleinere angezeigte Werte, beweisen aber keine höhere Richtigkeit."
    ]
   ],
   [
    "Wiederholung",
    "Ein Gerät zeigt mehrfach denselben Wert 10,20 cm.",
    "Welche Eigenschaft deutet das an?",
    [
     "Gute Wiederholbarkeit unter diesen Bedingungen",
     "Garantierte Übereinstimmung mit einem Referenzwert"
    ],
    0,
    [
     "Gleiche Anzeigen sprechen für geringe Streuung in dieser Messreihe.",
     "Wiederholbarkeit ist nicht dasselbe wie Richtigkeit."
    ]
   ],
   [
    "Referenz",
    "Ein bekannter Referenzwert beträgt 10,00 cm; das Gerät zeigt wiederholt 10,20 cm.",
    "Welche Abweichung wird beobachtet?",
    [
     "+0,20 cm",
     "−0,20 cm"
    ],
    0,
    [
     "Messwert minus Referenzwert ergibt plus null Komma zwei Zentimeter.",
     "Der angezeigte Messwert liegt oberhalb der Referenz."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein zweiter Referenzwert ergibt eine andere Abweichung.",
    "Was sollte vor einer Korrektur über den gesamten Messbereich geprüft werden?",
    [
     "Ob die Gerätefarbe gleich bleibt",
     "Die Abweichung bei mehreren Referenzwerten"
    ],
    1,
    [
     "Die Farbe beschreibt nicht den Verlauf des Messfehlers.",
     "Der Fehler kann vom Messwert abhängen und ist nicht zwingend konstant."
    ]
   ]
  ]
 },
 {
  "id": "design-prototype",
  "field": "Produktgestaltung · Nutzerforschung",
  "icon": "🧩",
  "title": "Das Prototypenstudio",
  "goal": "Annahmen, Aufgabenbeobachtung und iterative Gestaltung unterscheiden.",
  "stages": [
   [
    "Hypothese",
    "Ein Prototyp besitzt zwei unterschiedliche Suchoberflächen.",
    "Wie formulierst du eine überprüfbare Frage?",
    [
     "Welche Oberfläche ist für alle Menschen für immer perfekt?",
     "Mit welcher Oberfläche finden Testpersonen einen vorgegebenen Eintrag zuverlässiger?"
    ],
    1,
    [
     "Die Formulierung ist unbeschränkt und besitzt keine klaren Messkriterien.",
     "Eine definierte Aufgabe ermöglicht einen vergleichbaren Test."
    ]
   ],
   [
    "Test",
    "Testpersonen sollen denselben Eintrag in beiden Varianten finden.",
    "Warum sollten die Aufgaben vergleichbar sein?",
    [
     "Unterschiede in der Aufgabe könnten die Auswertung verzerren.",
     "Weil unterschiedliche Aufgaben niemals Informationen liefern."
    ],
    0,
    [
     "Eine ähnliche Schwierigkeit erleichtert die Zuordnung zur Gestaltung.",
     "Verschiedene Aufgaben können nützlich sein, müssen aber berücksichtigt werden."
    ]
   ],
   [
    "Beobachtung",
    "Eine Variante ist schneller, führt jedoch häufiger zu falschen Treffern.",
    "Was zeigt diese Auswertung?",
    [
     "Schnelligkeit ist immer das einzige Qualitätsmerkmal.",
     "Es besteht möglicherweise ein Zielkonflikt zwischen Tempo und Genauigkeit."
    ],
    1,
    [
     "Fehlerquote und weitere Kriterien können ebenfalls wichtig sein.",
     "Beide Messgrößen sollten bei der Entscheidung berücksichtigt werden."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Du verbesserst die Fehlermeldung im langsameren Prototyp.",
    "Wie prüfst du die Wirkung der Änderung?",
    [
     "Die Verbesserung allein aus dem neuen Aussehen ableiten",
     "Mit vergleichbaren Aufgaben erneut testen und beide Messgrößen erfassen"
    ],
    1,
    [
     "Eine Designänderung garantiert noch keinen besseren Nutzungserfolg.",
     "Ein Wiederholungstest macht Veränderungen in Tempo und Genauigkeit sichtbar."
    ]
   ]
  ]
 },
 {
  "id": "exchange-desk",
  "field": "Spanisch · Alltag",
  "icon": "🇪🇸",
  "title": "Die spanische Informationsstelle",
  "goal": "Ortsfragen, Uhrzeiten und höfliche Bitten im Alltag einsetzen.",
  "stages": [
   [
    "Anfrage",
    "Du suchst einen fiktiven Bahnhof in einer Stadt.",
    "Welche spanische Frage erkundigt sich nach seinem Ort?",
    [
     "¿Dónde está la estación?",
     "¿Cuánto cuesta la estación?"
    ],
    0,
    [
     "Dónde fragt nach einem Ort; está bezeichnet hier die Lage.",
     "Cuánto cuesta fragt nach einem Preis."
    ]
   ],
   [
    "Zeitplan",
    "Ein Schild lautet: El museo abre a las diez.",
    "Was steht auf dem Schild?",
    [
     "Das Museum öffnet um zehn.",
     "Das Museum schließt um zehn."
    ],
    0,
    [
     "A las diez benennt hier den Öffnungszeitpunkt.",
     "Abre bedeutet öffnet und nicht schließt."
    ]
   ],
   [
    "Bitte",
    "Du möchtest einen Stadtplan am Informationsschalter.",
    "Welche spanische Bitte ist passend?",
    [
     "Soy un mapa, por favor.",
     "Quisiera un mapa, por favor."
    ],
    1,
    [
     "Soy bedeutet ich bin und drückt keine Bestellung aus.",
     "Quisiera formuliert einen höflichen Wunsch; un mapa ist ein Stadtplan."
    ]
   ],
   [
    "Abschluss · Transfer",
    "Ein Hinweis lautet: La oficina está cerrada los domingos.",
    "Welche Einschränkung wird angegeben?",
    [
     "Die Informationsstelle öffnet ausschließlich sonntags.",
     "Die Informationsstelle ist sonntags geschlossen."
    ],
    1,
    [
     "Cerrada bedeutet geschlossen.",
     "Los domingos bezeichnet hier die wiederkehrenden Sonntage."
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
 fieldMissionEntry()+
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
