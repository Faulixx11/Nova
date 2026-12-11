/* Deterministic exercise families. No eval, remote AI, or fabricated independent items. */
const InfinityEngine=(()=>{
 const configs={
 's1-praxis-gare':'fr-gare',
 's1-praxis-heure':'fr-heure',
 's1-praxis-marche':'fr-marche',
 's1-praxis-famille':'fr-famille',
 's1-praxis-trajets':'fr-trajets',
 's1-praxis-rappel':'fr-rappel',
 's1-praxis-quantite':'fr-quantite',
 's1-praxis-retour':'fr-retour',
 's1-praxis-recit':'fr-recit',
 's1-praxis-relier':'fr-relier',
 's1-praxis-projet':'fr-projet',
 's1-praxis-argument':'fr-argument',
 's11-praxis-packen':'boxes',
 's11-praxis-takt':'period',
 's11-praxis-mischung':'ratio',
 's16-praxis-mittelwertausgleich':'missingMean',
 's11-t1-grundlagen':'place','s12-t1-grundlagen':'terms','s13-t1-grundlagen':'triangle','s14-t1-grundlagen':'function','s15-t1-grundlagen':'vector','s16-t1-grundlagen':'median','s17-t1-grundlagen':'combination','s19-t1-grundlagen':'force','s20-t1-grundlagen':'atom','s22-t1-grundlagen':'orbit','s31-t1-grundlagen':'maximum','s41-t1-grundlagen':'series','s61-t1-grundlagen':'density','s75-t1-grundlagen':'accounting','s100-t1-grundlagen':'moment','s11-n1':'percent','s13-n1':'sine','s1-n1':'pqp','s1-n2':'future','s71-n1':'market','s19-n1':'frequency',
 's106-2x01-euclidean-algorithm':'gcd',
 's106-2x01-congruence':'modulo',
 's106-2x06-divisor-count':'divisorCount',
 's107-2x02-pigeonhole':'pigeonhole',
 's107-2x06-inclusion-exclusion':'inclusionExclusion',
 's116-2x01-degree':'degreeSum',
 's116-2x01-trees':'treeEdges',
 's117-2x01-rounding':'absoluteError',
 's118-depthlab11-linkage':'recombinationRate',
 's119-2x01-water-balance':'waterBalance',
 's125-10x07-radians':'radiansDegrees',
 's127-2x03-quadratic-minimum':'quadraticVertex',
 's128-2x03-calibration-offset':'calibrationSignal',
 's129-10x02-interference':'beatFrequency',
 's134-2x03-energy-power':'energyPower',
 's135-2x03-headway-wait':'meanWait',
 's138-2x04-balance':'populationBalance',
 's140-10x02-filters':'movingMean',
 "s11-k12-successive-percent-lesson":"successivePercent",
 "s13-u08-similarity-lesson":"similarityArea",
 "s13-k09-vectorslines-lesson":"lineSlope",
 "s15-k09-z10-determinant-lesson":"determinant",
 "s17-k09-z10-binomial-lesson":"binomialOutcomes",
 "s17-k09-z12-variance-lesson":"twoPointVariance",
 "s35-k13-precision-recall-lesson":"precisionPercent",
 "s40-evo11-kinematics-velocity":"constantDisplacement",
 "s62-v05-2":"mapDistance",
 "s72-v05-2":"breakEvenUnits",
 "s134-10x07-efficiency":"energyEfficiency",
 "s143-10x02-soil-index":"porosityPercent",
 "s137-2x03-compound-growth":"compoundTwoYears"};
 function make(nodeId,seed=1,level=1){const family=configs[nodeId];if(!family||!Number.isSafeInteger(seed)||seed<0||seed>2147483647||![1,2,3].includes(level))return null;let x=seed>>>0;const rand=(a,b)=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return a+x%(b-a+1)};const z=level*3;let p,a,ex,h;const pick=rows=>rows[Math.floor(rand(0,65535)/65536*Math.min(rows.length,level*2))];
 switch(family){
 case 'fr-gare':{
  const [verb,form]=pick([['tourner','tournez'],['continuer','continuez'],['aller','allez'],['prendre','prenez'],['suivre','suivez'],['faire','faites']]);
  p=`Wegbeschreibung · Imperativ für vous von ${verb}. Schreibe nur das Verb.`;
  a=form;h='Lass das Subjekt weg und nutze die passende vous-Form.';ex=`Vous ${form} wird zur Aufforderung « ${form} ! ».`;break;
 }
 case 'fr-heure':{
  const hour=rand(2,10),minute=pick([0,30,15,45,20,50]);
  const words=['','une','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze'];
  const suffix={0:'',15:' et quart',30:' et demie',45:' moins le quart',20:' vingt',50:' moins dix'};
  p=`Il est ${words[hour+Number(minute>30)]} heures${suffix[minute]}. Schreibe die Uhrzeit vormittags als HH:MM.`;
  a=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0');
  h='Bei moins gehst du von der nächsten Stunde zurück.';ex=`${minute>30?'Ziehe '+(60-minute)+' Minuten von der nächsten Stunde ab.':'Die Minuten kommen zur genannten Stunde hinzu.'} Ergebnis: ${a}.`;break;
 }
 case 'fr-marche':{
  const [word,article]=pick([['pain','du'],['farine','de la'],['lait','du'],['eau','de l’'],['huile','de l’'],['confiture','de la']]);
  p=`Ergänze nur den Teilungsartikel für eine unbestimmte Menge: Je voudrais ___ ${word}.`;
  a=article;h='Prüfe Genus und Anfangslaut.';ex=`Je voudrais ${article}${article.endsWith('’')?'':' '}${word}. Vor Vokal steht de l’.`;break;
 }
 case 'fr-famille':{
  const [word,col]=pick([['frère',0],['sœur',1],['parents',2],['amie',0],['cousines',2],['tante',1]]);
  const i=rand(0,2);
  a=[['mon','ma','mes'],['ton','ta','tes'],['son','sa','ses']][i][col];
  p=`Ergänze den Possessivbegleiter für ${['mich','dich','Lina'][i]} als Besitzer: ___ ${word}.`;
  h='Bestimme Besitzer, Numerus und Anlaut des Nomens.';ex=`${a} ${word}. ${word==='amie'?'Vor dem Vokal steht trotz femininem Nomen die Form mit n.':col===2?'Im Plural ist das Genus egal.':'Das Genus des Nomens entscheidet.'}`;break;
 }
 case 'fr-trajets':{
  const [place,to,from]=pick([['Paris','à','de'],['France','en','de'],['Canada','au','du'],['Pays-Bas','aux','des'],['Berlin','à','de'],['Suisse','en','de']]);
  const back=rand(0,1);a=back?from:to;
  p=`Ergänze die Lücke: Je ${back?'reviens':'vais'} ___ ${place}.`;
  h='Unterscheide Stadt, Land und Richtung.';ex=`Je vais ${to} ${place}. Je reviens ${from} ${place}.`;break;
 }
 case 'fr-rappel':{
  const [verb,indirect]=pick([['vois',false],['parle',true],['regarde',false],['téléphone',true],['réponds',true],['retrouve',false]]);
  const i=rand(0,2),name=['Paul','Léa','Paul et Léa'][i];
  a=indirect?(i===2?'leur':'lui'):['le','la','les'][i];
  p=`Je ${verb} ${indirect?'à ':''}${name}. Ersetze die Person(en): Je ___ ${verb}.`;
  h='Steht im ersten Satz à vor dem Namen?';ex=`Je ${a} ${verb}. ${indirect?'Das indirekte Objekt wird zu lui oder leur.':'Direktes Objekt: le, la oder les.'}`;break;
 }
 case 'fr-quantite':{
  const noun=pick(['livres','pommes','billets','crayons','oranges','affiches']),count=rand(2,9);
  p=`J’ai ${count} ${noun}. Ersetze das Nomen durch en und behalte die Ziffer. Schreibe den Satz ohne Punkt.`;
  a=`J’en ai ${count}`;h='en steht vor dem Verb. Die Zahl bleibt dahinter.';ex=`${a}. Das Pronomen ersetzt ${noun}, nicht die Menge.`;break;
 }
 case 'fr-retour':{
  const [inf,stem]=pick([['arriver','arrivé'],['partir','parti'],['aller','allé'],['venir','venu'],['revenir','revenu'],['rester','resté']]);
  const i=rand(0,3),who=['Paul','Léa','Paul et Hugo','Léa et Zoé'][i];
  a=(i<2?'est ':'sont ')+stem+['','e','s','es'][i];
  p=`Passé composé · ${who} ___ (${inf}). Nur Hilfsverb und Partizip.`;
  h='Nutze être und gleiche das Partizip an das Subjekt an.';ex=`${who} ${a}. ${i%2?'Feminin':'Maskulin'}, ${i<2?'Singular':'Plural'}.`;break;
 }
 case 'fr-recit':case 'fr-projet':{
  const [inf,past,conditional]=pick([['parler','parl','parler'],['finir','finiss','finir'],['avoir','av','aur'],['faire','fais','fer'],['être','ét','ser'],['venir','ven','viendr']]);
  const i=rand(0,5),person=['je','tu','il','nous','vous','elles'][i],ending=['ais','ais','ait','ions','iez','aient'][i];
  const stem=family==='fr-recit'?past:conditional;
  p=`${family==='fr-recit'?'Imparfait':'Conditionnel présent'} · ${inf} für ${person}. Gib nur die Verbform an.`;
  a=stem+ending;h=family==='fr-recit'?'Nimm den nous-Stamm im Präsens, außer bei être.':'Verbinde den Futurstamm mit der Imparfait-Endung.';
  ex=`Stamm ${stem}- und Endung -${ending} ergeben ${a}.`;break;
 }
 case 'fr-relier':{
  const noun=pick(['le livre','le sac','le vélo','le tableau','le film','le journal']);
  const subject=rand(0,1);a=subject?'qui':'que';
  p=`Setze qui oder que ein: Voici ${noun} ___ ${subject?'manque à Paul':'Paul cherche'}.`;
  h='Wer oder was ist Subjekt des zweiten Verbs?';ex=subject?'Der Gegenstand fehlt Paul. Er ist Subjekt von manque, daher qui.':'Paul sucht den Gegenstand. Dieser ist Objekt von cherche, daher que.';break;
 }
 case 'fr-argument':{
  const [cause,result]=pick([['le bus est en retard','je marche'],['la salle est pleine','nous attendons'],['le pont est fermé','nous faisons un détour'],['le train est annulé','je prends le bus'],['la route est longue','nous partons tôt'],['le ciel est gris','je prends un parapluie']]);
  const why=rand(0,1);a=why?'parce que':'donc';
  p=`Wähle donc oder parce que: ${why?result+' ___ '+cause:cause+', ___ '+result}.`;
  h='Folgt nach der Lücke die Ursache oder die Folge?';ex=why?'Die Begründung folgt auf parce que.':'Die Konsequenz folgt auf donc.';break;
 }

 case 'place':{let v=rand(1,9),pos=rand(1,level+1),n=v*10**pos+rand(0,10**pos-1);p=`Welchen Stellenwert hat die erste Ziffer ${v} in ${n}?`;a=v*10**pos;ex=`${v} × 10^${pos} = ${a}.`;h='Zähle die Stellen von rechts ab der Einerstelle.';break}
 case 'terms':{let b=rand(-z,z),c=rand(1,9),d=rand(-z,z);p=`Vereinfache ${b}x + ${c}x² + (${d}x). Welcher Koeffizient steht danach vor x?`;a=b+d;ex=`Nur die x-Terme zusammenfassen: ${b}+(${d})=${a}.`;h='x und x² sind keine gleichartigen Terme.';break}
 case 'triangle':{let b=rand(20,65),c=rand(25,85);p=`Ein ebenes Dreieck hat α=${b}° und β=${c}°. Berechne γ in Grad.`;a=180-b-c;ex=`180−${b}−${c}=${a}°.`;h='Die Summe der Innenwinkel ist 180°.';break}
 case 'function':{let b=rand(1,level+2),c=rand(-z,z),d=rand(-level-2,level+2);p=`f(x)=${b}x²+(${c}). Berechne f(${d}).`;a=b*d*d+c;ex=`${b}·(${d})²+(${c})=${a}.`;h='Quadriere zuerst den eingesetzten Wert.';break}
 case 'vector':{let b=rand(-z,z),c=rand(-z,z),d=rand(-z,z),e=rand(-z,z);p=`Addiere (${b}; ${c}) und (${d}; ${e}). Gib die zweite Komponente an.`;a=c+e;ex=`Zweite Komponenten addieren: ${c}+(${e})=${a}.`;h='Addiere komponentenweise.';break}
 case 'boxes':{
  const size=rand(3,5*z),count=rand(2,10*z)*size+rand(0,size-1);
  p=`Wie viele Kartons für je ${size} Bücher brauchst du mindestens für ${count} Bücher?`;
  a=Math.ceil(count/size);h='Prüfe, ob ein Rest bleibt.';
  ex=`${a-1} Kartons fassen nur ${(a-1)*size} Bücher. Mit ${a} sind es ${a*size} Plätze.`;break;
 }
 case 'period':{
  const u=rand(2,3*z),v=rand(3,4*z);
  let x=u,y=v;while(y)[x,y]=[y,x%y];
  p=`Zwei Lampen blinken jetzt gemeinsam, dann alle ${u} bzw. ${v} Sekunden. Nach wie vielen Sekunden erstmals wieder zusammen?`;
  a=u*v/x;h='Vergleiche die Vielfachen beider Abstände.';
  ex=`Der größte gemeinsame Teiler ist ${x}. Das kleinste gemeinsame Vielfache ist ${u} × ${v} ÷ ${x} = ${a}.`;break;
 }
 case 'ratio':{
  const u=rand(1,z),v=rand(2,z+2),unit=rand(2,4*z)*10;
  p=`Saft und Wasser stehen im Verhältnis ${u} zu ${v}. Wie viele ml Saft enthält die Mischung aus insgesamt ${unit*(u+v)} ml?`;
  a=u*unit;h='Addiere die Teile vor dem Teilen.';
  ex=`Jeder der ${u+v} Teile hat ${unit} ml. Für den Saft sind das ${u} × ${unit} = ${a} ml.`;break;
 }
 case 'missingMean':{
  const mean=rand(10,8*z),values=Array.from({length:level+1},()=>mean-rand(1,z));
  const sum=values.reduce((s,v)=>s+v,0),target=mean*(values.length+1);
  p=`Die Werte ${values.join(', ')} und ein weiterer Wert haben das arithmetische Mittel ${mean}. Welcher Wert fehlt?`;
  a=target-sum;h='Berechne die benötigte Gesamtsumme mit dem fehlenden Wert.';
  ex=`Alle ${values.length+1} Werte ergeben zusammen ${target}. Es fehlen ${target} − ${sum} = ${a}.`;break;
 }
 case 'median':{let list=Array.from({length:level*2+3},()=>rand(0,20*z));let sorted=list.slice().sort((a,b)=>a-b);p=`Bestimme den Median: ${list.join(', ')}.`;a=sorted[(sorted.length-1)/2];ex=`Sortiert: ${sorted.join(', ')}. Der mittlere Wert ist ${a}.`;h='Sortiere die Werte und wähle den mittleren.';break}
 case 'combination':{let n=rand(5,8+z),k=level===1?2:3;p=`Wie viele ungeordnete Gruppen zu ${k} aus ${n} verschiedenen Personen sind möglich?`;a=k===2?n*(n-1)/2:n*(n-1)*(n-2)/6;ex=`C(${n},${k})=${a}. Geordnete Auswahlen durch ${k}! teilen.`;h='Reihenfolge spielt hier keine Rolle.';break}
 case 'force':{let m=rand(2,5+z),acc=rand(1,z+2),left=rand(1,z),right=m*acc+left;p=`Ein idealisierter Wagen mit m=${m} kg: ${right} N nach rechts, ${left} N nach links. Beschleunigungsbetrag in m/s²?`;a=acc;ex=`Resultierende Kraft ${right}−${left}=${m*acc} N; geteilt durch ${m} kg = ${a} m/s².`;h='Bilde die resultierende Kraft, dann F/m.';break}
 case 'atom':{let pairs=[[6,12],[6,13],[8,16],[8,18],[17,35],[17,37],[7,15],[11,23],[12,24],[14,28]], [z,a0]=pairs[rand(0,pairs.length-1)];p=`Ein Nuklid hat Ordnungszahl ${z} und Massenzahl ${a0}. Wie viele Neutronen besitzt es?`;a=a0-z;ex=`N=A−Z=${a0}−${z}=${a}.`;h='Die Massenzahl zählt Protonen und Neutronen.';break}
 case 'orbit':{let k=rand(2,level+2);p=`In einem idealen Zweikörpersystem wächst die große Halbachse um Faktor ${k*k}. Um welchen Faktor wächst die Umlaufzeit?`;a=k*k*k;ex=`T∝a^(3/2), also (${k*k})^(3/2)=${a}.`;h='Keplers drittes Gesetz T²∝a³.';break}
 case 'maximum':{let arr=Array.from({length:4+level},()=>rand(-z*2,z*4));p=`Führe die Maximumsuche gedanklich für [${arr.join(', ')}] aus. Welcher Wert bleibt am Ende?`;a=Math.max(...arr);ex=`Nach jedem Vergleich bleibt das größte bisher gesehene Element. Ergebnis: ${a}.`;h='Behalte jeweils das bisherige Maximum.';break}
 case 'series':{let r1=rand(1,z+1),r2=rand(1,z+1),i=rand(1,level+2),u=i*(r1+r2);p=`Theoretisches Modell einer Reihenschaltung: U=${u} V, R1=${r1} Ω, R2=${r2} Ω. Berechne I in A.`;a=i;ex=`Rges=${r1+r2} Ω; I=${u}/${r1+r2}=${a} A.`;h='Widerstände addieren; anschließend Ohmsches Gesetz.';break}
 case 'density':{let area=rand(10,30*z),d=rand(10,80*z);p=`Eine Region mit ${area*d} Einwohnern umfasst ${area} km². Berechne die durchschnittliche Bevölkerungsdichte.`;a=d;ex=`${area*d}/${area}=${a} Einwohner je km².`;h='Einwohner durch Fläche teilen.';break}
 case 'accounting':{let b=rand(10,90)*10,c=rand(10,90)*10;p=`Ein fiktiver Buchungssatz hat im Soll ${b} € und ${c} €. Wie hoch muss die gesamte Habensumme sein?`;a=b+c;ex=`${b}+${c}=${a} €; beide Seiten müssen gleich hoch sein.`;h='Addiere die Sollbuchungen.';break}
 case 'moment':{let b=rand(1,z+4),c=rand(1,level+4);p=`Im theoretischen Hebelmodell wirkt eine senkrechte Kraft von ${b} N mit Hebelarm ${c} m. Drehmomentbetrag in Nm?`;a=b*c;ex=`M=${b}·${c}=${a} Nm.`;h='Multipliziere Kraftbetrag und senkrechten Hebelarm.';break}
 case 'percent':{let base=rand(2,20*z)*20,percent=rand(1,9)*5;p=`Berechne ${percent} % von ${base}.`;a=base*percent/100;ex=`${base}·${percent}/100=${a}.`;h='Prozent bedeutet pro Hundert.';break}
 case 'sine':{let base=rand(2,10*z);p=`a=${base}, α=30°, β=90°. Berechne b mit dem Sinussatz.`;a=2*base;ex=`b=${base}·sin(90°)/sin(30°)=${base}·1/0,5=${a}.`;h='Ordne a und α sowie b und β als Gegenüber-Paare zu.';break}
 case 'pqp':{let subj=['je','tu','il','nous','vous','ils'],aux=['avais','avais','avait','avions','aviez','avaient'],verbs=[['parler','parlé'],['finir','fini'],['faire','fait'],['prendre','pris'],['voir','vu'],['écrire','écrit']];let i=rand(0,5),[v,pp]=verbs[rand(0,level===1?1:5)];p=`Plus-que-parfait: ${subj[i]} ___ (${v}). Gib nur die Verbform ohne Subjekt an.`;a=aux[i]+' '+pp;ex=`Avoir im Imparfait: ${aux[i]}; Partizip: ${pp}.`;h='Hilfsverb im Imparfait + participe passé.';break}
 case 'future':{let subj=['je','tu','il','nous','vous','ils'],ends=['ai','as','a','ons','ez','ont'],verbs=[['parler','parler'],['finir','finir'],['vendre','vendr'],['être','ser'],['aller','ir'],['faire','fer'],['avoir','aur']];let i=rand(0,5),[v,stem]=verbs[rand(0,level===1?2:6)];p=`Futur simple: ${subj[i]} ___ (${v}). Gib nur die Verbform an.`;a=stem+ends[i];ex=`Stamm ${stem}- plus Endung -${ends[i]} ergibt ${a}.`;h='Bestimme Futurstamm und Personalendung.';break}
 case 'market':{let price=rand(2,12),b=rand(1,level+2),c=rand(1,level+2),intercept=rand(2,10),demand=intercept+(b+c)*price;p=`Qd=${demand}−${b}P; Qs=${intercept}+${c}P. Berechne den Gleichgewichtspreis.`;a=price;ex=`Qd=Qs → ${demand-intercept}=(${b}+${c})P → P=${price}.`;h='Setze Angebots- und Nachfragemenge gleich.';break}
 case 'frequency':{let t=rand(2,level+8),f=rand(1,level+4);p=`Ein System vollendet ${t*f} Schwingungen in ${t} s. Berechne die Frequenz in Hz.`;a=f;ex=`f=${t*f}/${t}=${a} Hz.`;h='Frequenz ist Schwingungszahl pro Zeit.';break}
 case 'gcd':{let d=rand(2,5+z),k=rand(2,5+z);p=`Bestimme den größten gemeinsamen Teiler von ${d*k} und ${d*(k+1)}.`;a=d;ex=`Die Differenz ist ${d}. Beide Zahlen sind Vielfache von ${d}; aufeinanderfolgende Faktoren sind teilerfremd.`;h='Nutze den euklidischen Algorithmus.';break}
 case 'modulo':{let m=rand(3,8+z),k=rand(2,8+z),r=rand(0,m-1),n=m*k+r;p=`Welcher nichtnegative Rest bleibt bei ${n} modulo ${m}?`;a=r;ex=`${n} = ${m} × ${k} + ${r}; der Rest ist ${r}.`;h='Teile ganzzahlig; der Rest ist kleiner als der Modul.';break}
 case 'divisorCount':{let u=rand(1,level+2),v=rand(1,level+1),w=rand(0,level);p=`Wie viele positive Teiler hat die Zahl mit Primfaktorzerlegung 2^${u} × 3^${v} × 5^${w}?`;a=(u+1)*(v+1)*(w+1);ex=`Jeder Primexponent kann unabhängig von null bis zum angegebenen Exponenten gewählt werden: (${u}+1)(${v}+1)(${w}+1)=${a}.`;h='Multipliziere die Anzahlen der möglichen Exponenten.';break}
 case 'pigeonhole':{let boxes=rand(3,7+z),objects=boxes*rand(2,level+4)+rand(1,boxes-1);p=`Verteile ${objects} Objekte auf ${boxes} Fächer. Wie viele Objekte liegen garantiert mindestens in einem Fach?`;a=Math.ceil(objects/boxes);ex=`Aufrunden von ${objects}/${boxes} ergibt ${a}; andernfalls gäbe es insgesamt nicht genügend Plätze.`;h='Runde den Quotienten nach oben.';break}
 case 'inclusionExclusion':{let both=rand(1,level+5),u=rand(1,z+4)+both,v=rand(1,z+4)+both;p=`In einer fiktiven Umfrage wählen ${u} Personen Angebot A, ${v} Angebot B und ${both} beide Angebote. Wie viele wählen mindestens eines?`;a=u+v-both;ex=`${u} + ${v} − ${both} = ${a}; die Schnittmenge wird sonst doppelt gezählt.`;h='Addiere beide Mengen und ziehe die Überschneidung einmal ab.';break}
 case 'degreeSum':{let e=rand(3,8*z);p=`Ein endlicher einfacher ungerichteter Graph besitzt ${e} Kanten. Wie groß ist die Summe seiner Knotengrade?`;a=2*e;ex=`Jede Kante trägt an ihren zwei Enden je eins bei: 2 × ${e} = ${a}.`;h='Verwende das Handschlaglemma.';break}
 case 'treeEdges':{let n=rand(3,10*z);p=`Ein endlicher ungerichteter Baum hat ${n} Knoten. Wie viele Kanten hat er?`;a=n-1;ex=`Für einen Baum gilt |E| = |V| − 1, also ${n} − 1 = ${a}.`;h='Ein Baum ist zusammenhängend und kreisfrei.';break}
 case 'absoluteError':{let exact=rand(20,50*z),delta=rand(1,level+5),approx=exact+(rand(0,1)?delta:-delta);p=`Der Referenzwert beträgt ${exact}, ein Näherungswert ${approx}. Berechne den absoluten Fehler.`;a=delta;ex=`Der Betrag der Differenz | ${approx} − ${exact} | beträgt ${a}.`;h='Bilde die Differenz und nimm ihren Betrag.';break}
 case 'recombinationRate':{let total=rand(1,level+4)*100,percent=rand(1,level*10),rec=total*percent/100;p=`In einer hypothetischen Testkreuzung sind ${rec} von ${total} Nachkommen rekombinant. Berechne die Rekombinationshäufigkeit in Prozent.`;a=percent;ex=`${rec}/${total} × 100 = ${a} %. Der Wert allein bestimmt nicht die physische DNA-Distanz.`;h='Rekombinante durch alle Nachkommen teilen und in Prozent umrechnen.';break}
 case 'waterBalance':{let evap=rand(10,20*z),runoff=rand(10,15*z),change=rand(-z,z)*5,rain=evap+runoff+change;if(rain<0){rain=evap+runoff;change=0;}p=`Wasserbilanz eines vereinfachten Einzugsgebiets ohne weitere Zu- und Abflüsse: Niederschlag ${rain} mm, Verdunstung ${evap} mm, Abfluss ${runoff} mm. Wie groß ist die Speicheränderung in mm (mit Vorzeichen)?`;a=change;ex=`ΔS = P − E − Q = ${rain} − ${evap} − ${runoff} = ${a} mm.`;h='Ziehe die Abflüsse und Verdunstung vom Niederschlag ab.';break}
 case 'radiansDegrees':{let d=[2,3,4,6][rand(0,Math.min(3,level+1))],n=rand(1,d);p=`Ein Winkel misst ${n}π/${d} rad. Wie groß ist er in Grad?`;a=180*n/d;ex=`π rad entsprechen 180°, also ${n} × 180 / ${d} = ${a}°.`;h='Multipliziere den Faktor vor π mit 180.';break}
 case 'quadraticVertex':{let center=rand(-z,z),c=rand(-z,z),k=rand(1,level+3);p=`Für f(x) = ${k}(x − (${center}))² + (${c}): Bei welchem x liegt das globale Minimum?`;a=center;ex=`Der quadratische Term ist nichtnegativ und wird bei x = ${center} null; ${k} ist positiv.`;h='Suche den Wert, bei dem die Klammer null wird.';break}
 case 'calibrationSignal':{let m=rand(1,level+4),b=rand(-z,z),x0=rand(-z,z);p=`Lineare Sensorkennlinie y = ${m}x + (${b}). Berechne das Signal bei x = ${x0}.`;a=m*x0+b;ex=`${m} × (${x0}) + (${b}) = ${a}.`;h='Setze den Messwert in die lineare Kennlinie ein.';break}
 case 'beatFrequency':{let lo=rand(100,300+z),diff=rand(1,z+4),hi=lo+diff;p=`Zwei nahe Sinustöne haben ${lo} Hz und ${hi} Hz. Welche Schwebungsfrequenz in Hz ergibt ihr idealisiertes Überlagerungsmodell?`;a=diff;ex=`Die Schwebungsfrequenz ist der Betrag der Frequenzdifferenz: ${hi} − ${lo} = ${a} Hz.`;h='Bilde die positive Differenz der Frequenzen.';break}
 case 'energyPower':{let power=rand(1,z+4)*100,hours=rand(1,level+6);p=`Ein theoretisches Gerät hat konstant ${power} W Leistung und läuft ${hours} Stunden. Berechne die Energie in Wh.`;a=power*hours;ex=`E = P × t = ${power} W × ${hours} h = ${a} Wh.`;h='Multipliziere Leistung mit Betriebsdauer.';break}
 case 'meanWait':{let t=rand(2,z+5)*2;p=`Ein idealisierter Fahrplan hat einen regelmäßigen Takt von ${t} Minuten. Fahrgäste kommen gleichverteilt im Taktintervall an. Wie groß ist die mittlere Wartezeit in Minuten?`;a=t/2;ex=`Die Wartezeit ist im Modell gleichverteilt zwischen null und ${t} Minuten; der Mittelwert ist ${a}.`;h='Unter den angegebenen Annahmen entspricht der Mittelwert dem halben Taktabstand.';break}
 case 'populationBalance':{let start=rand(50,150+z)*100,birth=rand(10,20*z),death=rand(10,20*z),imm=rand(10,20*z),out=rand(10,20*z);p=`Fiktive demografische Bilanz: Anfangsbestand ${start}, Geburten ${birth}, Sterbefälle ${death}, Zuzüge ${imm}, Fortzüge ${out}. Wie groß ist der Endbestand?`;a=start+birth-death+imm-out;ex=`${start} + ${birth} − ${death} + ${imm} − ${out} = ${a}.`;h='Addiere Geburten und Zuzüge, subtrahiere Sterbefälle und Fortzüge.';break}
 case 'movingMean':{let k=level+2,values=Array.from({length:k},()=>rand(0,z+4)*k);p=`Berechne den gleitenden Mittelwert über das aktuelle Fenster [${values.join('; ')}].`;a=values.reduce((s,v)=>s+v,0)/k;ex=`Summe ${values.reduce((s,v)=>s+v,0)} geteilt durch ${k} Werte ergibt ${a}.`;h='Addiere die Werte des Fensters und teile durch ihre Anzahl.';break}
 case 'successivePercent':{let b=rand(1,level*8)*10000,u=rand(2,level*8),d=rand(2,level*8);p='Ein Anfangswert von '+b+' steigt um '+u+' % und sinkt danach um '+d+' %. Wie lautet der Endwert?';a=b*(100+u)*(100-d)/10000;ex=b+' × '+(100+u)+'/100 × '+(100-d)+'/100 = '+a+'.';h='Multipliziere beide Änderungsfaktoren, statt Prozente einfach zu addieren.';break}
 case 'similarityArea':{let k=rand(2,level+4),b=rand(2,level*12);p='Eine ebene Figur hat den Flächeninhalt '+b+' cm². Alle Längen werden mit Faktor '+k+' multipliziert. Neue Fläche in cm²?';a=b*k*k;ex='Der Flächenfaktor ist '+k+'²; '+b+' × '+(k*k)+' = '+a+'.';h='Flächen ändern sich mit dem Quadrat des Längenfaktors.';break}
 case 'lineSlope':{let x1=rand(-z,z),y1=rand(-z,z),dx=rand(1,z),m=rand(-z,z),x2=x1+dx,y2=y1+m*dx;p='Eine Gerade verläuft durch A ('+x1+'; '+y1+') und B ('+x2+'; '+y2+'). Berechne die Steigung.';a=m;ex='Steigung = ('+y2+' − ('+y1+')) / ('+x2+' − ('+x1+')) = '+a+'.';h='Änderung der y-Koordinate durch Änderung der x-Koordinate teilen.';break}
 case 'determinant':{let b=rand(-z,z),c=rand(-z,z),d=rand(-z,z),e=rand(-z,z);p='Matrix mit erster Zeile ['+b+'; '+c+'] und zweiter Zeile ['+d+'; '+e+']. Berechne ihre Determinante.';a=b*e-c*d;ex=b+' × '+e+' − '+c+' × '+d+' = '+a+'.';h='Produkt der Hauptdiagonale minus Produkt der Nebendiagonale.';break}
 case 'binomialOutcomes':{let n=rand(4,level+7),k=rand(1,n-1),c=1;for(let i=1;i<=k;i++)c=c*(n-i+1)/i;p='Eine Folge umfasst '+n+' unabhängige Versuche mit je zwei möglichen Ergebnissen (Erfolg oder Misserfolg). Wie viele verschiedene Folgen enthalten genau '+k+' Erfolge?';a=Math.round(c);ex='Wähle die '+k+' Erfolgspositionen unter '+n+' Positionen: Binomialkoeffizient = '+a+'.';h='Die Reihenfolge innerhalb der ausgewählten Erfolgspositionen zählt nicht zusätzlich.';break}
 case 'twoPointVariance':{let lo=rand(-z,z),d=rand(1,z),hi=lo+2*d;p='Eine Zufallsvariable nimmt die Werte '+lo+' und '+hi+' mit gleicher Wahrscheinlichkeit an. Berechne ihre Varianz.';a=d*d;ex='Mittelwert '+(lo+d)+'; beide Abweichungsbeträge sind '+d+'. Mittleres Abweichungsquadrat = '+a+'.';h='Berechne den Erwartungswert und dann die mittlere quadrierte Abweichung.';break}
 case 'precisionPercent':{let tp=rand(1,9)*10,fp=100-tp;p='Ein fiktiver Klassifikator liefert '+tp+' richtig positive und '+fp+' falsch positive Vorhersagen. Berechne Precision in Prozent.';a=tp;ex='Precision = TP / (TP + FP) × 100 = '+a+' %.';h='Berücksichtige alle als positiv vorhergesagten Fälle, nicht alle tatsächlich positiven.';break}
 case 'constantDisplacement':{let v=rand(-z,z),t=rand(1,level*9);p='Ein idealisiertes Objekt bewegt sich mit konstanter vorzeichenbehafteter Geschwindigkeit '+v+' m/s über '+t+' s. Berechne die Ortsänderung in Metern mit Vorzeichen.';a=v*t;ex='Δx = v × t = '+v+' × '+t+' = '+a+' m.';h='Bei konstanter Geschwindigkeit gilt Ortsänderung = Geschwindigkeit mal Zeit.';break}
 case 'mapDistance':{let c=rand(1,z),n=rand(1,z)*1000;p='Auf einer Karte im Maßstab 1:'+n+' misst eine Strecke '+c+' cm. Wie lang ist die reale Strecke in Metern?';a=n*c/100;ex=c+' × '+n+' cm / 100 = '+a+' m.';h='Multipliziere die Kartenlänge mit dem Maßstabsnenner; rechne Zentimeter in Meter um.';break}
 case 'breakEvenUnits':{let v=rand(2,z+5),margin=rand(1,z+5),units=rand(3,z*10),price=v+margin,fixed=units*margin;p='Fiktives Unternehmen: Fixkosten '+fixed+' €, variable Stückkosten '+v+' €, Verkaufspreis '+price+' €. Wie viele Stück müssen für genau null Gewinn verkauft werden?';a=units;ex='Stückdeckungsbeitrag '+margin+' €; Fixkosten / Deckungsbeitrag = '+a+'.';h='Ziehe die variablen Stückkosten vom Preis ab und teile die Fixkosten durch das Ergebnis.';break}
 case 'energyEfficiency':{let incoming=rand(1,level*5)*1000,pct=rand(1,9)*10,out=incoming*pct/100;p='Ein theoretisches Energiemodell erhält '+incoming+' J und gibt '+out+' J als Nutzenergie ab. Berechne den Wirkungsgrad in Prozent.';a=pct;ex='Nutzenergie / zugeführte Energie × 100 = '+a+' %.';h='Teile den nutzbaren Anteil durch die gesamte zugeführte Energie.';break}
 case 'porosityPercent':{let total=rand(1,level*5)*1000,pct=rand(1,9)*5,pore=total*pct/100;p='Eine idealisierte Bodenprobe hat ein Gesamtvolumen von '+total+' cm³ und ein Porenvolumen von '+pore+' cm³. Berechne die Porosität in Prozent.';a=pct;ex='Porosität = Porenvolumen / Gesamtvolumen × 100 = '+a+' %.';h='Verwende das Gesamtvolumen einschließlich der Poren als Nenner.';break}
 case 'compoundTwoYears':{let b=rand(1,level*5)*10000,r=rand(1,z);p='Ein rein mathematisches Zinseszinsmodell startet bei '+b+' Geldeinheiten. Der Wert wächst jedes Jahr um '+r+' %. Berechne den Endwert nach zwei Jahren.';a=b*(100+r)*(100+r)/10000;ex=b+' × ('+(100+r)+'/100)² = '+a+'.';h='Der zweite Jahresfaktor wird auf den bereits erhöhten Wert angewendet.';break}
 }return {id:`${nodeId}-g07-${seed}-${level}`,reviewKey:`${nodeId}-g07-review`,family:`${nodeId}-g07-family`,type:typeof a==='number'?'number':'free',dimension:'Anwendung',prompt:p,answers:typeof a==='string'&&a.includes('’')?[a,a.replace('’',"'")]:[String(a)],feedback:ex,hint:h,points:2,generated:true,strictAnswer:true,level:level};}
 function resolve(node,id,seed=1){if(!node||typeof id!=='string')return null;const original=node.items.find(x=>x.id===id);if(original)return original;if(id===`${node.id}-g07-review`)return make(node.id,seed,2);const prefix=`${node.id}-g07-`;if(!id.startsWith(prefix))return null;let match=id.slice(prefix.length).match(/^(\d+)-([123])$/);return match?make(node.id,Number(match[1]),Number(match[2])):null;}
 return {configs,make,resolve};
})();
if(typeof module!=='undefined')module.exports=InfinityEngine;
