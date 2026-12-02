/* Author-drafted diagnostic profiles. Trigger answers refer to existing ATLAS items. */
const NovaDebuggerContent = (() => {
 function choice(context,prompt,correct,incorrect,hint,feedback) {
  const options = [correct,...incorrect];
  const offset = [...prompt].reduce((sum,letter)=>sum+letter.codePointAt(0),0)%options.length;
  return {type:'choice',context,prompt,options:options.slice(offset).concat(options.slice(0,offset)),answers:[correct],hint,feedback};
 }
 function number(context,prompt,correct,hint,feedback) {
  return {type:'number',context,prompt,answers:[String(correct)],hint,feedback};
 }
 function short(context,prompt,answers,wrong,hint,feedback) {
  return {type:'free',context,prompt,answers,wrong,hint,feedback};
 }
 function authored(id,node,category,title,triggers,repair,diagnostic,contrast,practice,transfer,extras={}) {
  const [explanation,alternative,example,counterexample] = repair;
  const [diagnosticTask,...signals] = diagnostic;
  return {id,node,category,title,status:'author-draft', triggers:triggers.map(([item,answer,type])=>({item,answers:[String(answer)],type})),
   explanation,alternative,example,counterexample,prerequisites:[],diagnostic:{...diagnosticTask,signals},
   contrast,repair:practice,transfer,...extras};
 }
 function judgments(id,node,category,title,trigger,repair,scenarios) {
  const [diagnostic,contrast,practice,transfer] = scenarios.map(scenario=>{
   if(!Array.isArray(scenario)) return scenario;
   const [context,prompt,correct,incorrect,hint,feedback]=scenario;
   return choice(context,prompt,correct,[incorrect],hint,feedback);
  });
  return authored(id,node,category,title,[trigger],repair,[diagnostic,scenarios[0][3]],contrast,practice,transfer);
 }
 const percentVerification = {verification:['echo-percent-energy','echo-percent-passengers']};
 return [
  authored('percent-changing-base','s11-n1','model','Wechselnde Bezugsgrößen erkennen',
   [['s11-n1-i3',100,'number']],
   ['Jede prozentuale Änderung bezieht sich auf den Wert unmittelbar davor.',
    'Zeichne zwei Pfeile. Notiere vor jedem Pfeil die Zahl, die in diesem Schritt 100 % bedeutet.',
    '100 € sinken auf 80 €. Dann entsprechen 20 % von 80 € genau 16 €. Der Endpreis ist 96 €.',
    'Wer beim zweiten Schritt erneut 20 € addiert, berechnet 20 % von 100 € statt von 80 €.'],
   [choice('preis','Ein Preis sinkt von 50 € auf 40 €. Direkt danach steigt er um 10 %. Welcher Betrag ist jetzt der Grundwert?','40 €',['50 €','10 €'],'Welcher Preis gilt direkt vor der Erhöhung?','Zur Erhöhung gehören 40 € als neue Bezugsgröße.'),'50 €'],
   choice('besuch','Eine Ausstellung hatte erst 200, danach 150 Besucher. Welche Rechnung beschreibt einen anschließenden Zuwachs um 20 %?','150 + 0,20 · 150',['150 + 0,20 · 200','200 + 0,20 · 150'],'Nutze die Besucherzahl der zweiten Zählung.','Die zuletzt gemessene Zahl 150 ist der Grundwert.'),
   number('ride','Ein Fahrpreis von 60 € steigt erst um 50 % und sinkt dann um 20 %. Wie hoch ist der Endpreis in Euro?',72,'Berechne zuerst den Zwischenpreis.','60 · 1,50 = 90, danach 90 · 0,80 = 72.'),
   number('vorrat','Ein Vorrat von 120 Einheiten fällt um 25 % und wächst danach um 20 %. Wie groß ist der Vorrat am Ende?',108,'Rechne mit Faktoren 0,75 und 1,20.','120 · 0,75 · 1,20 = 108.'),
   percentVerification),
  authored('percent-arithmetic','s11-n1','arithmetic','Prozentwerte schrittweise berechnen',
   [['s11-n1-i3',88,'number']],
   ['Trenne die Wahl des Grundwerts vom Rechnen. Wandle dann den Prozentsatz in einen Bruch oder Dezimalfaktor um.',
    'Rechne zuerst mit kleinen Teilen. 10 % bedeutet ein Zehntel, 20 % davon das Doppelte.',
    '20 % von 80 sind 2 · 8 = 16. Eine Erhöhung von 80 um 20 % ergibt 96.',
    '20 % sind kein Betrag von 20 Einheiten. Bei einem Grundwert von 80 ist der Prozentwert kleiner.'],
   [number('rechenprobe','Der Grundwert ist ausdrücklich 70. Wie viel sind 20 % davon?',14,'Ein Zehntel von 70 ist 7.','70 · 0,20 = 14.'),'20','7','140','0,14'],
   choice('budget','Ein Budget von 50 € erhält einen Zuschlag von 30 %. Welcher Rechenweg liefert allein den Zuschlag?','50 · 0,30',['50 + 30','50 · 3','50 / 0,30'],'30 % = 30/100.','Der Zuschlag beträgt 15 €. Der neue Gesamtbetrag wäre 65 €.'),
   number('punktestand','Ein Spielstand von 90 Punkten sinkt um 20 %. Wie viele Punkte bleiben?',72,'Berechne zuerst ein Fünftel von 90.','Der Abzug beträgt 18. Es bleiben 72 Punkte.'),
   number('auslastung','Eine Halle mit 180 Plätzen ist zu 35 % belegt. Wie viele Plätze sind belegt?',63,'Zerlege 35 % in 30 % und 5 %.','54 + 9 = 63 Plätze.'),
   percentVerification),
  authored('equation-ignore-offset','s12-n1','sequence','Gleichungen in zwei Schritten umformen',
   [['s12-n1-i1',5.5,'number']],
   ['Bearbeite die Gleichung auf beiden Seiten gleich. Isoliere erst den Term mit x, dann x selbst.',
    'Eine Waage bleibt im Gleichgewicht, wenn du links und rechts dieselbe Menge wegnimmst.',
    '4x + 5 = 17 → 4x = 12 → x = 3.',
    'Bei 4x + 5 = 17 lässt sich die 5 beim Teilen nicht weglassen.'],
   [number('umformen','Aus 3x + 4 = 19 soll 3x = ? werden. Welche Zahl gehört rechts?',15,'Ziehe auf beiden Seiten 4 ab.','19 − 4 = 15.'),'19'],
   choice('vergleich','Welche Gleichung hat dieselbe Lösung wie 5x + 2 = 22?','5x = 20',['5x = 22','x + 2 = 22/5'],'Subtrahiere 2 auf beiden Seiten.','5x + 2 − 2 = 22 − 2.'),
   number('rechenaufgabe','Löse 7x + 6 = 48. Gib x an.',6,'Ziehe zuerst 6 ab.','7x = 42 und x = 6.'),
   number('gebuehr','Der Preis für 4 Karten inklusive 3 € Gebühr beträgt 31 €. Wie viel kostet eine Karte in Euro?',7,'Setze 4 · Kartenpreis + 3 = 31.','28 € entfallen auf vier Karten. Jede Karte kostet 7 €.')),
  authored('quadratic-sign','s14-n1','rule','Vorzeichen in der Scheitelform lesen',
   [['s14-n1-i1','(−3|2)','choice']],
   ['In (x − h)² + k liegt der Scheitel bei x = h, weil dort die Klammer null wird.',
    'Frage zuerst nach der Zahl, die die Klammer ausgleicht. Lies dann den verbleibenden y-Wert ab.',
    'Bei (x + 5)² − 1 hat der Scheitel x = −5 und y = −1.',
    'Bei (x + 5)² wird die Klammer bei x = 5 zu 10.'],
   [number('nullklammer','Für welches x wird (x + 7)² null?',-7,'Welche Zahl plus 7 ergibt null?','−7 + 7 = 0.'),'7'],
   choice('modellvergleich','Welche Parabel hat den Scheitel (−2|3)?','y = (x + 2)² + 3',['y = (x − 2)² + 3','y = (x + 3)² − 2'],'Setze x = −2 in jede Klammer ein.','Bei x = −2 bleibt der y-Wert 3.'),
   number('parabel','Welche x-Koordinate hat der Scheitel von y = (x − 9)² − 4?',9,'Der Quadratterm wird am Scheitel null.','x − 9 = 0 ergibt x = 9.'),
   number('kostenmodell','Ein Modell K(t) = (t + 4)² + 10 gilt für alle reellen t. Bei welchem t ist K minimal?',-4,'Nutze die Nichtnegativität eines Quadrats.','Das Quadrat ist bei t = −4 null.')),
  authored('median-without-sorting','s16-n1','sequence','Daten vor dem Median sortieren',
   [['s16-n1-i2',3,'number']],
   ['Ordne die Beobachtungen zuerst nach ihrer Größe. Bei gerader Anzahl nimm den Mittelwert der zwei mittleren Werte.',
    'Stell alle Zahlen wie Personen nach Körpergröße in eine Reihe. Lies anschließend die Mitte ab.',
    '8, 2, 6, 4 → 2, 4, 6, 8 → Median 5.',
    'Die beiden Zahlen in der Mitte der eingegebenen Liste bilden bei 8, 2, 6, 4 den Wert 4.'],
   [number('zahlenreihe','Bestimme den Median von 10, 4, 6.',6,'Sortiere die Werte gedanklich.','Sortiert lautet die Reihe 4, 6, 10.'),'4'],
   choice('statistik','Welche Werte bestimmen den Median von 14, 1, 8, 6?','6 und 8',['1 und 8','1 und 14'],'Schreibe die vier Zahlen in aufsteigender Reihenfolge.','Die Positionen zwei und drei enthalten 6 und 8.'),
   number('messung','Vier Wartezeiten betragen 12, 4, 6 und 10 Minuten. Wie groß ist der Median?',8,'Sortiere und bilde das Mittel der beiden mittleren Werte.','Sortiert: 4, 6, 10, 12. (6 + 10)/2 = 8.'),
   number('umfrage','Fünf Haushalte berichten 40, 4, 12, 8 und 7 Wege pro Woche. Bestimme den Median.',8,'Bei fünf sortierten Werten zählt die dritte Position.','Sortiert: 4, 7, 8, 12, 40.')),
  authored('conditional-denominator','s17-n1','concept','Bedingte Gruppen als Bezugsmenge',
   [['s17-n1-i2','P(A)','choice']],
   ['In P(A|B) ist die Bedingung B bereits erfüllt. Die Bezugsgruppe enthält daher nur Fälle aus B.',
    'Kreise in einer Kreuztabelle zunächst die Zeile oder Spalte der Bedingung ein.',
    'Von 25 Mitgliedern eines Chors spielen 5 Gitarre. Unter den Chormitgliedern sind es 5/25.',
    'Die Zahl aller Gitarrenspielenden ist nur bei der umgekehrten Frage der Nenner.'],
   [choice('verein','Für den Anteil der Radfahrenden unter Vereinsmitgliedern: Welche Gruppe steht im Nenner?','Vereinsmitglieder',['Alle Radfahrenden','Alle Stadtbewohner'],'Welcher Gruppe gehören alle betrachteten Personen an?','Der Nenner enthält alle Mitglieder des Vereins.'),'Alle Radfahrenden'],
   choice('tabelle','Von 30 Filmfans mögen 9 auch Theater. Welche Division liefert den Theateranteil unter den Filmfans?','9 / 30',['30 / 9','9 / Anzahl aller Theaterfans'],'Die Filmfans sind die Bezugsgruppe.','Der Anteil ist 9 von 30, also 30 %.'),
   number('mobilitaet','Unter 40 Personen mit Busabo besitzen 12 ein Fahrrad. Wie viel Prozent sind das innerhalb der Abogruppe?',30,'Berechne 100 · 12 / 40.','12/40 = 0,30.'),
   number('naturbeobachtung','21 von 60 markierten Bäumen blühen. Unter allen 100 Bäumen blühen 28. Wie viel Prozent der markierten Bäume blühen?',35,'Die Frage schränkt auf die markierten Bäume ein.','21/60 = 0,35.')),
  authored('cause-from-association','s96-n1','model','Zusammenhang und Ursache auseinanderhalten',
   [['s96-n1-i1','Eine direkte Ursache','choice']],
   ['Ein statistischer Zusammenhang ist mit mehreren Wirkungsrichtungen und gemeinsamen Einflüssen vereinbar.',
    'Skizziere drei Alternativen: A beeinflusst B, B beeinflusst A, C beeinflusst A und B.',
    'Temperatur kann sowohl den Eisverkauf als auch Freibadbesuche erhöhen.',
    'Mehr Eisverkauf beweist deshalb keine direkte Wirkung auf Freibadbesuche.'],
   [choice('freizeit','Mit steigender Außentemperatur werden mehr Limonaden und mehr Badehosen verkauft. Was ist eine plausible gemeinsame Erklärung?','Warmes Wetter erhöht beide Nachfragen',['Limonaden machen Badehosen günstiger','Badehosenverkauf beweist Durst als Wirkung'],'Suche einen Einfluss vor beiden Beobachtungen.','Das Wetter kann beide Nachfragen beeinflussen.'),'Badehosenverkauf beweist Durst als Wirkung'],
   choice('schule','Schüler mit viel Übungszeit schneiden besser ab. Welche Aussage ist mit den Daten allein tragfähig?','Übungszeit und Ergebnis hängen in dieser Stichprobe zusammen',['Mehr Üben war sicher die einzige Ursache','Bessere Noten entstanden zeitlich zuerst'],'Trenne beobachtetes Muster und Erklärung.','Für eine Wirkungsbehauptung braucht es weitere Informationen zum Untersuchungsdesign.'),
   choice('pflanzen','Pflanzen wachsen an zwei Fensterplätzen unterschiedlich. Welcher Schritt prüft den Einfluss des Lichts besser?','Vergleich mit gleicher Wasserzufuhr und variiertem Licht',['Die schnellste Pflanze auswählen','Gleichzeitig Licht und Wasser erhöhen'],'Halte andere Einflüsse möglichst konstant.','Ein gezielter Vergleich isoliert die untersuchte Veränderung besser.'),
   short('verkehr','Straßen mit mehr Bäumen sind kühler. Die Straßenbreite könnte sowohl Baumpflanzungen als auch Temperaturen beeinflussen. Welche fachliche Rolle hat die Straßenbreite hier?', ['Drittvariable','Störvariable','gemeinsame Ursache','Konfundierung','Konfundierende Variable'], ['Wirkung der Bäume','direkte Wirkung'], 'Überlege, wie dieselbe Größe beide beobachteten Merkmale beeinflussen könnte.', 'Die Straßenbreite ist eine mögliche Drittvariable.')),
  authored('demand-shift-confusion','s71-n1','model','Nachfragemenge und Nachfragekurve unterscheiden',
   [['s71-n1-i1','Präferenz','choice']],
   ['Der Preis des betrachteten Guts verändert die nachgefragte Menge entlang einer gegebenen Kurve. Andere Einflüsse können die ganze Kurve verschieben.',
    'Vergleiche bei demselben Preis zwei Situationen. Prüfe, ob sich dann die gewünschte Kaufmenge geändert hat.',
    'Wenn Fahrräder beliebter werden, können bei gleichem Preis mehr gekauft werden. Das ist eine Nachfrageverschiebung.',
    'Bei unveränderten Bedingungen bewegt ein niedrigerer Fahrradpreis den Punkt entlang derselben Kurve.'],
   [choice('markt','Brötchen werden bei unveränderten Vorlieben billiger. Wie beschreibt das Standardmodell die Änderung?','Bewegung entlang der Nachfragekurve',['Verschiebung der Nachfragekurve','Beide Kurven müssen unverändert bleiben und derselbe Punkt gilt'],'Hat sich nur der eigene Preis geändert?','Die nachgefragte Menge ändert sich entlang der Kurve.'),'Verschiebung der Nachfragekurve'],
   choice('bibliothek','Bei gleichem Preis werden nach einer neuen Leseaktion mehr Bücher nachgefragt. Welche Aussage passt?','Die Nachfragekurve kann sich nach rechts verschieben',['Nur eine Bewegung entlang derselben Kurve ist möglich','Der Preis ist zwangsläufig gefallen'],'Vergleiche die Menge zum unveränderten Preis.','Die gewachsene Nachfrage zeigt sich bereits beim selben Preis.'),
   choice('kino','Ein Film bekommt positive Kritiken. Bei unverändertem Ticketpreis möchten mehr Menschen ins Kino. Was wird im Modell verändert?','Die Nachfragekurve',['Nur ein Punkt wegen des Ticketpreises','Zwingend die Produktionskosten'],'Die Kritiken wirken auf die Vorlieben.','Bei gleichem Preis herrscht jetzt eine höhere Nachfrage.'),
   number('verkehr','In einem einfachen Modell werden bei einem Fahrradpreis von 300 € vor einem neuen Radwegenetz 120 Fahrräder nachgefragt, danach bei demselben Preis 150. Wie viele zusätzliche Fahrräder werden bei dem gegebenen Preis nachgefragt?',30,'Vergleiche bei unverändertem Preis die beiden Mengen.','Die Nachfrage verschiebt sich in diesem Modell um 30 Einheiten zum angegebenen Preis.')),
  judgments('french-anteriority','s1-n1','language','Vorvergangenheit im französischen Erzählen',
   ['s1-n1-i1','j’ai mangé','choice'],
   ['Im Plus-que-parfait liegt die Handlung vor einem Bezugspunkt in der Vergangenheit.',
    'Beginne auf einer Zeitachse mit dem späteren Ereignis und verwende für das schon Abgeschlossene das Plus-que-parfait.',
    'Quand elle est entrée, j’avais mangé. Das Essen war vor dem Eintreten abgeschlossen.',
    'J’ai mangé berichtet für sich genommen über ein vergangenes Essen. Die Form markiert keine Vorvergangenheit.'],
   [
    ['kino','Als wir ankamen, hatte der Film bereits angefangen. Welche Form passt?','Le film avait commencé.','Le film a commencé.','Das Anfangen liegt vor der Ankunft.','Avait commencé verbindet das Imperfekt des Hilfsverbs mit dem Partizip.'],
    ['fruehstueck','Welche Form setzt das Frühstück ausdrücklich vor eine berichtete Abfahrt?','Elle avait pris son petit déjeuner.','Elle a pris son petit déjeuner.','Welches Hilfsverb verweist hier auf Vorvergangenheit?','Avait pris passt zum früheren der zwei Ereignisse.'],
    ['anruf','Il m’a appelée après mon départ. Berichte aus der Sicht des Anrufs, dass du schon gegangen warst.','J’étais déjà partie.','Je suis déjà partie.','Partir bildet die zusammengesetzte Form hier mit être.','Étais partie bezeichnet die vor dem Anruf abgeschlossene Handlung.'],
   short('besuch','Quand on a sonné, le gâteau ___ déjà ___. Setze für refroidir nur die beiden fehlenden Wörter des Plus-que-parfait ein.', ['avait refroidi'], ['a refroidi','refroidissait'], 'Das Abkühlen liegt vor dem Klingeln.', 'Avait refroidi verbindet das Imperfekt von avoir mit dem Partizip.')
   ]),
  judgments('french-future-person','s1-n2','language','Person und Endung im Futur simple',
   ['s1-n2-i1','-ez','choice'],
   ['Im Futur simple richtet sich die Endung nach der Person. Nous verlangt -ons, vous verlangt -ez.',
    'Unterstreiche das Subjekt. Wähle die Endung erst, wenn die Person feststeht.',
    'Nous parlerons und vous parlerez unterscheiden sich in der Endung.',
    'Nous parlerez verbindet nous mit der Endung der zweiten Person Plural.'],
   [
    ['reise','Welche Form passt zu Nous prendr… le train demain?','Nous prendrons','Nous prendrez','Nous bezeichnet „wir“.','Der Stamm prendr- erhält für nous die Endung -ons.'],
    ['unterhaltung','Welche Form passt, wenn du mehrere Gäste mit vous ansprichst?','Vous arriverez tôt.','Vous arriverons tôt.','Markiere das Subjekt vous.','Vous benötigt die Endung -ez.'],
    ['planung','Was bedeutet „Wir werden zusammen essen“?','Nous mangerons ensemble.','Nous mangerez ensemble.','Suche die Endung für nous.','Mangerons ist die erste Person Plural.'],
   short('einladung','Wir werden Musik machen: Nous ___ de la musique. Setze nur faire im Futur simple ein.', ['ferons'], ['ferez','feront','ferai'], 'Faire hat den Stamm fer-. Wähle die Personenendung für nous.', 'Ferons verbindet fer- und -ons.')
   ]),
  judgments('oscillation-reciprocal','s19-n1','concept','Periodendauer und Frequenz unterscheiden',
   ['s19-n1-i1','0,5 Hz','choice'],
   ['Die Periodendauer ist die Zeit je Schwingung. Die Frequenz zählt Schwingungen je Sekunde.',
    'Überlege, wie oft eine vollständige Periode in eine Sekunde passt.',
    'Bei einer Periode von 0,25 s passen vier Schwingungen in eine Sekunde.',
    'Die Einheiten Sekunden und Hertz sind bei der Umrechnung reziprok.'],
   [
    ['modell','Eine Schwingung dauert 0,2 s. Wie viele Schwingungen laufen in einer Sekunde ab?','5','0,2','Teile eine Sekunde durch 0,2 Sekunden.','1/0,2 = 5 Schwingungen pro Sekunde.'],
    ['vergleich','Zwei Pendel brauchen für einen Zyklus 1 s bzw. 2 s. Welches schwingt häufiger je Sekunde?','Das Pendel mit 1 s','Das Pendel mit 2 s','Kürzere Zyklen passen häufiger in dasselbe Zeitfenster.','1 Hz ist größer als 0,5 Hz.'],
    ['messplaene','Ein Signal wiederholt sich viermal pro Sekunde. Welche Periodendauer passt?','0,25 s','4 s','Verteile eine Sekunde auf vier Zyklen.','T = 1/f = 0,25 s.'],
   number('steuerung','Ein virtuelles Blinksignal hat eine Periode von 2,5 s. Welche Frequenz in Hz muss ein Messprogramm erwarten?',0.4,'Frequenz zählt Zyklen pro Sekunde.','1/2,5 = 0,4 Hz.')
   ]),
  judgments('light-travel-time','s22-n1','model','Lichtlaufzeit und Beobachtungszeit',
   ['s22-n1-i3','wie jetzt','choice'],
   ['Ein Lichtjahr ist die Strecke, die Licht in einem Jahr im Vakuum zurücklegt. Beobachtung braucht eine Laufzeit.',
    'Zeichne den Weg eines heute ankommenden Lichtsignals rückwärts bis zu seiner Quelle.',
    'Licht aus 10 Lichtjahren Entfernung zeigt uns einen etwa zehn Jahre älteren Zustand.',
    'Der Zeitpunkt des Empfangs ist kein Beleg dafür, wann das Licht ausgesandt wurde.'],
   [
    ['sternbild','Heute erreicht uns Licht eines Sterns in 30 Lichtjahren Entfernung. Wann wurde es ungefähr ausgesandt?','Vor 30 Jahren','Heute','Das Signal legt 30 Lichtjahre mit etwa einem Lichtjahr pro Jahr zurück.','Es war rund 30 Jahre unterwegs.'],
    ['beleuchtung','Welche Beobachtung kommt später an, wenn zwei sonst gleiche Lichtsignale gleichzeitig ausgesandt werden?','Das Signal der weiter entfernten Quelle','Das Signal der näheren Quelle','Vergleiche die Laufstrecken bei gleicher Geschwindigkeit.','Die längere Strecke erfordert mehr Zeit.'],
    ['galaxie','Ein Teleskop erfasst heute Licht, das vor 200 Jahren ausgesandt wurde. Wie groß ist die Strecke im einfachen Vakuummodell?','200 Lichtjahre','Kein Lichtjahr, weil wir es heute sehen','Ein Lichtjahr bezeichnet die in einem Jahr zurückgelegte Strecke.','Die Laufzeit von 200 Jahren entspricht 200 Lichtjahren.'],
   number('funksignal','Ein fernes Gerät sendet einen Messwert sofort als Funksignal. Das Signal erreicht uns 12 Minuten später. Wie viele Minuten alt ist der Messwert bei Empfang?',12,'Auch ein Funksignal braucht Laufzeit.','Bei sofortiger Aussendung entspricht das Alter der empfangenen Daten der Signallaufzeit.')
   ]),
  judgments('mass-number-count','s20-n1','concept','Massenzahl und Neutronenzahl unterscheiden',
   ['s20-n1-i2','23','number'],
   ['Die Massenzahl zählt Protonen und Neutronen zusammen. Die Ordnungszahl zählt nur Protonen.',
    'Markiere den Atomkern und zerlege seine Teilchenzahl in zwei Gruppen. Elektronen liegen außerhalb des Kerns.',
    'Bei Massenzahl 19 und Ordnungszahl 9 verbleiben 10 Neutronen.',
    'Die Zahl 19 als Neutronenzahl anzusetzen würde die neun Protonen doppelt im Kern zählen.'],
   [
    ['kernmodell','Ein Kern enthält 8 Protonen und 10 Neutronen. Was ist seine Massenzahl?','18','10','Die Massenzahl zählt beide Kernteilchenarten.','8 + 10 = 18.'],
    ['isotope','Zwei Kerne haben jeweils 6 Protonen, aber 6 bzw. 8 Neutronen. Was ändert sich?','Nur die Massenzahl','Nur die Ordnungszahl','Die Protonenzahl ist bei beiden gleich.','6 + 6 = 12 und 6 + 8 = 14.'],
    ['kernskizze','Ein Kern hat die Massenzahl 37 und die Ordnungszahl 17. Wie viele Neutronen enthält er?','20','37','Ziehe die 17 Protonen von der Gesamtzahl der Kernteilchen ab.','37 − 17 = 20.'],
   number('notation','Ein Kern der Massenzahl 40 verliert ein Neutron. Gib die Massenzahl des neuen Kerns an.',39,'Die Massenzahl zählt alle Protonen und Neutronen.','Ein Neutron weniger senkt die Massenzahl von 40 auf 39.')
   ]),
  judgments('redox-direction','s20-t6-grundlagen','rule','Elektronenaufnahme und Elektronenabgabe zuordnen',
   ['s20-t6-grundlagen-i2','Oxidation','free'],
   ['Oxidation bedeutet Elektronenabgabe. Reduktion bedeutet Elektronenaufnahme.',
    'Lies jede Teilgleichung von links nach rechts. Elektronen als Eingabe werden aufgenommen.',
    'Cu²⁺ + 2e⁻ → Cu zeigt eine Elektronenaufnahme und damit eine Reduktion.',
    'Bei Mg → Mg²⁺ + 2e⁻ erscheinen die Elektronen auf der Produktseite. Das ist eine Oxidation.'],
   [
    ['signal','Ein modelliertes Teilchen gibt ein Elektron ab. Welcher Vorgang findet statt?','Oxidation','Reduktion','Oxidation gibt Elektronen ab.','Bei Oxidation stehen die abgegebenen Elektronen auf der Produktseite.'],
    ['teilgleichung','Welche Teilgleichung zeigt eine Elektronenaufnahme?','A⁺ + e⁻ → A','B → B⁺ + e⁻','Suche das Elektron links vom Reaktionspfeil.','A⁺ nimmt ein Elektron auf.'],
    ['ionenmodell','Bei Fe³⁺ + e⁻ → Fe²⁺ verändert sich das Eisenion auf welche Weise?','Es wird reduziert.','Es wird oxidiert.','Lies das Elektron als Eingabe der Teilgleichung.','Die Aufnahme eines Elektrons ist eine Reduktion.'],
   short('paarmodell','A gibt ein Elektron an B ab. Gib den Buchstaben des reduzierten Teilchens an.', ['B'], ['A'], 'Verfolge den Weg des Elektrons.', 'B nimmt das Elektron auf und wird reduziert.')
   ]),
  judgments('individual-selection','s21-t3-grundlagen','model','Individuelle Veränderung und Selektion unterscheiden',
   ['s21-t3-grundlagen-i2','Ja','choice'],
   ['Selektion verändert über Generationen die Häufigkeit vererbbarer Merkmale, wenn Varianten unterschiedlich zum Fortpflanzungserfolg beitragen.',
    'Prüfe, welche Varianten schon ausreichend vererbbar vorhanden sind und welche Nachkommen hinterlassen.',
    'Eine vererbbare Blütenfarbe kann in einer Population häufiger werden, wenn sie zu mehr bestäubten Nachkommen beiträgt.',
    'Eine im Schatten gewachsene Pflanze zeigt möglicherweise flexible Entwicklung. Das allein zeigt keine Änderung der Variantenhäufigkeit.'],
   [
    ['garten','Welche Beobachtung spricht direkt für eine Änderung einer vererbbaren Merkmalsverteilung?','In späteren Generationen ist eine vererbbare Blütenfarbe häufiger.','Ein einzelner Blumentopf enthält nach einem Regenschauer mehr Wasser.','Vergleiche Populationen über Generationen.','Die Häufigkeit einer erblichen Variante ändert sich.'],
    ['begruendung','Warum kann eine bereits vorhandene erbliche Variante häufiger werden?','Ihre Träger hinterlassen in dieser Umwelt mehr Nachkommen.','Die Population beschließt, eine passende Variante zu erzeugen.','Denke an Unterschiede im Fortpflanzungserfolg.','Selektion wirkt über Unterschiede bei den Nachkommen.'],
    ['laub','Eine Pflanze bildet nach Lichtwechsel größere Blätter. Was zeigt diese einzelne Beobachtung?','Eine mögliche Entwicklungsreaktion','Sicher natürliche Selektion über Generationen','Frage, ob Nachkommen beobachtet wurden.','Die Beobachtung vergleicht dieselbe Pflanze unter anderen Bedingungen.'],
   short('modellpopulation','In einer fiktiven Pflanzenpopulation haben vererbbare Blütenfarben unterschiedlich viele überlebende Nachkommen. Eine Variante nimmt dadurch über Generationen zu. Wie heißt der beschriebene Mechanismus?', ['natürliche Selektion','Selektion','natürliche Auslese','Auslese'], ['Akklimatisation','zielgerichtete Planung','Mutation'], 'Die Varianten waren bereits vorhanden und unterscheiden sich im Fortpflanzungserfolg.', 'Natürliche Selektion verändert die Häufigkeit vererbbarer Varianten.')
   ]),
  judgments('javascript-string-addition','s32-n1','rule','Zeichenketten und Zahlen bei Plus unterscheiden',
   ['s32-n1-i3','5','choice'],
   ['Bei zwei Zeichenketten verkettet JavaScript mit + die Texte. Bei zwei Zahlen addiert es die Werte.',
    'Notiere zuerst die Typen der Operanden. Anführungszeichen in einem Literal kennzeichnen einen Text.',
    'Die JavaScript-Ausdrücke "2" + "4" und 2 + 4 ergeben "24" bzw. 6.',
    'Dass ein Text nur aus Ziffern besteht, macht ihn nicht zum Zahlentyp.'],
   [
    ['konsole','Was ergibt "8" + "1" in JavaScript?','Die Zeichenkette "81"','Die Zahl 9','Beide Operanden sind in Anführungszeichen.','Die Texte werden aneinandergefügt.'],
    ['kontrast','Welcher Ausdruck ergibt die Zahl 10?','5 + 5','"5" + "5"','Prüfe die Typen beider Operanden.','Zahl plus Zahl addiert, Text plus Text verkettet.'],
    ['eingabe','Die Eingaben a und b sind "3" und "7". Welcher Ausdruck ergibt die Zahl 10?','Number(a) + Number(b)','a + b','Vor dem Addieren müssen die Texte Zahlen werden.','Number liefert hier die Werte 3 und 7.'],
   short('anzeige','Was ist der Inhalt der JavaScript-Zeichenkette nach "02" + "7"? Gib die sichtbaren Zeichen ohne Anführungszeichen ein.', ['027'], ['9','27'], 'Zeichenketten behalten ihre führenden Nullen.', 'Verketten erhält hier die Zeichen 0, 2 und 7.')
   ]),
  judgments('html-meaning-style','s33-n1','concept','HTML-Semantik und CSS-Styling unterscheiden',
   ['s33-n1-i2','Überschriftenbedeutung','choice'],
   ['HTML gibt Inhalten semantische Rollen. CSS verändert primär deren Darstellung.',
    'Stell dir eine Seite mit deaktiviertem Stylesheet vor. Ihre Gliederung sollte weiterhin im Dokument stehen.',
    'Eine mit h2 ausgezeichnete Überschrift bleibt eine Überschrift, auch wenn sie klein gesetzt wird.',
    'Ein Absatz erhält durch eine große fette Schrift keine Überschriftenrolle.'],
   [
    ['seite','Wie kennzeichnest du eine Abschnittsüberschrift, die auch als solche erkannt werden soll?','Mit einer passenden Überschriftenebene in HTML','Mit Fettdruck auf einem Absatz','Denke an die Bedeutung ohne Stylesheet.','Die Überschriftenrolle entsteht aus der HTML-Struktur.'],
    ['gestaltung','Wie änderst du die Schriftgröße eines Abschnittstitels und behältst seine semantische Ebene?','Passe die Schriftgröße per CSS an.','Tausche ihn gegen einen Absatz aus.','Trenne Form und Rolle.','CSS ändert die Darstellung, die Überschrift bleibt erhalten.'],
    ['formulare','Welches Element ist sinnvoll für eine Aktion auf einer Seite?','Ein natives button-Element','Ein fett formatierter Absatz ohne weitere Semantik','Das Element soll als bedienbare Schaltfläche erkennbar sein.','button bringt Rolle und Eingabeverhalten mit.'],
   short('navigation','Eine Seite beginnt mit h1. Welches HTML-Element markiert die Überschrift eines unmittelbar untergeordneten Hauptabschnitts? Gib nur den Elementnamen ein.', ['h2','<h2>'], ['h1','h3','p','strong'], 'Wähle die Ebene direkt unter der ersten Überschrift.', 'h2 ist die nächste Überschriftenebene.')
   ]),
  judgments('history-scale-generalization','s55-evo12-historical-scale','source','Reichweite einer historischen Quelle einschätzen',
   ['s55-evo12-historical-scale-q2','Die Häufigkeit in der gesamten Bevölkerung','choice'],
   ['Eine gut belegte Einzelquelle kann einen Mechanismus zeigen. Eine Häufigkeit in der Bevölkerung erfordert breitere Daten.',
    'Schreibe zuerst auf, wer oder was überhaupt beobachtet wurde. Formuliere den Satz über genau diese Einheit.',
    'Ein Tagebuch kann zeigen, wie eine Person eine Reform erlebte.',
    'Ein Tagebuch allein kann den Anteil zustimmender Menschen nicht ermitteln.'],
   [
    ['tagebuch','Ein Brief berichtet darüber, wie eine Person einen Umzug empfand. Welche Aussage ist direkt belegbar?','Der Brief schildert die Erfahrung der Person.','Die Mehrheit der Stadt hatte dieselbe Erfahrung.','Wie viele Personen sind in der Quelle vertreten?','Die Quelle trägt zunächst eine Aussage über ihre Verfasserin oder ihren Verfasser.'],
    ['archiv','Wann lässt sich die Verbreitung eines Phänomens in einer Region besser untersuchen?','Mit vergleichbaren Aufzeichnungen aus vielen Teilen der Region','Mit einem sorgfältig gelesenen Einzelbrief','Für Häufigkeit brauchst du mehrere Fälle und einen Bezugsrahmen.','Breitere Quellen stützen eine Aussage über Verbreitung.'],
    ['betriebsakte','Eine erhaltene Akte belegt einen Konflikt in einer Fabrik. Welche Formulierung ist tragfähig?','In dieser Fabrik ist ein Konflikt dokumentiert.','Alle Fabriken erlebten denselben Konflikt.','Nenne den dokumentierten Fall präzise.','Die Aussage bleibt bei der Reichweite der Quelle.'],
   short('werbung','Eine alte Anzeige behauptet, 200 Fahrkarten seien bereits verkauft. In einem Geschäftsbuch stehen Käufer und Zahlungen. Welche Quelle ist für die tatsächlichen Verkäufe im einfachen Vergleich direkter? Gib einen kurzen Quellennamen an.', ['Geschäftsbuch','Buchhaltung','Geschäftsbücher'], ['Anzeige','Werbung'], 'Unterscheide Werbung und dokumentierte Zahlungen.', 'Das Geschäftsbuch verzeichnet die Käufe direkter. Auch seine Vollständigkeit muss geprüft werden.')
   ]),
  judgments('interval-position-count','s85-n1','sequence','Intervallabstände in Halbtönen zählen',
   ['s85-n1-i1','5','number'],
   ['Der Name Quinte bezeichnet fünf diatonische Stufen. Die reine Quinte umfasst sieben Halbtonschritte.',
    'Zähle auf einer Klaviatur die Schritte zur jeweils nächsten Taste. Zähle die Starttaste nicht mit.',
    'Von C bis G liegen sieben Halbtonschritte, die Buchstaben C bis G umfassen fünf Tonstufen.',
    'Fünf Halbtonschritte von C enden auf F, einer reinen Quarte.'],
   [
    ['klaviatur','Wie viele Halbtonschritte liegen zwischen C und F aufwärts?','5','4','Zähle alle Tastenübergänge einschließlich schwarzer Tasten.','C → Cis → D → Dis → E → F sind fünf Übergänge.'],
    ['analyse','Welcher Abstand ist eine reine Quinte über D?','D bis A','D bis G','Bei der Quinte brauchst du sieben Halbtonschritte.','D bis A umfasst sieben, D bis G fünf Halbtonschritte.'],
    ['saite','Welche Halbtonzahl verwendest du zum Transponieren eines Motivs um eine reine Quinte aufwärts?','7','5','Intervalle haben Tonstufen und Halbtonschritte als verschiedene Maße.','Die reine Quinte entspricht plus sieben Halbtönen.'],
   number('software','Eine Musiksoftware transponiert eine reine Quarte aufwärts und eine reine Quinte aufwärts direkt nacheinander. Wie viele Halbtonschritte beträgt der Gesamtweg?',12,'Addiere die Abstände 5 und 7.','Die Wege ergänzen sich zu einer Oktave.')
   ]),
  judgments('retrieval-versus-rereading','s68-n1','concept','Abruf und Wiederlesen unterscheiden',
   ['s68-n1-i1','Text erneut lesen','choice'],
   ['Beim eigenständigen Abruf erzeugst du eine Antwort aus dem Gedächtnis. Wiederlesen kann die Erklärung auffrischen.',
    'Decke die Lösung ab und notiere erst deine eigene Antwort. Vergleiche beides danach.',
    'Ohne Notizen erklären, weshalb sich zwei Prozentänderungen auf verschiedene Werte beziehen, fordert Abruf.',
    'Ein Absatz, den du beim Beantworten vollständig siehst, kann eine Erinnerung stützen. Er prüft keinen Abruf ohne Hilfe.'],
   [
    ['lernplatz','Welche Handlung fordert eigenständigen Abruf?','Buch schließen und drei Gründe aufschreiben','Die markierte Liste erneut anschauen','Prüfe, ob die Antwort sichtbar ist.','Mit geschlossenem Buch muss die Antwort aus dem Gedächtnis kommen.'],
    ['karteikarte','Welche Reihenfolge eignet sich für einen überprüfbaren Kartenabruf?','Frage lesen, Antwort nennen, Karte umdrehen','Antwort lesen, Frage ansehen, Antwort wiederholen','Versuche zuerst, die Lösung hervorzubringen.','Das Umdrehen dient erst danach als Rückmeldung.'],
    ['morgen','Wie prüfst du morgen, ob du das heute Gelernte abrufen kannst?','Ohne Vorlage eine kurze Erklärung formulieren','Den Erklärungstext zuerst vollständig durchlesen','Trenne Abruf und Vorbereitung.','Die eigenständige Erklärung erlaubt Rückschlüsse auf den verzögerten Abruf.'],
   short('sprache','Du ergänzt das passende Wort in einem neuen französischen Satz ohne Wortliste. Welche Lernhandlung ist das? Gib einen kurzen Fachbegriff an.', ['Abruf','aktiver Abruf','Abruftraining','Retrieval Practice','Wissensabruf'], ['Wiederlesen','Ablesen','Markieren'], 'Die Lösung ist vor der Antwort nicht sichtbar.', 'Der neue Satz erfordert Abruf in anderem Kontext.')
   ]),
  judgments('inequality-negative-factor','s12-t3-grundlagen','rule','Ungleichung beim Teilen durch negative Zahlen umkehren',
   ['s12-t3-grundlagen-i2','x<-3','free'],
   ['Ein negativer Faktor kehrt die Ordnung der Zahlen um.',
    'Vergleiche 1 < 3 und die Spiegelung beider Zahlen an null: −1 > −3.',
    'Aus −2x < 6 folgt x > −3.',
    'Bei Division durch eine positive Zahl bleibt die Richtung erhalten.'],
   [
    ['zahlengerade','Wohin zeigt das Zeichen nach Multiplikation von 2 < 7 mit −3?','−6 > −21','−6 < −21','Die Produkte liegen auf der anderen Seite der null.','−6 liegt auf der Zahlengeraden rechts von −21.'],
    ['teiler','Welche Lösung hat 3x < 12?','x < 4','x > 4','Der Teiler 3 ist positiv.','Die Ordnung bleibt beim Teilen durch 3 erhalten.'],
    ['variablen','Löse −4x ≥ 20.','x ≤ −5','x ≥ −5','Teile beide Seiten durch −4.','Ein negativer Teiler kehrt die Ungleichung um.'],
    short('messgrenze','Ein Messmodell erfüllt −5t ≤ 30. Gib die Lösung als Ungleichung mit t auf der linken Seite an.', ['t≥−6','t>=-6','t ≥ −6','t >= -6','t≥-6','t ≥ -6'], ['t≤−6','t<=-6','t ≤ −6'], 'Beim Teilen durch −5 dreht sich das Zeichen um.', 'Es gilt t ≥ −6.')
   ]),
  judgments('area-linear-scale','s13-u08-similarity-lesson','transfer','Längen- und Flächenfaktor unterscheiden',
   ['s13-u08-similarity-lesson-recall','4','free'],
   ['Bei ähnlichen ebenen Figuren skaliert jede Länge mit k. Der Flächeninhalt skaliert mit k².',
    'Male ein vergrößertes Rechteck und markiere den Faktor an zwei senkrechten Seiten.',
    'Ein Rechteck von 2 × 3 cm wird auf das Dreifache gestreckt und misst 6 × 9 cm. Die Fläche wächst von 6 auf 54 cm².',
    'Ein Längenfaktor 3 ergibt für die Fläche den Faktor 9.'],
   [
    ['gitter','Ein Einheitsquadrat bekommt die doppelte Seitenlänge. Welchen Flächenfaktor liest du im Gitter ab?','4','2','Zähle zwei Kacheln in jeder Richtung.','2 × 2 = 4 Flächeneinheiten.'],
    ['streifen','Ein Rechteck wird nur in der Breite verdreifacht. Welcher Flächenfaktor ergibt sich?','3','9','Die Höhe bleibt bei diesem Sonderfall gleich.','Nur ein Seitenfaktor wirkt auf die Fläche.'],
    number('dreieck','Ein ähnliches Dreieck hat fünfmal so lange Seiten. Gib den Flächenfaktor an.',25,'Grundlinie und Höhe wachsen jeweils mit demselben Faktor.','5 × 5 = 25.'),
    number('kartendruck','Eine Karte wird beim Kopieren verkleinert. Die Länge jeder Strecke bleibt bei 40 % des Originals. Wie viel Prozent der ursprünglichen Fläche hat eine eingezeichnete Wiese auf der Kopie?',16,'Wandle 40 % in den Faktor 0,4 um und quadriere.','0,4² = 0,16, also 16 % der Fläche.')
   ]),
  judgments('map-unit-conversion','s62-k13-scale-conversion-lesson','arithmetic','Kartenmaßstab mit Einheiten umrechnen',
   ['s62-k13-scale-conversion-lesson-q1','25000','number'],
   ['Ein Maßstab ist ein Verhältnis gleicher Einheiten. Rechne den Zentimeterwert erst nach dem Multiplizieren um.',
    'Schreibe die Einheit hinter jedes Zwischenergebnis. Eine Strecke in Metern ist zahlenmäßig 100-mal kleiner als in Zentimetern.',
    '1 cm bei 1 : 10.000 entspricht 10.000 cm, also 100 m.',
    '10.000 m entsprächen einer hundertmal größeren Strecke.'],
   [
    ['plan','Ein Planmaßstab 1 : 50.000 zeigt eine Strecke von 1 cm. Wie vielen Metern entspricht sie?','500 m','50.000 m','Der Nenner bezieht sich bei 1 cm zunächst auf Zentimeter.','50.000 cm geteilt durch 100 ergeben 500 m.'],
    ['strasse','Welcher Kartenweg entspricht 400 m bei 1 : 20.000?','2 cm','20 cm','1 cm entspricht 200 m.','400 m geteilt durch 200 m/cm ergeben 2 cm.'],
    number('wanderung','Auf einer Karte 1 : 25.000 misst ein Weg 12 cm. Bestimme seine Länge in Kilometern.',3,'250 m je Kartezentimeter.','12 × 250 m = 3.000 m = 3 km.'),
    number('modell','Ein virtuelles Modell 1 : 200 zeigt einen 7 cm langen Platz. Gib die Reallänge in Metern an.',14,'Zwischenwert in Zentimetern: 7 × 200.','1.400 cm entsprechen 14 m.')
   ]),
  judgments('energy-transformation-loss','s19-t2-grundlagen','model','Umgewandelte Energie in einer Bilanz erkennen',
   ['s19-t2-grundlagen-i2','Ja','choice'],
   ['In einem isolierten System bleibt die Gesamtenergie erhalten. Einzelne Energieformen können zu- oder abnehmen.',
    'Ziehe eine Grenze um alle betrachteten Teile und ordne Energieflüsse ihrer Zielgröße zu.',
    'Beim Bremsen nimmt Bewegungsenergie ab. Innere Energie von Bremse und Umgebung kann gleichzeitig zunehmen.',
    'Eine geringere Bewegungsenergie bedeutet für sich genommen keine verringerte Gesamtenergie.'],
   [
    ['bremsmodell','Ein Wagen kommt durch Reibung in einer isolierten Box zur Ruhe. Was passiert mit seiner Bewegungsenergie?','Sie geht in andere Energieformen über.','Sie verschwindet aus der Gesamtbilanz.','Betrachte auch Wagenmaterial und Umgebung.','Ein Teil wird beispielsweise als innere Energie erfasst.'],
    ['heizung','Welche Energiebilanz passt zu einer modellierten isolierten Box?','Eine Form nimmt um den Betrag ab, den andere zusammen gewinnen.','Jede einzelne Energieform bleibt gleich.','Die Erhaltung gilt für die Summe.','Formen können sich gegeneinander verschieben.'],
    number('maschine','Eine Box startet mit 70 J Bewegungsenergie und 10 J innerer Energie. Zuletzt ist die Bewegung vollständig in innere Energie übergegangen. Wie hoch ist diese jetzt in Joule?',80,'Addiere die ursprünglichen Beiträge.','70 J + 10 J = 80 J.'),
    number('startweg','Ein Modellfahrzeug verliert 35 J Lageenergie und gewinnt 12 J Bewegungsenergie. Abgesehen davon steigt nur seine innere Energie. Um wie viele Joule steigt sie?',23,'Bilanziere die frei gewordenen 35 J.','35 J = 12 J + 23 J.')
   ]),
  judgments('enzyme-rate-equilibrium','s27-t2-grundlagen','model','Reaktionsgeschwindigkeit und Gleichgewicht unterscheiden',
   ['s27-t2-grundlagen-i2','Ja','choice'],
   ['Ein Katalysator senkt die Aktivierungsbarriere und beschleunigt das Erreichen des Gleichgewichts. Die Gleichgewichtslage bleibt unter konstanten Bedingungen gleich.',
    'Vergleiche zwei Zeitkurven, die verschieden steil ansteigen und beim selben Endwert ankommen.',
    'Wenn beide gleich temperierten Modelle bei 60 % Produkt enden, darf eines diesen Wert früher erreichen.',
    'Ein höherer Produktanteil nach einer Minute beweist keinen höheren Gleichgewichtsanteil.'],
   [
    ['reaktionsmodell','Ein Enzym kommt zu einer chemischen Modellreaktion im dauerhaften Gleichgewicht. Welche Zielzusammensetzung folgt allein aus der Zugabe?','Dieselbe Gleichgewichtszusammensetzung','Eine grundsätzlich höhere Gleichgewichtsausbeute','Trenne Dauer und Zielzustand.','Die Katalyse verändert die Geschwindigkeit, während das Gleichgewicht gleich bleibt.'],
    ['kurven','Bei gleichem Start und gleichen Bedingungen erreicht Kurve A denselben Endwert früher als B. Wo ist die schnellere Variante?','A','B','Lies die frühere Ankunft am Endwert ab.','A erreicht die Gleichgewichtslage früher.'],
    ['modellzeit','Nach zehn Sekunden hat Reaktion A mehr Produkt als B. Welche Aussage ist dadurch belegt?','Zu diesem Zeitpunkt hat A mehr Produkt.','Die Gleichgewichtsausbeute von A ist sicher größer.','Ein Zeitpunkt vor dem Ende genügt für eine Aussage über diesen Zeitpunkt.','Für die Endwerte brauchst du spätere oder modellgestützte Vergleiche.'],
    number('gleichgewicht','Zwei gleich temperierte virtuelle Ansätze unterscheiden sich nur durch einen Katalysator. Ohne Katalysator liegt das Gleichgewicht bei 46 % Produkt. Welcher Prozentwert gilt im Gleichgewicht mit Katalysator?',46,'Der Katalysator ändert allein die Zeit zum Gleichgewicht.','Das Gleichgewicht verbleibt bei 46 %.')
   ]),
  judgments('transaction-partial-commit','s38-t6-grundlagen','model','Atomare Transaktionen als Einheit behandeln',
   ['s38-t6-grundlagen-i2','Ja','choice'],
   ['Eine atomare Transaktion hat einen gemeinsamen Abschluss für alle zugehörigen Änderungen.',
    'Markiere den Zeitpunkt des Commit erst hinter dem letzten erfolgreichen Schritt.',
    'Bei einer fiktiven Leihbuchung gehören Ausleihdatensatz und Statusänderung eines Buchs zusammen.',
    'Wenn nur der Status gespeichert wird, entsteht ein Buch ohne passenden Leihvorgang.'],
   [
    ['umzug','Eine Testbuchung soll Bestand A senken und Bestand B erhöhen. Die Erhöhung schlägt fehl. Welche Folge schützt die atomare Transaktion?','Auch die Senkung rückgängig machen.','Die Senkung allein speichern.','Welche Änderungen gehören zu derselben Zustandsänderung?','Beide Buchungen müssen gemeinsam bestehen oder gemeinsam entfallen.'],
    ['bibliothek','Die Ausleihbuchung und die Verfügbarkeitsänderung werden beide erfolgreich abgeschlossen. Was kann die Transaktion tun?','Beide Änderungen bestätigen.','Nur zufällig eine Änderung speichern.','Der Commit umfasst die zusammengehörigen Schritte.','Atomarität umfasst alle Änderungen der Transaktion.'],
    ['speicher','Drei neue Testdatensätze werden in derselben atomaren Transaktion geschrieben. Der dritte Versuch bricht ab. Welche neuen Daten sollen dauerhaft erscheinen?','Keine der drei Änderungen','Die ersten beiden Datensätze','Es gab keinen erfolgreichen Commit.','Die gesamte Transaktion wird zurückgenommen.'],
    short('warenkorb','Eine fiktive Bestellung muss Reservierung und Bestellbuchung zusammen sichern. Bei einem Fehler sollen beide Änderungen zurückgenommen werden. Wie heißt diese Transaktionseigenschaft?', ['Atomarität','atomar','alles oder nichts','Alles-oder-nichts-Prinzip'], ['Isolation','Dauerhaftigkeit','Teilerfolg'], 'Gesucht ist die Eigenschaft des vollständigen Commit oder Rollback.', 'Atomarität ist das Alles-oder-nichts-Prinzip.')
   ]),
  judgments('historic-network-snapshot','s61-evo12-urban-morphology','source','Veränderungen im Straßennetz mit Zeitreihen prüfen',
   ['s61-evo12-urban-morphology-q2','Ein einzelner aktueller Einwohnerwert','choice'],
   ['Veränderung erfordert zeitlich zuordenbare Beobachtungen. Straßenverläufe lassen sich über Karten mit geeigneter Auflösung vergleichen.',
    'Lege Kartenausschnitte desselben Gebiets aus verschiedenen Jahren gedanklich übereinander.',
    'Ob eine neue Verbindung entstand, lässt sich an vergleichbaren Plänen vor und nach ihrem Bau prüfen.',
    'Eine aktuelle Einwohnerzahl allein zeigt weder Straßenverlauf noch Entstehungszeit.'],
   [
    ['planung','Welche Daten helfen direkt zu prüfen, ob eine Straße zwischen 1900 und 1930 entstand?','Stadtpläne beider Jahre','Ein Bericht zur aktuellen Einwohnerzahl','Suche die Struktur vor und nach der behaupteten Änderung.','Vergleichbare Stadtpläne erlauben einen räumlichen und zeitlichen Vergleich.'],
    ['massstab','Zwei Pläne zeigen dieselbe Straße unterschiedlich lang. Was prüfst du zuerst?','Ob Ausschnitt und Maßstab vergleichbar sind.','Ob die heutige Einwohnerzahl größer ist.','Unterschiedliche Darstellungen sind zunächst eine alternative Erklärung.','Ein Kartenvergleich braucht vergleichbare Maßstäbe und Ausschnitte.'],
    ['neubau','In zwei vergleichbaren Plänen liegt zwischen Platz und Bahnhof zunächst kein direkter Weg. Im späteren Plan steht dort eine Straße. Welche Erklärung prüfen die Pläne am direktesten?','Die Verbindung erscheint erst im späteren Plan.','Die Einwohnerzahl stieg wegen der Straße um genau zehn Prozent.','Bleib bei dem, was die Quellen abbilden.','Die Pläne belegen eine Änderung in der Darstellung. Bauzeit und Folgen brauchen ggf. weitere Quellen.'],
    short('luftbild','Du willst nachvollziehen, wie sich Straßen zwischen zwei Stadtkarten von 1960 und 1980 entwickelt haben. Für die Zwischenzeit steht ein Foto aus der Luft von 1970 zur Verfügung. Wie heißt diese Quelle?', ['Luftbild','Luftaufnahme','Luftfoto'], ['Einwohnerstatistik','Temperaturreihe'], 'Gesucht ist der Quellentyp, der die Straßen von oben dokumentiert.', 'Ein Luftbild kann einen zusätzlichen Zeitpunkt belegen.')
   ]),
  judgments('capacity-constant-with-habitat','s109-2x01-carrying-capacity','model','Tragfähigkeit in veränderten Lebensräumen einordnen',
   ['s109-2x01-carrying-capacity-q2','Die Population wächst garantiert unverändert','choice'],
   ['Die Tragfähigkeit eines Modells hängt von Ressourcen und Bedingungen ab. Eine Änderung der Umwelt kann den Parameter K verändern.',
    'Frage, welche Ressource in der jeweiligen Umgebung begrenzt, und prüfe dann die Modellannahme.',
    'Weniger verfügbare Brutplätze können die Zahl der dauerhaft versorgten Vögel verringern.',
    'Ein K-Wert aus dem ursprünglichen Gebiet lässt sich bei veränderten Ressourcen nicht ungeprüft fortschreiben.'],
   [
    ['wiese','Eine fiktive Wiese bleibt gleich groß, hat aber dauerhaft weniger Wasser. Welche Aussage ist im Modell möglich?','Die Tragfähigkeit für die betrachtete Pflanze sinkt.','Die Tragfähigkeit muss unverändert bleiben.','Fläche ist nur eine von mehreren Ressourcen.','Verfügbares Wasser kann die dauerhaft tragbare Anzahl beeinflussen.'],
    ['zeitverzug','Was ist nach einem plötzlichen Ressourcenrückgang denkbar?','Der Bestand liegt vorübergehend über der neuen Tragfähigkeit.','Der Bestand ändert sich instantan und exakt auf K.','Reale Bestände reagieren häufig verzögert.','K beschreibt eine Grenze im vereinfachten Modell, keinen sofortigen Bestand.'],
    ['beobachtung','Nach einem Habitatwechsel dauert es mehrere Zählungen, bis ein neuer Bestand annähernd stabil ist. Was ist eine sinnvolle Verwendung der Daten?','Die neue Tragfähigkeit anhand der längerfristigen Entwicklung schätzen.','K zwingend auf dem alten Wert belassen.','Unterscheide Übergang und längere Zeiträume.','Der längerfristige Verlauf kann ein Hinweis auf veränderte Umweltkapazität sein.'],
    short('stadtnatur','In einem vereinfachten Populationsmodell verändert das Angebot an Nistplätzen den Modellparameter K. Nenne seinen fachlichen Namen.', ['Tragfähigkeit','Umweltkapazität','Kapazität der Umwelt'], ['Wachstumsrate','Startpopulation'], 'Gesucht ist die längerfristig tragbare Populationsgröße.', 'K beschreibt die modellierte Tragfähigkeit.')
   ]),
  judgments('market-margin-revenue','s72-u08-unitcost-lesson','concept','Deckungsbeitrag und Verkaufspreis unterscheiden',
   ['s72-u08-unitcost-lesson-recall','12','free'],
   ['Der Stückdeckungsbeitrag ist der Preis abzüglich der variablen Stückkosten. Mit ihm werden zunächst die Fixkosten gedeckt.',
    'Zeichne den Preis als Balken und ziehe die Kosten ab, die für jedes Stück zusätzlich anfallen.',
    'Bei 9 € Verkaufspreis und 4 € Stückkosten bleiben je verkauftem Stück 5 € Deckungsbeitrag.',
    '9 € je Stück ist der Erlös, während vor Berücksichtigung der Fixkosten 5 € bleiben.'],
   [
    ['stand','Ein Getränk kostet im Modell 2 € Material und bringt 5 € Erlös. Wie hoch ist der Stückdeckungsbeitrag?','3 €','5 €','Ziehe die zusätzlichen Kosten je Stück vom Verkaufspreis ab.','5 € − 2 € = 3 €.'],
    ['hefte','Feste Standgebühr 15 €, variabler Heftpreis 2 € Kosten, Verkaufspreis 6 €. Welche Zahl gehört zuerst in die Stückrechnung?','6 € − 2 €','6 € − 15 €','Die Standgebühr fällt einmal an.','Die variablen Kosten pro Heft zählen zur Stückrechnung.'],
    number('kartenstand','Karten erzielen 8 € Erlös pro Stück und verursachen variable Kosten von 5 € je Karte. Gib den Stückdeckungsbeitrag in Euro an.',3,'Subtrahiere die variablen Kosten vom Stückerlös.','8 € − 5 € = 3 €.'),
    number('vereinsfest','Ein fiktiver Verein verkauft 10 Buttons für je 6 €. Jeder Button kostet variabel 4 €, die festen Kosten betragen 12 €. Wie hoch ist der gesamte Überschuss in Euro?',8,'Multipliziere den Stückdeckungsbeitrag mit der Anzahl und ziehe die Fixkosten einmal ab.','10 × (6 € − 4 €) − 12 € = 8 €.')
   ]),
  judgments('seismic-shear-fluid','s23-t5-grundlagen','model','Scherwellen an Flüssigkeitsgrenzen einordnen',
   ['s23-t5-grundlagen-i2','Ja','choice'],
   ['Mechanische Scherwellen benötigen ein Medium, das Scherbeanspruchung elastisch weiterträgt. Flüssigkeiten übertragen solche Wellen im üblichen seismischen Modell nicht.',
    'Unterscheide seitliches Schieben von Druckstößen. Ein Flüssigkeitsmodell reagiert unterschiedlich auf beide.',
    'Das Fehlen direkter S-Wellen auf bestimmten Wegen stützt zusammen mit anderen Befunden ein Modell mit flüssigem äußerem Erdkern.',
    'Das Fehlen von S-Wellen bedeutet nicht, dass auch alle Druckwellen fehlen.'],
   [
    ['wellenmodell','Welche Welle kann sich als Druckwelle durch einen zusammenhängenden flüssigen Abschnitt bewegen?','P-Welle','S-Welle','P steht für eine Kompressionswelle.','P-Wellen können durch Flüssigkeiten laufen.'],
    ['material','Welche Beobachtung passt zu einem festen Gestein?','Es kann sowohl P- als auch S-Wellen leiten.','Es kann ausschließlich Druckwellen leiten.','Ein fester Körper kann elastisch auf Scherung reagieren.','Festes Gestein kann grundsätzlich beide Typen übertragen.'],
    ['messung','In einem Erdmodell finden Sensoren Druckwellen, aber keine direkten Scherwellen durch eine Schicht. Welche Phase ist damit vereinbar?','Flüssige Schicht','Nur eine vollkommen feste Schicht ohne weitere Effekte','Trenne Druck- und Scherwellen.','Eine Flüssigkeit kann Druckwellen übertragen und direkte Scherwellen dieses Typs verhindern.'],
    short('virtueller-sensor','In einem virtuellen Modell läuft nur eine der beiden seismischen Wellenarten P und S direkt durch den flüssigen Abschnitt. Gib den Buchstaben an.', ['P','P-Welle'], ['S','S-Welle'], 'Gesucht ist die Druckwelle.', 'P-Wellen übertragen Kompression.')
   ]),
  judgments('convergence-ancestry','s30-t5-grundlagen','generalization','Ähnlichkeit als Hinweis mit Grenzen bewerten',
   ['s30-t5-grundlagen-i2','Ja','choice'],
   ['Ähnliche Funktionen können unabhängig entstehen. Verwandtschaft verlangt Evidenz für einen gemeinsamen evolutionären Ursprung des Merkmals.',
    'Vergleiche Funktion und Bauplan getrennt. Prüfe, ob die Merkmale in denselben Strukturen liegen.',
    'Stromlinienförmige Körper von Delfinen und Haien sind eine Anpassung an ähnliche Bewegungsanforderungen im Wasser.',
    'Gemeinsame Fortbewegungsform im Wasser belegt für sich genommen keine enge Verwandtschaft.'],
   [
    ['fliegen','Insekten und Vögel können fliegen. Was folgt aus der Flugfunktion allein?','Die Funktion ist ähnlich.','Eine enge Verwandtschaft der Flügel ist belegt.','Suche zusätzliche Hinweise zum zugrunde liegenden Bauplan.','Die Flugfunktion sagt für sich allein wenig über Abstammung aus.'],
    ['vergleich','Welche Evidenz hilft, den Ursprung eines Merkmals zu prüfen?','Eine gemeinsame Struktur, Verteilung in verwandten Gruppen und weitere Befunde','Ausschließlich eine ähnliche sichtbare Funktion','Vergleiche mehrere voneinander unabhängige Hinweise.','Bauplan und Merkmalsverteilung helfen gemeinsam bei der Einordnung.'],
    ['wasser','Zwei entfernt verwandte Tiere entwickeln unabhängig eine ähnliche Körperform für schnelles Schwimmen. Welcher Prozess passt?','Konvergenz','Ein zwingend gemeinsamer Ursprung der Körperform','Im Szenario steht ausdrücklich „unabhängig“.','Ähnliche Anforderungen können zu ähnlichen Merkmalen führen.'],
    short('wueste','Zwei kaum verwandte Pflanzenlinien entwickeln unabhängig wasserspeichernde Stämme. Nenne den evolutionären Fachbegriff für die unabhängig entstandene Ähnlichkeit.', ['Konvergenz','konvergente Evolution'], ['Homologie','enge Verwandtschaft','Divergenz'], 'Ähnliche Umweltbedingungen können ähnliche Merkmale begünstigen.', 'Die unabhängig entstandene Ähnlichkeit ist ein Beispiel für Konvergenz.')
   ]),
  judgments('weimar-date-confusion','s56-n1','sequence','Weimarer Republik von späteren Staatsgründungen unterscheiden',
   ['s56-n1-i1','1949','choice'],
   ['Die Weimarer Republik entstand nach Ende des Kaiserreichs und nach dem Ersten Weltkrieg 1918/19. 1949 wurden die Bundesrepublik und die DDR gegründet.',
    'Markiere beide Weltkriegsenden und trage die jeweiligen politischen Umbrüche auf einer Zeitachse ein.',
    'Die Nationalversammlung tagte 1919 in Weimar, die Weimarer Verfassung trat 1919 in Kraft.',
    'Das Grundgesetz von 1949 gehört zur Bundesrepublik und ist zeitlich nach der Weimarer Republik einzuordnen.'],
   [
    ['zeitvergleich','Welcher der beiden Umbrüche liegt näher an 1918?','Ende des Kaiserreichs','Gründung der Bundesrepublik','Ordne die Bundesrepublik nach dem Zweiten Weltkrieg ein.','Das Kaiserreich endete im November 1918.'],
    ['verfassungen','Welche Verfassung gehört chronologisch zuerst?','Weimarer Verfassung','Grundgesetz der Bundesrepublik','Vergleiche 1919 und 1949.','Die Weimarer Verfassung liegt drei Jahrzehnte früher.'],
    ['staatsform','Welches politische System ging der Weimarer Republik unmittelbar voraus?','Das Deutsche Kaiserreich','Die Bundesrepublik Deutschland','Betrachte den Übergang von 1918/19.','Die Revolution 1918 beendete das Kaiserreich.'],
    number('archivjahr','Ein Archiv datiert das Inkrafttreten der Weimarer Verfassung auf das Jahr nach dem Ende des Kaiserreichs 1918. Welches Jahr ist das?',1919,'Trenne den Umbruch von der folgenden Verfassung.','Die Weimarer Verfassung trat 1919 in Kraft.')
   ]),
  judgments('model-fluency-verification','s35-n1','generalization','Sprachliche Flüssigkeit und Faktenprüfung trennen',
   ['s35-n1-i2','Ja','choice'],
   ['Ein Sprachmodell kann plausibel formulieren, obwohl einzelne Behauptungen unzutreffend sind.',
    'Unterstreiche prüfbare Angaben einzeln. Suche für entscheidende Behauptungen eine geeignete unabhängige Quelle.',
    'Eine überzeugend klingende Zeitangabe zu einer Museumsöffnung kann falsch sein. Die Seite des Museums ist dafür näher an der Quelle.',
    'Mehr Wörter und ein sicherer Ton sind keine Quellenangaben.'],
   [
    ['museum','Ein Textgenerator nennt das Öffnungsdatum eines Museums. Welches Vorgehen prüft die Datumsangabe direkt?','Vergleich mit der Dokumentation des Museums','Die Angabe glauben, weil der Satz gut klingt','Prüfe die Information außerhalb des generierten Textes.','Die Dokumentation kann das Datum belegen.'],
    ['begruendung','Eine Modellantwort liefert eine ausführliche Erklärung ohne andere Belege. Was folgt daraus?','Einzelne Fakten müssen bei Bedarf geprüft werden.','Ausführlichkeit garantiert Korrektheit.','Form und Inhalt haben unterschiedliche Prüfkriterien.','Stil liefert keine unabhängige Bestätigung für prüfbare Aussagen.'],
    ['fahrplan','Ein Modell nennt eine fiktive oder veraltete Abfahrtszeit. Welcher Beleg ist für heutige Fahrten passend?','Der aktuelle Fahrplan des Anbieters','Eine zweite Antwort desselben Modells ohne Quellen','Achte auf Aktualität und Zuständigkeit.','Aktuelle Fahrplandaten sind die direktere Quelle.'],
    short('bibliografie','Ein Modell nennt den Titel einer wissenschaftlichen Zeitschrift. Du willst prüfen, ob sie tatsächlich existiert. Welche Art Nachweis brauchst du zusätzlich zum Text? Nenne „unabhängige Quelle“ oder einen passenden Katalog.', ['unabhängige Quelle','Bibliothekskatalog','Zeitschriftenkatalog','Verlagsverzeichnis','Fachdatenbank'], ['längere Modellantwort','schöner Text','App-Design'], 'Suche außerhalb des Modelltexts nach überprüfbaren Quellen.', 'Kataloge und Quellen können unabhängig vom generierten Text geprüft werden.')
   ]),
  judgments('median-voter-dimension','s43-evo11-median-voter','generalization','Eindimensionale Modelle richtig eingrenzen',
   ['s43-evo11-median-voter-q2','Beliebig viele unverbundene Dimensionen ohne Einschränkung','choice'],
   ['Die einfache Medianwähler-Idee benötigt eine geordnete Dimension und geeignete Präferenzen auf dieser Achse.',
    'Sortiere die Vorschläge erst auf einer Linie. Prüfe dann, ob die Präferenzen tatsächlich um je einen bevorzugten Punkt abfallen.',
    'Eine Rangfolge nur über die Höhe eines Beitragssatzes kann eine eindimensionale Modellierung erlauben.',
    'Mehrere Themen, die Wähler unterschiedlich kombinieren, ergeben oft keine gemeinsame Achse.'],
   [
    ['positionen','Welche Entscheidung passt eher auf eine einzige Achse?','Nur die Höhe eines festen Mitgliedsbeitrags wählen','Mitgliedsbeitrag und unabhängige Öffnungszeiten gleichzeitig wählen','Kannst du alle Optionen nach einem einzigen Merkmal ordnen?','Der feste Betrag variiert auf nur einer geordneten Achse.'],
    ['gruppen','Welches Problem kann bei mehreren unabhängigen Themen entstehen?','Mehrheiten können je Themenkombination wechseln.','Alle Personen haben automatisch dieselbe Präferenz.','Vergleiche Bündnisse zwischen zwei unterschiedlichen Entscheidungen.','Mehrere Themen können wechselnde Koalitionen begünstigen.'],
    ['vorschlag','Vorschläge liegen für eine Entscheidung geordnet auf 1, 2, 4, 8 und 9. Wo liegt der Median der fünf Positionen?', '4','8','Wähle die dritte Position.','4 liegt mit je zwei Vorschlägen links und rechts in der Mitte.'],
    number('abstimmung','In einer eindimensionalen Spielentscheidung mit einfachgipfligen Präferenzen bevorzugen sieben Personen die Stundenwerte 2, 4, 4, 5, 6, 8 und 13. Welcher Wert ist die Medianposition?',5,'Bei sieben geordneten Werten ist die vierte Position der Median.','Der vierte Wert ist 5.')
   ]),
  judgments('negotiation-domestic-approval','s45-evo04-9','model','Verhandlung und innerstaatliche Zustimmung unterscheiden',
   ['s45-evo04-9-q2','ja','free'],
   ['Ein internationaler Verhandlungskompromiss kann im Modell von einer separaten innerstaatlichen Zustimmung abhängen.',
    'Zeichne zwei Ebenen und verbinde sie über die Akteure, die ein Ergebnis in beiden akzeptieren müssen.',
    'Ein Delegierter kann sich international einigen, während die Umsetzung noch einer parlamentarischen Entscheidung bedarf.',
    'Die Einigung am Verhandlungstisch garantiert deswegen keine Zustimmung im zuständigen Organ.'],
   [
    ['vertrag','Eine fiktive Verhandlerin stimmt einem Entwurf zu. Das Modell verlangt zusätzlich eine parlamentarische Mehrheit. Welches Ergebnis ist schon erreicht?','Ein Verhandlungskompromiss','Alle innerstaatlichen Hürden sind erfüllt','Prüfe, welche Akteure tatsächlich zugestimmt haben.','Die parlamentarische Entscheidung steht weiterhin aus.'],
    ['vergleich','Welche Entwicklung kann trotz internationaler Einigung eintreten?','Sie scheitert an einer getrennten Zustimmung.','Alle zuständigen Organe müssen zustimmen.','Auch innenpolitische Akteure haben Handlungsspielraum.','Die Ebenen können zu unterschiedlichen Entscheidungen kommen.'],
    ['delegation','Worauf sollte eine Delegation achten, wenn ihr Mandat eine spätere Abstimmung voraussetzt?','Auf die Akzeptanz des Entwurfs im zuständigen Inlandsgremium','Ausschließlich auf die Länge des internationalen Textes','Trenne verhandelbare Punkte und formale Zustimmungsvoraussetzungen.','Ein umsetzbarer Entwurf muss zur zuständigen Abstimmung passen.'],
    short('vereinbarung','Ein fiktiver Entwurf wurde von Delegationen ausgehandelt, benötigt laut Spielregeln aber noch die formelle Zustimmung des Parlaments. Was steht aus? Nenne die erforderliche formelle Handlung kurz.', ['parlamentarische Zustimmung','Zustimmung','Zustimmung des Parlaments','Ratifikation durch das Parlament','innerstaatliche Zustimmung'], ['internationale Verhandlung','Ausarbeitung des Entwurfs'], 'Überlege, welche der zwei Ebenen ihre Entscheidung noch treffen muss.','Die parlamentarische Zustimmung ist noch erforderlich.')
   ]),
  judgments('practical-rights-channel','s54-evo09-rights-accountability','generalization','Formale Zuständigkeit und nutzbaren Zugang beurteilen',
   ['s54-evo09-rights-accountability-q2','Die Stelle existiert nur auf dem Papier','choice'],
   ['Eine formell vorgesehene Beschwerdestelle schafft erst praktisch Zugang, wenn Betroffene sie tatsächlich erreichen und Beschwerden einreichen können.',
    'Prüfe den Weg von der Kenntnis der Stelle bis zur bearbeiteten Eingabe.',
    'Ein verständliches, zugängliches Verfahren mit klarer Rückmeldung kann praktische Hürden reduzieren.',
    'Die bloße Bezeichnung einer Stelle liefert wenig Evidenz über erreichbare Verfahren.'],
   [
    ['formular','Welche Information zeigt direkter, dass ein Verfahren nutzbar ist?','Eine betroffene Person konnte eine Beschwerde wirksam abgeben.','Das Formular steht als Name in einem Organigramm.','Überlege, welche Beobachtung die Benutzung betrifft.','Reale Einreichung belegt einen Teil praktischer Zugänglichkeit.'],
    ['barriere','Welche Beobachtung spricht für eine praktische Zugangshürde?','Das Verfahren setzt einen Termin voraus, zu dem niemand erscheinen kann.','Der Stellenname umfasst viele Silben.','Betrachte, ob die Verfahrensschritte machbar sind.','Formale Existenz beseitigt Terminbarrieren nicht.'],
    ['statistik','Nach besserer Veröffentlichung des Verfahrens gehen mehr Beschwerden ein. Welche Erklärung sollte mitgeprüft werden?','Der Zugang könnte sich verbessert haben.','Die eigentlichen Probleme sind zwangsläufig zahlreicher.','Beachte, dass mehr Eingaben mehrere Ursachen haben können.','Niedrigere Hürden können die Zahl eingereichter Beschwerden erhöhen.'],
    short('anlaufstelle','Eine fiktive Anlaufstelle existiert in einem Text, lässt sich vor Ort aber weder kontaktieren noch nutzen. Welcher überprüfbare Aspekt fehlt? Gib ein kurzes Wort oder eine Wortgruppe an.', ['Zugänglichkeit','Erreichbarkeit','praktischer Zugang','Zugang','praktische Nutzbarkeit'], ['formale Existenz','Stellenbezeichnung'], 'Trenne Beschreibung und tatsächliche Nutzung.', 'Die praktische Zugänglichkeit fehlt.')
   ]),
  judgments('relief-energy-height','s60-evo04-40','concept','Reliefenergie aus zwei Extremwerten berechnen',
   ['s60-evo04-40-q2','720','number'],
   ['Reliefenergie bezeichnet hier die Differenz zwischen höchstem und tiefstem Punkt in einer definierten Bezugsfläche.',
    'Beginne am tiefsten Punkt und miss den Höhenanstieg bis zum höchsten.',
    'In einem Gebiet mit 200 m Minimum und 630 m Maximum beträgt die Reliefenergie 430 m.',
    '630 m ist die absolute Maximalhöhe und entspricht nur bei Minimum null der Differenz.'],
   [
    ['gelaende','Minimum 180 m, Maximum 510 m. Welche Reliefenergie ergibt sich?','330 m','510 m','Ziehe das Minimum vom Maximum ab.','510 − 180 = 330 m.'],
    ['vergleich','Welches Gebiet hat mehr Reliefenergie? A: 400–650 m, B: 100–490 m.','Gebiet B','Gebiet A','Vergleiche Höhenunterschiede statt Gipfelhöhen.','B hat 390 m Differenz, A hat 250 m.'],
    number('hang','In einem definierten Gelände liegen die Extremwerte bei −20 m und +140 m. Gib den Höhenunterschied in Metern an.',160,'Subtrahiere die negative Untergrenze.','140 − (−20) = 160.'),
    number('kartenausschnitt','In einem festen Kartenausschnitt liegt der höchste Messpunkt bei 530 m und der tiefste bei 180 m. Gib die Reliefenergie in Metern an.',350,'Beide Messpunkte liegen innerhalb derselben Bezugsfläche.','530 − 180 = 350 m.')
   ]),
  judgments('quaver-score-performance','s86-next04-score-performance','source','Partitur, Lehrwerk und Aufnahme fachlich nutzen',
   ['s86-next04-score-performance-q2','Nur das Veröffentlichungsdatum einer modernen Aufnahme','choice'],
   ['Eine Partitur dokumentiert notierte Strukturen. Lehrwerke und weitere zeitgenössische Quellen können über Ausführungskonventionen berichten.',
    'Formuliere die Frage zunächst als „Was steht da?“ oder „Wie wurde es ausgeführt?“. Wähle die Quelle passend zur Frage.',
    'Ein damaliger Instrumentaltraktat kann Hinweise zu historischer Artikulation geben.',
    'Das Veröffentlichungsdatum einer modernen Aufnahme allein belegt keine historische Ausführung.'],
   [
    ['bogen','Welche Quelle ist direkter für eine historische Anleitung zur Bogenführung?','Eine passende zeitgenössische Spielanleitung','Das Veröffentlichungsdatum eines heutigen Albums','Suche Quellen mit direkter Beschreibung des Spiels.','Eine Spielanleitung kann Ausführungskonventionen ihrer Zeit dokumentieren.'],
    ['notation','Welche Frage passt am unmittelbarsten zu einer Partitur?','Welche Tonfolge ist im zweiten Takt notiert?','Wie empfand das Publikum eine konkrete alte Aufführung?','Die Partitur zeigt Notiertes.','Publikumsreaktionen brauchen dagegen beispielsweise Berichte.'],
    ['aufnahme','Zwei neuere Aufnahmen spielen Verzierungen unterschiedlich. Welche Aussage ist vertretbar?','Die Aufnahmen dokumentieren unterschiedliche Interpretationen.','Die jüngere Aufnahme war die historische Aufführung.','Beachte Quelle, Zeit und Gegenstand.','Moderne Interpretationen können historische Quellen auslegen, sind aber moderne Dokumente.'],
    short('klangdokument','Du möchtest hören, wie die Pausen in einem konkreten Konzert ausfielen. Notenblatt und Tonmitschnitt dieser Aufführung liegen vor. Wähle die direktere Quelle und nenne sie kurz.', ['Tonmitschnitt','Aufnahme','Tonaufnahme','Mitschnitt','Konzertmitschnitt'], ['Partitur','Notenblatt','Lehrbuch'], 'Es geht um tatsächlich gespielte Pausen in genau dieser Aufführung.', 'Ein Tonmitschnitt dokumentiert den Klang dieser Aufführung.')
   ]),
  judgments('electrical-power-product','s41-t2-grundlagen','arithmetic','Spannung und Strom zur Leistung verknüpfen',
   ['s41-t2-grundlagen-i2','7','number'],
   ['Bei konstanter Gleichspannung ergibt die Leistung das Produkt aus Spannung und Stromstärke.',
    'Die Spannung liefert Energie je Ladung. Die Stromstärke liefert Ladung je Zeit. Das Produkt liefert Energie je Zeit.',
    '6 V und 0,5 A entsprechen 3 W.',
    'Spannung und Stromstärke haben verschiedene Einheiten und können nicht sinnvoll addiert werden.'],
   [
    ['schema','In einem idealen Gleichstrommodell: 4 V und 2 A. Welche Leistung passt?','8 W','6 W','Multipliziere Spannung und Stromstärke.','4 × 2 = 8 W.'],
    ['parametervariante','Bei gleicher Spannung wird der Strom im Modell halbiert. Wie ändert sich die Leistung?','Sie halbiert sich.','Sie bleibt konstant.','Betrachte P als Produkt mit einem unveränderten Faktor.','Bei konstantem U halbiert sich das Produkt.'],
    number('last','Eine virtuelle Gleichstromlast hat 9 V und 0,25 A. Gib die Leistung in Watt an.',2.25,'Ein Viertel von 9 ist 2,25.','9 × 0,25 = 2,25 W.'),
    number('energieprosekunde','Zwei virtuelle Gleichstromlasten haben je 12 V. Die erste zieht 0,5 A und die zweite 0,25 A. Welche Gesamtleistung nehmen beide zusammen in Watt auf?',9,'Berechne die Leistung beider Lasten und addiere sie.','6 W + 3 W = 9 W.')
   ]),
  judgments('french-past-background','s1-v04-3','language','Hintergrundhandlung im Imparfait ausdrücken',
   ['s1-v04-3-i1',"j'ai lu",'free'],
   ['Imparfait beschreibt laufenden Hintergrund. Passé composé stellt im erzählten Kontext oft ein abgegrenztes Ereignis dar.',
    'Zeichne den Hintergrund als Zeitstrecke und das eintretende Ereignis als Punkt auf dieser Strecke.',
    'Elle dormait quand le téléphone a sonné. Das Schlafen bildet die laufende Situation.',
    'Elle a dormi huit heures stellt dagegen einen zeitlich abgeschlossenen Schlaf dar.'],
   [
    ['licht','In «Je dormais quand la lumière s’est éteinte» ist welches Verb der Hintergrund?','Dormais','S’est éteinte','Suche die Handlung, die schon lief.','Dormais beschreibt den laufenden Schlaf.'],
    ['lauf','Welche Form setzt eine einzelne Handlung als abgeschlossen?','On a marché pendant deux heures, puis on s’est arrêté.','On marchait quand il a commencé à pleuvoir.','Welcher Kontext enthält eine begrenzte Gesamtdauer und Fortsetzung?','A marché umfasst hier den vollständig begangenen Abschnitt.'],
    short('park','Je ___ (marcher) dans le parc quand Nina m’a saluée. Ergänze die laufende Hintergrundhandlung.', ['marchais'], ['ai marché','marchait'], 'Die Handlung war beim Gruß im Gang.', 'Marchais ist die Form des Imparfait für je.'),
    short('fahrt','Quand tu m’as appelé, je ___ (conduire) depuis dix minutes. Ergänze die noch laufende Handlung.', ['conduisais'], ['ai conduit','conduisait'], 'Depuis markiert hier die bereits verstrichene Dauer der noch laufenden Handlung.', 'Je conduisais ist das Imparfait der Hintergrundhandlung.')
   ]),
  judgments('french-object-direct-indirect','s1-u08-pronouns-lesson','language','Direkte und indirekte Personenobjekte unterscheiden',
   ['s1-u08-pronouns-lesson-recall','la','free'],
   ['Direkte Objekte stehen ohne à. Bei einem Personenobjekt nach parler à oder téléphoner à steht häufig lui oder leur.',
    'Frage nach der Ergänzung des konkreten Verbs. Suche eine sichtbare Präposition vor dem Namen.',
    'Je téléphone à Léa → Je lui téléphone.',
    'Je vois Léa → Je la vois. Voir verwendet hier ein direktes Objekt.'],
   [
    ['telefon','Welche Kurzform ersetzt à Paul in «Elle téléphone à Paul»?','Elle lui téléphone.','Elle le téléphone.','Téléphoner verlangt hier à vor der Person.','Lui ersetzt à Paul.'],
    ['besuch','Welche Form ersetzt Léa in «Je vois Léa»?','Je la vois.','Je lui vois.','Dieses Verb hat in diesem Satz kein à.','La ersetzt das feminine direkte Objekt.'],
    short('hilfe','Nous répondons à nos voisins. Ersetze à nos voisins und gib nur das Pronomen ein.', ['leur'], ['les','lui'], 'Die Ergänzung ist indirekt und im Plural.', 'Leur steht hier vor répondons.'),
    short('danach','Je ___ écris chaque semaine. Gemeint ist „à mon grand-père“. Setze das Pronomen allein ein.', ['lui'], ['le','leur'], 'Écrire à quelqu’un verwendet hier ein indirektes Personenobjekt.', 'Lui ersetzt à mon grand-père.')
   ]),
  judgments('french-relative-subject-object','s1-k09-relative-lesson','language','Qui und que nach ihrer Rolle im Relativsatz wählen',
   ['s1-k09-relative-lesson-k09-relative-recall','qui','free'],
   ['Qui übernimmt die Subjektrolle des Relativsatzes. Que steht dort als direktes Objekt.',
    'Ergänze den Satz probeweise ohne Relativkonstruktion. Suche, wer handelt und worauf sich die Handlung richtet.',
    'Le chien qui aboie. Le chien führt die Handlung aus.',
    'Le chien que je vois. Je handelt, der Hund ist das direkte Objekt von vois.'],
   [
    ['film','Wähle die Form für «Le film ___ je regarde».','que','qui','Je ist das Subjekt von regarde.','Que ersetzt le film als direktes Objekt.'],
    ['zug','Wähle die Form für «Le train ___ arrive».','qui','que','Der Zug kommt. Damit ist er das Subjekt.','Qui übernimmt die Subjektrolle.'],
    short('person','La personne ___ tu appelles est ma sœur. Setze nur qui oder que ein.', ['que'], ['qui'], 'Tu ist die handelnde Person.', 'Que steht für la personne als direktes Objekt.'),
    short('schulweg','Voici le chemin ___ nous prenons le matin. Setze genau ein französisches Relativpronomen ein.', ['que'], ['qui','où','dont'], 'Nous prenons le chemin. Das Verb nimmt le chemin direkt als Objekt.', 'Que verweist auf das direkte Objekt.')
   ]),
  judgments('french-y-en-reference','s1-evo02-y-en-lesson','language','Y und en nach der Ergänzung wählen',
   ['s1-evo02-y-en-lesson-q1','y','free'],
   ['En ersetzt häufig eine Ergänzung mit de oder eine nicht näher bestimmte Menge. Y steht oft für einen Ort oder eine passende Ergänzung mit à.',
    'Suche die Ausgangsergänzung und markiere den Bezug. Bei einer Mengenangabe bleibt die Zahl häufig sichtbar.',
    'J’ai deux cahiers → J’en ai deux. Je vais au musée → J’y vais.',
    'J’y ai deux ersetzt die Mengenreferenz in diesem Beispiel nicht.'],
   [
    ['einkauf','Eine Freundin fragt, ob du zwei Äpfel hast. Welche Antwort ersetzt pommes?','J’en ai deux.','J’y ai deux.','Die Anzahl deux bleibt und das Pronomen greift die Einheit auf.','En verweist auf die Äpfel.'],
    ['ort','On va à la gare. Welche Kurzform ersetzt den Zielort?','On y va.','On en va.','Welches Pronomen kann den Ort ersetzen?','Y nimmt à la gare wieder auf.'],
    short('thema','Elle parle de ce projet. Ersetze de ce projet durch ein Pronomen und gib nur dieses ein.', ['en'], ['y','lui','le'], 'Achte auf de.', 'En ersetzt hier de ce projet.'),
    short('laden','Im Laden: Il achète trois croissants. Ersetze croissants durch ein Pronomen, die Anzahl bleibt. Gib nur das Pronomen ein.', ['en'], ['y','les'], 'Die Zahl trois soll stehen bleiben.', 'Il en achète trois.')
   ]),
  judgments('french-subjunctive-obligation','s1-evo02-subjonctif-present-lesson','language','Subjonctif bei einer Notwendigkeit bilden',
   ['s1-evo02-subjonctif-present-lesson-q2','fais','free'],
   ['Il faut que drückt eine Notwendigkeit aus und verlangt im Nebensatz den Subjonctif.',
    'Markiere zuerst den Ausdruck vor que. Prüfe danach Person und Form des Nebensatzverbs.',
    'Il faut que tu sois là. Sois ist der Subjonctif von être für tu.',
    'Je sais que tu es là stellt den Inhalt als Wissen dar und verwendet hier den Indikativ.'],
   [
    ['planung','Welche Form passt in «Il faut que je ___ prêt»?','sois','suis','Il faut que verlangt hier den Subjonctif.','Sois ist die Form von être für je.'],
    ['beobachtung','Wer sagt, dass er die Anwesenheit sicher weiß: «Je sais que tu ___ là». Welche Form passt?','es','sois','Savoir que im bejahten Hauptsatz stellt den Inhalt hier als Wissen dar.','Es ist die passende Form des Indikativs.'],
    short('besuch','Il faut que vous ___ (faire) attention. Ergänze nur das Verb.', ['fassiez'], ['faites','ferez'], 'Wähle Subjonctif und die Endung für vous.', 'Fassiez ist der Subjonctif für vous.'),
    short('abreise','Il faut que nous ___ (être) prêts avant huit heures. Ergänze nur das Verb.', ['soyons'], ['sommes','serons'], 'Die Notwendigkeit signalisiert den Subjonctif.', 'Soyons ist die Form für nous.')
   ]),
  judgments('javascript-const-binding','s32-n1','concept','Konstante Bindung und veränderliche Inhalte trennen',
   ['s32-n1-i2','let','free'],
   ['Const verhindert die Neuzuweisung einer Bindung. Eigenschaften eines so gebundenen gewöhnlichen Objekts können weiterhin veränderlich sein.',
    'Zeichne einen Pfeil vom Namen zum Objekt. Const fixiert den Pfeil, während das Objekt eigene Eigenschaften behält.',
    'Bei const app = {score: 0} ist app.score = 1 erlaubt, sofern keine weitere Beschränkung greift.',
    'App mit app = {score: 1} neu zuzuweisen ist bei const nicht erlaubt.'],
   [
    ['daten','Welche Anweisung kann nach const konto = {punkte: 0} ausgeführt werden?','konto.punkte = 1','konto = {punkte: 1}','Prüfe, ob die Bindung oder eine Eigenschaft getroffen wird.','Die Eigenschaft kann verändert werden.'],
    ['variable','Welche Deklaration passt, wenn eine Zahl wiederholt neu zugewiesen wird?','let gesamt = 0','const gesamt = 0','Die Zahl soll durch eine neue Zahl ersetzt werden.','Let lässt eine Neuzuweisung zu.'],
    number('vorrat','const liste = [1]; liste.push(2); Welche Länge hat das Array unmittelbar danach?',2,'Push verändert das vorhandene Array.','Das Array enthält jetzt zwei Werte.'),
    number('zustand','const stand = {zahl: 3}; stand.zahl += 2; Welchen Wert hat stand.zahl?',5,'Der Name verweist weiterhin auf dasselbe Objekt.','Der Objektwert wurde auf 5 erhöht.')
   ]),
  judgments('javascript-zero-timer','s33-2x06-event-loop','sequence','Null-Timer setzen den synchronen Ablauf nicht aus',
   ['s33-2x06-event-loop-q3','Jeder Timer unterbricht sofort den Aufrufstapel.','choice'],
   ['Ein Browser-Timer plant eine spätere Aufgabe ein. Der laufende synchrone Job wird zuerst abgeschlossen.',
    'Schreibe beim Lesen die sofortigen Ausgaben links und geplante Timer rechts. Führe erst die linke Liste zu Ende.',
    'Ausgabe A, dann Timer für B, dann Ausgabe C ergibt A C B.',
    'Eine Verzögerung von 0 bedeutet frühestmögliche spätere Ausführung, keinesfalls eine Unterbrechung der laufenden Funktion.'],
   [
    ['ausgabe','Eine Skriptaufgabe plant Timer T mit 0 ms und schreibt anschließend S ins Protokoll. Was erscheint zuerst?','S','T','Lies den laufenden synchronen Job zu Ende.','T wartet bis zu einer späteren Ausführungsgelegenheit.'],
    ['bedienung','Welcher Schritt lässt andere Ereignisse eher zum Zug kommen?','Einen langen Vorgang zwischen Arbeitspaketen wirklich an die Ereignisschleife zurückgeben','Alle Arbeitspakete direkt nacheinander im selben synchronen Aufruf abarbeiten','Andere Aufgaben können erst nach Abschluss des laufenden Jobs beginnen.','Getrennte Aufgaben können die Bedienbarkeit verbessern.'],
    short('protokoll','console.log("X"); setTimeout(() => console.log("Y"), 0); console.log("Z"); Gib die drei Ausgaben ohne Leerzeichen in Reihenfolge an.', ['XZY'], ['XYZ','YXZ'], 'Y ist der Timer-Callback.', 'X und Z erscheinen vor Y.'),
    short('zustand','Ein Browser-Skript setzt Zustand A, plant Zustand B per Timer und setzt direkt Zustand C. Welcher Buchstabe beschreibt den Zustand direkt nach Abschluss des synchronen Jobs?', ['C'], ['A','B'], 'Der Timer kann erst nach diesem Job ausgeführt werden.', 'Der Zustand ist C, bis der Timer B setzt.')
   ]),
  judgments('oscillation-amplitude-period','s19-n1','concept','Maximale Auslenkung von zeitlicher Dauer trennen',
   ['s19-n1-i2','Zeitdauer','choice'],
   ['Die Amplitude einer symmetrischen Schwingung ist die maximale Auslenkung aus der Ruhelage. Die Periodendauer liegt auf der Zeitachse.',
    'Miss im Zeitdiagramm für die Amplitude senkrecht von der Mittellinie zum Maximum.',
    'Ein Signal reicht von −4 bis +4 cm um die Ruhelage. Seine Amplitude ist 4 cm.',
    '8 cm ist der gesamte Ausschlag von Minimum zu Maximum.'],
   [
    ['kurve','Eine Kurve verläuft um 0 und hat Spitzen bei −2 cm und +2 cm. Wie groß ist die Amplitude?','2 cm','4 cm','Miss von der Mitte zu einer Spitze.','Von 0 bis 2 liegen 2 cm.'],
    ['achsen','Was kannst du im symmetrischen Orts-Zeit-Diagramm als Amplitude ablesen?','Den senkrechten Abstand vom Mittelwert zum Maximum','Den waagerechten Abstand zwischen zwei Maxima','Auf welcher Achse steht die Auslenkung?','Der waagerechte Spitzenabstand ist eine Zeitgröße.'],
    number('weg','Ein Pendel bewegt sich von seinem Mittelpunkt 6 cm nach links und 6 cm nach rechts. Gib die Amplitude in Zentimetern an.',6,'Die Ruhelage ist der Mittelpunkt.','Die maximale Entfernung von dort beträgt 6 cm.'),
    number('sensor','Ein Sensorsignal schwankt symmetrisch zwischen 2 V und 10 V. Wie groß ist seine Amplitude in Volt?',4,'Die Mittellinie liegt bei 6 V.','Die halbe Spitzendifferenz ist (10 − 2)/2 = 4 V.')
   ]),
  judgments('light-refraction-normal','s19-k09-z10-refraction-lesson','rule','Brechungsrichtung am Lot vergleichen',
   ['s19-k09-z10-refraction-lesson-k09-z10-refraction-recall','vom Lot weg','free'],
   ['Bei schrägem Lichteinfall in ein Medium mit größerem Brechungsindex wird der Winkel gegen das Lot kleiner.',
    'Zeichne zuerst das Lot. Vergleiche die beiden Winkel am gemeinsamen Auftreffpunkt.',
    'In einem idealen Übergang von Luft zu Glas verläuft der gebrochene Strahl näher am Lot.',
    'Geht Licht schräg vom Glas zur Luft und tritt es aus, wird der Winkel gegen das Lot größer.'],
   [
    ['strahl','Ein Lichtstrahl kommt schräg aus Luft auf Wasser. Was wird im Wasser kleiner?','Winkel gegen das Lot','Winkel gegen die Wasseroberfläche','Miss zum Lot, also senkrecht zur Oberfläche.','Der Strahl wird zum Lot hin gebrochen.'],
    ['ausgang','Ein Lichtstrahl tritt schräg von Glas in Luft über, ohne Totalreflexion. Wo ist der Winkel gegen das Lot größer?','In der Luft','Im Glas','Luft hat hier den geringeren Brechungsindex.','Beim Austritt liegt der Strahl weiter vom Lot entfernt.'],
    short('medienmodell','Ein virtueller Strahl läuft schräg aus n = 1,2 in n = 1,6. Wird der Winkel zum Lot größer oder kleiner? Antworte mit einem der Vergleichswörter.', ['kleiner','kleinerer Winkel'], ['größer','gleich'], 'Vergleiche die Brechungsindizes der Medien.', 'Der Winkel wird beim Wechsel in das optisch dichtere Medium kleiner.'),
    short('fenster','In einem einfachen Modell tritt Licht schräg aus einem Material mit n = 1,4 in Luft mit n = 1,0 aus. Welche Richtung nimmt es relativ zum Lot? Ergänze „vom Lot …“.', ['weg','vom Lot weg'], ['hin','zum Lot hin'], 'Winkel werden beim Austritt in das Material mit kleinerem Index größer.', 'Der austretende Strahl wird vom Lot weg gebrochen.')
   ]),
  judgments('enharmonic-degree-name','s85-next01-enharmonic','rule','Enharmonische Tonhöhen nach Stufenfunktion benennen',
   ['s85-next01-enharmonic-q2','Des','choice'],
   ['Gleich klingende Tasten können verschiedene Namen tragen. In einer diatonischen Tonleiter erscheint jeder Stammtonbuchstabe einmal.',
    'Schreibe zuerst die Stammtonreihe der Tonart und setze erst danach die Vorzeichen.',
    'D–E–Fis–G–A–H–Cis–D ergibt Cis als siebte Stufe von D-Dur.',
    'Des kann in gleichstufiger Stimmung dieselbe Taste meinen, würde als siebte Stufe die Stammtonfolge falsch schreiben.'],
   [
    ['skala','Welcher Ton bildet die zweite Stufe von Es-Dur?','F','Eis','Wähle den auf E folgenden Stammton.','Die zweite Stufe erhält den Stammton F.'],
    ['tasten','Welche Aussage gilt für Gis und As in gleichstufiger Stimmung?','Dieselbe Taste, verschiedene diatonische Benennungen.','Zwingend dieselbe Funktion in jeder Tonart.','Trenne Tonhöhe und Funktion.','Die Benennung kann den Bezug zur Tonart zeigen.'],
    short('stufen','Welche siebte Stufe hat A-Dur? Verwende deutsche Tonnamen oder das Vorzeichen ♯.', ['Gis','G♯','G#'], ['As','G'], 'Beginne die Stammreihe mit A. Die siebte Stufe ist ein Halbton unter A.', 'Der Leitton heißt Gis.'),
    short('partitur','Ein Stück steht in E-Dur. Wie heißt seine siebte Stufe im deutschen Tonsystem? Ein Buchstabe mit Kreuzzeichen ist auch erlaubt.', ['Dis','D♯','D#'], ['Es','D'], 'Die siebte Stufe verwendet den Stammton D und liegt halbtonschrittig unter E.', 'Die siebte Stufe trägt den Namen Dis.')
   ]),
  judgments('polyphony-instrument-count','s86-evo09-polyphonic-texture','concept','Mehr Stimmen und melodische Eigenständigkeit unterscheiden',
   ['s86-evo09-polyphonic-texture-q2','Alle spielen dauerhaft exakt dieselbe Melodie','choice'],
   ['Polyphone Textur beruht auf mehreren melodisch eigenständigen Stimmen. Imitation kann ein Motiv zeitversetzt in anderen Stimmen aufgreifen.',
    'Verfolge die Linie jeder Stimme für sich und vergleiche ihren Beginn und Rhythmus.',
    'Ein Kanon lässt das Thema nacheinander in verschiedenen Stimmen beginnen.',
    'Viele Instrumente, die gemeinsam dieselbe Melodie spielen, bilden durch die Anzahl allein keine polyphone Textur.'],
   [
    ['chor','Woran erkennst du eher eine Imitation?','Der Alt übernimmt später das Motiv aus dem Sopran.','Alle Stimmen singen immer unisono.','Achte auf Wiederkehr in einer anderen Stimme.','Ein zeitversetzter Eintritt desselben Motivs kann Imitation anzeigen.'],
    ['ensemble','Eine Hauptmelodie wird durch gleichrhythmische Akkorde begleitet. Welche Textur liegt näher?','Homophonie','Imitative Polyphonie','Prüfe, ob die Nebenstimmen unabhängige Melodien bilden.','Das Modell zeigt Melodie plus Begleitung.'],
    short('probe','In einer Übung beginnt jede Stimme dieselbe Melodie in konstantem Abstand. Wie heißt diese Form? Gesucht ist ein einzelner Begriff.', ['Kanon','Canon'], ['Unisono','Akkordfolge'], 'Suche nach einer Form mit streng versetztem Beginn.', 'Ein Kanon imitiert die Melodie nach einer festen Regel.'),
    short('hoerbeispiel','Vier verschiedene Instrumente spielen dieselbe einstimmig geführte Melodie in identischer Tonhöhe. Gib den Fachbegriff für die übereinstimmende Ausführung an.', ['unisono','Unisono','Einstimmigkeit','einstimmig'], ['Polyphonie','Kanon'], 'Die Instrumentenzahl ändert nichts daran, dass alle dieselbe Linie spielen.', 'Hier liegt Unisono vor.')
   ]),
  ...[
  {
    "id": "nova2-sine-opposite",
    "node": "s13-n1",
    "category": "concept",
    "title": "Gegenüberliegende Seiten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s13-n1-i1",
        "answers": [
          "b"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Seite a liegt gegenüber α, b gegenüber β und c gegenüber γ.",
    "alternative": "Beschrifte Winkel und nicht anliegende Seiten paarweise.",
    "example": "Gegenüber γ liegt c.",
    "counterexample": "Eine an α angrenzende Seite ist nicht a.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-sine-opposite",
      "prompt": "Welche Seite liegt gegenüber β?",
      "options": [
        "a",
        "b"
      ],
      "answers": [
        "b"
      ],
      "signals": [
        "a"
      ],
      "hint": "Beschrifte Winkel und nicht anliegende Seiten paarweise.",
      "feedback": "Seite a liegt gegenüber α, b gegenüber β und c gegenüber γ."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-sine-opposite",
      "prompt": "Welche Seite berührt γ nicht?",
      "options": [
        "c",
        "a"
      ],
      "answers": [
        "c"
      ],
      "hint": "Beschrifte Winkel und nicht anliegende Seiten paarweise.",
      "feedback": "Seite a liegt gegenüber α, b gegenüber β und c gegenüber γ."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-sine-opposite",
      "prompt": "Welcher Winkel liegt gegenüber Seite a? (α oder β)",
      "answers": [
        "α"
      ],
      "hint": "Beschrifte Winkel und nicht anliegende Seiten paarweise.",
      "feedback": "Lösung: α. Seite a liegt gegenüber α, b gegenüber β und c gegenüber γ."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-sine-opposite",
      "prompt": "Welche Seite gehört zum Paar mit γ? (a, b oder c)",
      "answers": [
        "c"
      ],
      "hint": "Beschrifte Winkel und nicht anliegende Seiten paarweise.",
      "feedback": "Lösung: c. Seite a liegt gegenüber α, b gegenüber β und c gegenüber γ."
    }
  },
  {
    "id": "nova2-sine-ratio",
    "node": "s13-n1",
    "category": "rule",
    "title": "Sinusverhältnis umstellen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s13-n1-i2",
        "answers": [
          "3"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei bekanntem Paar a, α gilt b=a·sin β/sin α.",
    "alternative": "Berechne zuerst a/sin α.",
    "example": "Bei a=8 und α=30° ist der Quotient 16.",
    "counterexample": "Das umgekehrte Verhältnis ergibt eine falsche Länge.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-sine-ratio",
      "prompt": "a=4, α=30°, β=90°: b?",
      "options": [
        "8",
        "2"
      ],
      "answers": [
        "8"
      ],
      "signals": [
        "2"
      ],
      "hint": "Berechne zuerst a/sin α.",
      "feedback": "Bei bekanntem Paar a, α gilt b=a·sin β/sin α."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-sine-ratio",
      "prompt": "Welcher Faktor gilt für b/a bei α=30°, β=90°?",
      "options": [
        "0,5",
        "2"
      ],
      "answers": [
        "2"
      ],
      "hint": "Berechne zuerst a/sin α.",
      "feedback": "Bei bekanntem Paar a, α gilt b=a·sin β/sin α."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-sine-ratio",
      "prompt": "a=7, α=30°, β=90°: b?",
      "answers": [
        "14"
      ],
      "hint": "Berechne zuerst a/sin α.",
      "feedback": "Lösung: 14. Bei bekanntem Paar a, α gilt b=a·sin β/sin α."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-sine-ratio",
      "prompt": "Vermessung: a=5, α=30°, β=90°. Berechne b.",
      "answers": [
        "10"
      ],
      "hint": "Berechne zuerst a/sin α.",
      "feedback": "Lösung: 10. Bei bekanntem Paar a, α gilt b=a·sin β/sin α."
    }
  },
  {
    "id": "nova2-parabola-opening",
    "node": "s14-n1",
    "category": "rule",
    "title": "Öffnung der Parabel",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s14-n1-i2",
        "answers": [
          "a > 0"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Das Vorzeichen des quadratischen Koeffizienten bestimmt die Öffnungsrichtung.",
    "alternative": "Vergleiche f(0) und f(1) ohne Verschiebung.",
    "example": "−2x² hat bei x=1 den Wert −2.",
    "counterexample": "Ein negativer konstanter Term bestimmt nicht die Öffnung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-parabola-opening",
      "prompt": "Öffnet −3x² nach oben oder unten?",
      "options": [
        "oben",
        "unten"
      ],
      "answers": [
        "unten"
      ],
      "signals": [
        "oben"
      ],
      "hint": "Vergleiche f(0) und f(1) ohne Verschiebung.",
      "feedback": "Das Vorzeichen des quadratischen Koeffizienten bestimmt die Öffnungsrichtung."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-parabola-opening",
      "prompt": "Welche Funktion öffnet nach unten?",
      "options": [
        "−x²+5",
        "x²−5"
      ],
      "answers": [
        "−x²+5"
      ],
      "hint": "Vergleiche f(0) und f(1) ohne Verschiebung.",
      "feedback": "Das Vorzeichen des quadratischen Koeffizienten bestimmt die Öffnungsrichtung."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-parabola-opening",
      "prompt": "Öffnet 4(x−2)²−7 nach oben oder unten?",
      "answers": [
        "oben"
      ],
      "hint": "Vergleiche f(0) und f(1) ohne Verschiebung.",
      "feedback": "Lösung: oben. Das Vorzeichen des quadratischen Koeffizienten bestimmt die Öffnungsrichtung."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-parabola-opening",
      "prompt": "Die Höhenkurve h(t)=−5t²+20t+1 öffnet nach oben oder unten?",
      "answers": [
        "unten"
      ],
      "hint": "Vergleiche f(0) und f(1) ohne Verschiebung.",
      "feedback": "Lösung: unten. Das Vorzeichen des quadratischen Koeffizienten bestimmt die Öffnungsrichtung."
    }
  },
  {
    "id": "nova2-pluperfect-aux",
    "node": "s1-n1",
    "category": "language",
    "title": "Hilfsverb bei partir",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s1-n1-i2",
        "answers": [
          "elle avait partir"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Partir bildet die zusammengesetzten Zeiten mit être; im Plus-que-parfait steht être im Imparfait.",
    "alternative": "Zerlege die Verbform in Hilfsverb und Partizip; beachte die Angleichung.",
    "example": "Elle était partie.",
    "counterexample": "Elle avait partir enthält ein falsches Hilfsverb und den Infinitiv.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-pluperfect-aux",
      "prompt": "Welche Form bedeutet sie war angekommen?",
      "options": [
        "elle était arrivée",
        "elle avait arriver"
      ],
      "answers": [
        "elle était arrivée"
      ],
      "signals": [
        "elle avait arriver"
      ],
      "hint": "Zerlege die Verbform in Hilfsverb und Partizip; beachte die Angleichung.",
      "feedback": "Partir bildet die zusammengesetzten Zeiten mit être; im Plus-que-parfait steht être im Imparfait."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-pluperfect-aux",
      "prompt": "Welches Hilfsverb verwendet partir im Plus-que-parfait?",
      "options": [
        "avoir",
        "être"
      ],
      "answers": [
        "être"
      ],
      "hint": "Zerlege die Verbform in Hilfsverb und Partizip; beachte die Angleichung.",
      "feedback": "Partir bildet die zusammengesetzten Zeiten mit être; im Plus-que-parfait steht être im Imparfait."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-pluperfect-aux",
      "prompt": "Übersetze: Er war weggegangen. (partir)",
      "answers": [
        "il était parti"
      ],
      "hint": "Zerlege die Verbform in Hilfsverb und Partizip; beachte die Angleichung.",
      "feedback": "Lösung: il était parti. Partir bildet die zusammengesetzten Zeiten mit être; im Plus-que-parfait steht être im Imparfait."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-pluperfect-aux",
      "prompt": "Übersetze: Sie waren angekommen. (weibliche Gruppe, arriver)",
      "answers": [
        "elles étaient arrivées"
      ],
      "hint": "Zerlege die Verbform in Hilfsverb und Partizip; beachte die Angleichung.",
      "feedback": "Lösung: elles étaient arrivées. Partir bildet die zusammengesetzten Zeiten mit être; im Plus-que-parfait steht être im Imparfait."
    }
  },
  {
    "id": "nova2-future-stem",
    "node": "s1-n2",
    "category": "language",
    "title": "Futurstamm von être",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s1-n2-i2",
        "answers": [
          "je suis"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Être verwendet im Futur simple den Stamm ser- und die üblichen Futurendungen.",
    "alternative": "Trenne Stamm und Endung.",
    "example": "Nous serons prêts.",
    "counterexample": "Je suis ist Präsens.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-future-stem",
      "prompt": "Welche Form bedeutet du wirst sein?",
      "options": [
        "tu es",
        "tu seras"
      ],
      "answers": [
        "tu seras"
      ],
      "signals": [
        "tu es"
      ],
      "hint": "Trenne Stamm und Endung.",
      "feedback": "Être verwendet im Futur simple den Stamm ser- und die üblichen Futurendungen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-future-stem",
      "prompt": "Welcher Stamm gehört zum Futur von être?",
      "options": [
        "ser-",
        "ét-"
      ],
      "answers": [
        "ser-"
      ],
      "hint": "Trenne Stamm und Endung.",
      "feedback": "Être verwendet im Futur simple den Stamm ser- und die üblichen Futurendungen."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-future-stem",
      "prompt": "Übersetze: Wir werden sein.",
      "answers": [
        "nous serons"
      ],
      "hint": "Trenne Stamm und Endung.",
      "feedback": "Lösung: nous serons. Être verwendet im Futur simple den Stamm ser- und die üblichen Futurendungen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-future-stem",
      "prompt": "Übersetze: Sie werden hier sein. (ils)",
      "answers": [
        "ils seront ici"
      ],
      "hint": "Trenne Stamm und Endung.",
      "feedback": "Lösung: ils seront ici. Être verwendet im Futur simple den Stamm ser- und die üblichen Futurendungen."
    }
  },
  {
    "id": "nova2-chromatid-count",
    "node": "s21-n1",
    "category": "concept",
    "title": "Chromosom und Chromatiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s21-n1-i2",
        "answers": [
          "Vier"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein verdoppeltes Chromosom besteht vor der Trennung aus zwei Schwesterchromatiden.",
    "alternative": "Zähle Chromosomen und Chromatiden getrennt.",
    "example": "Ein verdoppeltes Chromosom hat zwei Chromatiden.",
    "counterexample": "Vier Chromatiden gehören zu zwei verdoppelten Chromosomen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-chromatid-count",
      "prompt": "Wie viele Schwesterchromatiden gehören zu einem replizierten Chromosom?",
      "options": [
        "2",
        "4"
      ],
      "answers": [
        "2"
      ],
      "signals": [
        "4"
      ],
      "hint": "Zähle Chromosomen und Chromatiden getrennt.",
      "feedback": "Ein verdoppeltes Chromosom besteht vor der Trennung aus zwei Schwesterchromatiden."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-chromatid-count",
      "prompt": "Wie viele Chromosomen sind zwei verbundene Schwesterchromatiden vor der Trennung?",
      "options": [
        "2",
        "1"
      ],
      "answers": [
        "1"
      ],
      "hint": "Zähle Chromosomen und Chromatiden getrennt.",
      "feedback": "Ein verdoppeltes Chromosom besteht vor der Trennung aus zwei Schwesterchromatiden."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-chromatid-count",
      "prompt": "Wie viele Chromatiden haben drei verdoppelte Chromosomen?",
      "answers": [
        "6"
      ],
      "hint": "Zähle Chromosomen und Chromatiden getrennt.",
      "feedback": "Lösung: 6. Ein verdoppeltes Chromosom besteht vor der Trennung aus zwei Schwesterchromatiden."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-chromatid-count",
      "prompt": "Vier verdoppelte Chromosomen vor der Mitose: Zahl der Chromatiden?",
      "answers": [
        "8"
      ],
      "hint": "Zähle Chromosomen und Chromatiden getrennt.",
      "feedback": "Lösung: 8. Ein verdoppeltes Chromosom besteht vor der Trennung aus zwei Schwesterchromatiden."
    }
  },
  {
    "id": "nova2-mitosis-number",
    "node": "s21-n2",
    "category": "concept",
    "title": "Chromosomenzahl bei Mitose",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s21-n2-i1",
        "answers": [
          "Anzahl aller Zellen"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei regulärer Mitose bleibt die Chromosomenzahl je Tochterkern erhalten.",
    "alternative": "Trenne Zellzahl und Chromosomenzahl je Kern.",
    "example": "Ein Kern mit sechs Chromosomen liefert zwei Kerne mit je sechs.",
    "counterexample": "Die Zahl der Kerne kann sich verdoppeln, ohne die Chromosomenzahl je Kern zu halbieren.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-mitosis-number",
      "prompt": "Aus einem Kern mit 8 Chromosomen entstehen zwei Kerne. Wie viele je Kern?",
      "options": [
        "4",
        "8"
      ],
      "answers": [
        "8"
      ],
      "signals": [
        "4"
      ],
      "hint": "Trenne Zellzahl und Chromosomenzahl je Kern.",
      "feedback": "Bei regulärer Mitose bleibt die Chromosomenzahl je Tochterkern erhalten."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-mitosis-number",
      "prompt": "Was nimmt nach regulärer Zellteilung zu?",
      "options": [
        "Zellzahl",
        "Chromosomenzahl pro Kern"
      ],
      "answers": [
        "Zellzahl"
      ],
      "hint": "Trenne Zellzahl und Chromosomenzahl je Kern.",
      "feedback": "Bei regulärer Mitose bleibt die Chromosomenzahl je Tochterkern erhalten."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-mitosis-number",
      "prompt": "Eine mitotische Tochterzelle eines Kerns mit 12 Chromosomen hat wie viele?",
      "answers": [
        "12"
      ],
      "hint": "Trenne Zellzahl und Chromosomenzahl je Kern.",
      "feedback": "Lösung: 12. Bei regulärer Mitose bleibt die Chromosomenzahl je Tochterkern erhalten."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-mitosis-number",
      "prompt": "Ein Modellorganismus besitzt 10 Chromosomen pro Körperzellkern. Zahl je Tochterkern nach Mitose?",
      "answers": [
        "10"
      ],
      "hint": "Trenne Zellzahl und Chromosomenzahl je Kern.",
      "feedback": "Lösung: 10. Bei regulärer Mitose bleibt die Chromosomenzahl je Tochterkern erhalten."
    }
  },
  {
    "id": "nova2-mitosis-separation",
    "node": "s21-n2",
    "category": "concept",
    "title": "Chromatidentrennung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s21-n2-i2",
        "answers": [
          "Ribosomen"
        ],
        "type": "choice"
      }
    ],
    "explanation": "In der Anaphase der Mitose werden Schwesterchromatiden getrennt.",
    "alternative": "Verfolge die zuvor replizierten Chromosomen an der Teilungsspindel.",
    "example": "Jede Tochter erhält normalerweise eine Kopie.",
    "counterexample": "Ribosomen sind keine Chromatiden.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-mitosis-separation",
      "prompt": "Was wird in der mitotischen Anaphase getrennt?",
      "options": [
        "Schwesterchromatiden",
        "Ribosomen"
      ],
      "answers": [
        "Schwesterchromatiden"
      ],
      "signals": [
        "Ribosomen"
      ],
      "hint": "Verfolge die zuvor replizierten Chromosomen an der Teilungsspindel.",
      "feedback": "In der Anaphase der Mitose werden Schwesterchromatiden getrennt."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-mitosis-separation",
      "prompt": "Was wird in Meiose I im Gegensatz dazu getrennt?",
      "options": [
        "Schwesterchromatiden",
        "homologe Chromosomen"
      ],
      "answers": [
        "homologe Chromosomen"
      ],
      "hint": "Verfolge die zuvor replizierten Chromosomen an der Teilungsspindel.",
      "feedback": "In der Anaphase der Mitose werden Schwesterchromatiden getrennt."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-mitosis-separation",
      "prompt": "Wie heißt die mitotische Phase der Chromatidentrennung?",
      "answers": [
        "Anaphase"
      ],
      "hint": "Verfolge die zuvor replizierten Chromosomen an der Teilungsspindel.",
      "feedback": "Lösung: Anaphase. In der Anaphase der Mitose werden Schwesterchromatiden getrennt."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-mitosis-separation",
      "prompt": "Im Mikroskop wandern getrennte Schwesterchromatiden zu Polen. Welche Mitosephase?",
      "answers": [
        "Anaphase"
      ],
      "hint": "Verfolge die zuvor replizierten Chromosomen an der Teilungsspindel.",
      "feedback": "Lösung: Anaphase. In der Anaphase der Mitose werden Schwesterchromatiden getrennt."
    }
  },
  {
    "id": "nova2-tokens-unit",
    "node": "s35-n1",
    "category": "concept",
    "title": "Token als Verarbeitungseinheit",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s35-n1-i1",
        "answers": [
          "Ein Prozessor"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Tokens sind Einheiten der textuellen Repräsentation und keine Hardwarebauteile.",
    "alternative": "Trenne Datenrepräsentation vom Gerät.",
    "example": "Ein längeres Wort kann mehrere Tokens umfassen.",
    "counterexample": "Ein Grafikprozessor ist kein Token.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-tokens-unit",
      "prompt": "Was zerlegt ein Tokenizer in Einheiten?",
      "options": [
        "Prozessoren",
        "Text"
      ],
      "answers": [
        "Text"
      ],
      "signals": [
        "Prozessoren"
      ],
      "hint": "Trenne Datenrepräsentation vom Gerät.",
      "feedback": "Tokens sind Einheiten der textuellen Repräsentation und keine Hardwarebauteile."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-tokens-unit",
      "prompt": "Muss jedes Token genau ein ganzes Wort sein?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Trenne Datenrepräsentation vom Gerät.",
      "feedback": "Tokens sind Einheiten der textuellen Repräsentation und keine Hardwarebauteile."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-tokens-unit",
      "prompt": "Wie heißt eine solche Textverarbeitungseinheit?",
      "answers": [
        "Token",
        "ein Token"
      ],
      "hint": "Trenne Datenrepräsentation vom Gerät.",
      "feedback": "Lösung: Token. Tokens sind Einheiten der textuellen Repräsentation und keine Hardwarebauteile."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-tokens-unit",
      "prompt": "Ein Modell verarbeitet eine Wortendung als eigene Einheit. Wie nennt man sie?",
      "answers": [
        "Token",
        "ein Token"
      ],
      "hint": "Trenne Datenrepräsentation vom Gerät.",
      "feedback": "Lösung: Token. Tokens sind Einheiten der textuellen Repräsentation und keine Hardwarebauteile."
    }
  },
  {
    "id": "nova2-percentage-rate",
    "node": "s11-n1",
    "category": "concept",
    "title": "Prozentsatz und Prozentwert",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s11-n1-i1",
        "answers": [
          "15"
        ],
        "type": "number"
      }
    ],
    "explanation": "Der Prozentwert ergibt sich aus Grundwert mal Prozentsatz als Dezimalzahl.",
    "alternative": "Berechne ein Prozent des Grundwerts und multipliziere.",
    "example": "15 % von 300 sind 45.",
    "counterexample": "15 % bedeutet nicht in jedem Fall 15 Stück.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-percentage-rate",
      "prompt": "10 % von 240?",
      "options": [
        "24",
        "10"
      ],
      "answers": [
        "24"
      ],
      "signals": [
        "10"
      ],
      "hint": "Berechne ein Prozent des Grundwerts und multipliziere.",
      "feedback": "Der Prozentwert ergibt sich aus Grundwert mal Prozentsatz als Dezimalzahl."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-percentage-rate",
      "prompt": "Welcher Faktor entspricht 35 %?",
      "options": [
        "35",
        "0,35"
      ],
      "answers": [
        "0,35"
      ],
      "hint": "Berechne ein Prozent des Grundwerts und multipliziere.",
      "feedback": "Der Prozentwert ergibt sich aus Grundwert mal Prozentsatz als Dezimalzahl."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-percentage-rate",
      "prompt": "25 % von 160?",
      "answers": [
        "40"
      ],
      "hint": "Berechne ein Prozent des Grundwerts und multipliziere.",
      "feedback": "Lösung: 40. Der Prozentwert ergibt sich aus Grundwert mal Prozentsatz als Dezimalzahl."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-percentage-rate",
      "prompt": "Von 350 Plätzen sind 12 % belegt. Wie viele?",
      "answers": [
        "42"
      ],
      "hint": "Berechne ein Prozent des Grundwerts und multipliziere.",
      "feedback": "Lösung: 42. Der Prozentwert ergibt sich aus Grundwert mal Prozentsatz als Dezimalzahl."
    }
  },
  {
    "id": "nova2-percent-increase",
    "node": "s11-n1",
    "category": "rule",
    "title": "Relative Erhöhung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s11-n1-i2",
        "answers": [
          "105"
        ],
        "type": "number"
      }
    ],
    "explanation": "Eine Erhöhung um p Prozent addiert den Prozentwert des Ausgangsbetrags.",
    "alternative": "Multipliziere mit 1+p/100.",
    "example": "50 um 20 % erhöht ergibt 60.",
    "counterexample": "25 % sind nicht automatisch 25 Einheiten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-percent-increase",
      "prompt": "60 um 20 % erhöht?",
      "options": [
        "80",
        "72"
      ],
      "answers": [
        "72"
      ],
      "signals": [
        "80"
      ],
      "hint": "Multipliziere mit 1+p/100.",
      "feedback": "Eine Erhöhung um p Prozent addiert den Prozentwert des Ausgangsbetrags."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-percent-increase",
      "prompt": "Welcher Faktor erhöht um 15 %?",
      "options": [
        "1,15",
        "0,15"
      ],
      "answers": [
        "1,15"
      ],
      "hint": "Multipliziere mit 1+p/100.",
      "feedback": "Eine Erhöhung um p Prozent addiert den Prozentwert des Ausgangsbetrags."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-percent-increase",
      "prompt": "120 um 25 % erhöht?",
      "answers": [
        "150"
      ],
      "hint": "Multipliziere mit 1+p/100.",
      "feedback": "Lösung: 150. Eine Erhöhung um p Prozent addiert den Prozentwert des Ausgangsbetrags."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-percent-increase",
      "prompt": "Ein Bestand von 240 wächst um 30 %. Neuer Bestand?",
      "answers": [
        "312"
      ],
      "hint": "Multipliziere mit 1+p/100.",
      "feedback": "Lösung: 312. Eine Erhöhung um p Prozent addiert den Prozentwert des Ausgangsbetrags."
    }
  },
  {
    "id": "nova2-mean-divisor",
    "node": "s16-n1",
    "category": "arithmetic",
    "title": "Mittelwert und Anzahl",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s16-n1-i1",
        "answers": [
          "15"
        ],
        "type": "number"
      }
    ],
    "explanation": "Das arithmetische Mittel ist die Summe der Werte geteilt durch ihre Anzahl.",
    "alternative": "Verteile die Gesamtsumme gleichmäßig.",
    "example": "2, 6 und 10 ergeben den Mittelwert 6.",
    "counterexample": "Die Summe 18 allein ist nicht das Mittel.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-mean-divisor",
      "prompt": "Mittelwert von 3, 5 und 7?",
      "options": [
        "5",
        "15"
      ],
      "answers": [
        "5"
      ],
      "signals": [
        "15"
      ],
      "hint": "Verteile die Gesamtsumme gleichmäßig.",
      "feedback": "Das arithmetische Mittel ist die Summe der Werte geteilt durch ihre Anzahl."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-mean-divisor",
      "prompt": "Durch welche Zahl teilst du bei vier Messwerten?",
      "options": [
        "2",
        "4"
      ],
      "answers": [
        "4"
      ],
      "hint": "Verteile die Gesamtsumme gleichmäßig.",
      "feedback": "Das arithmetische Mittel ist die Summe der Werte geteilt durch ihre Anzahl."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-mean-divisor",
      "prompt": "Mittelwert von 2, 8, 14?",
      "answers": [
        "8"
      ],
      "hint": "Verteile die Gesamtsumme gleichmäßig.",
      "feedback": "Lösung: 8. Das arithmetische Mittel ist die Summe der Werte geteilt durch ihre Anzahl."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-mean-divisor",
      "prompt": "Vier Tageswerte sind 4, 6, 8, 10. Mittelwert?",
      "answers": [
        "7"
      ],
      "hint": "Verteile die Gesamtsumme gleichmäßig.",
      "feedback": "Lösung: 7. Das arithmetische Mittel ist die Summe der Werte geteilt durch ihre Anzahl."
    }
  },
  {
    "id": "nova2-median-even",
    "node": "s16-n1",
    "category": "rule",
    "title": "Median bei gerader Anzahl",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s16-n1-i2",
        "answers": [
          "3"
        ],
        "type": "number"
      }
    ],
    "explanation": "Bei gerader Anzahl ist der Median das Mittel der beiden mittleren sortierten Werte.",
    "alternative": "Sortiere und markiere die beiden zentralen Positionen.",
    "example": "1, 3, 5, 9 haben Median 4.",
    "counterexample": "Nur den unteren mittleren Wert zu nehmen ignoriert den oberen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-median-even",
      "prompt": "Median von 2, 4, 6, 12?",
      "options": [
        "4",
        "5"
      ],
      "answers": [
        "5"
      ],
      "signals": [
        "4"
      ],
      "hint": "Sortiere und markiere die beiden zentralen Positionen.",
      "feedback": "Bei gerader Anzahl ist der Median das Mittel der beiden mittleren sortierten Werte."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-median-even",
      "prompt": "Wie viele mittlere Werte werden bei sechs Beobachtungen gemittelt?",
      "options": [
        "2",
        "1"
      ],
      "answers": [
        "2"
      ],
      "hint": "Sortiere und markiere die beiden zentralen Positionen.",
      "feedback": "Bei gerader Anzahl ist der Median das Mittel der beiden mittleren sortierten Werte."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-median-even",
      "prompt": "Median von 1, 7, 9, 20?",
      "answers": [
        "8"
      ],
      "hint": "Sortiere und markiere die beiden zentralen Positionen.",
      "feedback": "Lösung: 8. Bei gerader Anzahl ist der Median das Mittel der beiden mittleren sortierten Werte."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-median-even",
      "prompt": "Sortierte Messreihe: 10, 20, 40, 100. Median?",
      "answers": [
        "30"
      ],
      "hint": "Sortiere und markiere die beiden zentralen Positionen.",
      "feedback": "Lösung: 30. Bei gerader Anzahl ist der Median das Mittel der beiden mittleren sortierten Werte."
    }
  },
  {
    "id": "nova2-atomic-protons",
    "node": "s20-n1",
    "category": "concept",
    "title": "Ordnungszahl zählt Protonen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s20-n1-i1",
        "answers": [
          "16"
        ],
        "type": "number"
      }
    ],
    "explanation": "Die Ordnungszahl Z ist die Protonenzahl; die Massenzahl A zählt Protonen und Neutronen.",
    "alternative": "Lies Z unabhängig von A ab.",
    "example": "Kohlenstoff mit Z=6 hat sechs Protonen.",
    "counterexample": "Die häufige Massenzahl 12 von Kohlenstoff ist nicht Z.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-atomic-protons",
      "prompt": "Z=9, A=19. Protonenzahl?",
      "options": [
        "9",
        "19"
      ],
      "answers": [
        "9"
      ],
      "signals": [
        "19"
      ],
      "hint": "Lies Z unabhängig von A ab.",
      "feedback": "Die Ordnungszahl Z ist die Protonenzahl; die Massenzahl A zählt Protonen und Neutronen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-atomic-protons",
      "prompt": "Welche Größe bleibt bei Isotopen eines Elements gleich?",
      "options": [
        "Neutronenzahl",
        "Protonenzahl"
      ],
      "answers": [
        "Protonenzahl"
      ],
      "hint": "Lies Z unabhängig von A ab.",
      "feedback": "Die Ordnungszahl Z ist die Protonenzahl; die Massenzahl A zählt Protonen und Neutronen."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-atomic-protons",
      "prompt": "Z=17, A=35. Protonenzahl?",
      "answers": [
        "17"
      ],
      "hint": "Lies Z unabhängig von A ab.",
      "feedback": "Lösung: 17. Die Ordnungszahl Z ist die Protonenzahl; die Massenzahl A zählt Protonen und Neutronen."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-atomic-protons",
      "prompt": "Ein Ion hat Z=12 und zehn Elektronen. Protonenzahl?",
      "answers": [
        "12"
      ],
      "hint": "Lies Z unabhängig von A ab.",
      "feedback": "Lösung: 12. Die Ordnungszahl Z ist die Protonenzahl; die Massenzahl A zählt Protonen und Neutronen."
    }
  },
  {
    "id": "nova2-retrieval-delayed",
    "node": "s68-n1",
    "category": "assessment",
    "title": "Langzeitbehalten prüfen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s68-n1-i3",
        "answers": [
          "Sofortiges Wiederlesen"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein späterer selbstständiger Abruf liefert andere Evidenz als unmittelbares Wiederlesen.",
    "alternative": "Trenne Übungszeit und unabhängige Überprüfung.",
    "example": "Am Folgetag ohne Vorlage erklären prüft Erinnerung.",
    "counterexample": "Ein direkt wiedererkannter Text belegt kein langfristiges Behalten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-retrieval-delayed",
      "prompt": "Welche Prüfung zeigt eher verzögertes Behalten?",
      "options": [
        "Sofort erneut lesen",
        "Abruf morgen ohne Vorlage"
      ],
      "answers": [
        "Abruf morgen ohne Vorlage"
      ],
      "signals": [
        "Sofort erneut lesen"
      ],
      "hint": "Trenne Übungszeit und unabhängige Überprüfung.",
      "feedback": "Ein späterer selbstständiger Abruf liefert andere Evidenz als unmittelbares Wiederlesen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-retrieval-delayed",
      "prompt": "Ist eine lange Sitzung allein ein Kompetenznachweis?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Trenne Übungszeit und unabhängige Überprüfung.",
      "feedback": "Ein späterer selbstständiger Abruf liefert andere Evidenz als unmittelbares Wiederlesen."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-retrieval-delayed",
      "prompt": "Welche Methode prüft eine Woche später ohne Vorlage? (Abruf oder Wiederlesen)",
      "answers": [
        "Abruf"
      ],
      "hint": "Trenne Übungszeit und unabhängige Überprüfung.",
      "feedback": "Lösung: Abruf. Ein späterer selbstständiger Abruf liefert andere Evidenz als unmittelbares Wiederlesen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-retrieval-delayed",
      "prompt": "Welcher Test prüft eher dauerhafte Erinnerung: sofort oder verzögert?",
      "answers": [
        "verzögert"
      ],
      "hint": "Trenne Übungszeit und unabhängige Überprüfung.",
      "feedback": "Lösung: verzögert. Ein späterer selbstständiger Abruf liefert andere Evidenz als unmittelbares Wiederlesen."
    }
  },
  {
    "id": "nova2-numeric-multiplication",
    "node": "s32-n1",
    "category": "rule",
    "title": "Numerische Multiplikation",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s32-n1-i1",
        "answers": [
          "42"
        ],
        "type": "number"
      }
    ],
    "explanation": "Bei Zahlen berechnet x*2 ein Produkt; es hängt keine Ziffer an.",
    "alternative": "Verfolge Wert und Datentyp vor der Zuweisung.",
    "example": "let x=3; x=x*2 ergibt 6.",
    "counterexample": "Zeichenkettenverkettung ist eine andere Operation.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-numeric-multiplication",
      "prompt": "let n=5; n=n*3; Wert?",
      "options": [
        "15",
        "53"
      ],
      "answers": [
        "15"
      ],
      "signals": [
        "53"
      ],
      "hint": "Verfolge Wert und Datentyp vor der Zuweisung.",
      "feedback": "Bei Zahlen berechnet x*2 ein Produkt; es hängt keine Ziffer an."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-numeric-multiplication",
      "prompt": "Was ist das Ergebnis von 7*2?",
      "options": [
        "72",
        "14"
      ],
      "answers": [
        "14"
      ],
      "hint": "Verfolge Wert und Datentyp vor der Zuweisung.",
      "feedback": "Bei Zahlen berechnet x*2 ein Produkt; es hängt keine Ziffer an."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-numeric-multiplication",
      "prompt": "let z=6; z=z*4; Wert?",
      "answers": [
        "24"
      ],
      "hint": "Verfolge Wert und Datentyp vor der Zuweisung.",
      "feedback": "Lösung: 24. Bei Zahlen berechnet x*2 ein Produkt; es hängt keine Ziffer an."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-numeric-multiplication",
      "prompt": "Ein Zähler beginnt bei 9; count=count*3. Endwert?",
      "answers": [
        "27"
      ],
      "hint": "Verfolge Wert und Datentyp vor der Zuweisung.",
      "feedback": "Lösung: 27. Bei Zahlen berechnet x*2 ein Produkt; es hängt keine Ziffer an."
    }
  },
  {
    "id": "nova2-css-database",
    "node": "s33-n1",
    "category": "concept",
    "title": "CSS und Datenhaltung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s33-n1-i2",
        "answers": [
          "Datenbank"
        ],
        "type": "choice"
      }
    ],
    "explanation": "CSS beschreibt Darstellung und Layout, nicht persistente Datenhaltung.",
    "alternative": "Trenne Inhalt, Präsentation und Speicherung.",
    "example": "CSS kann Textfarbe und Abstand festlegen.",
    "counterexample": "Eine CSS-Regel speichert keine Lernhistorie.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-css-database",
      "prompt": "Was gestaltet Schriftfarbe?",
      "options": [
        "Datenbank",
        "CSS"
      ],
      "answers": [
        "CSS"
      ],
      "signals": [
        "Datenbank"
      ],
      "hint": "Trenne Inhalt, Präsentation und Speicherung.",
      "feedback": "CSS beschreibt Darstellung und Layout, nicht persistente Datenhaltung."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-css-database",
      "prompt": "Was speichert Datensätze dauerhaft?",
      "options": [
        "Datenbank",
        "CSS"
      ],
      "answers": [
        "Datenbank"
      ],
      "hint": "Trenne Inhalt, Präsentation und Speicherung.",
      "feedback": "CSS beschreibt Darstellung und Layout, nicht persistente Datenhaltung."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-css-database",
      "prompt": "Welche Sprache legt margin fest?",
      "answers": [
        "CSS"
      ],
      "hint": "Trenne Inhalt, Präsentation und Speicherung.",
      "feedback": "Lösung: CSS. CSS beschreibt Darstellung und Layout, nicht persistente Datenhaltung."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-css-database",
      "prompt": "Eine Liste soll größere Zeilenabstände erhalten. Welche Stylesheet-Sprache?",
      "answers": [
        "CSS"
      ],
      "hint": "Trenne Inhalt, Präsentation und Speicherung.",
      "feedback": "Lösung: CSS. CSS beschreibt Darstellung und Layout, nicht persistente Datenhaltung."
    }
  },
  {
    "id": "nova2-parallel-resistance",
    "node": "s41-v05-1",
    "category": "rule",
    "title": "Parallele Widerstände",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s41-v05-1-i1",
        "answers": [
          "16"
        ],
        "type": "number"
      }
    ],
    "explanation": "Für parallele Widerstände addieren sich die Kehrwerte; zwei gleiche Widerstände ergeben die Hälfte.",
    "alternative": "Vergleiche die zusätzlichen Strompfade im idealen Modell.",
    "example": "Zwei 10-Ω-Widerstände parallel ergeben 5 Ω.",
    "counterexample": "20 Ω wäre bei diesen Widerständen die Reihenschaltung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-parallel-resistance",
      "prompt": "Zwei 6 Ω parallel: Gesamtwiderstand in Ω?",
      "options": [
        "3",
        "12"
      ],
      "answers": [
        "3"
      ],
      "signals": [
        "12"
      ],
      "hint": "Vergleiche die zusätzlichen Strompfade im idealen Modell.",
      "feedback": "Für parallele Widerstände addieren sich die Kehrwerte; zwei gleiche Widerstände ergeben die Hälfte."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-parallel-resistance",
      "prompt": "Zwei 6 Ω in Reihe: Gesamtwiderstand?",
      "options": [
        "3",
        "12"
      ],
      "answers": [
        "12"
      ],
      "hint": "Vergleiche die zusätzlichen Strompfade im idealen Modell.",
      "feedback": "Für parallele Widerstände addieren sich die Kehrwerte; zwei gleiche Widerstände ergeben die Hälfte."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-parallel-resistance",
      "prompt": "Zwei 12 Ω parallel: Ergebnis?",
      "answers": [
        "6"
      ],
      "hint": "Vergleiche die zusätzlichen Strompfade im idealen Modell.",
      "feedback": "Lösung: 6. Für parallele Widerstände addieren sich die Kehrwerte; zwei gleiche Widerstände ergeben die Hälfte."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-parallel-resistance",
      "prompt": "Ein Modellnetz enthält drei gleiche 9-Ω-Widerstände parallel. Gesamtwiderstand?",
      "answers": [
        "3"
      ],
      "hint": "Vergleiche die zusätzlichen Strompfade im idealen Modell.",
      "feedback": "Lösung: 3. Für parallele Widerstände addieren sich die Kehrwerte; zwei gleiche Widerstände ergeben die Hälfte."
    }
  },
  {
    "id": "nova2-proportional-seats",
    "node": "s43-v05-5",
    "category": "arithmetic",
    "title": "Stimmenanteil und Sitze",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s43-v05-5-i1",
        "answers": [
          "25"
        ],
        "type": "number"
      }
    ],
    "explanation": "Im ideal proportionalen Modell ist Sitzzahl gleich Anteil mal Gesamtzahl.",
    "alternative": "Schreibe den Anteil als Dezimalzahl.",
    "example": "40 % von 100 Sitzen sind 40.",
    "counterexample": "Ein Prozentwert ist bei anderen Gesamtzahlen keine Sitzanzahl.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-proportional-seats",
      "prompt": "30 % von 300 Sitzen?",
      "options": [
        "30",
        "90"
      ],
      "answers": [
        "90"
      ],
      "signals": [
        "30"
      ],
      "hint": "Schreibe den Anteil als Dezimalzahl.",
      "feedback": "Im ideal proportionalen Modell ist Sitzzahl gleich Anteil mal Gesamtzahl."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-proportional-seats",
      "prompt": "Welcher Anteil entspricht 50 von 200 Sitzen?",
      "options": [
        "25 %",
        "50 %"
      ],
      "answers": [
        "25 %"
      ],
      "hint": "Schreibe den Anteil als Dezimalzahl.",
      "feedback": "Im ideal proportionalen Modell ist Sitzzahl gleich Anteil mal Gesamtzahl."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-proportional-seats",
      "prompt": "20 % von 250 Sitzen?",
      "answers": [
        "50"
      ],
      "hint": "Schreibe den Anteil als Dezimalzahl.",
      "feedback": "Lösung: 50. Im ideal proportionalen Modell ist Sitzzahl gleich Anteil mal Gesamtzahl."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-proportional-seats",
      "prompt": "Ein Modellparlament hat 400 Sitze; 15 % entfallen auf eine Liste. Sitze?",
      "answers": [
        "60"
      ],
      "hint": "Schreibe den Anteil als Dezimalzahl.",
      "feedback": "Lösung: 60. Im ideal proportionalen Modell ist Sitzzahl gleich Anteil mal Gesamtzahl."
    }
  },
  {
    "id": "nova2-break-even",
    "node": "s72-v05-2",
    "category": "concept",
    "title": "Deckungsbeitrag beim Break-even",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s72-v05-2-i1",
        "answers": [
          "13.33"
        ],
        "type": "number"
      }
    ],
    "explanation": "Die Fixkosten werden durch den Stückdeckungsbeitrag p−v gedeckt.",
    "alternative": "Ziehe variable Stückkosten vor der Division vom Preis ab.",
    "example": "F=300, p=20, v=10: 30 Stück.",
    "counterexample": "F/p ignoriert variable Kosten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-break-even",
      "prompt": "F=100, p=10, v=5. Break-even-Stückzahl?",
      "options": [
        "20",
        "10"
      ],
      "answers": [
        "20"
      ],
      "signals": [
        "10"
      ],
      "hint": "Ziehe variable Stückkosten vor der Division vom Preis ab.",
      "feedback": "Die Fixkosten werden durch den Stückdeckungsbeitrag p−v gedeckt."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-break-even",
      "prompt": "Welcher Deckungsbeitrag bei p=18 und v=8?",
      "options": [
        "18",
        "10"
      ],
      "answers": [
        "10"
      ],
      "hint": "Ziehe variable Stückkosten vor der Division vom Preis ab.",
      "feedback": "Die Fixkosten werden durch den Stückdeckungsbeitrag p−v gedeckt."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-break-even",
      "prompt": "F=180, p=15, v=6. Stückzahl?",
      "answers": [
        "20"
      ],
      "hint": "Ziehe variable Stückkosten vor der Division vom Preis ab.",
      "feedback": "Lösung: 20. Die Fixkosten werden durch den Stückdeckungsbeitrag p−v gedeckt."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-break-even",
      "prompt": "Ein Modellbetrieb hat F=240, p=16 und v=8. Break-even-Menge?",
      "answers": [
        "30"
      ],
      "hint": "Ziehe variable Stückkosten vor der Division vom Preis ab.",
      "feedback": "Lösung: 30. Die Fixkosten werden durch den Stückdeckungsbeitrag p−v gedeckt."
    }
  },
  {
    "id": "nova2-critical-path",
    "node": "s77-v05-3",
    "category": "sequence",
    "title": "Parallel laufende Projektpfade",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s77-v05-3-i1",
        "answers": [
          "15"
        ],
        "type": "number"
      }
    ],
    "explanation": "Die Projektdauer folgt dem längsten abhängigen Pfad, nicht der Summe paralleler Pfade.",
    "alternative": "Zeichne die Wege und summiere je Weg.",
    "example": "A→B dauert 9 Tage, C parallel 5: Ende Tag 9.",
    "counterexample": "14 Tage würde unnötig Parallelzeiten addieren.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-critical-path",
      "prompt": "A→B dauert 3+4 Tage, C parallel 5. Dauer?",
      "options": [
        "12",
        "7"
      ],
      "answers": [
        "7"
      ],
      "signals": [
        "12"
      ],
      "hint": "Zeichne die Wege und summiere je Weg.",
      "feedback": "Die Projektdauer folgt dem längsten abhängigen Pfad, nicht der Summe paralleler Pfade."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-critical-path",
      "prompt": "Welche Größe bestimmt das früheste Ende?",
      "options": [
        "längster Pfad",
        "Summe aller Pfade"
      ],
      "answers": [
        "längster Pfad"
      ],
      "hint": "Zeichne die Wege und summiere je Weg.",
      "feedback": "Die Projektdauer folgt dem längsten abhängigen Pfad, nicht der Summe paralleler Pfade."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-critical-path",
      "prompt": "A→B dauert 2+3 Tage, C parallel 8. Dauer?",
      "answers": [
        "8"
      ],
      "hint": "Zeichne die Wege und summiere je Weg.",
      "feedback": "Lösung: 8. Die Projektdauer folgt dem längsten abhängigen Pfad, nicht der Summe paralleler Pfade."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-critical-path",
      "prompt": "Zwei parallele Aufgabenketten dauern 6+4 und 7+2 Tage. Projektdauer?",
      "answers": [
        "10"
      ],
      "hint": "Zeichne die Wege und summiere je Weg.",
      "feedback": "Lösung: 10. Die Projektdauer folgt dem längsten abhängigen Pfad, nicht der Summe paralleler Pfade."
    }
  },
  {
    "id": "nova2-risk-points",
    "node": "s84-v05-2",
    "category": "concept",
    "title": "Prozentpunkte und relative Änderung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s84-v05-2-i1",
        "answers": [
          "30"
        ],
        "type": "number"
      }
    ],
    "explanation": "Die absolute Differenz zweier Prozentwerte wird in Prozentpunkten angegeben.",
    "alternative": "Subtrahiere die Raten; relative Änderung benötigt zusätzlich Division.",
    "example": "20 % auf 15 % sind 5 Prozentpunkte.",
    "counterexample": "25 % ist hier die relative Abnahme.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-risk-points",
      "prompt": "Rate von 12 % auf 9 %: Abnahme in Prozentpunkten?",
      "options": [
        "3",
        "25"
      ],
      "answers": [
        "3"
      ],
      "signals": [
        "25"
      ],
      "hint": "Subtrahiere die Raten; relative Änderung benötigt zusätzlich Division.",
      "feedback": "Die absolute Differenz zweier Prozentwerte wird in Prozentpunkten angegeben."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-risk-points",
      "prompt": "Welcher Wert ist die relative Abnahme von 20 % auf 10 %?",
      "options": [
        "10 %",
        "50 %"
      ],
      "answers": [
        "50 %"
      ],
      "hint": "Subtrahiere die Raten; relative Änderung benötigt zusätzlich Division.",
      "feedback": "Die absolute Differenz zweier Prozentwerte wird in Prozentpunkten angegeben."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-risk-points",
      "prompt": "Rate von 8 % auf 6 %: Differenz in Prozentpunkten?",
      "answers": [
        "2"
      ],
      "hint": "Subtrahiere die Raten; relative Änderung benötigt zusätzlich Division.",
      "feedback": "Lösung: 2. Die absolute Differenz zweier Prozentwerte wird in Prozentpunkten angegeben."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-risk-points",
      "prompt": "Anteil steigt von 35 % auf 42 %. Zunahme in Prozentpunkten?",
      "answers": [
        "7"
      ],
      "hint": "Subtrahiere die Raten; relative Änderung benötigt zusätzlich Division.",
      "feedback": "Lösung: 7. Die absolute Differenz zweier Prozentwerte wird in Prozentpunkten angegeben."
    }
  },
  {
    "id": "nova2-base-rate",
    "node": "s96-v05-4",
    "category": "concept",
    "title": "Falschpositive und Bezugsgruppe",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s96-v05-4-i1",
        "answers": [
          "10"
        ],
        "type": "number"
      }
    ],
    "explanation": "Falschpositive stammen aus der Gruppe ohne das gesuchte Merkmal.",
    "alternative": "Multipliziere die Zahl der Nichtfälle mit ihrer Falschpositivrate.",
    "example": "200 Nichtfälle bei 5 % ergeben 10 Fehlmeldungen.",
    "counterexample": "5 % von der Zahl tatsächlicher Fälle wäre die falsche Bezugsgruppe.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-base-rate",
      "prompt": "800 Nichtfälle, Falschpositivrate 5 %: Anzahl?",
      "options": [
        "5",
        "40"
      ],
      "answers": [
        "40"
      ],
      "signals": [
        "5"
      ],
      "hint": "Multipliziere die Zahl der Nichtfälle mit ihrer Falschpositivrate.",
      "feedback": "Falschpositive stammen aus der Gruppe ohne das gesuchte Merkmal."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-base-rate",
      "prompt": "Welche Gruppe ist die Bezugsmenge der Falschpositivrate?",
      "options": [
        "Nichtfälle",
        "Tatsächliche Fälle"
      ],
      "answers": [
        "Nichtfälle"
      ],
      "hint": "Multipliziere die Zahl der Nichtfälle mit ihrer Falschpositivrate.",
      "feedback": "Falschpositive stammen aus der Gruppe ohne das gesuchte Merkmal."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-base-rate",
      "prompt": "300 Nichtfälle, 2 % falschpositiv: Anzahl?",
      "answers": [
        "6"
      ],
      "hint": "Multipliziere die Zahl der Nichtfälle mit ihrer Falschpositivrate.",
      "feedback": "Lösung: 6. Falschpositive stammen aus der Gruppe ohne das gesuchte Merkmal."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-base-rate",
      "prompt": "Ein fiktiver Filter prüft 900 harmlose Nachrichten und markiert 4 % davon falsch. Anzahl?",
      "answers": [
        "36"
      ],
      "hint": "Multipliziere die Zahl der Nichtfälle mit ihrer Falschpositivrate.",
      "feedback": "Lösung: 36. Falschpositive stammen aus der Gruppe ohne das gesuchte Merkmal."
    }
  },
  {
    "id": "nova2-strain",
    "node": "s100-v05-1",
    "category": "concept",
    "title": "Dehnung als Längenverhältnis",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s100-v05-1-i1",
        "answers": [
          "0.2"
        ],
        "type": "number"
      }
    ],
    "explanation": "Die Dehnung ist Δl/l₀; beide Längen müssen in derselben Einheit stehen.",
    "alternative": "Teile die Längenänderung durch die Ausgangslänge.",
    "example": "1 mm Verlängerung bei 100 mm ergibt 0,01.",
    "counterexample": "1 mm allein ist keine dimensionslose Dehnung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-strain",
      "prompt": "Δl=2 mm, l₀=200 mm. Dehnung?",
      "options": [
        "0,01",
        "2"
      ],
      "answers": [
        "0,01"
      ],
      "signals": [
        "2"
      ],
      "hint": "Teile die Längenänderung durch die Ausgangslänge.",
      "feedback": "Die Dehnung ist Δl/l₀; beide Längen müssen in derselben Einheit stehen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-strain",
      "prompt": "Welche Größe ist dimensionslos?",
      "options": [
        "Längenänderung",
        "Dehnung"
      ],
      "answers": [
        "Dehnung"
      ],
      "hint": "Teile die Längenänderung durch die Ausgangslänge.",
      "feedback": "Die Dehnung ist Δl/l₀; beide Längen müssen in derselben Einheit stehen."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-strain",
      "prompt": "Δl=1 mm, l₀=500 mm. Dehnung?",
      "answers": [
        "0,002"
      ],
      "hint": "Teile die Längenänderung durch die Ausgangslänge.",
      "feedback": "Lösung: 0,002. Die Dehnung ist Δl/l₀; beide Längen müssen in derselben Einheit stehen."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-strain",
      "prompt": "Ein Prüfkörper verlängert sich um 3 mm bei 150 mm Ausgangslänge. Dehnung?",
      "answers": [
        "0,02"
      ],
      "hint": "Teile die Längenänderung durch die Ausgangslänge.",
      "feedback": "Lösung: 0,02. Die Dehnung ist Δl/l₀; beide Längen müssen in derselben Einheit stehen."
    }
  },
  {
    "id": "nova2-commuter-balance",
    "node": "s61-evo05-pendler",
    "category": "arithmetic",
    "title": "Vorzeichen des Pendlersaldos",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s61-evo05-pendler-q2",
        "answers": [
          "120"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Pendlersaldo ist Einpendler minus Auspendler.",
    "alternative": "Setze Einpendler an die erste Stelle der Differenz.",
    "example": "100 ein, 150 aus ergibt −50.",
    "counterexample": "+50 würde die Richtung vertauschen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-commuter-balance",
      "prompt": "80 ein, 110 aus: Saldo?",
      "options": [
        "30",
        "-30"
      ],
      "answers": [
        "-30"
      ],
      "signals": [
        "30"
      ],
      "hint": "Setze Einpendler an die erste Stelle der Differenz.",
      "feedback": "Pendlersaldo ist Einpendler minus Auspendler."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-commuter-balance",
      "prompt": "Was bedeutet negativer Saldo?",
      "options": [
        "Mehr Auspendler",
        "Mehr Einpendler"
      ],
      "answers": [
        "Mehr Auspendler"
      ],
      "hint": "Setze Einpendler an die erste Stelle der Differenz.",
      "feedback": "Pendlersaldo ist Einpendler minus Auspendler."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-commuter-balance",
      "prompt": "200 ein, 260 aus: Saldo?",
      "answers": [
        "-60"
      ],
      "hint": "Setze Einpendler an die erste Stelle der Differenz.",
      "feedback": "Lösung: -60. Pendlersaldo ist Einpendler minus Auspendler."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-commuter-balance",
      "prompt": "Eine Gemeinde hat 450 Einpendler und 300 Auspendler. Saldo?",
      "answers": [
        "150"
      ],
      "hint": "Setze Einpendler an die erste Stelle der Differenz.",
      "feedback": "Lösung: 150. Pendlersaldo ist Einpendler minus Auspendler."
    }
  },
  {
    "id": "nova2-raster-area",
    "node": "s62-evo05-raster",
    "category": "rule",
    "title": "Rasterzellen flächenbezogen zählen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s62-evo05-raster-q2",
        "answers": [
          "20"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Zellenzahl auf einer quadratischen Fläche ist die Anzahl pro Seite zum Quadrat.",
    "alternative": "Teile Seitenlänge durch Rasterweite und multipliziere beide Dimensionen.",
    "example": "100 m mal 100 m bei 10 m Raster: 100 Zellen.",
    "counterexample": "10 zählt nur eine Rasterzeile.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-raster-area",
      "prompt": "200 m mal 200 m bei 20 m Raster: Zellen?",
      "options": [
        "100",
        "10"
      ],
      "answers": [
        "100"
      ],
      "signals": [
        "10"
      ],
      "hint": "Teile Seitenlänge durch Rasterweite und multipliziere beide Dimensionen.",
      "feedback": "Die Zellenzahl auf einer quadratischen Fläche ist die Anzahl pro Seite zum Quadrat."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-raster-area",
      "prompt": "Welche Zellfläche hat ein 10-m-Raster?",
      "options": [
        "10 m²",
        "100 m²"
      ],
      "answers": [
        "100 m²"
      ],
      "hint": "Teile Seitenlänge durch Rasterweite und multipliziere beide Dimensionen.",
      "feedback": "Die Zellenzahl auf einer quadratischen Fläche ist die Anzahl pro Seite zum Quadrat."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-raster-area",
      "prompt": "300 m mal 300 m bei 30 m Raster: Zellen?",
      "answers": [
        "100"
      ],
      "hint": "Teile Seitenlänge durch Rasterweite und multipliziere beide Dimensionen.",
      "feedback": "Lösung: 100. Die Zellenzahl auf einer quadratischen Fläche ist die Anzahl pro Seite zum Quadrat."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-raster-area",
      "prompt": "Ein Gebiet von 1 km mal 1 km hat 100-m-Zellen. Anzahl?",
      "answers": [
        "100"
      ],
      "hint": "Teile Seitenlänge durch Rasterweite und multipliziere beide Dimensionen.",
      "feedback": "Lösung: 100. Die Zellenzahl auf einer quadratischen Fläche ist die Anzahl pro Seite zum Quadrat."
    }
  },
  {
    "id": "nova2-stroop-rule",
    "node": "s63-evo05-stroop",
    "category": "interpretation",
    "title": "Druckfarbe statt Wortbedeutung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s63-evo05-stroop-q2",
        "answers": [
          "Grün"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei der Farbnennaufgabe zählt die tatsächliche Druckfarbe, nicht der gelesene Begriff.",
    "alternative": "Prüfe zuerst die Aufgabenregel und dann den relevanten Reiz.",
    "example": "Das Wort BLAU in roter Schrift verlangt rot.",
    "counterexample": "Blau wäre die Wortbedeutung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-stroop-rule",
      "prompt": "ROT steht in grüner Schrift. Welche Druckfarbe?",
      "options": [
        "rot",
        "grün"
      ],
      "answers": [
        "grün"
      ],
      "signals": [
        "rot"
      ],
      "hint": "Prüfe zuerst die Aufgabenregel und dann den relevanten Reiz.",
      "feedback": "Bei der Farbnennaufgabe zählt die tatsächliche Druckfarbe, nicht der gelesene Begriff."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-stroop-rule",
      "prompt": "Welche Information ist beim Wortlesen relevant?",
      "options": [
        "Wortbedeutung",
        "Druckfarbe"
      ],
      "answers": [
        "Wortbedeutung"
      ],
      "hint": "Prüfe zuerst die Aufgabenregel und dann den relevanten Reiz.",
      "feedback": "Bei der Farbnennaufgabe zählt die tatsächliche Druckfarbe, nicht der gelesene Begriff."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-stroop-rule",
      "prompt": "BLAU steht in gelber Schrift. Nenne die Druckfarbe.",
      "answers": [
        "gelb"
      ],
      "hint": "Prüfe zuerst die Aufgabenregel und dann den relevanten Reiz.",
      "feedback": "Lösung: gelb. Bei der Farbnennaufgabe zählt die tatsächliche Druckfarbe, nicht der gelesene Begriff."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-stroop-rule",
      "prompt": "WEISS steht in schwarzer Schrift. Nenne die Druckfarbe.",
      "answers": [
        "schwarz"
      ],
      "hint": "Prüfe zuerst die Aufgabenregel und dann den relevanten Reiz.",
      "feedback": "Lösung: schwarz. Bei der Farbnennaufgabe zählt die tatsächliche Druckfarbe, nicht der gelesene Begriff."
    }
  },
  {
    "id": "nova2-interference",
    "node": "s64-evo05-interference",
    "category": "concept",
    "title": "Richtung der Gedächtnisinterferenz",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s64-evo05-interference-q2",
        "answers": [
          "proaktive Interferenz"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Retroaktiv stört neues Lernen älteres; proaktiv stört älteres Lernen neues.",
    "alternative": "Zeichne alte und neue Information auf einer Zeitachse und markiere die gestörte.",
    "example": "Neue Adresse erschwert alte: retroaktiv.",
    "counterexample": "Eine alte Adresse, die neue stört, ist proaktiv.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-interference",
      "prompt": "Altes Passwort stört Erinnerung an neues. Welche Form?",
      "options": [
        "proaktiv",
        "retroaktiv"
      ],
      "answers": [
        "proaktiv"
      ],
      "signals": [
        "retroaktiv"
      ],
      "hint": "Zeichne alte und neue Information auf einer Zeitachse und markiere die gestörte.",
      "feedback": "Retroaktiv stört neues Lernen älteres; proaktiv stört älteres Lernen neues."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-interference",
      "prompt": "Neues Vokabelpaar stört älteres Paar. Welche Form?",
      "options": [
        "proaktiv",
        "retroaktiv"
      ],
      "answers": [
        "retroaktiv"
      ],
      "hint": "Zeichne alte und neue Information auf einer Zeitachse und markiere die gestörte.",
      "feedback": "Retroaktiv stört neues Lernen älteres; proaktiv stört älteres Lernen neues."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-interference",
      "prompt": "Früher gelernter Code stört einen neuen Code. Form? (proaktiv/retroaktiv)",
      "answers": [
        "proaktiv",
        "proaktive Interferenz"
      ],
      "hint": "Zeichne alte und neue Information auf einer Zeitachse und markiere die gestörte.",
      "feedback": "Lösung: proaktiv. Retroaktiv stört neues Lernen älteres; proaktiv stört älteres Lernen neues."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-interference",
      "prompt": "Eine neue Melodie erschwert die Erinnerung an eine vorher gelernte. Form? (proaktiv/retroaktiv)",
      "answers": [
        "retroaktiv",
        "retroaktive Interferenz"
      ],
      "hint": "Zeichne alte und neue Information auf einer Zeitachse und markiere die gestörte.",
      "feedback": "Lösung: retroaktiv. Retroaktiv stört neues Lernen älteres; proaktiv stört älteres Lernen neues."
    }
  },
  {
    "id": "nova2-scaffold",
    "node": "s66-evo05-scaffolding",
    "category": "assessment",
    "title": "Hilfe und selbstständiger Transfer",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s66-evo05-scaffolding-q2",
        "answers": [
          "Die vorgeführte Lösung abschreiben"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Unterstützte Leistung zeigt nicht automatisch selbstständige Beherrschung.",
    "alternative": "Verringere Hilfen und prüfe eine neue Aufgabe.",
    "example": "Eine neue Aufgabe ohne Musterlösung liefert unabhängige Evidenz.",
    "counterexample": "Abschreiben einer vollständigen Lösung belegt diese nicht.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-scaffold",
      "prompt": "Welcher Versuch prüft Selbstständigkeit?",
      "options": [
        "Identische Lösung abschreiben",
        "Neue Aufgabe ohne Hinweis"
      ],
      "answers": [
        "Neue Aufgabe ohne Hinweis"
      ],
      "signals": [
        "Identische Lösung abschreiben"
      ],
      "hint": "Verringere Hilfen und prüfe eine neue Aufgabe.",
      "feedback": "Unterstützte Leistung zeigt nicht automatisch selbstständige Beherrschung."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-scaffold",
      "prompt": "Ist ein Hinweis automatisch ein selbstständiger Nachweis?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Verringere Hilfen und prüfe eine neue Aufgabe.",
      "feedback": "Unterstützte Leistung zeigt nicht automatisch selbstständige Beherrschung."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-scaffold",
      "prompt": "Was sollte beim Transfer reduziert werden? (Hilfen oder Aufgabenqualität)",
      "answers": [
        "Hilfen"
      ],
      "hint": "Verringere Hilfen und prüfe eine neue Aufgabe.",
      "feedback": "Lösung: Hilfen. Unterstützte Leistung zeigt nicht automatisch selbstständige Beherrschung."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-scaffold",
      "prompt": "Eine Person löst eine neue Aufgabe ohne Unterstützung. Welcher Nachweistyp? (selbstständig/unterstützt)",
      "answers": [
        "selbstständig"
      ],
      "hint": "Verringere Hilfen und prüfe eine neue Aufgabe.",
      "feedback": "Lösung: selbstständig. Unterstützte Leistung zeigt nicht automatisch selbstständige Beherrschung."
    }
  },
  {
    "id": "nova2-necessary-condition",
    "node": "s69-evo05-necessary",
    "category": "generalization",
    "title": "Notwendig und hinreichend",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s69-evo05-necessary-q2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine notwendige Bedingung muss gelten, garantiert aber nicht allein das Ergebnis.",
    "alternative": "Suche ein Gegenbeispiel, das die Bedingung erfüllt, aber nicht das Ziel.",
    "example": "Vier gleiche Seiten sind für ein Quadrat notwendig, eine schiefe Raute genügt nicht.",
    "counterexample": "Vier gleiche Seiten allein beweisen kein Quadrat.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-necessary-condition",
      "prompt": "Sind vier rechte Winkel allein hinreichend für ein Quadrat?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "signals": [
        "Ja"
      ],
      "hint": "Suche ein Gegenbeispiel, das die Bedingung erfüllt, aber nicht das Ziel.",
      "feedback": "Eine notwendige Bedingung muss gelten, garantiert aber nicht allein das Ergebnis."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-necessary-condition",
      "prompt": "Ist durch 4 teilbar hinreichend für gerade?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Ja"
      ],
      "hint": "Suche ein Gegenbeispiel, das die Bedingung erfüllt, aber nicht das Ziel.",
      "feedback": "Eine notwendige Bedingung muss gelten, garantiert aber nicht allein das Ergebnis."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-necessary-condition",
      "prompt": "Ist gerade allein hinreichend für durch 4 teilbar? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Suche ein Gegenbeispiel, das die Bedingung erfüllt, aber nicht das Ziel.",
      "feedback": "Lösung: Nein. Eine notwendige Bedingung muss gelten, garantiert aber nicht allein das Ergebnis."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-necessary-condition",
      "prompt": "Ist Regen notwendig, damit eine Straße nass ist? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Suche ein Gegenbeispiel, das die Bedingung erfüllt, aber nicht das Ziel.",
      "feedback": "Lösung: Nein. Eine notwendige Bedingung muss gelten, garantiert aber nicht allein das Ergebnis."
    }
  },
  {
    "id": "nova2-tax-incidence",
    "node": "s71-evo05-tax-incidence",
    "category": "model",
    "title": "Steuerlast und Elastizität",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s71-evo05-tax-incidence-q2",
        "answers": [
          "Die Angebotsseite"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Im einfachen Wettbewerbsmodell trägt die relativ unelastischere Marktseite mehr von einer Stücksteuer.",
    "alternative": "Vergleiche Ausweichmöglichkeiten.",
    "example": "Bei sehr unelastischer Nachfrage können Käufer weniger ausweichen.",
    "counterexample": "Die formale Steuerzahlung entscheidet nicht allein über die wirtschaftliche Last.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-tax-incidence",
      "prompt": "Wer trägt tendenziell mehr bei unelastischem Angebot und elastischer Nachfrage?",
      "options": [
        "Nachfrager",
        "Anbieter"
      ],
      "answers": [
        "Anbieter"
      ],
      "signals": [
        "Nachfrager"
      ],
      "hint": "Vergleiche Ausweichmöglichkeiten.",
      "feedback": "Im einfachen Wettbewerbsmodell trägt die relativ unelastischere Marktseite mehr von einer Stücksteuer."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-tax-incidence",
      "prompt": "Welche Marktseite kann weniger ausweichen?",
      "options": [
        "unelastische",
        "elastische"
      ],
      "answers": [
        "unelastische"
      ],
      "hint": "Vergleiche Ausweichmöglichkeiten.",
      "feedback": "Im einfachen Wettbewerbsmodell trägt die relativ unelastischere Marktseite mehr von einer Stücksteuer."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-tax-incidence",
      "prompt": "Unelastische Nachfrage, elastisches Angebot: stärker belastete Seite? (Nachfrage/Angebot)",
      "answers": [
        "Nachfrage"
      ],
      "hint": "Vergleiche Ausweichmöglichkeiten.",
      "feedback": "Lösung: Nachfrage. Im einfachen Wettbewerbsmodell trägt die relativ unelastischere Marktseite mehr von einer Stücksteuer."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-tax-incidence",
      "prompt": "Ein Modell hat elastische Käufer und starre Anbieter. Welche Seite trägt eher mehr Steuerlast? (Angebot/Nachfrage)",
      "answers": [
        "Angebot"
      ],
      "hint": "Vergleiche Ausweichmöglichkeiten.",
      "feedback": "Lösung: Angebot. Im einfachen Wettbewerbsmodell trägt die relativ unelastischere Marktseite mehr von einer Stücksteuer."
    }
  },
  {
    "id": "nova2-make-buy",
    "node": "s72-evo05-make-buy",
    "category": "concept",
    "title": "Entscheidungsrelevante Zusatzkosten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s72-evo05-make-buy-q2",
        "answers": [
          "Fremdbezug"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei freier Kapazität vergleicht man kurzfristig die tatsächlich zusätzlich entstehenden Kosten.",
    "alternative": "Ignoriere in beiden Alternativen unveränderte Fixkosten im vereinfachten Modell.",
    "example": "Zusatzkosten 4 € statt Einkauf 6 € sprechen für Eigenfertigung.",
    "counterexample": "Unveränderte Miete allein macht den Einkauf nicht günstiger.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-make-buy",
      "prompt": "Eigenfertigung zusätzlich 8 €, Einkauf 11 €, freie Kapazität. Günstiger?",
      "options": [
        "Eigenfertigung",
        "Fremdbezug"
      ],
      "answers": [
        "Eigenfertigung"
      ],
      "signals": [
        "Fremdbezug"
      ],
      "hint": "Ignoriere in beiden Alternativen unveränderte Fixkosten im vereinfachten Modell.",
      "feedback": "Bei freier Kapazität vergleicht man kurzfristig die tatsächlich zusätzlich entstehenden Kosten."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-make-buy",
      "prompt": "Welche Kosten sind bei beiden Optionen unverändert und hier irrelevant?",
      "options": [
        "variable Zusatzkosten",
        "unveränderte Fixkosten"
      ],
      "answers": [
        "unveränderte Fixkosten"
      ],
      "hint": "Ignoriere in beiden Alternativen unveränderte Fixkosten im vereinfachten Modell.",
      "feedback": "Bei freier Kapazität vergleicht man kurzfristig die tatsächlich zusätzlich entstehenden Kosten."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-make-buy",
      "prompt": "Eigenfertigung 9 €, Einkauf 7 €, freie Kapazität. Günstiger?",
      "answers": [
        "Fremdbezug"
      ],
      "hint": "Ignoriere in beiden Alternativen unveränderte Fixkosten im vereinfachten Modell.",
      "feedback": "Lösung: Fremdbezug. Bei freier Kapazität vergleicht man kurzfristig die tatsächlich zusätzlich entstehenden Kosten."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-make-buy",
      "prompt": "Eigenfertigung 6 €, Einkauf 10 €, gleiche Qualität und freie Kapazität. Günstiger?",
      "answers": [
        "Eigenfertigung"
      ],
      "hint": "Ignoriere in beiden Alternativen unveränderte Fixkosten im vereinfachten Modell.",
      "feedback": "Lösung: Eigenfertigung. Bei freier Kapazität vergleicht man kurzfristig die tatsächlich zusätzlich entstehenden Kosten."
    }
  },
  {
    "id": "nova2-real-return",
    "node": "s74-evo05-real-return",
    "category": "concept",
    "title": "Nominaler Betrag und Kaufkraft",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s74-evo05-real-return-q2",
        "answers": [
          "Sie steigt um 10 Prozent"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Reale Veränderung berücksichtigt die Veränderung des Preisniveaus; gleiche proportionale Zunahmen heben sich auf.",
    "alternative": "Teile den nominalen Wachstumsfaktor durch den Preisfaktor.",
    "example": "1,20/1,20=1.",
    "counterexample": "Nominal plus 20 % bedeutet bei gleicher Teuerung keinen realen Zuwachs.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-real-return",
      "prompt": "Betrag und Preise steigen beide um 5 %. Kaufkraft?",
      "options": [
        "steigt",
        "gleich"
      ],
      "answers": [
        "gleich"
      ],
      "signals": [
        "steigt"
      ],
      "hint": "Teile den nominalen Wachstumsfaktor durch den Preisfaktor.",
      "feedback": "Reale Veränderung berücksichtigt die Veränderung des Preisniveaus; gleiche proportionale Zunahmen heben sich auf."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-real-return",
      "prompt": "Betrag bleibt gleich, Preise steigen. Kaufkraft?",
      "options": [
        "sinkt",
        "steigt"
      ],
      "answers": [
        "sinkt"
      ],
      "hint": "Teile den nominalen Wachstumsfaktor durch den Preisfaktor.",
      "feedback": "Reale Veränderung berücksichtigt die Veränderung des Preisniveaus; gleiche proportionale Zunahmen heben sich auf."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-real-return",
      "prompt": "Betrag und Preisindex verdoppeln sich. Kaufkraft? (gleich/steigt/sinkt)",
      "answers": [
        "gleich"
      ],
      "hint": "Teile den nominalen Wachstumsfaktor durch den Preisfaktor.",
      "feedback": "Lösung: gleich. Reale Veränderung berücksichtigt die Veränderung des Preisniveaus; gleiche proportionale Zunahmen heben sich auf."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-real-return",
      "prompt": "Bei unverändertem Lohn sinkt ein Preisindex. Kaufkraft? (gleich/steigt/sinkt)",
      "answers": [
        "steigt"
      ],
      "hint": "Teile den nominalen Wachstumsfaktor durch den Preisfaktor.",
      "feedback": "Lösung: steigt. Reale Veränderung berücksichtigt die Veränderung des Preisniveaus; gleiche proportionale Zunahmen heben sich auf."
    }
  },
  {
    "id": "nova2-reconciliation",
    "node": "s75-evo05-reconciliation",
    "category": "arithmetic",
    "title": "Abstimmungsdifferenz statt Summe",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s75-evo05-reconciliation-q2",
        "answers": [
          "1250"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei einer Abstimmung vergleichst du Soll- und Istbetrag durch Subtraktion.",
    "alternative": "Berechne Soll minus Ist und anschließend bei Bedarf den Betrag.",
    "example": "Soll 500, Ist 470: Fehlbetrag 30.",
    "counterexample": "970 wäre die Summe, nicht die Differenz.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-reconciliation",
      "prompt": "Soll 380, Ist 350: Differenzbetrag?",
      "options": [
        "30",
        "730"
      ],
      "answers": [
        "30"
      ],
      "signals": [
        "730"
      ],
      "hint": "Berechne Soll minus Ist und anschließend bei Bedarf den Betrag.",
      "feedback": "Bei einer Abstimmung vergleichst du Soll- und Istbetrag durch Subtraktion."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-reconciliation",
      "prompt": "Soll 100, Ist 110: Istbetrag über oder unter Soll?",
      "options": [
        "unter",
        "über"
      ],
      "answers": [
        "über"
      ],
      "hint": "Berechne Soll minus Ist und anschließend bei Bedarf den Betrag.",
      "feedback": "Bei einer Abstimmung vergleichst du Soll- und Istbetrag durch Subtraktion."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-reconciliation",
      "prompt": "Soll 720, Ist 680: Differenzbetrag?",
      "answers": [
        "40"
      ],
      "hint": "Berechne Soll minus Ist und anschließend bei Bedarf den Betrag.",
      "feedback": "Lösung: 40. Bei einer Abstimmung vergleichst du Soll- und Istbetrag durch Subtraktion."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-reconciliation",
      "prompt": "Kassenbuch 950, Zählung 925. Differenzbetrag?",
      "answers": [
        "25"
      ],
      "hint": "Berechne Soll minus Ist und anschließend bei Bedarf den Betrag.",
      "feedback": "Lösung: 25. Bei einer Abstimmung vergleichst du Soll- und Istbetrag durch Subtraktion."
    }
  },
  {
    "id": "nova2-bibliographic-copy",
    "node": "s203-2x05-work-edition",
    "category": "concept",
    "title": "Ausgabe und Exemplar",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s203-2x05-work-edition-q2",
        "answers": [
          "Erscheinungsjahr genau dieser Ausgabe"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Ausgabe beschreibt gemeinsame Publikationsmerkmale, das Exemplar eine einzelne Einheit.",
    "alternative": "Frage, ob die Angabe für alle Exemplare der Ausgabe gilt.",
    "example": "Zwei Exemplare derselben Ausgabe können verschiedene Inventarnummern haben.",
    "counterexample": "Das Erscheinungsjahr derselben Ausgabe ist kein individueller Ausleihzustand.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-bibliographic-copy",
      "prompt": "Was kann pro Exemplar unterschiedlich sein?",
      "options": [
        "Verlag derselben Ausgabe",
        "Inventarnummer"
      ],
      "answers": [
        "Inventarnummer"
      ],
      "signals": [
        "Verlag derselben Ausgabe"
      ],
      "hint": "Frage, ob die Angabe für alle Exemplare der Ausgabe gilt.",
      "feedback": "Die Ausgabe beschreibt gemeinsame Publikationsmerkmale, das Exemplar eine einzelne Einheit."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-bibliographic-copy",
      "prompt": "Wo gehört das Erscheinungsjahr einer bestimmten Auflage hin?",
      "options": [
        "Ausgabe",
        "einzelnes Exemplar"
      ],
      "answers": [
        "Ausgabe"
      ],
      "hint": "Frage, ob die Angabe für alle Exemplare der Ausgabe gilt.",
      "feedback": "Die Ausgabe beschreibt gemeinsame Publikationsmerkmale, das Exemplar eine einzelne Einheit."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-bibliographic-copy",
      "prompt": "Ein Buch ist ausgeliehen, ein gleiches nicht. Welche Ebene unterscheidet sich?",
      "answers": [
        "Exemplar"
      ],
      "hint": "Frage, ob die Angabe für alle Exemplare der Ausgabe gilt.",
      "feedback": "Lösung: Exemplar. Die Ausgabe beschreibt gemeinsame Publikationsmerkmale, das Exemplar eine einzelne Einheit."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-bibliographic-copy",
      "prompt": "Zwei Bücher derselben Auflage besitzen unterschiedliche Barcodes. Ebene?",
      "answers": [
        "Exemplar"
      ],
      "hint": "Frage, ob die Angabe für alle Exemplare der Ausgabe gilt.",
      "feedback": "Lösung: Exemplar. Die Ausgabe beschreibt gemeinsame Publikationsmerkmale, das Exemplar eine einzelne Einheit."
    }
  },
  {
    "id": "nova2-provenance",
    "node": "s204-2x05-provenance",
    "category": "source",
    "title": "Provenienzlücken kennzeichnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s204-2x05-provenance-q2",
        "answers": [
          "Als sicher belegt ausgeben"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Provenienz dokumentiert belegte Stationen und macht Unsicherheiten sichtbar.",
    "alternative": "Trenne Aktenbeleg, plausible Vermutung und fehlende Information.",
    "example": "Eine fehlende Erwerbsurkunde wird als Lücke vermerkt.",
    "counterexample": "Ein vermuteter Besitzer wird nicht als sicherer Fakt ausgegeben.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-provenance",
      "prompt": "Wie kennzeichnest du eine unbekannte Besitzstation?",
      "options": [
        "offene Lücke",
        "sicherer Befund"
      ],
      "answers": [
        "offene Lücke"
      ],
      "signals": [
        "sicherer Befund"
      ],
      "hint": "Trenne Aktenbeleg, plausible Vermutung und fehlende Information.",
      "feedback": "Provenienz dokumentiert belegte Stationen und macht Unsicherheiten sichtbar."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-provenance",
      "prompt": "Was kann eine Besitzstation belegen?",
      "options": [
        "bloße Vermutung",
        "datierter Erwerbsbeleg"
      ],
      "answers": [
        "datierter Erwerbsbeleg"
      ],
      "hint": "Trenne Aktenbeleg, plausible Vermutung und fehlende Information.",
      "feedback": "Provenienz dokumentiert belegte Stationen und macht Unsicherheiten sichtbar."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-provenance",
      "prompt": "Ein Archivjahr fehlt vollständig. Status? (belegt/offen)",
      "answers": [
        "offen"
      ],
      "hint": "Trenne Aktenbeleg, plausible Vermutung und fehlende Information.",
      "feedback": "Lösung: offen. Provenienz dokumentiert belegte Stationen und macht Unsicherheiten sichtbar."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-provenance",
      "prompt": "Zwischen zwei dokumentierten Eigentümern ist keine Quelle vorhanden. Status? (belegt/offen)",
      "answers": [
        "offen"
      ],
      "hint": "Trenne Aktenbeleg, plausible Vermutung und fehlende Information.",
      "feedback": "Lösung: offen. Provenienz dokumentiert belegte Stationen und macht Unsicherheiten sichtbar."
    }
  },
  {
    "id": "nova2-lexical-context",
    "node": "s165-2x05-lexical-ambiguity",
    "category": "interpretation",
    "title": "Mehrdeutige Wörter im Kontext",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s165-2x05-lexical-ambiguity-q2",
        "answers": [
          "Geldinstitut"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Bedeutung eines mehrdeutigen Wortes ergibt sich aus seinem sprachlichen Kontext.",
    "alternative": "Prüfe benachbarte Wörter und die Situation.",
    "example": "River bank bezeichnet ein Flussufer.",
    "counterexample": "Bank im finanziellen Kontext bezeichnet nicht zwingend ein Ufer.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-lexical-context",
      "prompt": "Welche Bedeutung hat bank in 'deposit money at the bank'?",
      "options": [
        "Flussufer",
        "Geldinstitut"
      ],
      "answers": [
        "Geldinstitut"
      ],
      "signals": [
        "Flussufer"
      ],
      "hint": "Prüfe benachbarte Wörter und die Situation.",
      "feedback": "Die Bedeutung eines mehrdeutigen Wortes ergibt sich aus seinem sprachlichen Kontext."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-lexical-context",
      "prompt": "Welche Bedeutung hat bank in 'sit on the river bank'?",
      "options": [
        "Flussufer",
        "Geldinstitut"
      ],
      "answers": [
        "Flussufer"
      ],
      "hint": "Prüfe benachbarte Wörter und die Situation.",
      "feedback": "Die Bedeutung eines mehrdeutigen Wortes ergibt sich aus seinem sprachlichen Kontext."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-lexical-context",
      "prompt": "Übersetze bank in 'the bank of the stream'.",
      "answers": [
        "Ufer",
        "Flussufer",
        "Bachufer"
      ],
      "hint": "Prüfe benachbarte Wörter und die Situation.",
      "feedback": "Lösung: Ufer. Die Bedeutung eines mehrdeutigen Wortes ergibt sich aus seinem sprachlichen Kontext."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-lexical-context",
      "prompt": "Übersetze bank in 'the bank approved the loan'.",
      "answers": [
        "Geldinstitut",
        "Bank",
        "Kreditinstitut"
      ],
      "hint": "Prüfe benachbarte Wörter und die Situation.",
      "feedback": "Lösung: Geldinstitut. Die Bedeutung eines mehrdeutigen Wortes ergibt sich aus seinem sprachlichen Kontext."
    }
  },
  {
    "id": "nova2-soundness",
    "node": "s205-2x05-validity-soundness",
    "category": "argument",
    "title": "Gültigkeit und wahre Prämissen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s205-2x05-validity-soundness-q2",
        "answers": [
          "Wahre Schlussfolgerung unabhängig von der Schlussform"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein schlüssiges deduktives Argument ist gültig und hat wahre Prämissen.",
    "alternative": "Prüfe Form getrennt vom Wahrheitsgehalt.",
    "example": "Alle Menschen sind sterblich; Sokrates ist Mensch; daher sterblich.",
    "counterexample": "Eine zufällig wahre Konklusion rettet keine ungültige Form.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-soundness",
      "prompt": "Ein gültiges Argument hat eine falsche Prämisse. Ist es sound?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "signals": [
        "Ja"
      ],
      "hint": "Prüfe Form getrennt vom Wahrheitsgehalt.",
      "feedback": "Ein schlüssiges deduktives Argument ist gültig und hat wahre Prämissen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-soundness",
      "prompt": "Was garantiert Gültigkeit bei wahren Prämissen?",
      "options": [
        "falsche Konklusion",
        "wahre Konklusion"
      ],
      "answers": [
        "wahre Konklusion"
      ],
      "hint": "Prüfe Form getrennt vom Wahrheitsgehalt.",
      "feedback": "Ein schlüssiges deduktives Argument ist gültig und hat wahre Prämissen."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-soundness",
      "prompt": "Ein ungültiges Argument hat zufällig eine wahre Konklusion. Sound? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Prüfe Form getrennt vom Wahrheitsgehalt.",
      "feedback": "Lösung: Nein. Ein schlüssiges deduktives Argument ist gültig und hat wahre Prämissen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-soundness",
      "prompt": "Ein gültiges deduktives Argument hat ausschließlich wahre Prämissen. Sound? (Ja/Nein)",
      "answers": [
        "Ja"
      ],
      "hint": "Prüfe Form getrennt vom Wahrheitsgehalt.",
      "feedback": "Lösung: Ja. Ein schlüssiges deduktives Argument ist gültig und hat wahre Prämissen."
    }
  },
  {
    "id": "nova2-finnish-location",
    "node": "s167-2x05-harmony",
    "category": "language",
    "title": "Finnische Ortsendung -ssa",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s167-2x05-harmony-q2",
        "answers": [
          "taloon"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Inessivendung -ssa/-ssä bezeichnet das Innere; der Illativ Bewegung hinein.",
    "alternative": "Unterscheide wo? und wohin?; beachte Vokalharmonie.",
    "example": "Talossa bedeutet im Haus, taloon ins Haus.",
    "counterexample": "Taloon beantwortet wohin?, nicht wo?.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-finnish-location",
      "prompt": "Welche Form bedeutet im Haus?",
      "options": [
        "taloon",
        "talossa"
      ],
      "answers": [
        "talossa"
      ],
      "signals": [
        "taloon"
      ],
      "hint": "Unterscheide wo? und wohin?; beachte Vokalharmonie.",
      "feedback": "Die Inessivendung -ssa/-ssä bezeichnet das Innere; der Illativ Bewegung hinein."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-finnish-location",
      "prompt": "Welche Form bedeutet in der Schule?",
      "options": [
        "koulussa",
        "kouluun"
      ],
      "answers": [
        "koulussa"
      ],
      "hint": "Unterscheide wo? und wohin?; beachte Vokalharmonie.",
      "feedback": "Die Inessivendung -ssa/-ssä bezeichnet das Innere; der Illativ Bewegung hinein."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-finnish-location",
      "prompt": "Ergänze talo mit -ssa: im Haus.",
      "answers": [
        "talossa"
      ],
      "hint": "Unterscheide wo? und wohin?; beachte Vokalharmonie.",
      "feedback": "Lösung: talossa. Die Inessivendung -ssa/-ssä bezeichnet das Innere; der Illativ Bewegung hinein."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-finnish-location",
      "prompt": "Ergänze koulu mit -ssa: in der Schule.",
      "answers": [
        "koulussa"
      ],
      "hint": "Unterscheide wo? und wohin?; beachte Vokalharmonie.",
      "feedback": "Lösung: koulussa. Die Inessivendung -ssa/-ssä bezeichnet das Innere; der Illativ Bewegung hinein."
    }
  },
  {
    "id": "nova2-hungarian-outward",
    "node": "s171-2x05-location",
    "category": "language",
    "title": "Ungarisch: aus dem Inneren",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s171-2x05-location-q2",
        "answers": [
          "házban"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Elativendung -ból/-ből markiert Bewegung aus einem Inneren.",
    "alternative": "Unterscheide házban (im Haus), házba (ins Haus), házból (aus dem Haus).",
    "example": "Házból bezeichnet die Herkunft aus dem Haus.",
    "counterexample": "Házban bezeichnet den statischen Ort.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-hungarian-outward",
      "prompt": "Welche Form bedeutet ins Haus?",
      "options": [
        "házba",
        "házból"
      ],
      "answers": [
        "házba"
      ],
      "signals": [
        "házból"
      ],
      "hint": "Unterscheide házban (im Haus), házba (ins Haus), házból (aus dem Haus).",
      "feedback": "Die Elativendung -ból/-ből markiert Bewegung aus einem Inneren."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-hungarian-outward",
      "prompt": "Vergleich: Welche Form bedeutet im Haus?",
      "options": [
        "házból",
        "házban"
      ],
      "answers": [
        "házban"
      ],
      "hint": "Unterscheide házban (im Haus), házba (ins Haus), házból (aus dem Haus).",
      "feedback": "Die Elativendung -ból/-ből markiert Bewegung aus einem Inneren."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-hungarian-outward",
      "prompt": "Übersetze: aus dem Haus (ház).",
      "answers": [
        "házból"
      ],
      "hint": "Unterscheide házban (im Haus), házba (ins Haus), házból (aus dem Haus).",
      "feedback": "Lösung: házból. Die Elativendung -ból/-ből markiert Bewegung aus einem Inneren."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-hungarian-outward",
      "prompt": "Übersetze: aus der Stadt (város).",
      "answers": [
        "városból"
      ],
      "hint": "Unterscheide házban (im Haus), házba (ins Haus), házból (aus dem Haus).",
      "feedback": "Lösung: városból. Die Elativendung -ból/-ből markiert Bewegung aus einem Inneren."
    }
  },
  {
    "id": "nova2-ukrainian-vocative",
    "node": "s168-2x05-vocative",
    "category": "language",
    "title": "Vokativ statt Nominativ",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s168-2x05-vocative-q2",
        "answers": [
          "Олена"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei direkter Anrede verwendet Ukrainisch oft den Vokativ; Олена wird zu Олено.",
    "alternative": "Trenne die benennende Form von der Anredeform.",
    "example": "Мамо! spricht die Mutter direkt an.",
    "counterexample": "Олена ist die Nominativform.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-ukrainian-vocative",
      "prompt": "Welche Form als direkte Anrede von Марія?",
      "options": [
        "Марія",
        "Маріє"
      ],
      "answers": [
        "Маріє"
      ],
      "signals": [
        "Марія"
      ],
      "hint": "Trenne die benennende Form von der Anredeform.",
      "feedback": "Bei direkter Anrede verwendet Ukrainisch oft den Vokativ; Олена wird zu Олено."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-ukrainian-vocative",
      "prompt": "Welche Form benennt Олена als Subjekt?",
      "options": [
        "Олена",
        "Олено"
      ],
      "answers": [
        "Олена"
      ],
      "hint": "Trenne die benennende Form von der Anredeform.",
      "feedback": "Bei direkter Anrede verwendet Ukrainisch oft den Vokativ; Олена wird zu Олено."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-ukrainian-vocative",
      "prompt": "Direkte Anrede von Олена?",
      "answers": [
        "Олено"
      ],
      "hint": "Trenne die benennende Form von der Anredeform.",
      "feedback": "Lösung: Олено. Bei direkter Anrede verwendet Ukrainisch oft den Vokativ; Олена wird zu Олено."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-ukrainian-vocative",
      "prompt": "Direkte Anrede von мама?",
      "answers": [
        "мамо"
      ],
      "hint": "Trenne die benennende Form von der Anredeform.",
      "feedback": "Lösung: мамо. Bei direkter Anrede verwendet Ukrainisch oft den Vokativ; Олена wird zu Олено."
    }
  },
  {
    "id": "nova2-swahili-prefix",
    "node": "s170-2x05-present",
    "category": "language",
    "title": "Swahili: Subjektpräfix ni- und u-",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s170-2x05-present-q2",
        "answers": [
          "ninasoma"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Im Präsens steht ni- für ich, u- für du, a- für er/sie; -na- markiert Präsens.",
    "alternative": "Zerlege u-na-soma in Person, Zeit und Verbstamm.",
    "example": "Unasoma bedeutet du liest.",
    "counterexample": "Ninasoma bedeutet ich lese.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-swahili-prefix",
      "prompt": "Welche Form bedeutet er/sie liest?",
      "options": [
        "anasoma",
        "unasoma"
      ],
      "answers": [
        "anasoma"
      ],
      "signals": [
        "unasoma"
      ],
      "hint": "Zerlege u-na-soma in Person, Zeit und Verbstamm.",
      "feedback": "Im Präsens steht ni- für ich, u- für du, a- für er/sie; -na- markiert Präsens."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-swahili-prefix",
      "prompt": "Welches Präfix bedeutet ich?",
      "options": [
        "u-",
        "ni-"
      ],
      "answers": [
        "ni-"
      ],
      "hint": "Zerlege u-na-soma in Person, Zeit und Verbstamm.",
      "feedback": "Im Präsens steht ni- für ich, u- für du, a- für er/sie; -na- markiert Präsens."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-swahili-prefix",
      "prompt": "Übersetze: du arbeitest (kufanya kazi).",
      "answers": [
        "unafanya kazi"
      ],
      "hint": "Zerlege u-na-soma in Person, Zeit und Verbstamm.",
      "feedback": "Lösung: unafanya kazi. Im Präsens steht ni- für ich, u- für du, a- für er/sie; -na- markiert Präsens."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-swahili-prefix",
      "prompt": "Übersetze: ich lese (kusoma).",
      "answers": [
        "ninasoma"
      ],
      "hint": "Zerlege u-na-soma in Person, Zeit und Verbstamm.",
      "feedback": "Lösung: ninasoma. Im Präsens steht ni- für ich, u- für du, a- für er/sie; -na- markiert Präsens."
    }
  },
  {
    "id": "nova2-complex-rotation",
    "node": "s179-2x05-complex-number",
    "category": "rule",
    "title": "Drehung durch Multiplikation mit −1",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s179-2x05-complex-number-q2",
        "answers": [
          "90 Grad"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Multiplikation mit −1 dreht einen von null verschiedenen komplexen Punkt um 180° um den Ursprung.",
    "alternative": "Schreibe −1 in Polarform mit Argument π.",
    "example": "2+i wird zu −2−i.",
    "counterexample": "Multiplikation mit i dreht um 90°, nicht −1.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-complex-rotation",
      "prompt": "Wie viele Grad dreht Multiplikation mit i?",
      "options": [
        "180",
        "90"
      ],
      "answers": [
        "90"
      ],
      "signals": [
        "180"
      ],
      "hint": "Schreibe −1 in Polarform mit Argument π.",
      "feedback": "Multiplikation mit −1 dreht einen von null verschiedenen komplexen Punkt um 180° um den Ursprung."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-complex-rotation",
      "prompt": "Was wird bei Multiplikation mit −1 erhalten?",
      "options": [
        "Betrag",
        "Richtung"
      ],
      "answers": [
        "Betrag"
      ],
      "hint": "Schreibe −1 in Polarform mit Argument π.",
      "feedback": "Multiplikation mit −1 dreht einen von null verschiedenen komplexen Punkt um 180° um den Ursprung."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-complex-rotation",
      "prompt": "Winkel der Drehung durch −1 in Grad?",
      "answers": [
        "180"
      ],
      "hint": "Schreibe −1 in Polarform mit Argument π.",
      "feedback": "Lösung: 180. Multiplikation mit −1 dreht einen von null verschiedenen komplexen Punkt um 180° um den Ursprung."
    },
    "transfer": {
      "type": "number",
      "context": "transfer-complex-rotation",
      "prompt": "Ein Punkt mit Argument 30° wird mit −1 multipliziert. Neues Argument in [0,360) Grad?",
      "answers": [
        "210"
      ],
      "hint": "Schreibe −1 in Polarform mit Argument π.",
      "feedback": "Lösung: 210. Multiplikation mit −1 dreht einen von null verschiedenen komplexen Punkt um 180° um den Ursprung."
    }
  },
  {
    "id": "nova2-homeomorphism",
    "node": "s176-2x05-homeomorphism",
    "category": "concept",
    "title": "Topologische statt metrischer Gleichwertigkeit",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s176-2x05-homeomorphism-q2",
        "answers": [
          "Erhaltung aller Längen"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein Homöomorphismus ist bijektiv und in beiden Richtungen stetig; Längen müssen nicht erhalten bleiben.",
    "alternative": "Trenne Stetigkeit von Isometrie.",
    "example": "x↦2x auf R ist ein Homöomorphismus.",
    "counterexample": "Die Abstände verdoppeln sich dabei, also ist er keine Isometrie.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-homeomorphism",
      "prompt": "Ist x↦3x auf R ein Homöomorphismus?",
      "options": [
        "Ja",
        "Nein"
      ],
      "answers": [
        "Ja"
      ],
      "signals": [
        "Nein"
      ],
      "hint": "Trenne Stetigkeit von Isometrie.",
      "feedback": "Ein Homöomorphismus ist bijektiv und in beiden Richtungen stetig; Längen müssen nicht erhalten bleiben."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-homeomorphism",
      "prompt": "Welche Eigenschaft braucht die Umkehrabbildung?",
      "options": [
        "Längenerhaltung",
        "Stetigkeit"
      ],
      "answers": [
        "Stetigkeit"
      ],
      "hint": "Trenne Stetigkeit von Isometrie.",
      "feedback": "Ein Homöomorphismus ist bijektiv und in beiden Richtungen stetig; Längen müssen nicht erhalten bleiben."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-homeomorphism",
      "prompt": "Muss ein Homöomorphismus Abstände erhalten? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Trenne Stetigkeit von Isometrie.",
      "feedback": "Lösung: Nein. Ein Homöomorphismus ist bijektiv und in beiden Richtungen stetig; Längen müssen nicht erhalten bleiben."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-homeomorphism",
      "prompt": "Ein Intervall wird durch x↦2x gestreckt. Bleibt es topologisch gleichwertig? (Ja/Nein)",
      "answers": [
        "Ja"
      ],
      "hint": "Trenne Stetigkeit von Isometrie.",
      "feedback": "Lösung: Ja. Ein Homöomorphismus ist bijektiv und in beiden Richtungen stetig; Längen müssen nicht erhalten bleiben."
    }
  },
  {
    "id": "nova2-holomorphic",
    "node": "s179-2x05-holomorphic",
    "category": "generalization",
    "title": "Komplexe Ableitung aus allen Richtungen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s179-2x05-holomorphic-q2",
        "answers": [
          "Nur einen Grenzwert entlang der reellen Achse"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Komplexe Differenzierbarkeit erfordert denselben Grenzwert des Differenzenquotienten für alle Annäherungsrichtungen.",
    "alternative": "Vergleiche reelle und imaginäre Inkremente als notwendige Probe.",
    "example": "f(z)=z² hat den Grenzwert 2z aus allen Richtungen.",
    "counterexample": "Bei f(z)=konjugiert(z) liefern reelle und imaginäre Inkremente 1 und −1.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-holomorphic",
      "prompt": "Genügt ein Grenzwert nur entlang der reellen Achse?",
      "options": [
        "Ja",
        "Nein"
      ],
      "answers": [
        "Nein"
      ],
      "signals": [
        "Ja"
      ],
      "hint": "Vergleiche reelle und imaginäre Inkremente als notwendige Probe.",
      "feedback": "Komplexe Differenzierbarkeit erfordert denselben Grenzwert des Differenzenquotienten für alle Annäherungsrichtungen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-holomorphic",
      "prompt": "Unterschiedliche Grenzwerte entlang zweier Wege: komplex differenzierbar?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Vergleiche reelle und imaginäre Inkremente als notwendige Probe.",
      "feedback": "Komplexe Differenzierbarkeit erfordert denselben Grenzwert des Differenzenquotienten für alle Annäherungsrichtungen."
    },
    "repair": {
      "type": "number",
      "context": "reparatur-holomorphic",
      "prompt": "Ableitung von f(z)=3z?",
      "answers": [
        "3"
      ],
      "hint": "Vergleiche reelle und imaginäre Inkremente als notwendige Probe.",
      "feedback": "Lösung: 3. Komplexe Differenzierbarkeit erfordert denselben Grenzwert des Differenzenquotienten für alle Annäherungsrichtungen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-holomorphic",
      "prompt": "Für f(z)=konjugiert(z) liefern zwei Wege verschiedene Grenzwerte. Komplex differenzierbar? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Vergleiche reelle und imaginäre Inkremente als notwendige Probe.",
      "feedback": "Lösung: Nein. Komplexe Differenzierbarkeit erfordert denselben Grenzwert des Differenzenquotienten für alle Annäherungsrichtungen."
    }
  },
  {
    "id": "nova2-stage-left",
    "node": "s164-10x12-breadth-stage-blocking",
    "category": "interpretation",
    "title": "Bühnenlinks aus Darstellersicht",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s164-10x12-breadth-stage-blocking-q2",
        "answers": [
          "links"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Stage left ist links aus Sicht einer zur Zuschauerseite blickenden darstellenden Person.",
    "alternative": "Stelle dir gegenüberstehende Personen vor.",
    "example": "Stage left liegt für das Publikum rechts.",
    "counterexample": "Publikumslinks ist nicht stage left.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-stage-left",
      "prompt": "Wo sieht das Publikum stage right?",
      "options": [
        "links",
        "rechts"
      ],
      "answers": [
        "links"
      ],
      "signals": [
        "rechts"
      ],
      "hint": "Stelle dir gegenüberstehende Personen vor.",
      "feedback": "Stage left ist links aus Sicht einer zur Zuschauerseite blickenden darstellenden Person."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-stage-left",
      "prompt": "Wessen Sicht bestimmt stage left?",
      "options": [
        "Publikum",
        "Darstellende"
      ],
      "answers": [
        "Darstellende"
      ],
      "hint": "Stelle dir gegenüberstehende Personen vor.",
      "feedback": "Stage left ist links aus Sicht einer zur Zuschauerseite blickenden darstellenden Person."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-stage-left",
      "prompt": "Stage left aus Publikumssicht? (links/rechts)",
      "answers": [
        "rechts"
      ],
      "hint": "Stelle dir gegenüberstehende Personen vor.",
      "feedback": "Lösung: rechts. Stage left ist links aus Sicht einer zur Zuschauerseite blickenden darstellenden Person."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-stage-left",
      "prompt": "Eine Schauspielerin blickt zur Zuschauerseite und geht nach rechts. Publikumsseite?",
      "answers": [
        "links"
      ],
      "hint": "Stelle dir gegenüberstehende Personen vor.",
      "feedback": "Lösung: links. Stage left ist links aus Sicht einer zur Zuschauerseite blickenden darstellenden Person."
    }
  },
  {
    "id": "nova2-ner-exact",
    "node": "s191-10x12-breadth-ner-evaluation",
    "category": "assessment",
    "title": "Exakte Entitätsbewertung",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s191-10x12-breadth-ner-evaluation-q2",
        "answers": [
          "Immer als vollständiger Treffer."
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei exakter Entitätsbewertung müssen Textspanne und Klasse stimmen.",
    "alternative": "Vergleiche Grenzen und Label gemeinsam.",
    "example": "Berlin als ORT ist korrekt, wenn ORT die Referenz ist.",
    "counterexample": "Gleiche Spanne mit falscher Klasse zählt nicht als exakter Treffer.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-ner-exact",
      "prompt": "Spanne stimmt, Klasse falsch: exakter Treffer?",
      "options": [
        "Ja",
        "Nein"
      ],
      "answers": [
        "Nein"
      ],
      "signals": [
        "Ja"
      ],
      "hint": "Vergleiche Grenzen und Label gemeinsam.",
      "feedback": "Bei exakter Entitätsbewertung müssen Textspanne und Klasse stimmen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-ner-exact",
      "prompt": "Klasse stimmt, Spanne zu kurz: exakter Treffer?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Vergleiche Grenzen und Label gemeinsam.",
      "feedback": "Bei exakter Entitätsbewertung müssen Textspanne und Klasse stimmen."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-ner-exact",
      "prompt": "Spanne und Klasse stimmen. Exakter Treffer? (Ja/Nein)",
      "answers": [
        "Ja"
      ],
      "hint": "Vergleiche Grenzen und Label gemeinsam.",
      "feedback": "Lösung: Ja. Bei exakter Entitätsbewertung müssen Textspanne und Klasse stimmen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-ner-exact",
      "prompt": "Ein Ortsname wird exakt markiert, aber als Organisation klassifiziert. Exakter Treffer? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Vergleiche Grenzen und Label gemeinsam.",
      "feedback": "Lösung: Nein. Bei exakter Entitätsbewertung müssen Textspanne und Klasse stimmen."
    }
  },
  {
    "id": "nova2-law-practice",
    "node": "s196-10x12-breadth-law-in-practice",
    "category": "source",
    "title": "Normtext und belegte Praxis",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s196-10x12-breadth-law-in-practice-q2",
        "answers": [
          "Ausschließlich die Überschrift der Ordnung."
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein Normtext sagt, was gelten sollte; tatsächliche Anwendung benötigt weitere Quellen.",
    "alternative": "Suche Dokumente konkreter Fälle, Vollzug oder Abweichung.",
    "example": "Ein zeitgenössisches Gerichtsprotokoll kann einen Verstoß dokumentieren.",
    "counterexample": "Die Überschrift eines Gesetzes belegt keine tatsächliche Durchsetzung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-law-practice",
      "prompt": "Welche Quelle belegt eher einen konkreten Verstoß?",
      "options": [
        "Fallprotokoll",
        "Titel des Gesetzes"
      ],
      "answers": [
        "Fallprotokoll"
      ],
      "signals": [
        "Titel des Gesetzes"
      ],
      "hint": "Suche Dokumente konkreter Fälle, Vollzug oder Abweichung.",
      "feedback": "Ein Normtext sagt, was gelten sollte; tatsächliche Anwendung benötigt weitere Quellen."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-law-practice",
      "prompt": "Beweist ein Gesetz allein lückenlose Befolgung?",
      "options": [
        "Ja",
        "Nein"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Suche Dokumente konkreter Fälle, Vollzug oder Abweichung.",
      "feedback": "Ein Normtext sagt, was gelten sollte; tatsächliche Anwendung benötigt weitere Quellen."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-law-practice",
      "prompt": "Ein Vollzugsbericht beschreibt eine Anwendung. Geht es um Norm oder Praxis?",
      "answers": [
        "Praxis"
      ],
      "hint": "Suche Dokumente konkreter Fälle, Vollzug oder Abweichung.",
      "feedback": "Lösung: Praxis. Ein Normtext sagt, was gelten sollte; tatsächliche Anwendung benötigt weitere Quellen."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-law-practice",
      "prompt": "Eine Marktordnung nennt das Verbot, keine Fälle. Belegt sie tatsächliche Befolgung? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Suche Dokumente konkreter Fälle, Vollzug oder Abweichung.",
      "feedback": "Lösung: Nein. Ein Normtext sagt, was gelten sollte; tatsächliche Anwendung benötigt weitere Quellen."
    }
  },
  {
    "id": "nova2-cultural-observation",
    "node": "s199-10x12-breadth-cultural-lenses",
    "category": "generalization",
    "title": "Einzelbeobachtung nicht verallgemeinern",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s199-10x12-breadth-cultural-lenses-q2",
        "answers": [
          "Eine ganze Gruppe aufgrund einer Beobachtung beschreiben."
        ],
        "type": "choice"
      }
    ],
    "explanation": "Kontextbezogene Analyse prüft verschiedene Perspektiven, statt Gruppen aus Einzelfällen zu charakterisieren.",
    "alternative": "Frage nach Bedeutung, Variation und Situation.",
    "example": "Mehrere Beteiligte können dieselbe Handlung unterschiedlich deuten.",
    "counterexample": "Ein beobachteter Einzelfall beweist keine universelle Regel.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-cultural-observation",
      "prompt": "Welche Datengrundlage ist sinnvoller?",
      "options": [
        "ein Einzelfall",
        "mehrere Perspektiven"
      ],
      "answers": [
        "mehrere Perspektiven"
      ],
      "signals": [
        "ein Einzelfall"
      ],
      "hint": "Frage nach Bedeutung, Variation und Situation.",
      "feedback": "Kontextbezogene Analyse prüft verschiedene Perspektiven, statt Gruppen aus Einzelfällen zu charakterisieren."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-cultural-observation",
      "prompt": "Ist eine eigene Gewohnheit automatisch universell?",
      "options": [
        "Nein",
        "Ja"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Frage nach Bedeutung, Variation und Situation.",
      "feedback": "Kontextbezogene Analyse prüft verschiedene Perspektiven, statt Gruppen aus Einzelfällen zu charakterisieren."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-cultural-observation",
      "prompt": "Eine Person handelt anders als erwartet. Reicht das für ein Gruppenurteil? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Frage nach Bedeutung, Variation und Situation.",
      "feedback": "Lösung: Nein. Kontextbezogene Analyse prüft verschiedene Perspektiven, statt Gruppen aus Einzelfällen zu charakterisieren."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-cultural-observation",
      "prompt": "Zwei Mitglieder derselben Gemeinschaft geben verschiedene Gründe an. Ist die Gruppe zwangsläufig homogen? (Ja/Nein)",
      "answers": [
        "Nein"
      ],
      "hint": "Frage nach Bedeutung, Variation und Situation.",
      "feedback": "Lösung: Nein. Kontextbezogene Analyse prüft verschiedene Perspektiven, statt Gruppen aus Einzelfällen zu charakterisieren."
    }
  },
  {
    "id": "nova2-museum-loan",
    "node": "s204-10x12-breadth-loan-condition",
    "category": "concept",
    "title": "Leihgabe und Eigentum",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s204-10x12-breadth-loan-condition-q2",
        "answers": [
          "Eigentumsübertragung"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine Leihgabe ist zeitweilige Bereitstellung; Eigentum bleibt grundsätzlich beim Verleiher.",
    "alternative": "Unterscheide Nutzung, Besitz und Eigentum.",
    "example": "Eine Ausstellung erhält ein Objekt befristet und gibt es zurück.",
    "counterexample": "Eine befristete Leihe ist keine dauerhafte Eigentumsübertragung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "diagnose-museum-loan",
      "prompt": "Ein Gemälde wird drei Monate gezeigt und zurückgegeben. Was ist es?",
      "options": [
        "Leihgabe",
        "Schenkung"
      ],
      "answers": [
        "Leihgabe"
      ],
      "signals": [
        "Schenkung"
      ],
      "hint": "Unterscheide Nutzung, Besitz und Eigentum.",
      "feedback": "Eine Leihgabe ist zeitweilige Bereitstellung; Eigentum bleibt grundsätzlich beim Verleiher."
    },
    "contrast": {
      "type": "choice",
      "context": "kontrast-museum-loan",
      "prompt": "Ändert eine gewöhnliche Leihgabe automatisch das Eigentum?",
      "options": [
        "Ja",
        "Nein"
      ],
      "answers": [
        "Nein"
      ],
      "hint": "Unterscheide Nutzung, Besitz und Eigentum.",
      "feedback": "Eine Leihgabe ist zeitweilige Bereitstellung; Eigentum bleibt grundsätzlich beim Verleiher."
    },
    "repair": {
      "type": "free",
      "context": "reparatur-museum-loan",
      "prompt": "Ein Museum stellt ein fremdes Objekt befristet aus. Bezeichnung?",
      "answers": [
        "Leihgabe",
        "Leihe"
      ],
      "hint": "Unterscheide Nutzung, Besitz und Eigentum.",
      "feedback": "Lösung: Leihgabe. Eine Leihgabe ist zeitweilige Bereitstellung; Eigentum bleibt grundsätzlich beim Verleiher."
    },
    "transfer": {
      "type": "free",
      "context": "transfer-museum-loan",
      "prompt": "Eine Sammlung erhält ein Buch für sechs Wochen, Eigentümer bleibt der Partner. Bezeichnung?",
      "answers": [
        "Leihgabe",
        "Leihe"
      ],
      "hint": "Unterscheide Nutzung, Besitz und Eigentum.",
      "feedback": "Lösung: Leihgabe. Eine Leihgabe ist zeitweilige Bereitstellung; Eigentum bleibt grundsätzlich beim Verleiher."
    }
  }
]
 ];
})();
if(typeof module!=='undefined') module.exports=NovaDebuggerContent;
