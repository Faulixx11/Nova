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
 while(chosen.length<Math.max(1,Math.min(20,Number(count)||8))){let eligible=pool.filter(x=>!families.has(x.family));if(!eligible.length)break;eligible.sort((a,b)=>(perSubject.get(a.subject)||0)-(perSubject.get(b.subject)||0)||(perNode.get(a.node)||0)-(perNode.get(b.node)||0)||a.rank-b.rank||a.tie-b.tie);let x=eligible[0];chosen.push(x);families.add(x.family);perNode.set(x.node,(perNode.get(x.node)||0)+1);perSubject.set(x.subject,(perSubject.get(x.subject)||0)+1)}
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
 }
];
let adventureRun=null;
function adventureCards(){return '<section class="nova-adventures"><div class="eyebrow">NOVA · Learning Adventures</div><h2>Wissen erleben</h2><p>Entscheide in einer zusammenhängenden Situation und erhalte erklärendes Feedback. Ohne Zeitdruck.</p><div class="play-grid">'+LEARNING_ADVENTURES.map(a=>'<article class="card nova-adventure"><span class="adventure-icon" aria-hidden="true">'+esc(a.icon)+'</span><div class="eyebrow">'+esc(a.field)+'</div><h3>'+esc(a.title)+'</h3><p>'+esc(a.goal)+'</p><small>'+a.stages.length+' Entscheidungen · Lernentwurf</small>'+button('Adventure starten','playAdventureStart','primary',a.id)+'</article>').join('')+'</div></section>';}
function adventureView(){
 const r=adventureRun,a=LEARNING_ADVENTURES.find(x=>x.id===r?.id);if(!a){adventureRun=null;return playView()}
 const i=r.answers.length,total=a.stages.length;
 const back=button('‹ Alle Missionen','playAdventureBack','ghost');
 if(i===total){const right=r.answers.filter((v,j)=>v===a.stages[j][4]).length;return back+heading('Learning Adventure · Abschluss',a.title,right+' von '+total+' Entscheidungen richtig. Die Ergebnisse dienen deiner Selbstkontrolle.')+'<section class="card"><h2>Dein Rückblick</h2>'+a.stages.map((s,j)=>'<div class="line"><strong>'+esc(s[0])+'</strong><p>'+esc(s[5][r.answers[j]])+'</p><small>Passende Lösung: '+esc(s[3][s[4]])+'</small></div>').join('')+'<p class="muted">Keine XP und kein Langzeit-Kompetenznachweis für diese Auswahlaufgaben. Trainiere anschließend selbstständigen Abruf im Lernsystem.</p><div class="actions">'+button('Adventure wiederholen','playAdventureStart','primary',a.id)+button('Weitere Lerngebiete','nav','ghost','entdecken')+'</div></section>'}
 const [title,context,prompt,options,correct,feedback]=a.stages[i];
 return back+heading(a.field+' · Learning Adventure',a.title,a.goal)+'<section class="card adventure-stage"><div class="row between"><span class="eyebrow">Abschnitt '+(i+1)+' / '+total+'</span><span class="pill">'+esc(title)+'</span></div><div class="bar" role="progressbar" aria-label="Adventure-Fortschritt" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+i+'"><span style="width:'+100*i/total+'%"></span></div><p class="adventure-context">'+esc(context)+'</p><h2>'+esc(prompt)+'</h2>'+(r.picked===null?options.map((o,j)=>button(o,'playAdventureChoose','option',j)).join(''):'<div class="callout" id="adventureFeedback" role="status"><strong>'+ (r.picked===correct?'Passende Entscheidung':'Noch nicht passend')+'</strong><p>'+esc(feedback[r.picked])+'</p><p><strong>Passende Lösung:</strong> '+esc(options[correct])+'</p>'+button(i===total-1?'Auswertung ansehen':'Weiter','playAdventureNext','primary')+'</div>')+'</section><p class="muted">Freiwilliger Lernentwurf · keine automatische Kompetenzbewertung.</p>';
}
function adventureAction(action,id){
 if(action==='playAdventureStart'){if(LEARNING_ADVENTURES.some(a=>a.id===id)){adventureRun={id,answers:[],picked:null};render();window.scrollTo(0,0)}return true}
 if(action==='playAdventureBack'){adventureRun=null;render();return true}
 if(!action.startsWith('playAdventure'))return false;
 const r=adventureRun,a=LEARNING_ADVENTURES.find(x=>x.id===r?.id),s=a?.stages[r.answers.length];if(!s)return true;
 if(action==='playAdventureChoose'&&r.picked===null){const i=Number(id);if(Number.isInteger(i)&&i>=0&&i<s[3].length){r.picked=i;render()}}
 if(action==='playAdventureNext'&&r.picked!==null){r.answers.push(r.picked);r.picked=null;render()}
 return true;
}
function playView(){
 if(!playEnabled())return heading('NOVA PLAY','Spielmodus deaktiviert','Dein Lernfortschritt bleibt erhalten.')+button('Einstellungen','nav','primary','settings');
 if(adventureRun)return adventureView();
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
if(typeof module!=='undefined'&&module.exports)module.exports={planPlay,playPoints,labModel,LEARNING_ADVENTURES};
