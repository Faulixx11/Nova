/* Each scenario is independently authored. Model values have no predictive status. */
const NovaRealityContent = (() => {
 'use strict';
 const worlds = {
  city: ['City Lab', 'Verteile knappe Ressourcen in einer fiktiven Stadt und prüfe die Folgen.'],
  summit: ['Global Summit', 'Entwirf überprüfbare Vereinbarungen mit unterschiedlichen Interessen.'],
  detective: ['The Detective', 'Prüfe konkurrierende Erklärungen anhand von Akten und Daten.'],
  time: ['Time Machine', 'Unterscheide Quellenbefund, historische Erklärung und möglichen Alternativverlauf.'],
  ecology: ['Ecosystem', 'Verändere einen Teil eines Ökosystems und verfolge die Rückwirkungen.'],
  language: ['Language Adventure', 'Löse konkrete Alltagsaufgaben in französischen Gesprächssituationen.'],
  science: ['Science Lab', 'Wähle Modellparameter, sage ein Ergebnis voraus und prüfe seine Grenzen.'],
  life: ['Life Lab', 'Wäge alltagstaugliche Möglichkeiten mit konkreten Zahlen und Bedingungen ab.']
 };
 const metric = (label, initial, min = 0, max = 100) => ({label, initial, min, max});
 const derived = (label, op, ...args) => ({label, op, args});
 const decision = (id, label, correct, effect, feedback, rest = {}) => ({id, label, correct, effect, feedback, ...rest});
 const stage = (prompt, hints, options, text) => ({prompt, hints, options, ...(text && {text})});
 const choice = (yes, no, variable, good, bad) => [
  decision('yes', yes, true, {[variable]: 1}, good),
  decision('no', no, false, {}, bad)
 ];
 const textRule = (accept, feedback) => ({accept, success: 'yes', feedback});
 function scenario(world, id, node, title, goal, intro, model, sources, variables, first, second, reflection, extra = {}) {
  const followup = Array.isArray(second) ? second : [['check', second]];
  const connect = (value, next) => ({...value, options: value.options.map(option => ({next, ...option}))});
  return {
   schema: 1, revision: 1, world, id, node, title, goal, intro, model, sources, variables,
   reflection, minutes: 5, start: 'briefing', ...extra,
   stages: {
    briefing: connect(first, followup[0][0]),
    ...Object.fromEntries(followup.map(([key, value]) => [key, connect(value, 'review')])),
    review: {terminal: true, prompt: 'Vergleiche deine Entscheidungen mit den Änderungen im Modell und begründe deine Schlussfolgerung.'}
   }
  };
 }
 const econ = 'OpenStax Principles of Economics 3e · Nachfrage und Angebot · https://openstax.org/details/books/principles-economics-3e';
 const stats = 'OpenStax Introductory Statistics 2e · Stichproben, bedingte Wahrscheinlichkeiten und Versuchsdesign · https://openstax.org/details/books/introductory-statistics-2e';
 const biology = 'OpenStax Biology 2e · Ökosysteme und Naturschutz · https://openstax.org/details/books/biology-2e';
 const physics = 'OpenStax University Physics Volume 1 · Mechanik und Schwingungen · https://openstax.org/details/books/university-physics-volume-1';
 const scenarios = [
  scenario('city','city-housing-supply','s71-n1','Wohnen im Nordviertel',
   'Erkläre, wie ein Nachfrageanstieg und zusätzliches Angebot den Preisdruck verändern.',
   'In Lindenhafen ziehen neue Haushalte zu. Du berätst den Stadtrat über eine Maßnahme für das Nordviertel.',
   'Preisdruck = suchende Haushalte minus verfügbare Wohnungen. Das ist ein Knappheitsindikator in Modell­einheiten, kein Mietpreis. Qualitätsunterschiede, Leerstand und Bauzeit werden hier ausgeblendet.',
   [econ], {demand:metric('Suchende Haushalte',90,0,180),supply:metric('Verfügbare Wohnungen',70,0,180),budget:metric('Planungsmittel',12,0,20)},
   stage('Welche Maßnahme senkt bei ungefähr gleichbleibender Nachfrage die Wohnraumknappheit?', ['Knappheit hängt von zwei Größen ab.','Prüfe, welche Maßnahme verfügbare Wohnungen tatsächlich hinzufügt.'], [
    decision('convert','Leerstehende Büros zu Wohnungen umbauen',true,{supply:18,budget:-7},'Das Angebot steigt um 18 Wohnungen. Bei gleicher Nachfrage schrumpft die Knappheit.',{next:'added',event:{probability:0.25,effect:{demand:6},feedback:'Ein zusätzlicher Zuzug bringt sechs weitere suchende Haushalte.'}}),
    decision('advertise','Die Nachfrage durch Standortwerbung erhöhen',false,{demand:12,budget:-4},'Mehr Haushalte suchen bei gleichbleibendem Wohnungsbestand. Die Knappheit wächst.',{next:'scarce'}),
    decision('study','Zunächst nur die Wohnungsdaten erfassen',null,{budget:-2},'Die Datenbasis verbessert sich. Im Modell ändert die Bestandsaufnahme weder verfügbare Wohnungen noch Nachfrage.',{next:'scarce'})
   ]),
   [['added',stage('Im Umland eröffnen neue Ausbildungsplätze. Zusätzliche Haushalte suchen, während die Wohnungszahl zunächst gleich bleibt. Was erwartest du?', ['Vergleiche die Änderung auf beiden Marktseiten.'],[
    decision('up','Der Preisdruck nimmt zu',true,{demand:9},'Mehr Nachfrage bei gleichem Angebot vergrößert die Differenz.'),
    decision('down','Der Preisdruck nimmt ab',false,{demand:9},'Die zusätzliche Nachfrage lässt den Druck steigen, wie die neue Differenz zeigt.')
   ])],['scarce',stage('Welche Veränderung würde bei der aktuellen Knappheit in diesem vereinfachten Modell entlasten?', ['Beobachte den Indikator, der aus Nachfrage minus Angebot entsteht.'],[
    decision('add','Zusätzlich bewohnbare Wohnungen bereitstellen',true,{supply:18,budget:-7},'Das zusätzliche Angebot senkt die Differenz.',{when:[{metric:'budget',op:'gte',value:7}]}),
    decision('renovate','Ein kleineres Umbauprojekt mit vier Wohnungen wählen',true,{supply:4,budget:-3},'Das kleinere Projekt senkt die Differenz mit den verbleibenden Mitteln.',{when:[{metric:'budget',op:'lte',value:6},{metric:'budget',op:'gte',value:3}]}),
    decision('take','Leerstand durch Abriss verringern, ohne Ersatz zu bauen',false,{supply:-5},'Weniger verfügbare Wohnungen vergrößern bei gleicher Nachfrage die Differenz.')
   ])]],
   'Warum können Wohnungsbau und Zuzug gleichzeitig auftreten, ohne dass daraus allein eine exakte Miete folgt?',
   {derived:{pressure:derived('Preisdruck (Differenz)', 'difference', 'demand','supply')},levels:{guided:{demand:80},challenge:{demand:105,budget:10}}}),
  scenario('city','city-bus-links','s61-evo05-pendler','Buslinien für zwei Ortsteile',
   'Vergleiche Erreichbarkeit mit der bloßen Auslastung einer Buslinie.',
   'Am Bahnhof starten zwei Linien. Eine verbindet ein dichtes Quartier, die andere einen kleineren Ortsteil ohne Alternativverbindung. Es gibt sechs Zusatzfahrten.',
   'Die Nachfrage ist als Bedarfsschätzung gegeben. Eine Fahrt gilt als nutzbar, wenn die Anschlusszeit passt. Die Punktwerte sind fiktiv.',
   ['ATLAS · Pendlersaldo und funktionale Stadtregionen'],{access:metric('Erreichte Haushalte',32,0,200),rides:metric('Zusatzfahrten',6,0,12),load:metric('Spitzenlast (Punkte)',45)},
   stage('Das Ziel ist Erreichbarkeit in beiden Ortsteilen. Wie teilst du die Zusatzfahrten ein?', ['Viele Fahrgäste pro Bus und eine gute Versorgung aller Orte sind unterschiedliche Ziele.'],[
    decision('balance','Zusatzfahrten aufteilen und Bahnhofanschlüsse abstimmen',true,{access:34,rides:-6,load:8},'Beide Orte erhalten nutzbare Umstiege. In dieser Schätzung verdoppelt sich die erreichbare Haushaltszahl.'),
    decision('central','Alle Fahrten in den bereits dicht bedienten Korridor legen',false,{access:11,rides:-6,load:24},'Die Linie wird stark genutzt; der zweite Ortsteil erhält keinen besseren Zugang.'),
    decision('offpeak','Alle Fahrten ohne Anschluss in ruhige Stunden legen',false,{access:5,rides:-6,load:2},'Mehr Fahrten mit langen Wartezeiten verbessern den Zugang nur wenig.')
   ]),
   stage('Welche Daten helfen nach vier Wochen zu prüfen, ob der Ortsteil besser angebunden ist?', ['Zähle auch Menschen, die vom früheren Fahrplan gar nicht profitieren konnten.'],choice('Erreichbare Ziele und Umstiegszeiten getrennt nach Ortsteil','Nur die Zahl verkaufter Tickets der gesamten Stadt','access','Diese Messungen zeigen, wem der Fahrplan wie hilft. Der Wert markiert die zusätzliche Erhebung.','Die Gesamtzahl kann steigen, obwohl der schlechter angebundene Ortsteil kaum profitiert.')),
   'Unter welchem anderen öffentlichen Ziel könnte die zentral gebündelte Linie sinnvoll sein?'),
  scenario('city','city-rain-square','s99-k13-b08-watershed-lesson','Ein Platz nach dem Starkregen',
   'Verknüpfe Versiegelung, Abfluss und Rückhalt beim Entwurf eines Platzes.',
   'Die fiktive Stadt will den tiefer gelegenen Platz bei Starkregen entlasten. Die Fläche soll weiter zu Fuß nutzbar bleiben.',
   'Abflussindex = Regenlast minus Rückhaltekapazität. Die Werte sind dimensionslose Modellpunkte. Bodenarten, Vorfeuchte und Fließwege beeinflussen reale Orte zusätzlich.',
   ['ATLAS · Einzugsgebiete und Oberflächenabfluss'],{rain:metric('Regenlast',68),storage:metric('Rückhalt',16),use:metric('Fußläufige Nutzbarkeit',54)},
   stage('Welche Gestaltung erhöht den Rückhalt und lässt einen nutzbaren Weg bestehen?', ['Unterscheide Weiterleiten und zeitweiliges Speichern des Wassers.'],[
    decision('garden','Versickerungsbeete neben einem befestigten Fußweg',true,{storage:24,use:4},'Im Modell wird Wasser zurückgehalten; der befestigte Weg bleibt verfügbar.'),
    decision('pave','Die ganze Fläche wasserundurchlässig pflastern',false,{storage:-9,use:7},'Der direkte Weg verbessert sich, aber der Rückhalt sinkt.'),
    decision('pipe','Wasser schneller zum nächsten Tiefpunkt leiten',false,{storage:0,use:4},'Die Maßnahme verlagert Wasser. Sie schafft keinen zusätzlichen Rückhalt.')
   ]),
   stage('Eine Woche Regen hat die Böden bereits durchnässt. Wie belastest du die Variante im nächsten Test?', ['Gesättigter Boden kann weniger zusätzliches Wasser aufnehmen.'],[
    decision('wet','Rückhaltevermögen verringern und erneut rechnen',true,{storage:-8},'Das Modell stellt die teilweise ausgeschöpfte Aufnahmefähigkeit dar.'),
    decision('dry','Rückhaltevermögen erhöhen, weil es schon geregnet hat',false,{storage:8},'Damit modellierst du fälschlich mehr freien Speicher. Unter nassen Bedingungen bleibt tendenziell weniger Kapazität.')
   ]),
   'Welche Messung wäre nötig, bevor du die fiktiven Modellpunkte auf einen echten Platz überträgst?',
   {derived:{runoff:derived('Abflussindex','difference','rain','storage')},levels:{guided:{rain:50},challenge:{rain:92}}}),
  scenario('summit','summit-water','s47-u08-interests-lesson','Drei Gemeinden, ein Fluss',
   'Unterscheide Verhandlungspositionen von Interessen und finde einen überprüfbaren Kompromiss.',
   'Stadt A fordert mehr Wasser; B braucht eine Mindestmenge für Bewässerung; C will einen Trockenphasen-Puffer. Alle drei sollen einer Regel zustimmen.',
   'Die Becken verfügen über fiktive Modell­einheiten. Akzeptanz ist eine vereinfachte Rückmeldung auf abgedeckte Interessen.',
   ['ATLAS · Interessen, Positionen und Verhandlungsoptionen'],{water:metric('Gemeinsamer Puffer',24),accept:metric('Abgedeckte Interessen',0,0,3),checks:metric('Überprüfbare Regeln',0,0,5)},
   stage('Welcher erste Vorschlag behandelt die genannten Interessen zusammen?', ['Die genannten Forderungen verraten, welches Problem jede Seite lösen will.'],[
    decision('allocation','Mindestmengen und einen getrennten Trockenpuffer festlegen',true,{accept:3,water:-5},'Der Vorschlag bietet Nutzungssicherheit und lässt eine Reserve.'),
    decision('highest','Die öffentlich lauteste Forderung zuerst vollständig erfüllen',false,{accept:1,water:-20},'Der Puffer schrumpft und zwei Interessen bleiben offen.'),
    decision('promise','Allen die Wunschmenge versprechen, ohne den Haushalt zu prüfen',false,{accept:0,water:-24},'Die Forderungen sind nicht mit der verfügbaren Menge abgeglichen.')
   ]),
   stage('Welche Ergänzung macht die Einigung überprüfbar?', ['Die Beteiligten sollten denselben Auslösepunkt unabhängig feststellen können.'],choice('Messstelle, Schwellenwert und Anpassungstermin für alle festlegen','Bei sehr wenig Wasser nach Gefühl neu entscheiden','checks','Die gemeinsame Messregel schafft eine überprüfbare Grundlage.','Ohne festgelegte Größe können Beteiligte dieselbe Lage verschieden auslegen.')),
   'Welcher Teil deiner Vereinbarung behandelt ein Interesse, das in den Ausgangspositionen leicht übersehen wird?'),
  scenario('summit','summit-commons','s45-u08-collective-lesson','Ein gemeinsamer Frühwarndienst',
   'Erkenne das Trittbrettfahrerproblem und entwirf eine Hilfe zur Kooperation.',
   'Vier Regionen verhandeln über einen gemeinsamen Hochwasser-Frühwarndienst. Auch eine nicht beitragende Region würde Warnmeldungen empfangen.',
   'Der Warnnutzen ist fiktiv und hängt vom erreichten Finanzierungsstand ab. Die Simulation bewertet die Abdeckung einer überprüfbaren Beitragsregel.',
   ['ATLAS · Kollektive Güter und internationale Kooperation'],{finance:metric('Gesicherte Beitragsanteile',30),coverage:metric('Abgedeckte Regionen',0,0,4),checks:metric('Prüfschritte',0,0,5)},
   stage('Welche Regel adressiert den Anreiz, auf die Beiträge der anderen zu warten?', ['Die Empfangsmöglichkeit allein veranlasst eine Region noch nicht zu zahlen.'],[
    decision('matching','Vorab anteilige Zusagen mit gemeinsamem Startschwellenwert einholen',true,{finance:48,coverage:4},'Jede Zusage ist an genügend andere Zusagen gekoppelt. Vier Regionen wären abgedeckt.'),
    decision('voluntary','Beiträge erst nach Start unverbindlich erfragen',false,{finance:10,coverage:1},'Der Nutzen wird erwartet, auch wenn eine Region ihren Beitrag aufschiebt.'),
    decision('same','Gleiche Zahlungsfähigkeit für alle Regionen unterstellen',false,{finance:15,coverage:2},'Eine Annahme über Zahlungsfähigkeit löst den Anreiz zum Abwarten nicht.')
   ]),
   stage('Welche Information prüft, ob die Finanzierungsregel tatsächlich eingehalten wird?', ['Eine zugesagte Bedingung kannst du anhand tatsächlicher Zahlungen überprüfen.'],choice('Bestätigte Beiträge und Dienstumfang zum festgelegten Stichtag','Nur die Zahl positiver öffentlicher Stellungnahmen','checks','Damit ist ein Abgleich zwischen Beiträgen und vereinbarter Leistung möglich.','Öffentliche Zustimmung ist kein Nachweis geleisteter Beiträge.')),
   'Welche Leistungen sind in dem Beispiel gemeinsam nutzbar, und warum beeinflusst das die Finanzierung?'),
  scenario('summit','summit-mandate','s47-u08-mandate-lesson','Ein Mandat mit klaren Grenzen',
   'Trenne Übereinkunft am Tisch, Mandat und wirksame Bestätigung.',
   'Ein fiktiver Austauschrat verhandelt über gegenseitige Anerkennung von Kursen. Deine Delegation darf einen Pilotbetrieb zusagen; über Dauergeltung entscheidet der Rat.',
   'Vertrauen und Beschlussspielraum sind fiktive Indikatoren. Bewertet wird die saubere Zuordnung von Zuständigkeiten.',
   ['ATLAS · Verhandlungsmandat und Glaubwürdigkeit'],{trust:metric('Vertrauen',55),authority:metric('Genutzter Mandatsspielraum',0,0,8),sections:metric('Eindeutige Vertragsabschnitte',0,0,5)},
   stage('Die andere Seite möchte eine dauerhafte Verpflichtung sofort unterschreiben. Wie antwortest du?', ['Die Delegation kann nur im Rahmen des bestehenden Auftrags zusagen.'],[
    decision('pilot','Pilotbetrieb zusagen und Dauerlösung unter Ratsvorbehalt stellen',true,{trust:12,authority:4},'Die Zusage bleibt innerhalb des Mandats; die andere Seite kennt den weiteren Beschlussweg.'),
    decision('permanent','Dauerregel verbindlich zusagen',false,{trust:-20,authority:8},'Die Delegation verspricht etwas, wofür der Auftrag fehlt.'),
    decision('vague','„Wir werden sehen“ versprechen, ohne zwischen Pilot und Dauer zu trennen',false,{trust:-7},'Die Antwort vermeidet eine klare, überprüfbare Verpflichtung.')
   ]),
   stage('Was gehört in die gemeinsame Niederschrift?', ['Eine spätere Entscheidung braucht ein erkennbares Verfahren.'],choice('Pilotdauer, zuständiges Gremium und Termin der Bestätigung getrennt aufführen','Nur den gewünschten Endzustand festhalten','sections','Die Niederschrift zeigt, was jetzt gilt und was später beschlossen werden muss.','Die Niederschrift ließe offen, welche Zusage bereits wirksam ist.')),
   'Wie könntest du fehlenden Entscheidungsspielraum offenlegen und trotzdem ein gemeinsames Ergebnis erreichen?'),
  scenario('detective','detective-base-rate','s96-u08-base-lesson','Die auffälligen Lieferkisten',
   'Nutze absolute Häufigkeiten, um einen Alarm mit vielen Fehlmeldungen zu erklären.',
   'Von 1.000 Kisten sind 20 falsch etikettiert. Die Kontrolle findet alle 20. Unter den übrigen 980 Kisten schlägt sie 98-mal irrtümlich an.',
   'Die Stichprobe ist fiktiv und vollständig beschrieben. Die Prozentzahl bezieht sich auf die Kisten mit Alarm.',
   [stats],{wrong:metric('Tatsächliche Treffer',20,0,1000),'false-alarm':metric('Falsche Alarme',98,0,1000),separated:metric('Getrennt geprüfte Gruppen',0,0,2)},
   stage('Welche Gesamtzahl brauchst du, um den Anteil wirklich falsch etikettierter Kisten unter allen Alarmen zu berechnen?', ['Die Bezugsgruppe enthält alle Alarme, auch falsche.'],[
    decision('flagged','20 + 98 = 118',true,{separated:2},'118 Kisten lösen einen Alarm aus; davon sind 20 falsch etikettiert.'),
    decision('all','1.000',false,{separated:1},'1.000 wäre der Nenner für einen Anteil unter allen Kisten.'),
    decision('defect','20',false,{},'20 zählt nur die tatsächlichen Treffer und lässt die Fehlalarme weg.')
   ]),
   stage('Wie viel Prozent der alarmierten Kisten sind wirklich falsch etikettiert? Gib den Wert auf ungefähr einen Prozentpunkt genau ein.', ['Teile die Treffer durch die Summe aus Treffern und Fehlalarmen.'],[
    decision('correct','Anteil nach Bezugsgruppe berechnet',true,{},'20 / 118 sind ungefähr 17 %.'),
    decision('other','Anderen Wert berechnet',false,{},'Der Anteil ist 20 / 118, also etwa 17 %. Die Frage betrifft ausschließlich Kisten mit Alarm.')
   ],{metric:'share', tolerance:1, success:'correct', failure:'other', feedback:'Gib einen Zahlenwert ohne Prozentzeichen ein.'}),
   'Warum kann eine Kontrolle alle wirklichen Fehler finden und einen Alarm trotzdem häufig zu Unrecht auslösen?',
   {derived:{flagged:derived('Alarme insgesamt','sum','wrong','false-alarm'),share:derived('Trefferanteil der Alarme (%)','percentage','wrong','flagged')},hidden:['share']}),
  scenario('detective','detective-coincidence','s96-k13-correlation-causation-lesson','Das Rätsel der Parkbesuche',
   'Nutze eine Drittvariable, um zwei plausible Erklärungen zu unterscheiden.',
   'Die Akte enthält zwei Wochen. In beiden verkaufen Parkkioske an warmen Tagen mehr Eis und verleihen mehr Fahrräder. An kühlen Tagen sinken beide Zahlen.',
   'Die Akte enthält keine zufällige Zuweisung und dient als Beispiel für eine mögliche gemeinsame Ursache. Ein Zusammenhang ist beobachtet, seine Entstehung bleibt zu prüfen.',
   [stats],{hypotheses:metric('Plausible geprüfte Hypothesen',0,0,4),comparison:metric('Zusätzliche Vergleichsgruppen',0,0,6)},
   stage('Welche Erklärung ist mit den vorliegenden Daten vereinbar und braucht keine direkte Wirkung von Eis auf Fahrradverleih?', ['Eine gemeinsame Ursache kann beide Reihen gleichzeitig verändern.'],[
    decision('weather','Warme Tage erhöhen beide Nachfragen.',true,{hypotheses:1},'Die Temperatur könnte beide Verhaltensweisen beeinflussen. Die Beobachtung allein beweist diese Geschichte noch nicht.'),
    decision('direct','Jede zusätzliche Eiskugel verursacht automatisch eine zusätzliche Fahrradfahrt.',false,{},'Ein konkretes Verhältnis oder ein kausaler Pfeil folgt aus der gemeinsamen Tagesentwicklung nicht.'),
    decision('none','Eine gemeinsame Ursache ist ausgeschlossen, weil in beiden Wochen derselbe Trend vorkommt.',false,{},'Eine gemeinsame Ursache kann in beiden Wochen wirken.')
   ]),
   stage('Welcher nächste Vergleich ist besonders geeignet, um die Wettererklärung näher zu prüfen?', ['Wenn die Temperatur ähnlich ist, kann sie Unterschiede zwischen Tagen weniger leicht erklären.'],choice('Tage mit ähnlicher Temperatur und ähnlichen Öffnungszeiten getrennt vergleichen','Alle Tage erneut in einer gemeinsamen Summe ausgeben','comparison','Ein Vergleich innerhalb ähnlicher Bedingungen hilft, die Wettererklärung von Alternativen abzugrenzen.','Die gemeinsame Summe verdeckt Unterschiede zwischen warmen und kühlen Tagen.')),
   'Welche zusätzliche Ursache könnte neben Temperatur beide Reihen verändern, und welche Daten würden helfen?'),
  scenario('detective','detective-archive-letter','s95-t2-grundlagen','Zwei Briefe, dieselbe Sitzung',
   'Beurteile die Reichweite zweier widersprüchlicher historischer Zeugnisse.',
   'In einer fiktiven Akte nennt der Organisator die Sitzung in einem Rundbrief „einstimmig“. Im privaten Tagebuch einer Teilnehmerin steht, sie habe einen Einwand eingebracht. Die Anwesenheitsliste ist vorhanden.',
   'Die Akte beschränkt sich auf drei fiktive Quellen. Eine Äußerung in der Diskussion und eine spätere Abstimmung können auseinanderfallen.',
   ['ATLAS · Quellenkritik'],{checked:metric('Geprüfte Quellenbeziehungen',0,0,4),open:metric('Offene Behauptungen',3,0,5)},
   stage('Welche Arbeitshypothese behält beide Hinweise sinnvoll im Blick?', ['Suche nach einem Unterschied zwischen dem Gegenstand beider Aussagen.'],[
    decision('timing','In der Debatte gab es Einwände; die Schlussabstimmung könnte dennoch einstimmig gewesen sein.',true,{checked:2,open:-1},'Die Hypothese trennt Diskussion von Abstimmung und lässt sich mit einem Protokoll prüfen.'),
    decision('public','Ein öffentlicher Brief ist immer glaubwürdiger. Das Tagebuch streichen.',false,{checked:1},'Öffentlichkeit allein macht eine Aussage nicht zuverlässig. Die Zielgruppe kann den Bericht geprägt haben.'),
    decision('private','Ein privates Tagebuch widerlegt jede öffentliche Mehrheitsangabe.',false,{checked:1},'Ein privater Bericht über einen Einwand sagt nicht zwangsläufig etwas über die Schlussabstimmung aus.')
   ]),
   stage('Welches zusätzliche Dokument könnte am direktesten zwischen Diskussion und Beschluss unterscheiden?', ['Die Anwesenheitsliste belegt Präsenz, keine Stimmabgabe.'],choice('Ein datiertes Sitzungsprotokoll mit Verlauf und Abstimmungsergebnis','Eine zweite Abschrift der unveränderten Anwesenheitsliste','checked','Ein solches Protokoll kann Einwände und Ergebnis getrennt dokumentieren.','Die Abschrift bietet keine neue Information zum Verlauf der Sitzung.')),
   'Wie würdest du den Stand der Ermittlungen formulieren, solange kein Protokoll gefunden wurde?'),
  scenario('time','time-printing','s57-u08-printing-lesson','Nachrichten in der Druckstadt',
   'Rekonstruiere, wie technische, sprachliche und soziale Bedingungen die Verbreitung gedruckter Texte beeinflussen.',
   'Ein fiktiver Verleger im 16. Jahrhundert kann ein kleines Heft in zwei Ausgaben verbreiten. Ein Händlerbrief und eine Preisliste beschreiben die verfügbaren Vertriebswege.',
   'Die fiktiven Auflagen bilden ein Wirkungsmodell ab. Der europäische Buchdruck mit beweglichen Lettern ist historisch belegt; die angezeigten Absatzwerte und Entscheidungen sind hypothetisch.',
   ['ATLAS · Buchdruck und Wissenszirkulation'],{copies:metric('Verteilbare Exemplare',20,0,250),reach:metric('Erreichte Lesekreise',1,0,12),cost:metric('Vertriebskosten',0,0,80)},
   stage('Welche Variante berücksichtigt sowohl Vervielfältigung als auch Erreichbarkeit neuer Lesergruppen?', ['Verbreitung hängt außerdem von Sprache und Vertrieb ab.'],[
    decision('print','Ein günstiges Heft in regional geläufiger Sprache drucken und über Händler anbieten',true,{copies:140,reach:5,cost:22},'Günstigere Vervielfältigung und Vertriebswege greifen ineinander. Die Zahlen sind Modellwerte.'),
    decision('store','Auflage erhöhen, die Hefte aber im Lager behalten',false,{copies:140,reach:0,cost:18},'Die Druckmenge wächst, ohne Menschen außerhalb des bisherigen Kreises zu erreichen.'),
    decision('price','Nur wenige besonders teure Exemplare herstellen',false,{copies:4,reach:0,cost:30},'Das kann ein anderes Geschäftsziel verfolgen. Der Zugang für weitere Kreise wächst kaum.')
   ]),
   stage('Was wäre ein Beleg dafür, dass ein realer Text eine bestimmte Stadt erreichte?', ['Suche eine Quelle, die den Ort mit genau diesem Druck verbindet.'],choice('Ein überprüfbarer Händlerbeleg mit Ort und Titel oder ein zeitgenössischer Brief über den Text','Das fiktive Absatzdiagramm dieser Simulation','reach','Zeitgenössische Belege können eine konkrete Verbreitungsroute dokumentieren.','Das Modell erklärt Möglichkeiten; es ist keine historische Quelle.')),
   'Nenne zwei historische Bedingungen, die die Verbreitung unabhängig von der Drucktechnik begrenzen konnten.'),
  scenario('time','time-industry','s55-k09-z10-industrialtransition-lesson','Wege in die Industriestadt',
   'Vergleiche wirtschaftliche und soziale Faktoren der Industrialisierung, ohne einen einzigen Grund zu unterstellen.',
   'Eine fiktive Stadt erhält eine neue Bahnstation. Ein Firmenregister, Wohnkosten und eine Bevölkerungszählung werden in der Arbeitsmappe für eine Ausstellung zusammengeführt.',
   'Industrialisierung und Urbanisierung sind historisch dokumentiert. Die Stadtwerte sind hypothetisch. Die verwendeten Modellwerte bilden jeweils nur einen Teil möglicher Wechselwirkungen ab.',
   ['ATLAS · Industrialisierung als wirtschaftlicher und sozialer Wandel'],{jobs:metric('Erreichbare Arbeitsplätze',28,0,150),homes:metric('Wohnraumindex',40),crowding:metric('Haushalte mit Wohnraumbedarf',0,0,150)},
   stage('Welche Erwartung nimmst du als überprüfbare Hypothese in die Ausstellung auf?', ['Arbeitsplätze und verfügbarer Wohnraum können sich unterschiedlich schnell verändern.'],[
    decision('mixed','Günstiger Transport kann Betriebe anziehen; mehr Zuzug kann den Wohnungsdruck erhöhen.',true,{jobs:32,crowding:20},'Beide Folgen sind möglich und brauchen unterschiedliche Belege.'),
    decision('certain','Mit dem Bahnanschluss verbessert sich das Wohnen aller Haushalte automatisch.',false,{jobs:32,homes:18,crowding:20},'Die scheinbare Verbesserung setzt zusätzliche Annahmen voraus, für die die Mappe noch keinen Beleg liefert.'),
    decision('single','Den Wandel vollständig durch einen einzigen Erfinder erklären.',false,{jobs:5},'Die Hypothese vernachlässigt Infrastruktur, Arbeit und Wohnbedingungen.')
   ]),
   stage('Wie prüfst du, ob der zeitliche Zusammenhang mit der Bahn allein ausreicht?', ['Suche verschiedene Orte und unabhängige Quellen mit vergleichbaren Größen.'],choice('Zeitreihen anderer Städte und mögliche Faktoren wie Fabrikgründungen vergleichen','Nur Baujahr und Bevölkerungszahl eines einzigen Jahres nebeneinanderstellen','homes','Ein Vergleich kann Alternativerklärungen sichtbar machen. Der Modellwert markiert, dass zusätzliche Wohnungsdaten einfließen.','Eine einmalige Gegenüberstellung zeigt noch keine Entwicklung oder alternative Ursache.')),
   'Welche neue Quelle würdest du suchen, um die Erfahrungen von Arbeiterfamilien in der Ausstellung zu ergänzen?'),
  scenario('time','time-counterfactual','s55-evo12-historical-counterfactual','Die Brücke, die später eröffnet',
   'Formuliere einen prüfbaren Alternativverlauf, dessen Nebenannahmen sichtbar bleiben.',
   'In den fiktiven Stadtakten von 1895 steht, dass eine Brücke eröffnet wurde. Du prüfst, was bei einer Verschiebung um ein Jahr plausibel gewesen wäre.',
   'Alle Stadtangaben sind fiktiv. Die zeitweilige Fähre und unveränderte Nachfrage sind Annahmen. Die Szenariowerte zeigen Möglichkeiten, keine beobachteten historischen Tatsachen.',
   ['ATLAS · Historische Kontrafaktik und Kausalitätsfragen'],{bridge:metric('Brückenübergänge pro Tag',70,0,220),ferry:metric('Fährübergänge pro Tag',30,0,150),recorded:metric('Geprüfte Belege',1,0,5)},
   stage('Welche Modelländerung eignet sich am besten, um die Wirkung der Verzögerung einzugrenzen?', ['Ändere zunächst nur die Eröffnung und benenne Ersatzmöglichkeiten.'],[
    decision('delay','Für ein Jahr keine Brückennutzung ansetzen und die Fähre getrennt betrachten',true,{bridge:-70,ferry:16},'Die veränderte Annahme ist nachvollziehbar und die Fähre als Ersatz sichtbar.'),
    decision('everything','Brücke, Nachfrage und Stadtbevölkerung zugleich stark verändern',false,{bridge:-70,ferry:-12},'Mehrere gleichzeitige Änderungen erschweren es, Folgen der Brückenverzögerung zu erkennen.'),
    decision('relabel','Den dokumentierten Eröffnungstermin in der Chronik umdatieren',false,{recorded:-1},'Ein Alternativverlauf gehört getrennt neben den dokumentierten Ablauf.')
   ]),
   stage('Welcher Befund könnte die Annahme zur Fähre begrenzen?', ['Eine Annahme ist belastbarer, wenn du zeitgenössische Kapazitätsgrenzen belegen kannst.'],choice('Ein historischer Fährfahrplan mit Fahrtenzahl und Nutzlast','Die heutige Zahl der täglichen Autoüberfahrten','recorded','Der Fahrplan kann die damals mögliche Ersatzleistung eingrenzen.','Heutiger Verkehr sagt wenig über die Fährkapazität im Jahr 1895.')),
   'Wie würdest du dokumentierten Befund und hypothetische Folge in zwei getrennten Sätzen formulieren?'),
  scenario('ecology','eco-pond-bloom','s99-t4-grundlagen','Wenn der Teich trüb wird',
   'Erkläre die Folge eines Nährstoffeintrags für Algen und Sauerstoff im Wasser.',
   'Der Schulteich wird nach starken Regenfällen trüb. In der fiktiven Messreihe steigt der Nährstoffindex vor dem sichtbaren Algenwachstum.',
   'Die Simulation zeigt eine mögliche Eutrophierung. Der Abbau abgestorbener Biomasse kann gelösten Sauerstoff verbrauchen. Temperatur, Strömung und Tageszeit sind ausgeblendet.',
   [biology],{nutrients:metric('Nährstoffindex',38),algae:metric('Algenindex',24),oxygen:metric('Sauerstoffindex',65)},
   stage('Welche Veränderung modelliert zusätzlichen Nährstoffeintrag mit verzögerter Folge?', ['Mehr Biomasse kann nach dem Absterben zu stärkerem Abbau führen.'],[
    decision('cycle','Nährstoffe erhöhen, dann Algenwachstum und späteren Abbau einrechnen',true,{nutrients:30,algae:38,oxygen:-28},'Die Größen reagieren nacheinander. Der Abbau abgestorbener Algen senkt im Modell den Sauerstoffwert.'),
    decision('oxygen','Den Sauerstoff dauerhaft erhöhen, weil jede Alge ständig Sauerstoff abgibt',false,{nutrients:30,algae:38,oxygen:15},'Photosynthese allein bildet weder Atmung noch Abbau ab.'),
    decision('none','Zusätzliche Nährstoffe verändern keine Modellgröße',false,{},'Die Beobachtungen motivieren eine Hypothese über das Wachstum. Eine unveränderte Rechnung prüft sie nicht.')
   ]),
   stage('Welche Messreihe prüft besonders gut, ob Sauerstoff zeitweilig knapper wird?', ['Ein einzelner Mittagswert kann starke Tag-Nacht-Unterschiede verbergen.'],[
    decision('sequence','Mehrere Tage morgens und nachmittags messen, auch nach Rückgang der Algenblüte',true,{oxygen:-4},'Der angezeigte Mindestindex berücksichtigt nun einen zusätzlichen niedrigen Morgenwert.'),
    decision('single','Einmal bei heller Mittagssonne an der Oberfläche messen',false,{oxygen:6},'Die Einzelmessung kann einen höheren Wert zeigen und niedrige Zeiten übersehen.')
   ]),
   'Warum können viele Algen und wenig gelöster Sauerstoff im selben Teich auftreten?'),
  scenario('ecology','eco-corridor','s99-evo06-fragmentation','Eine Wiese mit zwei Inseln',
   'Unterscheide verfügbare Habitatfläche von funktionaler Vernetzung.',
   'Eine fiktive Bestäuberpopulation nutzt zwei getrennte Wiesen. Eine Straße liegt zwischen ihnen. Drei Renaturierungspläne haben ungefähr gleiche Kosten.',
   'Die Indexwerte stehen für Habitatfläche und erreichbare Verbindungen. Welche Barriere wie stark wirkt, hängt in Wirklichkeit von der konkreten Art ab.',
   [biology],{habitat:metric('Nutzbare Habitatfläche',55),links:metric('Nutzbare Übergänge',1,0,9),checks:metric('Beobachtete Habitatmerkmale',0,0,6)},
   stage('Welche Maßnahme prüft Vernetzung, ohne zugleich die gesamte Habitatfläche stark zu verändern?', ['Zwei gleich große Lebensräume können unterschiedlich gut verbunden sein.'],[
    decision('link','Fehlende Tritthabitate zwischen den Wiesen ergänzen',true,{habitat:3,links:3},'Mit kleiner Veränderung der Fläche werden mehr erreichbare Übergänge modelliert.'),
    decision('grow','Eine einzelne Wiese weit weg von der Straße stark erweitern',false,{habitat:30},'Die Fläche wächst, die Zahl der Übergänge bleibt gleich.'),
    decision('wall','Beide Wiesen an der Straße mit einer zusätzlichen undurchlässigen Barriere begrenzen',false,{links:-1},'Im Modell fällt die letzte Verbindung weg.')
   ]),
   stage('Was hilft zu prüfen, ob eine Pflanzenart und eine Insektenart dieselbe Verbindung nutzen können?', ['Mobilität und Ausbreitungsmechanismen sind artspezifisch.'],choice('Für jede Art die Art der Ausbreitung und beobachtete Übergänge erheben','Die Verbindung für alle Arten gleich bewerten, weil die Kartendistanz identisch ist','checks','Die artbezogenen Beobachtungen können unterschiedliche Vernetzung sichtbar machen.','Die Karte allein zeigt keine artspezifischen Barrieren.')),
   'Unter welcher Bedingung könnte mehr zusammenhängende Fläche hilfreicher sein als zusätzliche Trittsteine?'),
  scenario('ecology','eco-food-web','s21-k13-ecosystem-energy-lesson','Wer ernährt wen auf der Wiese?',
   'Verfolge die Energieübertragung entlang zweier trophischer Ebenen und ihre Modellgrenzen.',
   'Eine Wiese bindet in diesem Lernmodell 1.000 Energieeinheiten in Pflanzenbiomasse. Für jede nächste Ebene sind hier beispielhaft 10 % verfügbar.',
   'Die 10 % sind ein didaktischer Parameter, kein allgemeines Naturgesetz. Das Modell bildet zwei Übertragungen ab und ignoriert mehrere Nahrungsquellen.',
   [biology],{plants:metric('Energie in Pflanzenbiomasse',1000,0,2000),rate:metric('Transferfaktor',0.1,0,1),checks:metric('Geprüfte Beziehungen',0,0,5)},
   stage('Auf welchen Wert wendest du den zweiten Faktor an?', ['Der zweite Empfänger hat Zugang zur Energie der direkt vorherigen Ebene.'],[
    decision('prey','Auf die bereits bei Pflanzenfressern verfügbare Energie',true,{checks:1},'Aus 1.000 werden zuerst 100 und dann 10 Energieeinheiten.'),
    decision('plants','Erneut auf die ursprünglichen 1.000 Einheiten',false,{},'Damit überspringst du die erste Übertragung.'),
    decision('subtract','Jeweils 10 Einheiten abziehen',false,{},'10 Prozent entsprechen hier einem Faktor und keiner konstanten Energiemenge.')
   ]),
   stage('Die Pflanzenenergie steigt um 200 Einheiten, der Transferfaktor bleibt gleich. Welche Folgerung passt?', ['Mit festem Faktor wachsen beide folgenden Ebenen proportional mit.'],[
    decision('yes','Die zweite Konsumentenebene gewinnt 2 Energieeinheiten.',true,{plants:200},'Der Anstieg wird zweimal mit 0,1 multipliziert. 200 × 0,1 × 0,1 = 2.'),
    decision('no','Die zweite Konsumentenebene gewinnt die vollen 200 Einheiten.',false,{plants:200},'Ein Teil der Energie steht für jede nachfolgende Ebene nicht mehr zur Verfügung.')
   ]),
   'Warum kann ein reales Nahrungsnetz von der hier gezeigten Übertragungskette abweichen?',
   {derived:{herbivores:derived('Energie bei Pflanzenfressern','product','plants','rate'),predators:derived('Energie der zweiten Konsumentenebene','product','herbivores','rate')}}),
  scenario('language','language-cafe','s1-k09-z12-partitif-lesson','Au café · Etwas Wasser bestellen',
   'Formuliere eine höfliche Mengenangabe und korrigiere ein Missverständnis.',
   'Du sitzt in einem fiktiven Café. Die Karte nennt eau plate und eau gazeuse. Du möchtest stilles Wasser.',
   'Die Gesprächsantworten sind endliche geprüfte Beispiele. Abweichende verständliche Sätze dürfen selbst verglichen werden. Es gibt keine automatische Aussprachebewertung.',
   ['ATLAS · Teilungsartikel und Mengenangaben'],{order:metric('Geklärte Bestellangaben',0,0,4),water:metric('Bestellte Getränke',0,0,2)},
   stage('Bedienung · « Vous désirez ? » – Bestelle stilles Wasser ohne bestimmte Behältergröße.', ['Eau plate ist stilles Wasser. Eine unbestimmte Menge wird hier mit de l’eau ausgedrückt.'],[
    decision('yes','De l’eau plate, s’il vous plaît.',true,{order:1,water:1},'Die Menge bleibt offen, die gewünschte Sorte wird klar.'),
    decision('no','De l’eau gazeuse, s’il vous plaît.',false,{order:1,water:1},'Der Satz ist korrekt formuliert, bezeichnet aber Sprudelwasser.')
   ],textRule(["De l'eau plate, s'il vous plaît","Je voudrais de l'eau plate, s'il vous plaît","Je voudrais de l'eau plate","Un peu d'eau plate, s'il vous plaît","De l'eau plate"],'Vergleiche deine Bitte mit den Beispielen. Gültige Varianten können hier fehlen.')),
   stage('Die Bedienung fragt « Une bouteille ? ». Du willst ein Glas. Welche Antwort nennt die richtige Behältermenge?', ['Nach verre steht de, vor eau wird daraus d’.'],[
    decision('yes','Un verre d’eau plate, s’il vous plaît.',true,{order:1},'Ein Glas wird ausdrücklich bestellt. Nach „un verre“ steht d’eau.'),
    decision('no','Une bouteille d’eau plate, s’il vous plaît.',false,{order:1},'Der Satz ist grammatisch korrekt. Une bouteille ist eine Flasche.')
   ],textRule(["Un verre d'eau plate, s'il vous plaît","Un verre d'eau plate","Un verre, s'il vous plaît"],'Vergleiche, ob dein Satz ein Glas oder eine Flasche nennt.')),
   'Erkläre den Unterschied zwischen « de l’eau » und « un verre d’eau » für jemanden, der gerade bestellt.'),
  scenario('language','language-station','s1-evo14-indirect-questions','À la gare · Das Gleis erfragen',
   'Bilde eine indirekte Frage und prüfe eine Verständnisannahme zur Gleisnummer.',
   'Du willst am Bahnhof wissen, von welchem Gleis ein Zug abfährt. Am Schalter steht eine Informationstafel.',
   'Die Liste automatisiert bewertbarer Sätze ist bewusst klein. Die Gesprächsphase prüft Wortstellung und Hör- beziehungsweise Leseverstehen getrennt.',
   ['ATLAS · Indirekte Fragen und Wortstellung'],{question:metric('Geklärte Fahrplanfragen',0,0,4),track:metric('Ausgewähltes Gleis',0,0,12)},
   stage('Formuliere höflich « Können Sie mir sagen, von welchem Gleis der Zug abfährt? »', ['Nach „Pouvez-vous me dire…“ folgt im eingebetteten Fragesatz die Abfolge „le train part“.'],[
    decision('yes','Pouvez-vous me dire de quel quai le train part ?',true,{question:1},'Das Fragewort eröffnet den Nebensatz; danach stehen Subjekt und Verb in dieser Reihenfolge.'),
    decision('no','Pouvez-vous me dire de quel quai part-il le train ?',false,{},'„Part-il“ enthält eine direkte Inversion mit einem zusätzlichen Pronomen. Hier genügt „le train part“.')
   ],textRule(["Pouvez-vous me dire de quel quai le train part","Pourriez-vous me dire de quel quai le train part","Vous pouvez me dire de quel quai le train part","Vous savez de quel quai le train part"],'Verwende eine passende höfliche Einleitung und vergleiche dann die eingebettete Wortstellung.')),
   stage('Am Schalter sagt man « De la voie six, pas de la voie dix. » Welches Gleis wählst du?', ['Die Aussage nach „pas de“ korrigiert die mögliche falsche Annahme.'],[
    decision('six','Gleis 6',true,{track:6,question:1},'Six ist sechs. Pas de la voie dix schließt Gleis zehn aus.'),
    decision('ten','Gleis 10',false,{track:10},'Dix bedeutet zehn, steht aber hier im verneinten Teil.')
   ]),
   'Welche Rückfrage kannst du stellen, wenn du die erste Zahl akustisch nicht verstanden hast?',
   {audio:{check:'De la voie six, pas de la voie dix.'}}),
  scenario('language','language-hostel','s1-k13-conditionnel-lesson','À l’auberge · Um ein ruhigeres Zimmer bitten',
   'Nutze eine höfliche Bitte und unterscheide Tage von Übernachtungen.',
   'In einer fiktiven Unterkunft hörst du nachts Verkehr. An der Rezeption möchtest du nach einer Alternative für zwei Nächte fragen.',
   'Die angebotenen Formulierungen prüfen eine höfliche Verschiebung und sachliche Übereinstimmung. Die Lage der Zimmer ist fiktiv.',
   ['ATLAS · Conditionnel présent'],{specific:metric('Geklärte Bedingungen',0,0,5),nights:metric('Reservierte Nächte',0,0,7)},
   stage('Bitte höflich um ein ruhigeres Zimmer.', ['„Je voudrais“ oder „Pourrais-je“ lassen der anderen Person Raum zu antworten.'],[
    decision('yes','Je voudrais une chambre plus calme, s’il vous plaît.',true,{specific:1},'Das Conditionnel dämpft die Bitte. „Plus calme“ nennt die gewünschte Eigenschaft.'),
    decision('no','Je voudrais une chambre plus bruyante.',false,{},'Die Bitte ist höflich, wünscht aber ein lauteres Zimmer.')
   ],textRule(["Je voudrais une chambre plus calme, s'il vous plaît","Je voudrais une chambre plus calme","Pourrais-je avoir une chambre plus calme","Pourriez-vous me proposer une chambre plus calme","Serait-il possible d'avoir une chambre plus calme"],'Vergleiche das Adjektiv und die Höflichkeitsform.')),
   stage('Rezeption · « Deux nuits, de vendredi à dimanche ? » Was bestätigst du?', ['Freitag auf Samstag und Samstag auf Sonntag zählen je eine Nacht.'],[
    decision('yes','Oui, pour deux nuits.',true,{nights:2,specific:1},'Zwei Übernachtungen passen zum genannten Zeitraum.'),
    decision('no','Oui, pour trois nuits.',false,{nights:3},'Drei Kalendertage in der Formulierung entsprechen hier zwei Übernachtungen.')
   ],textRule(["Oui, pour deux nuits","Oui, deux nuits","C'est bien ça, deux nuits","Pour deux nuits"],'Vergleiche die Anzahl der Übernachtungen mit dem Zeitraum.')),
   'Wie könntest du den Preis pro Nacht erfragen, bevor du den Wechsel bestätigst?'),
  scenario('science','science-spring-period','s19-k12-oscillator-parameter-lesson','Die Federuhr im Prüflabor',
   'Verändere einen Modellparameter kontrolliert und überprüfe die Periodendauer.',
   'Im virtuellen Labor hängt eine Masse an einer idealisierten Feder. Die Federkonstante beträgt 4 N/m. Teste den Einfluss der Masse.',
   'Das Modell eines ungedämpften Federpendels verwendet T = 2π√(m/k). Reibung, Bewegung der Feder selbst und nichtlineare Kräfte bleiben außen vor.',
   [physics],{mass:metric('Masse (kg)',1,0.25,8),spring:metric('Federkonstante (N/m)',4,1,25),trials:metric('Versuchsbedingungen',1,0,9)},
   stage('Wie isolierst du die Wirkung der Masse?', ['Halte die Federkonstante konstant und verändere nur die Masse.'],[
    decision('mass','Masse um 3 kg erhöhen, dieselbe Feder verwenden',true,{mass:3,trials:1},'Die Masse ist der einzige veränderte Parameter.'),
    decision('both','Masse und Federkonstante zugleich erhöhen',false,{mass:3,spring:12,trials:1},'Die doppelte Änderung erschwert es, die Wirkung der Masse zuzuordnen.'),
    decision('spring','Nur eine steifere Feder einbauen',false,{spring:12,trials:1},'Das Experiment variiert die Feder und beantwortet die Frage nach der Masse damit nicht direkt.')
   ]),
   stage('Sage für deine aktuellen Werte die Periodendauer in Sekunden voraus. Runde auf zwei Nachkommastellen.', ['Teile die Masse durch die Federkonstante, ziehe die Quadratwurzel und multipliziere mit 2π.'],[
    decision('predict','Modellwert korrekt vorhergesagt',true,{},'Deine Rechnung liegt nahe am Modellwert. Vergleiche mit der eingeblendeten Periodendauer.'),
    decision('miss','Vorhersage weicht vom Modell ab',false,{},'Berechne zuerst das Verhältnis m/k und erst danach die Quadratwurzel. Der Modellwert wird jetzt angezeigt.')
   ],{metric:'period',tolerance:0.03,success:'predict',failure:'miss',feedback:'Gib die Periodendauer als Zahl in Sekunden ein.'}),
   'Warum ändert sich die Periodendauer beim idealen Modell mit der Wurzel der Masse, und warum könnte eine echte Messung abweichen?',
   {derived:{period:derived('Periodendauer (s)','spring','mass','spring')},hidden:['period'],levels:{guided:{mass:1,spring:4},challenge:{mass:2,spring:9}}}),
  scenario('science','science-at-least-one','s17-k14-total-probability-lesson','Das Zufallslabor',
   'Berechne die Wahrscheinlichkeit mindestens eines Treffers über das Gegenereignis.',
   'Das virtuelle Labor zieht mit Zurücklegen. Jede Ziehung trifft mit Wahrscheinlichkeit 0,25. Du testest gezielt die Auswirkung weiterer unabhängiger Ziehungen.',
   'Das Gegenereignis zu mindestens einem Treffer ist kein Treffer. Bei n unabhängigen Ziehungen hat es Wahrscheinlichkeit (1 − p)ⁿ. Ziehungen ohne Zurücklegen benötigen ein anderes Modell.',
   [stats],{trials:metric('Anzahl Ziehungen',2,1,8),p:metric('Trefferwahrscheinlichkeit je Ziehung',0.25,0,1)},
   stage('Wie prüfst du, ob mehr Wiederholungen die Chance auf mindestens einen Treffer erhöhen?', ['Halte die Wahrscheinlichkeit pro Ziehung gleich.'],[
    decision('add','Genau eine weitere Ziehung mit Zurücklegen hinzufügen',true,{trials:1},'Die Trefferchance je Ziehung bleibt gleich, nur die Zahl der Versuche steigt.'),
    decision('both','Weitere Ziehung hinzufügen und die Trefferwahrscheinlichkeit halbieren',false,{trials:1,p:-0.125},'Zwei Parameter ändern sich. Ein Vergleich zeigt dann nicht allein die Wirkung der Versuchszahl.'),
    decision('remove','Eine Ziehung entfernen und Erfolgschance erhöhen',false,{trials:-1,p:0.125},'Auch dieser Vergleich vermischt zwei Parameter.')
   ]),
   stage('Gib mit den angezeigten Parametern die Wahrscheinlichkeit für mindestens einen Treffer als Dezimalzahl an.', ['Rechne erst die Chance ohne Treffer in allen Ziehungen aus.'],[
    decision('predict','Gegenereignis korrekt berechnet',true,{},'Die Vorhersage stimmt mit dem Modell überein.'),
    decision('miss','Wert weicht vom Modell ab',false,{},'Summiere die gleiche Trefferchance nicht mehrfach. Berechne 1 − (1 − p)ⁿ.')
   ],{metric:'success',tolerance:0.01,success:'predict',failure:'miss',feedback:'Gib eine Zahl zwischen 0 und 1 ein.'}),
   'Welcher Teil der Modellrechnung wäre beim Ziehen ohne Zurücklegen erneut zu prüfen?',
   {derived:{success:derived('Wahrscheinlichkeit für mindestens einen Treffer','complement','p','trials')},hidden:['success'],levels:{guided:{trials:2,p:0.5},challenge:{trials:4,p:0.2}}}),
  scenario('science','science-survey-design','s95-2x02-unit-of-analysis','Zwanzig Messungen oder zwanzig Pflanzen?',
   'Wähle die korrekte Analyseeinheit und erkenne Pseudoreplikation.',
   'In einer vollständig virtuellen Untersuchung werden vier Pflanzen zufällig zwei Lichtbedingungen zugeteilt. Pro Pflanze werden fünf Blätter vermessen. Du sollst den Unterschied zwischen Lichtbedingungen untersuchen.',
   'Die Behandlung wird je Pflanze zugeteilt. Blattmessungen helfen, die Einzelpflanze genauer zu beschreiben. Die beiden Behandlungsgruppen bleiben mit je zwei Pflanzen klein.',
   [stats],{plants:metric('Unabhängig zugeteilte Pflanzen',4,0,40),leaves:metric('Blattmessungen je Pflanze',5,0,50),features:metric('Berücksichtigte Designeigenschaften',0,0,4)},
   stage('Welche zusätzliche Messung erhöht die Zahl unabhängiger Einheiten?', ['Frage, wem die Lichtbedingung unabhängig zugewiesen wird.'],[
    decision('add','Vier weitere Pflanzen zufällig zu Lichtbedingungen zuweisen',true,{plants:4,features:1},'Unabhängige Pflanzen kommen hinzu, ohne Blätter innerhalb derselben Pflanze als unabhängige Einheiten zu behandeln.'),
    decision('leaves','Vier zusätzliche Blätter pro vorhandener Pflanze messen',false,{leaves:4},'Mehr Blätter verbessern die Beschreibung der vier Pflanzen, nicht die Zahl unabhängiger Zuordnungen.'),
    decision('copy','Die Messzeilen jeder Pflanze kopieren',false,{},'Eine kopierte Zahl erhöht keine Stichprobengröße.')
   ]),
   stage('Wie wertest du die vorhandenen Blattmessungen so aus, dass die Zuordnung berücksichtigt bleibt?', ['Die Behandlung bleibt pro Pflanze gleich, auch wenn du mehrere Blätter misst.'],choice('Zunächst pro Pflanze zusammenfassen und dann Pflanzenwerte zwischen Bedingungen vergleichen','Alle Blätter als voneinander unabhängig in eine Gruppenanalyse geben','features','Die Analyse vergleicht dieselben Einheiten, denen Licht zugeteilt wurde.','Blätter einer Pflanze sind gemeinsame Beobachtungen innerhalb einer Versuchseinheit.')),
   'Warum kann mehrfaches Messen sinnvoll sein, auch wenn es die Anzahl unabhängiger Einheiten nicht erhöht?',
   {derived:{measurements:derived('Blattmessungen insgesamt','product','plants','leaves')}}),
  scenario('life','life-market-budget','s74-v05-3','Ein Budget mit Entscheidungsspielraum',
   'Nutze Opportunitätskosten und einen Puffer für eine alltagsnahe Budgetentscheidung.',
   'Für ein fiktives Klassentreffen stehen 120 € zur Verfügung. 35 € sind für den Raum fest zugesagt. Mindestens 15 € sollen für unerwartete Ausgaben übrig bleiben.',
   'Alle Preise sind Annahmen für eine Übung. Rest = Budget minus Ausgaben. Der Puffer wird separat verglichen. Das Modell behandelt nur die Kosten dieses Treffens.',
   ['ATLAS · Haushaltsbudget und Opportunitätskosten'],{budget:metric('Budget (€)',120,0,200),cost:metric('Geplante Ausgaben (€)',35,0,200),reserve:metric('Mindestpuffer (€)',15,0,50)},
   stage('Welche Variante passt einschließlich der Raummiete zu deinem Mindestpuffer?', ['Ziehe erst den festen Betrag und den gewünschten Puffer von der Obergrenze ab.'],[
    decision('mix','Essen und Material für zusammen 65 € einplanen',true,{cost:65},'35 + 65 = 100 €. Damit bleiben 20 € und das Pufferziel ist erfüllt.'),
    decision('large','Ein Extraset für 82 € einplanen',false,{cost:82},'Die Gesamtausgaben betragen 117 €. Nur 3 € bleiben als Reserve.'),
    decision('more','Essen und Dekoration für 104 € planen',false,{cost:104},'Die Variante überschreitet das gesamte Budget um 19 €.')
   ]),
   stage('Einige Gäste wünschen eine zusätzliche Aktivität. Wo liegt bei deiner Variante ein nachvollziehbarer Spielraum?', ['Ein Puffer ist bereits für Unsicherheit vorgesehen. Prüfe den Rest danach.'],[
    decision('spend','Nur den Betrag oberhalb des Puffers verplanen',true,{},'Der garantierte Puffer bleibt erhalten. Bei einem negativen Spielraum musst du zuerst Varianten oder bestehende Ausgaben ändern.'),
    decision('all','Den ganzen errechneten Rest ausgeben',false,{},'Damit verschwindet der Puffer. Bei negativem Rest kann ohnehin nichts zusätzlich ausgegeben werden.')
   ]),
   'Welche knappe Alternative gibst du auf, wenn du mehr Geld für Dekoration einplanst?',
   {derived:{left:derived('Restbudget (€)','difference','budget','cost'),space:derived('Spielraum nach Puffer (€)','difference','left','reserve')}}),
  scenario('life','life-discount-transfer','s11-t5-grundlagen','Der Gutschein und die bearbeitete Rechnung',
   'Wende Prozentrechnung auf einen veränderten Grundwert bei einem fiktiven Einkauf an.',
   'Ein Kursmaterialpaket kostet 80 €. Die erste Ermäßigung beträgt 25 %. Der nächste Gutschein reduziert den neuen Preis um weitere 10 %.',
   'Die Festbeträge in diesem Einkaufsmodell werden erst nach dem entsprechenden Rabatt abgezogen. Gebühren, Währungseffekte und Rundung auf Cent sind hier ausgeblendet.',
   [econ],{price:metric('Aktueller Preis (€)',80,0,100),rebate:metric('Zweiter Gutschein (%)',10,0,100)},
   stage('Trage zuerst den Preis nach der Ermäßigung um 25 % ein.', ['25 % von 80 € sind 20 €.'],[
    decision('yes','60 €',true,{price:-20},'80 € − 20 € = 60 €. Dieser Preis ist der Grundwert für den zweiten Schritt.',{next:'check'}),
    decision('no','55 €',false,{price:-25},'Du ziehst den Prozentwert 25 als Geldbetrag ab. 25 % von 80 € sind 20 €.',{next:'correct'})
   ]),
   [['check',stage('Welcher Endpreis gilt nach weiteren 10 % Rabatt? Gib einen Geldbetrag ein.', ['Der Gutschein bezieht sich auf die neuen 60 €.'],[
    decision('yes','Neuen Grundwert verwendet',true,{price:-6},'Die 10 % entsprechen nun 6 €. Es bleiben 54 €.'),
    decision('no','Anderen Endpreis berechnet',false,{price:-6},'Zehn Prozent werden von 60 € berechnet. Der Endpreis beträgt 54 €.')
   ],{metric:'final',tolerance:0.01,success:'yes',failure:'no',feedback:'Gib den Zahlenwert in Euro ein.'})],
   ['correct',stage('Korrigiere den Grundwert auf 60 €. Welcher Betrag muss danach für den zweiten Gutschein abgezogen werden?', ['Zehn Prozent sind ein Zehntel.'],[
    decision('yes','6 €',true,{price:-1},'Der Grundwert 60 € wurde wiederhergestellt. Abzüglich 6 € bleiben 54 €.'),
    decision('no','8 €',false,{price:-1},'8 € sind 10 % des ersten Grundwerts. Vom korrigierten Grundwert 60 € gehen 6 € ab.')
   ])]],
   'Warum ist die gesamte Ermäßigung kleiner als 35 % des Ausgangspreises?',
   {derived:{discount:derived('Betragsfaktor','ratio','rebate',100),reduction:derived('Rabattbetrag (€)','product','price','discount'),final:derived('Nächster Preis (€)','difference','price','reduction')},hidden:['discount','reduction','final'],keepHidden:['discount','reduction','final']}),
  scenario('life','life-train-plan','s71-k13-opportunity-cost-lesson','Zwei Wege zur Ausstellung',
   'Wäge eine konkrete Zeitreserve gegen einen Preisunterschied ab.',
   'Deine Gruppe soll um 10:00 ankommen. Die schnelle Verbindung kostet 12 € pro Person und kommt um 9:47 an. Die günstigere kostet 8 € und kommt um 9:58 an. Die Gruppe braucht mindestens fünf Minuten vom Bahnhof zum Eingang.',
   'Ankunft wird als Minute vor 10:00 angegeben. Fünf Minuten Fußweg sind eine feste Modellannahme. Ein fiktives Ereignis simuliert eine kurze Verzögerung.',
   ['ATLAS · Opportunitätskosten und alternative Verwendung knapper Ressourcen'],{buffer:metric('Reserve vor 10:00 (Minuten)',0,-20,20),ticket:metric('Fahrpreis pro Person (€)',0,0,40),alternatives:metric('Geprüfte Alternativen',0,0,6)},
   stage('Welche Verbindung erfüllt mit den genannten Zeiten überhaupt die Frist?', ['Ziehe vom Vorsprung vor 10:00 zuerst den Fußweg ab.'],[
    decision('fast','Verbindung für 12 € wählen',true,{buffer:8,ticket:12},'Die Bahn erreicht den Bahnhof 13 Minuten vorher. Nach fünf Minuten Fußweg bleiben acht Minuten Reserve.',{event:{probability:0.35,effect:{buffer:-4},feedback:'Eine fiktive Verzögerung von vier Minuten verkürzt die Reserve.'}}),
    decision('cheap','Verbindung für 8 € wählen',false,{buffer:-3,ticket:8},'Nach dem Fußweg wäre die Gruppe um 10:03 am Eingang.'),
    decision('choose-late','Erst um 10:00 am Bahnhof eintreffen',false,{buffer:-5,ticket:8},'Am Bahnhof um 10:00 zu sein genügt wegen des restlichen Fußwegs nicht.')
   ]),
   stage('Wie vergleichst du beide Nachteile, wenn die Gruppe den Termin verschieben kann?', ['Ein günstiger Preis kann gegen verfügbare Zeit oder einen anderen Termin abgewogen werden.'],choice('Zusätzliche Kosten und Zeitreserve getrennt angeben und alternativen Eintrittstermin prüfen','Allein aus dem Ticketpreis ableiten, dass die Verbindung in jeder Lage vorzuziehen ist','alternatives','Die Gruppe kann jetzt Kosten und Zeit gezielt abwägen.','Eine Verbindung kann günstiger sein und ein knappes Zeitfenster trotzdem verfehlen.')),
   'Unter welcher Änderung der Regeln wäre die preiswertere Fahrt eine nachvollziehbare Wahl?')
 ];
 return {worlds, scenarios};
})();
// Explicit diagnosis links; the authoring audit checks their actual task and profile references.
for(const [id,signals] of Object.entries({
  "science-survey-design": [
    {
      "profile": "nova2-allocated-units",
      "stage": "check",
      "option": "no",
      "reason": "Die Blätter teilen die Lichtbedingung ihrer Pflanze. Eine Folgeaufgabe prüft, welche Einheiten unabhängig zugeteilt wurden."
    }
  ],
  "city-housing-supply": [
    {
      "profile": "demand-shift-confusion",
      "stage": "added",
      "option": "down",
      "reason": "Du erwartest bei zusätzlicher Nachfrage und unverändertem Angebot weniger Preisdruck. Eine Folgeaufgabe prüft, ob die Nachfrageänderung richtig eingeordnet wird."
    }
  ]
})){
 const activity=NovaRealityContent.scenarios.find(entry=>entry.id===id);
 if(!activity)throw Error('Missing diagnosis activity: '+id);
 activity.diagnosticSignals=signals;
}
if (typeof module !== 'undefined') module.exports = NovaRealityContent;
