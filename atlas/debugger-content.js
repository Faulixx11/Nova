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
  authored('nova2-median-mean-separation','s16-n1','concept','Median und Mittelwert bei Ausreißern unterscheiden',
   [['s16-n1-i3','Mittelwert','choice']],
   ['Der Median hängt von der Rangposition ab. Das arithmetische Mittel berücksichtigt die Größe aller Werte.',
    'Schreibe die sortierten Werte in eine Reihe. Markiere für den Median die Mitte. Berechne die Summe nur für das arithmetische Mittel.',
    'Bei 2, 4 und 30 ist der Median 4 und das Mittel 12.',
    'Ersetzt man 30 durch 60, bleibt die Mitte 4. Das Mittel steigt auf 22.'],
   [number('nova2-median-receipts','Drei Einkaufsbeträge sind 3 €, 6 € und 51 €. Welchen Median haben sie in Euro?',6,
    'Alle Werte stehen schon in aufsteigender Reihenfolge.','Der mittlere Wert ist 6. 20 wäre hier das arithmetische Mittel.'),'20'],
   choice('nova2-median-trip','Die Reisezeiten 5, 10 und 30 Minuten ändern sich zu 5, 10 und 90 Minuten. Welcher Lagewert ist unverändert?',
    'Median',['Arithmetisches Mittel'],'Prüfe, welche Position sich geändert hat.','Die zweite von drei Rangpositionen bleibt bei 10. Das Mittel steigt.'),
   number('nova2-median-repair','Die geordneten Messwerte 2, 5, 7, 9 und 102 werden in einer Anzeige zusammengefasst. Nenne den Median.',7,
    'Suche die dritte Position.','Bei fünf sortierten Werten bestimmt allein die dritte Rangposition den Median.'),
   number('nova2-median-delayed','Fünf Dateien sind 4, 6, 8, 14 und 93 MB groß. Wie groß ist die mittlere Datei in der sortierten Liste, in MB?',8,
    'Gefragt ist der Größenrang in der Mitte.','Die dritte Datei misst 8 MB. Der Betrag der größten Datei ändert diese Position nicht.')),
  authored('nova2-allocated-units','s95-2x02-unit-of-analysis','model','Unabhängig zugewiesene Einheiten zählen',
   [['s95-2x02-unit-of-analysis-q2','Ebene einzelner Messzeitpunkte unabhängig von der Klasse','choice']],
   ['Die Versuchseinheit ist die Einheit, die der Bedingung unabhängig zugewiesen wird.',
    'Suche zuerst im Plan, wo die Zuteilung stattfindet. Zähle dann diese Einheiten statt aller Datenzeilen.',
    'Acht Lerngruppen erhalten jeweils eine Methode. Sechs Antworten je Gruppe ergeben 48 Beobachtungen aus acht unabhängig zugeteilten Gruppen.',
    'Ein zusätzlicher Test derselben Lerngruppe erzeugt weitere Messwerte. Die Zahl der zugeteilten Gruppen bleibt acht.'],
   [number('nova2-allocated-rooms','Fünf Räume erhalten durch Los je eine Beleuchtungsvariante. In jedem Raum erfolgen vier Messungen. Wie viele Räume wurden unabhängig zugeteilt?',5,
    'Das Los wird pro Raum gezogen.','Es sind fünf Räume und zwanzig Messungen.'),'20'],
   choice('nova2-allocated-school','Eine Schulklasse hat dieselbe Methode für alle Stunden. Welche Erweiterung vergrößert die Zahl unabhängig zugeteilter Einheiten?',
    'Eine weitere Klasse auslosen',['Eine zusätzliche Stunde derselben Klasse messen'],'Prüfe, worauf sich die Zuteilung bezieht.','Eine weitere Klasse fügt eine neue Zuteilung hinzu.'),
   number('nova2-allocated-schedules','Sieben Theatergruppen erhalten je einen Probenplan per Los. Jede Gruppe spielt drei Szenen. Wie viele unabhängige Zuteilungen gab es?',7,
    'In jeder Gruppe gilt derselbe Probenplan.','Die Gruppen sind die Versuchseinheiten. Sieben Gruppen geben sieben Zuteilungen.'),
   number('nova2-allocated-warehouse','Ein Logistikteam teilt sechs Lager zufällig je einem Ablaufschema zu. Es dokumentiert zehn Tage pro Lager. Wie viele Lager werden unabhängig zugeteilt?',6,
    'Die Tage teilen das Schema ihres Lagers.','Die sechs Lager sind unabhängig zugeteilt. Die 60 Messungen sind innerhalb der sechs Lager gruppiert.')),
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
,
 ...[
  {
    "id": "argument-claim-evidence",
    "node": "s5-t6-grundlagen",
    "category": "argument",
    "title": "Behauptung von Begründung unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s5-t6-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein argumentativer Schluss benötigt Gründe; eine Behauptung allein legt keine Grundlage offen.",
    "alternative": "Frage nach dem Warum und danach, welche Beobachtung die Begründung stützt.",
    "example": "Die Bibliothek sollte länger öffnen, weil viele Schüler erst nach 16 Uhr kommen können.",
    "counterexample": "Die Bibliothek sollte länger öffnen, weil sie länger öffnen sollte, ist ein Zirkelschluss.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "schulkonferenz",
      "prompt": "Der Pausenhof braucht mehr Sitzplätze. Welche Ergänzung begründet die Aussage?",
      "options": [
        "Mehr Sitzplätze wären einfach besser.",
        "Bei der Beobachtung waren alle vorhandenen Bänke belegt."
      ],
      "answers": [
        "Bei der Beobachtung waren alle vorhandenen Bänke belegt."
      ],
      "hint": "Suche eine überprüfbare Beobachtung.",
      "feedback": "Die Beobachtung liefert einen relevanten Grund.",
      "signals": [
        "Mehr Sitzplätze wären einfach besser."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "vergleich",
      "prompt": "Was leistet der Satz Alle sollen zustimmen, weil alle zustimmen sollen?",
      "options": [
        "Er wiederholt die Behauptung.",
        "Er liefert einen unabhängigen Beleg."
      ],
      "answers": [
        "Er wiederholt die Behauptung."
      ],
      "hint": "Enthält der Nebensatz neue Information?",
      "feedback": "Eine Wiederholung ist kein unabhängiger Grund."
    },
    "repair": {
      "type": "free",
      "context": "leserbrief",
      "prompt": "Nenne den Argumentbaustein: Der Bus hatte in fünf von sechs beobachteten Fahrten Verspätung.",
      "answers": [
        "Beleg",
        "Evidenz",
        "Beispiel",
        "Begründung"
      ],
      "wrong": [
        "Behauptung",
        "Schlussfolgerung"
      ],
      "hint": "Der Satz berichtet eine Beobachtung.",
      "feedback": "Die Beobachtung kann eine Behauptung stützen."
    },
    "transfer": {
      "type": "free",
      "context": "produktvergleich",
      "prompt": "Eine Empfehlung enthält eine Behauptung, aber keinen Grund. Welcher Argumentbaustein fehlt mindestens?",
      "answers": [
        "Begründung",
        "Grund",
        "Argumentbegründung"
      ],
      "wrong": [
        "Behauptung",
        "Titel"
      ],
      "hint": "Welcher Baustein beantwortet Warum?",
      "feedback": "Ein nachvollziehbarer Grund ist nötig."
    }
  },
  {
    "id": "sample-selection-bias",
    "node": "s16-t3-grundlagen",
    "category": "generalization",
    "title": "Auswahlverzerrung von Stichprobengröße trennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s16-t3-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine große Stichprobe kann systematisch verzerrt sein, wenn bestimmte Gruppen kaum eine Chance auf Auswahl haben.",
    "alternative": "Vergleiche Zielpopulation und Auswahlrahmen, bevor du die Zahl der Antworten betrachtest.",
    "example": "Eine Befragung im Fahrradverein bildet nicht automatisch die Verkehrsmittelwahl aller Einwohner ab.",
    "counterexample": "Tausend Vereinsmitglieder lösen die fehlende Abdeckung anderer Gruppen nicht.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "mobilität",
      "prompt": "Eine Stadt fragt ausschließlich Autoclub-Mitglieder nach Verkehrspräferenzen. Was bleibt problematisch?",
      "options": [
        "Ab 1000 Antworten verschwindet die Auswahlverzerrung.",
        "Die Auswahl deckt nicht alle Einwohner ab."
      ],
      "answers": [
        "Die Auswahl deckt nicht alle Einwohner ab."
      ],
      "hint": "Wer kann überhaupt befragt werden?",
      "feedback": "Größe beseitigt systematische Auswahl nicht.",
      "signals": [
        "Ab 1000 Antworten verschwindet die Auswahlverzerrung."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "stichprobenrahmen",
      "prompt": "Welche Auswahl eignet sich besser für eine Befragung aller Schüler?",
      "options": [
        "Zufallsauswahl aus allen Klassen.",
        "Nur Freiwillige aus einer Sportgruppe."
      ],
      "answers": [
        "Zufallsauswahl aus allen Klassen."
      ],
      "hint": "Der Auswahlrahmen soll zur Zielgruppe passen.",
      "feedback": "Eine Zufallsauswahl kann die Abdeckung verbessern."
    },
    "repair": {
      "type": "free",
      "context": "bibliothek",
      "prompt": "Die Umfrage erreicht nur aktive Bibliotheksnutzer, soll aber alle Einwohner beschreiben. Benenne das Auswahlproblem.",
      "answers": [
        "Auswahlverzerrung",
        "Selektionsbias",
        "selection bias",
        "Stichprobenverzerrung"
      ],
      "wrong": [
        "Rechenfehler",
        "Zufallsfehler"
      ],
      "hint": "Es fehlen Personen systematisch.",
      "feedback": "Das ist eine Auswahlverzerrung."
    },
    "transfer": {
      "type": "free",
      "context": "onlinehandel",
      "prompt": "Nur Käufer mit positiver Bewertung beantworten eine Zufriedenheitsumfrage. Welche Verzerrung droht?",
      "answers": [
        "Auswahlverzerrung",
        "Selektionsbias",
        "Selbstselektionsbias",
        "Selbstselektion"
      ],
      "wrong": [
        "Messfehler",
        "Mittelwert"
      ],
      "hint": "Die Teilnahme hängt mit der untersuchten Zufriedenheit zusammen.",
      "feedback": "Selbstselektion kann die Schätzung verzerren."
    }
  },
  {
    "id": "counterexample-universal",
    "node": "s18-t4-grundlagen",
    "category": "generalization",
    "title": "Eine universelle Aussage durch ein Gegenbeispiel prüfen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s18-t4-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine einzige gültige Ausnahme genügt, um eine All-Aussage zu widerlegen.",
    "alternative": "Prüfe zuerst, ob das Beispiel die Voraussetzung erfüllt, dann ob die Folgerung falsch ist.",
    "example": "9 ist ungerade und zusammengesetzt: Nicht alle ungeraden Zahlen sind prim.",
    "counterexample": "Eine gerade Zahl widerlegt diese Aussage nicht, weil sie die Voraussetzung nicht erfüllt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "zahlenlogik",
      "prompt": "Welche Zahl widerlegt Alle positiven geraden Zahlen sind durch 4 teilbar?",
      "options": [
        "8",
        "6"
      ],
      "answers": [
        "6"
      ],
      "hint": "Gesucht ist eine gerade Zahl ohne Teilbarkeit durch 4.",
      "feedback": "6 ist gerade, aber nicht durch 4 teilbar.",
      "signals": [
        "8"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "figuren",
      "prompt": "Ein nicht quadratisches Rechteck widerlegt welche Aussage?",
      "options": [
        "Alle Quadrate sind Rechtecke.",
        "Alle Rechtecke sind Quadrate."
      ],
      "answers": [
        "Alle Rechtecke sind Quadrate."
      ],
      "hint": "Die Voraussetzung muss erfüllt sein.",
      "feedback": "Das Rechteck erfüllt nur die erste Voraussetzung."
    },
    "repair": {
      "type": "number",
      "context": "teilbarkeit",
      "prompt": "Gib die kleinste positive ganze Zahl an, die ungerade, größer als 1 und nicht prim ist.",
      "answers": [
        "9"
      ],
      "hint": "Prüfe 3, 5, 7 und 9.",
      "feedback": "9=3·3."
    },
    "transfer": {
      "type": "number",
      "context": "potenzregel",
      "prompt": "Alle positiven Quadratzahlen sind gerade. Gib die kleinste Quadratzahl als Gegenbeispiel an.",
      "answers": [
        "1"
      ],
      "hint": "1=1² und ist ungerade.",
      "feedback": "Die Aussage ist bereits durch 1 widerlegt."
    }
  },
  {
    "id": "photon-frequency-energy",
    "node": "s19-t7-grundlagen",
    "category": "model",
    "title": "Photonenenergie von Lichtintensität unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s19-t7-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Energie eines einzelnen Photons ist E=h·f; bei fester Frequenz steigt sie nicht mit der Photonenzahl.",
    "alternative": "Trenne Energie pro Photon und Gesamtenergie vieler Photonen.",
    "example": "Verdoppelte Frequenz bedeutet bei einem Photon doppelte Energie.",
    "counterexample": "Doppelt so viele Photonen gleicher Frequenz bedeuten nicht doppelte Energie pro Photon.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "lichtquelle",
      "prompt": "Zwei Photonen haben Frequenzen f und 3f. Wie verhalten sich ihre Energien?",
      "options": [
        "Das zweite hat die dreifache Energie.",
        "Beide haben dieselbe Energie."
      ],
      "answers": [
        "Das zweite hat die dreifache Energie."
      ],
      "hint": "Plancks Konstante ist für beide gleich.",
      "feedback": "E ist proportional zu f.",
      "signals": [
        "Beide haben dieselbe Energie."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "strahl",
      "prompt": "Die Photonenzahl pro Sekunde verdoppelt sich, die Frequenz bleibt gleich. Was passiert mit E pro Photon?",
      "options": [
        "Sie verdoppelt sich.",
        "Sie bleibt gleich."
      ],
      "answers": [
        "Sie bleibt gleich."
      ],
      "hint": "Unterscheide Anzahl und Einzelenergie.",
      "feedback": "E=h·f ändert sich nicht."
    },
    "repair": {
      "type": "number",
      "context": "energieeinheiten",
      "prompt": "Ein Photon besitzt bei f eine Energie von 2 Einheiten. Wie viel bei 4f?",
      "answers": [
        "8"
      ],
      "hint": "Multipliziere mit 4.",
      "feedback": "2·4=8."
    },
    "transfer": {
      "type": "number",
      "context": "spektralvergleich",
      "prompt": "Photon A besitzt 12 Energieeinheiten, Photon B hat halb so hohe Frequenz. Wie viel besitzt B?",
      "answers": [
        "6"
      ],
      "hint": "Die Energie ist proportional zur Frequenz.",
      "feedback": "12/2=6."
    }
  },
  {
    "id": "mass-closed-system",
    "node": "s20-t3-grundlagen",
    "category": "model",
    "title": "Massenerhaltung im abgeschlossenen Modell anwenden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s20-t3-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "In üblichen chemischen Massenbilanzen bleibt die Gesamtmasse eines geschlossenen Systems erhalten.",
    "alternative": "Ziehe eine Systemgrenze und bilanziere alle Stoffe, auch Gase.",
    "example": "Entstehen 5 g Gas aus 20 g Ausgangsstoffen, verbleiben insgesamt 20 g Stoffe im geschlossenen Gefäß.",
    "counterexample": "Ein offenes Gefäß kann leichter werden, wenn Gas entweicht; es beweist keine Vernichtung von Masse.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "bilanzmodell",
      "prompt": "Ein virtuelles geschlossenes Gefäß enthält vor der Reaktion 40 g Stoffe. Welche Gesamtmasse ist danach zu erwarten?",
      "options": [
        "Weniger als 40 g, weil Gas entsteht.",
        "40 g"
      ],
      "answers": [
        "40 g"
      ],
      "hint": "Bleibt das Gas innerhalb der Grenze?",
      "feedback": "Die Gesamtmasse bleibt in der chemischen Bilanz erhalten.",
      "signals": [
        "Weniger als 40 g, weil Gas entsteht."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "systemgrenze",
      "prompt": "Eine offene Schale verliert Masse, ein geschlossenes System nicht. Was erklärt den Unterschied?",
      "options": [
        "Stoffe können die offene Grenze passieren.",
        "Das Erhaltungsgesetz gilt nur für Feststoffe."
      ],
      "answers": [
        "Stoffe können die offene Grenze passieren."
      ],
      "hint": "Gase besitzen Masse.",
      "feedback": "Die Systemgrenze erklärt die gemessene Differenz."
    },
    "repair": {
      "type": "number",
      "context": "virtuelle-stoffbilanz",
      "prompt": "In einem geschlossenen Modell reagieren 18 g und 7 g vollständig. Welche Gesamtmasse besitzen die Produkte in g?",
      "answers": [
        "25"
      ],
      "hint": "Addiere beide Ausgangsmassen.",
      "feedback": "18+7=25."
    },
    "transfer": {
      "type": "number",
      "context": "gasbilanz",
      "prompt": "Ein geschlossenes Modell enthält 60 g Produkte, davon 14 g Gas. Wie viel Masse besitzen die übrigen Produkte in g?",
      "answers": [
        "46"
      ],
      "hint": "Ziehe die Gasmasse ab.",
      "feedback": "60−14=46."
    }
  },
  {
    "id": "dna-chromosome-level",
    "node": "s21-n1",
    "category": "concept",
    "title": "DNA und Chromosom als unterschiedliche Organisationsebenen verstehen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s21-n1-i1",
        "answers": [
          "Lipide"
        ],
        "type": "choice"
      }
    ],
    "explanation": "DNA trägt die Erbinformation in ihrer Basensequenz; Chromosomen organisieren DNA mit Proteinen.",
    "alternative": "Unterscheide Informationsträger, Verpackung und andere Zellbestandteile.",
    "example": "Eine DNA-Sequenz kann ein Gen enthalten; dieselbe DNA ist Teil eines Chromosoms.",
    "counterexample": "Membranlipide sind wichtige Zellbestandteile, aber nicht der gewöhnliche Träger der chromosomalen Erbinformation.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "zellmodell",
      "prompt": "Welcher Bestandteil eines menschlichen Chromosoms enthält die genetisch codierte Basenfolge?",
      "options": [
        "Membranlipide",
        "DNA"
      ],
      "answers": [
        "DNA"
      ],
      "hint": "Gesucht ist die Molekülkette mit Basen.",
      "feedback": "Die Basensequenz der DNA trägt die Information.",
      "signals": [
        "Membranlipide"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "organisation",
      "prompt": "Was beschreibt ein Chromosom am besten?",
      "options": [
        "Ein einzelnes Fettmolekül.",
        "Organisierte DNA mit zugehörigen Proteinen."
      ],
      "answers": [
        "Organisierte DNA mit zugehörigen Proteinen."
      ],
      "hint": "Denke an das Verpacken des Genoms.",
      "feedback": "Chromosomen sind organisierte DNA-Protein-Strukturen."
    },
    "repair": {
      "type": "free",
      "context": "sequenzmodell",
      "prompt": "Welche Molekülklasse enthält im Zellkern die Erbinformation als Folge von Basen?",
      "answers": [
        "DNA",
        "Desoxyribonukleinsäure"
      ],
      "wrong": [
        "Protein",
        "Lipid",
        "Wasser"
      ],
      "hint": "Die Abkürzung beginnt mit D.",
      "feedback": "DNA ist der Informationsträger."
    },
    "transfer": {
      "type": "free",
      "context": "chromosomenbild",
      "prompt": "Wie heißt die aus DNA und assoziierten Proteinen aufgebaute organisatorische Einheit des Zellgenoms?",
      "answers": [
        "Chromosom",
        "Chromosomen"
      ],
      "wrong": [
        "Membran",
        "Ribosom"
      ],
      "hint": "Sie wird bei der Zellteilung sichtbar kondensiert.",
      "feedback": "Es handelt sich um ein Chromosom."
    }
  },
  {
    "id": "bacteria-no-nuclear-membrane",
    "node": "s28-t1-grundlagen",
    "category": "concept",
    "title": "DNA-Besitz und Zellkern unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s28-t1-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bakterien besitzen genetische Information, aber keinen membranumhüllten Zellkern.",
    "alternative": "Die entscheidende Grenze ist die Kernmembran, nicht die bloße Anwesenheit von DNA.",
    "example": "Ein Bakterium enthält DNA in einer Nukleoidregion.",
    "counterexample": "Eine menschliche Zelle kann DNA in einem membranumschlossenen Zellkern besitzen; das ist nicht der Aufbau eines Bakteriums.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "mikroskopmodell",
      "prompt": "Eine Zelle hat DNA, aber keine Kernmembran. Welche Einordnung ist mit diesem Merkmal vereinbar?",
      "options": [
        "Zwingend eine Zelle mit echtem Zellkern",
        "Prokaryotische Zelle"
      ],
      "answers": [
        "Prokaryotische Zelle"
      ],
      "hint": "DNA allein definiert keinen Zellkern.",
      "feedback": "Prokaryoten haben keinen membranumhüllten Zellkern.",
      "signals": [
        "Zwingend eine Zelle mit echtem Zellkern"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "zellvergleich",
      "prompt": "Was besitzen sowohl typische Bakterien als auch typische Pflanzenzellen?",
      "options": [
        "Genetisches Material.",
        "Einen membranumhüllten Zellkern."
      ],
      "answers": [
        "Genetisches Material."
      ],
      "hint": "Betrachte Gemeinsamkeit und Unterschied.",
      "feedback": "Beide haben DNA; nur die Pflanzenzelle hat einen echten Zellkern."
    },
    "repair": {
      "type": "free",
      "context": "bakterienschema",
      "prompt": "Wie heißt die Zellregion, in der die bakterielle chromosomale DNA ohne Kernmembran organisiert ist?",
      "answers": [
        "Nukleoid",
        "Nucleoid",
        "Kernäquivalent"
      ],
      "wrong": [
        "Zellkern",
        "Mitochondrium"
      ],
      "hint": "Kein echter Zellkern.",
      "feedback": "Die Region heißt Nukleoid."
    },
    "transfer": {
      "type": "free",
      "context": "vergleichszellen",
      "prompt": "Welche Struktur grenzt einen echten Zellkern vom Zellplasma ab und fehlt typischerweise bei Bakterien?",
      "answers": [
        "Kernmembran",
        "Kernhülle"
      ],
      "wrong": [
        "Zellmembran",
        "Zellwand"
      ],
      "hint": "Gesucht ist die Hülle des Kerns.",
      "feedback": "Die Kernhülle ist das Unterscheidungsmerkmal."
    }
  },
  {
    "id": "pollination-fertilization-sequence",
    "node": "s29-t4-grundlagen",
    "category": "sequence",
    "title": "Bestäubung und Befruchtung getrennt einordnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s29-t4-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bestäubung bezeichnet die Übertragung von Pollen; Befruchtung bezeichnet die spätere Verschmelzung von Keimzellen.",
    "alternative": "Ordne Transport und Zellverschmelzung als getrennte Schritte.",
    "example": "Pollen erreicht die Narbe einer Blüte. Das ist zunächst Bestäubung.",
    "counterexample": "Unverträglicher Pollen kann auf der Narbe landen, ohne dass eine Befruchtung folgt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "blütenschema",
      "prompt": "Pollen landet auf einer Narbe, aber Keimzellen sind noch nicht verschmolzen. Welcher Schritt ist erfolgt?",
      "options": [
        "Bestäubung",
        "Befruchtung"
      ],
      "answers": [
        "Bestäubung"
      ],
      "hint": "Es wurde Pollen übertragen.",
      "feedback": "Bestäubung geht der möglichen Befruchtung voraus.",
      "signals": [
        "Befruchtung"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "keimzellmodell",
      "prompt": "Welche Beobachtung belegt Befruchtung statt bloßer Bestäubung?",
      "options": [
        "Pollen an der Narbe.",
        "Verschmelzung der Keimzellen."
      ],
      "answers": [
        "Verschmelzung der Keimzellen."
      ],
      "hint": "Transport ist nicht Verschmelzung.",
      "feedback": "Die Keimzellverschmelzung ist entscheidend."
    },
    "repair": {
      "type": "free",
      "context": "pflanzenmodell",
      "prompt": "Wie nennt man das Übertragen von Pollen auf die Narbe?",
      "answers": [
        "Bestäubung",
        "Pollination"
      ],
      "wrong": [
        "Befruchtung",
        "Keimung"
      ],
      "hint": "Gesucht ist der Transportschritt.",
      "feedback": "Das ist Bestäubung."
    },
    "transfer": {
      "type": "free",
      "context": "obstgartenmodell",
      "prompt": "Pollen wurde übertragen, aber es kommt zu keiner Keimzellverschmelzung. Welcher Schritt ist ausgeblieben?",
      "answers": [
        "Befruchtung",
        "Fertilisation"
      ],
      "wrong": [
        "Bestäubung"
      ],
      "hint": "Der Transport hat bereits stattgefunden.",
      "feedback": "Befruchtung ist ausgeblieben."
    }
  },
  {
    "id": "pure-function-hidden-state",
    "node": "s32-t5-grundlagen",
    "category": "concept",
    "title": "Reine Funktionen von verstecktem Zustand unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s32-t5-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine reine Funktion liefert für gleiche Eingaben gleiche Ausgaben und hat keine beobachtbaren Seiteneffekte.",
    "alternative": "Prüfe deterministische Rückgabe und äußere Zustandsänderung getrennt.",
    "example": "f(x)=x+1 hängt nur von x ab.",
    "counterexample": "Eine Funktion, die eine globale Variable hochzählt, verändert äußeren Zustand, auch wenn sie immer 0 zurückgibt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "programmspur",
      "prompt": "Welche Funktion ist ohne weitere Abhängigkeiten rein?",
      "options": [
        "f(x) = x * x",
        "f(x) = x + aktuelle Uhrzeit"
      ],
      "answers": [
        "f(x) = x * x"
      ],
      "hint": "Was passiert bei derselben Eingabe zu zwei Zeiten?",
      "feedback": "Das Quadrat hängt ausschließlich von x ab.",
      "signals": [
        "f(x) = x + aktuelle Uhrzeit"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "seiteneffekt",
      "prompt": "Eine Funktion gibt stets 7 zurück, verändert aber eine globale Liste. Ist sie rein?",
      "options": [
        "Nein, sie hat einen Seiteneffekt.",
        "Ja, die Rückgabe bleibt gleich."
      ],
      "answers": [
        "Nein, sie hat einen Seiteneffekt."
      ],
      "hint": "Prüfe neben dem Rückgabewert auch die Umgebung.",
      "feedback": "Seiteneffekte widersprechen Reinheit."
    },
    "repair": {
      "type": "free",
      "context": "codebegriff",
      "prompt": "Wie heißt eine Funktion, die ausschließlich von ihren Eingaben abhängt und keinen äußeren Zustand verändert?",
      "answers": [
        "reine Funktion",
        "pure function"
      ],
      "wrong": [
        "Zufallsfunktion",
        "Seiteneffekt"
      ],
      "hint": "Gesucht ist der Begriff aus funktionaler Programmierung.",
      "feedback": "Eine reine Funktion erfüllt beide Bedingungen."
    },
    "transfer": {
      "type": "free",
      "context": "datenpipeline",
      "prompt": "Eine Umwandlung speichert zusätzlich in eine globale Liste. Welcher Eigenschaftsverstoß verhindert Reinheit?",
      "answers": [
        "Seiteneffekt",
        "Seiteneffekte",
        "side effect",
        "Mutation des äußeren Zustands"
      ],
      "wrong": [
        "Rekursion",
        "Schleife"
      ],
      "hint": "Die Liste liegt außerhalb der Funktion.",
      "feedback": "Die Änderung ist ein Seiteneffekt."
    }
  },
  {
    "id": "encoding-not-encryption",
    "node": "s37-t1-grundlagen",
    "category": "concept",
    "title": "Kodierung und Verschlüsselung fachlich trennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s37-t1-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Kodierung ändert die Darstellungsform von Daten; Verschlüsselung zielt auf Vertraulichkeit unter Verwendung kryptografischer Schlüssel.",
    "alternative": "Frage, ob die Rückwandlung ohne geheimen Schlüssel vorgesehen ist.",
    "example": "Eine öffentlich definierte Textkodierung kann für Datenübertragung nützlich sein.",
    "counterexample": "Eine andere Darstellung allein schützt den Inhalt nicht vor Unbefugten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "dateiformat",
      "prompt": "Ein Text wird nach einer öffentlich bekannten Regel in andere Zeichen umgewandelt. Es gibt keinen Schlüssel. Was folgt?",
      "options": [
        "Die Darstellung ist geändert, Vertraulichkeit ist nicht belegt.",
        "Der Text ist damit sicher verschlüsselt."
      ],
      "answers": [
        "Die Darstellung ist geändert, Vertraulichkeit ist nicht belegt."
      ],
      "hint": "Öffentliche Rückwandlungsregel oder geheimer Schlüssel?",
      "feedback": "Kodierung allein bietet keinen kryptografischen Schutz.",
      "signals": [
        "Der Text ist damit sicher verschlüsselt."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "schutzbedarf",
      "prompt": "Welcher Zweck unterscheidet Verschlüsselung von bloßer Kodierung?",
      "options": [
        "Vertraulichkeit gegenüber Unbefugten.",
        "Eine beliebige Änderung der Zeichenzahl."
      ],
      "answers": [
        "Vertraulichkeit gegenüber Unbefugten."
      ],
      "hint": "Betrachte das Schutzziel.",
      "feedback": "Vertraulichkeit ist das zentrale Ziel."
    },
    "repair": {
      "type": "free",
      "context": "übertragungsformat",
      "prompt": "Eine Umwandlung dient nur der kompatiblen Darstellung in einem anderen Zeichensatz. Wie nennt man sie?",
      "answers": [
        "Kodierung",
        "Codierung",
        "Encoding"
      ],
      "wrong": [
        "Verschlüsselung",
        "Authentifizierung"
      ],
      "hint": "Es ist kein Geheimnis nötig.",
      "feedback": "Kodierung ändert die Darstellung."
    },
    "transfer": {
      "type": "free",
      "context": "schutzkonzept",
      "prompt": "Wie heißt das kryptografische Schutzziel, dass nur berechtigte Personen Inhalte lesen können?",
      "answers": [
        "Vertraulichkeit",
        "confidentiality"
      ],
      "wrong": [
        "Verfügbarkeit",
        "Kompression"
      ],
      "hint": "Es geht darum, wer den Inhalt lesen darf.",
      "feedback": "Das Schutzziel ist Vertraulichkeit."
    }
  },
  {
    "id": "acceptance-measurable",
    "node": "s39-t1-grundlagen",
    "category": "concept",
    "title": "Unbestimmte Qualitätswünsche operationalisieren",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s39-t1-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein Akzeptanzkriterium beschreibt einen beobachtbaren Test mit definiertem Ergebnis.",
    "alternative": "Ergänze Ausgangslage, Aktion und messbare Erwartung.",
    "example": "Bei einer Liste mit 100 Einträgen zeigt ein Klick auf Sortieren alle Einträge alphabetisch.",
    "counterexample": "Die Liste soll angenehm und schnell sein ist ohne Messbedingungen nicht prüfbar.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "produktanforderung",
      "prompt": "Welche Anforderung ist direkt prüfbar?",
      "options": [
        "Beim Export einer leeren Liste entsteht eine gültige Datei mit null Einträgen.",
        "Der Export soll sich gut anfühlen."
      ],
      "answers": [
        "Beim Export einer leeren Liste entsteht eine gültige Datei mit null Einträgen."
      ],
      "hint": "Was lässt sich reproduzierbar beobachten?",
      "feedback": "Die erste Aussage enthält eine überprüfbare Erwartung.",
      "signals": [
        "Der Export soll sich gut anfühlen."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "testdesign",
      "prompt": "Was fehlt bei der Forderung Die Suche ist schnell?",
      "options": [
        "Eine neue Farbe.",
        "Messbedingungen und ein Grenzwert."
      ],
      "answers": [
        "Messbedingungen und ein Grenzwert."
      ],
      "hint": "Schnelligkeit hängt von Daten und Umgebung ab.",
      "feedback": "Ein reproduzierbarer Test braucht Bedingungen und Grenze."
    },
    "repair": {
      "type": "free",
      "context": "softwaretest",
      "prompt": "Wie nennt man eine überprüfbare Bedingung, bei deren Erfüllung eine Produktanforderung als erfüllt gilt?",
      "answers": [
        "Akzeptanzkriterium",
        "Abnahmekriterium"
      ],
      "wrong": [
        "Commit",
        "Refactoring"
      ],
      "hint": "Der Begriff gehört zur Abnahme.",
      "feedback": "Das ist ein Akzeptanzkriterium."
    },
    "transfer": {
      "type": "free",
      "context": "webapp",
      "prompt": "Eine Ladezeit wird nur als kurz bezeichnet. Welche messbare Einheit kann einen konkreten Zeitgrenzwert ausdrücken?",
      "answers": [
        "Sekunden",
        "Millisekunden",
        "s",
        "ms"
      ],
      "wrong": [
        "Pixel",
        "Prozent"
      ],
      "hint": "Gesucht ist eine Zeiteinheit.",
      "feedback": "Sekunden oder Millisekunden machen den Grenzwert messbar."
    }
  },
  {
    "id": "actuator-sensor-direction",
    "node": "s40-t2-grundlagen",
    "category": "concept",
    "title": "Sensor und Aktor nach Signalrichtung unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s40-t2-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Sensoren liefern Messsignale; Aktoren setzen Steuersignale in physische Wirkungen um.",
    "alternative": "Verfolge die Richtung des Informations- und Wirkungspfads.",
    "example": "Ein Temperatursensor misst, ein Motor bewegt.",
    "counterexample": "Ein Motor ist nicht schon deshalb ein Sensor, weil er elektrischen Strom benötigt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "robotermodell",
      "prompt": "Ein Bauteil erhält ein Steuersignal und öffnet eine Klappe. Welche Rolle hat es?",
      "options": [
        "Sensor",
        "Aktor"
      ],
      "answers": [
        "Aktor"
      ],
      "hint": "Es wirkt auf die Umgebung.",
      "feedback": "Ein Aktor setzt Steuersignale in Bewegung um.",
      "signals": [
        "Sensor"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "regelkreis",
      "prompt": "Ein Bauteil meldet die aktuelle Helligkeit an eine Steuerung. Was ist es?",
      "options": [
        "Sensor",
        "Aktor"
      ],
      "answers": [
        "Sensor"
      ],
      "hint": "Es misst statt zu handeln.",
      "feedback": "Der Sensor liefert das Messsignal."
    },
    "repair": {
      "type": "free",
      "context": "virtueller-roboter",
      "prompt": "Wie nennt man ein Stellglied, das eine Steueranweisung in eine mechanische Bewegung umsetzt?",
      "answers": [
        "Aktor",
        "Aktuator",
        "Stellglied"
      ],
      "wrong": [
        "Sensor",
        "Messfühler"
      ],
      "hint": "Es bewirkt eine Handlung.",
      "feedback": "Ein Aktor wirkt auf die Umgebung."
    },
    "transfer": {
      "type": "free",
      "context": "heizungsmodell",
      "prompt": "Ein Fühler meldet einen Temperaturwert an eine Steuerung. Welche Komponentenrolle erfüllt er?",
      "answers": [
        "Sensor",
        "Temperatursensor",
        "Messfühler"
      ],
      "wrong": [
        "Aktor",
        "Motor"
      ],
      "hint": "Er liefert einen Messwert.",
      "feedback": "Es ist ein Sensor."
    }
  },
  {
    "id": "vm-container-boundary",
    "node": "s42-t1-grundlagen",
    "category": "concept",
    "title": "Virtuelle Maschine und Container unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s42-t1-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine virtuelle Maschine virtualisiert eine Rechnerumgebung und kann ein eigenes Gastbetriebssystem ausführen; Container teilen typischerweise den Host-Kernel.",
    "alternative": "Vergleiche insbesondere, wo der Betriebssystemkernel läuft.",
    "example": "Eine VM kann ein anderes Gastbetriebssystem als der Host nutzen.",
    "counterexample": "Ein gewöhnlicher Container ist nicht zwingend eine vollständige VM mit eigenem Kernel.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "laufzeitmodell",
      "prompt": "Welche Umgebung kann ein eigenes Gastbetriebssystem mit eigenem Kernel bereitstellen?",
      "options": [
        "Virtuelle Maschine",
        "Gewöhnlicher Prozesscontainer auf gemeinsamem Kernel"
      ],
      "answers": [
        "Virtuelle Maschine"
      ],
      "hint": "Denke an die virtualisierte Rechnerumgebung.",
      "feedback": "Die VM kann ein separates Gastbetriebssystem betreiben.",
      "signals": [
        "Gewöhnlicher Prozesscontainer auf gemeinsamem Kernel"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "isolation",
      "prompt": "Teilen gewöhnliche Container typischerweise den Kernel des Hosts?",
      "options": [
        "Ja",
        "Nein, jeder benötigt zwingend einen eigenen Kernel."
      ],
      "answers": [
        "Ja"
      ],
      "hint": "Container virtualisieren nicht zwingend die gesamte Hardware.",
      "feedback": "Der Host-Kernel wird typischerweise gemeinsam genutzt."
    },
    "repair": {
      "type": "free",
      "context": "servermodell",
      "prompt": "Wie heißt das virtualisierte Rechnersystem, in dem ein eigenes Gastbetriebssystem laufen kann?",
      "answers": [
        "virtuelle Maschine",
        "VM",
        "virtual machine"
      ],
      "wrong": [
        "Container",
        "Dateisystem"
      ],
      "hint": "Gesucht ist die Rechnerumgebung.",
      "feedback": "Das ist eine virtuelle Maschine."
    },
    "transfer": {
      "type": "free",
      "context": "bereitstellung",
      "prompt": "Welche zentrale Betriebssystemkomponente teilen gewöhnliche Container typischerweise mit dem Host?",
      "answers": [
        "Kernel",
        "Betriebssystemkernel",
        "Betriebssystemkern"
      ],
      "wrong": [
        "Monitor",
        "Netzwerkkabel"
      ],
      "hint": "Es geht um den Kern des Betriebssystems.",
      "feedback": "Der Kernel wird typischerweise geteilt."
    }
  },
  {
    "id": "continuous-limit-value",
    "node": "s14-t5-grundlagen",
    "category": "concept",
    "title": "Stetigkeit als Übereinstimmung von Grenzwert und Funktionswert prüfen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s14-t5-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Stetigkeit an einer Stelle bedeutet, dass der Grenzwert existiert und mit dem Funktionswert übereinstimmt.",
    "alternative": "Prüfe linksseitigen Grenzwert, rechtsseitigen Grenzwert und den tatsächlichen Wert.",
    "example": "x² ist bei 0 stetig, weil beide Grenzwerte und f(0) gleich 0 sind.",
    "counterexample": "Eine Funktion mit Grenzwert 2 und f(0)=5 ist bei 0 nicht stetig.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "graphvergleich",
      "prompt": "Grenzwert an x=1 ist 4, f(1)=4. Welche Aussage passt?",
      "options": [
        "Die Funktion ist dort wegen des Grenzwerts unstetig.",
        "Die Funktion ist dort stetig."
      ],
      "answers": [
        "Die Funktion ist dort stetig."
      ],
      "hint": "Vergleiche den Grenzwert mit dem Funktionswert.",
      "feedback": "Beide stimmen überein.",
      "signals": [
        "Die Funktion ist dort wegen des Grenzwerts unstetig."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "loch",
      "prompt": "Links und rechts nähert sich f(x) bei 2 dem Wert 6, aber f(2)=0. Was gilt?",
      "options": [
        "Nicht stetig an x=2.",
        "Stetig, weil der Grenzwert existiert."
      ],
      "answers": [
        "Nicht stetig an x=2."
      ],
      "hint": "Der Funktionswert gehört zur Definition.",
      "feedback": "Grenzwert und Funktionswert unterscheiden sich."
    },
    "repair": {
      "type": "number",
      "context": "polynom",
      "prompt": "Welchen Wert hat der Grenzwert von x²+1 für x gegen 3?",
      "answers": [
        "10"
      ],
      "hint": "Polynome sind stetig.",
      "feedback": "3²+1=10."
    },
    "transfer": {
      "type": "number",
      "context": "fortsetzung",
      "prompt": "Für x ungleich 0 gilt f(x)=x+7. Welchen Wert muss f(0) haben, damit f bei 0 stetig ist?",
      "answers": [
        "7"
      ],
      "hint": "Setze den Grenzwert bei 0 ein.",
      "feedback": "Der Grenzwert beträgt 7."
    }
  },
  {
    "id": "vector-space-zero",
    "node": "s15-t3-grundlagen",
    "category": "rule",
    "title": "Nullvektor als notwendiges Element erkennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s15-t3-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Jeder Vektorraum enthält den Nullvektor; insbesondere ist die Multiplikation eines Vektors mit dem Skalar 0 wieder im Raum.",
    "alternative": "Teste, ob die betrachtete Menge unter den Vektorraumoperationen abgeschlossen ist.",
    "example": "Eine Gerade durch den Ursprung kann ein Untervektorraum von R² sein.",
    "counterexample": "Die Gerade y=1 enthält den Nullvektor nicht und ist kein Untervektorraum.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "mengenvergleich",
      "prompt": "Welche Menge kann ein Untervektorraum von R² sein?",
      "options": [
        "Alle Vektoren (x,1).",
        "Alle Vektoren (x,0)."
      ],
      "answers": [
        "Alle Vektoren (x,0)."
      ],
      "hint": "Welche Menge enthält (0,0)?",
      "feedback": "Die erste Menge enthält den Nullvektor und ist abgeschlossen.",
      "signals": [
        "Alle Vektoren (x,1)."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "skalierung",
      "prompt": "Ein Raum enthält v. Was muss er wegen Skalarmultiplikation auch enthalten?",
      "options": [
        "Nur 1·v",
        "0·v"
      ],
      "answers": [
        "0·v"
      ],
      "hint": "Der Skalar 0 ist zulässig.",
      "feedback": "0·v ist der Nullvektor."
    },
    "repair": {
      "type": "free",
      "context": "ursprung",
      "prompt": "Wie heißt das neutrale Element der Vektoraddition?",
      "answers": [
        "Nullvektor",
        "zero vector"
      ],
      "wrong": [
        "Einheitsvektor",
        "Skalar"
      ],
      "hint": "Es verändert einen Vektor beim Addieren nicht.",
      "feedback": "Der Nullvektor ist neutral."
    },
    "transfer": {
      "type": "number",
      "context": "raumprüfung",
      "prompt": "Eine Kandidatenmenge in R² enthält (x,3) für beliebiges x. Wie groß ist die zweite Koordinate von 0·(2,3)?",
      "answers": [
        "0"
      ],
      "hint": "Multipliziere jede Koordinate mit 0.",
      "feedback": "Die Null gehört nicht zur vorgeschriebenen zweiten Koordinate 3."
    }
  },
  {
    "id": "spectral-lines-not-color-only",
    "node": "s22-t5-grundlagen",
    "category": "concept",
    "title": "Spektrallinien als charakteristische Muster auswerten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s22-t5-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Atome und Ionen besitzen charakteristische Übergänge und damit typische Spektrallinienmuster.",
    "alternative": "Vergleiche mehrere gemessene Linien mit Referenzmustern, statt nur die Gesamtfarbe zu betrachten.",
    "example": "Passende Wellenlängen können auf ein vorhandenes Element hinweisen.",
    "counterexample": "Eine einzelne ähnliche Farbe allein ist kein sicherer Elementnachweis.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "sternmodell",
      "prompt": "Welche Beobachtung eignet sich besser zur Elementzuordnung?",
      "options": [
        "Nur die grobe Farbe des Sternbildes.",
        "Mehrere passende charakteristische Linien."
      ],
      "answers": [
        "Mehrere passende charakteristische Linien."
      ],
      "hint": "Die Linienpositionen enthalten spezifischere Information.",
      "feedback": "Ein Linienmuster liefert mehr Anhaltspunkte.",
      "signals": [
        "Nur die grobe Farbe des Sternbildes."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "messvergleich",
      "prompt": "Eine Linie passt zu zwei möglichen Stoffen. Was ist sinnvoll?",
      "options": [
        "Weitere Linien und Messunsicherheit prüfen.",
        "Sofort einen Stoff sicher behaupten."
      ],
      "answers": [
        "Weitere Linien und Messunsicherheit prüfen."
      ],
      "hint": "Ein einzelner Treffer ist nicht eindeutig.",
      "feedback": "Zusätzliche unabhängige Linien können unterscheiden."
    },
    "repair": {
      "type": "free",
      "context": "optikmodell",
      "prompt": "Wie nennt man eine schmale charakteristische Struktur bei einer bestimmten Wellenlänge im Spektrum?",
      "answers": [
        "Spektrallinie",
        "Spektrallinien",
        "Absorptionslinie",
        "Emissionslinie"
      ],
      "wrong": [
        "Schatten",
        "Brennweite"
      ],
      "hint": "Der Begriff enthält Spektrum.",
      "feedback": "Eine Spektrallinie beschreibt eine charakteristische Wellenlänge."
    },
    "transfer": {
      "type": "free",
      "context": "astronomie",
      "prompt": "Welche Messdarstellung zerlegt Licht nach Wellenlängen und ermöglicht den Vergleich von Linienmustern?",
      "answers": [
        "Spektrum",
        "Lichtspektrum"
      ],
      "wrong": [
        "Karte",
        "Temperaturkurve"
      ],
      "hint": "Sie zeigt die Intensität abhängig von der Wellenlänge.",
      "feedback": "Das Spektrum enthält die Linien."
    }
  },
  {
    "id": "precipitation-phase",
    "node": "s24-t5-grundlagen",
    "category": "concept",
    "title": "Feste und flüssige Niederschlagsformen unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s24-t5-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Niederschlag umfasst Wasser, das aus der Atmosphäre auf die Erdoberfläche gelangt, in flüssiger oder fester Form.",
    "alternative": "Entscheidend ist der Fall aus der Atmosphäre, nicht ausschließlich die flüssige Phase.",
    "example": "Regen und Schnee sind beide Niederschlag.",
    "counterexample": "Tau bildet sich direkt an Oberflächen und ist nicht fallender Niederschlag.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "wettermeldung",
      "prompt": "Welche Beobachtung ist Niederschlag?",
      "options": [
        "Schneeflocken fallen aus Wolken.",
        "Tau bildet sich direkt auf einer Wiese."
      ],
      "answers": [
        "Schneeflocken fallen aus Wolken."
      ],
      "hint": "Fällt Wasser aus der Atmosphäre herab?",
      "feedback": "Fallende Schneeflocken zählen als Niederschlag.",
      "signals": [
        "Tau bildet sich direkt auf einer Wiese."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "phasenvergleich",
      "prompt": "Welche Aussage ist richtig?",
      "options": [
        "Hagel ist eine feste Niederschlagsform.",
        "Niederschlag ist immer flüssig."
      ],
      "answers": [
        "Hagel ist eine feste Niederschlagsform."
      ],
      "hint": "Berücksichtige den Aggregatzustand.",
      "feedback": "Auch festes Wasser kann fallen."
    },
    "repair": {
      "type": "free",
      "context": "wetterprotokoll",
      "prompt": "Wie nennt man gefrorene, in Wolken gebildete Kristalle, die als Flocken zur Erde fallen?",
      "answers": [
        "Schnee",
        "Schneeflocken"
      ],
      "wrong": [
        "Tau",
        "Nebel"
      ],
      "hint": "Gesucht ist die feste Form in Flocken.",
      "feedback": "Schnee ist Niederschlag."
    },
    "transfer": {
      "type": "free",
      "context": "klimastatistik",
      "prompt": "Welcher Oberbegriff umfasst Regen, Schnee und Hagel, wenn sie aus Wolken fallen?",
      "answers": [
        "Niederschlag",
        "Niederschläge"
      ],
      "wrong": [
        "Verdunstung",
        "Luftdruck"
      ],
      "hint": "Es ist ein Sammelbegriff für fallendes Wasser.",
      "feedback": "Alle sind Niederschlagsformen."
    }
  },
  {
    "id": "climate-ocean-coupling",
    "node": "s25-t1-grundlagen",
    "category": "model",
    "title": "Ozean und Atmosphäre als gekoppeltes Klimasystem verstehen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s25-t1-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Das Klimasystem umfasst gekoppelte Komponenten, darunter Ozean und Atmosphäre, die Energie und Stoffe austauschen.",
    "alternative": "Zeichne den Wärmefluss zwischen Wasser und Luft und berücksichtige Speicherung.",
    "example": "Ein Ozean kann Wärme aufnehmen und zeitlich verzögert an die Atmosphäre abgeben.",
    "counterexample": "Ein Modell, das nur die Lufttemperatur betrachtet, lässt wichtige Speicher und Rückkopplungen aus.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "wärmespeicher",
      "prompt": "Welche Komponente kann große Wärmemengen aufnehmen und über längere Zeiten speichern?",
      "options": [
        "Ozean",
        "Nur die unmittelbare bodennahe Luft"
      ],
      "answers": [
        "Ozean"
      ],
      "hint": "Wasser besitzt eine große Wärmekapazität.",
      "feedback": "Der Ozean ist ein bedeutender Wärmespeicher.",
      "signals": [
        "Nur die unmittelbare bodennahe Luft"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "kopplung",
      "prompt": "Was geschieht, wenn Ozean und Atmosphäre Wärme austauschen?",
      "options": [
        "Beide Komponenten können beeinflusst werden.",
        "Nur eine Komponente gehört zum Klimasystem."
      ],
      "answers": [
        "Beide Komponenten können beeinflusst werden."
      ],
      "hint": "Ein Austausch verbindet zwei Systeme.",
      "feedback": "Die Komponenten sind gekoppelt."
    },
    "repair": {
      "type": "free",
      "context": "modellgrenze",
      "prompt": "Welcher große Wasserspeicher fehlt in einem Klimamodell, das ausschließlich die Atmosphäre berücksichtigt?",
      "answers": [
        "Ozean",
        "Ozeane",
        "Meer",
        "Meere"
      ],
      "wrong": [
        "Wolke",
        "Wind"
      ],
      "hint": "Gesucht ist eine globale Klimakomponente.",
      "feedback": "Ozeane speichern und transportieren Wärme."
    },
    "transfer": {
      "type": "free",
      "context": "wärmeaustausch",
      "prompt": "Wie nennt man die gegenseitige Verbindung zweier Klimakomponenten durch Energie- oder Stoffaustausch?",
      "answers": [
        "Kopplung",
        "Wechselwirkung",
        "Interaktion"
      ],
      "wrong": [
        "Isolation",
        "Unabhängigkeit"
      ],
      "hint": "Die Teile wirken aufeinander.",
      "feedback": "Es handelt sich um Kopplung."
    }
  },
  {
    "id": "memory-hippocampus-not-all-storage",
    "node": "s26-t3-grundlagen",
    "category": "generalization",
    "title": "Gedächtnisbildung von einem einzigen Speicherort unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s26-t3-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Der Hippocampus ist insbesondere für die Bildung vieler neuer deklarativer Erinnerungen wichtig; Gedächtnis beruht auf verteilten Systemen.",
    "alternative": "Unterscheide den Aufbau neuer Erinnerungen von sämtlichen langfristigen Wissensrepräsentationen.",
    "example": "Beim Lernen neuer Fakten wirken Hippocampus und weitere Hirnregionen zusammen.",
    "counterexample": "Es ist nicht korrekt, jedes Wissen als Datei ausschließlich im Hippocampus zu verorten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "lernmodell",
      "prompt": "Welche Aussage beschreibt die Rolle des Hippocampus angemessen?",
      "options": [
        "Er ist an der Bildung vieler neuer Erinnerungen beteiligt.",
        "Er ist der einzige Speicher sämtlicher Erinnerungen."
      ],
      "answers": [
        "Er ist an der Bildung vieler neuer Erinnerungen beteiligt."
      ],
      "hint": "Vermeide einen einzigen Speicherort als Erklärung.",
      "feedback": "Mehrere Hirnregionen wirken zusammen.",
      "signals": [
        "Er ist der einzige Speicher sämtlicher Erinnerungen."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "systemvergleich",
      "prompt": "Gehören Gedächtnisfunktionen ausschließlich zu einer Hirnstruktur?",
      "options": [
        "Ja, alles liegt nur in einer Struktur.",
        "Nein, mehrere Systeme tragen dazu bei."
      ],
      "answers": [
        "Nein, mehrere Systeme tragen dazu bei."
      ],
      "hint": "Faktenwissen und Fertigkeiten sind nicht identisch.",
      "feedback": "Gedächtnisfunktionen sind verteilt."
    },
    "repair": {
      "type": "free",
      "context": "wissensaufbau",
      "prompt": "Welche Hirnstruktur ist besonders an der Bildung neuer deklarativer Erinnerungen beteiligt?",
      "answers": [
        "Hippocampus",
        "Hippokampus"
      ],
      "wrong": [
        "Kleinhirn allein",
        "Rückenmark"
      ],
      "hint": "Der Begriff bezeichnet eine Struktur im medialen Temporallappen.",
      "feedback": "Der Hippocampus ist daran beteiligt."
    },
    "transfer": {
      "type": "free",
      "context": "gedächtnismodell",
      "prompt": "Wie heißt das Festigen und Stabilisieren einer Erinnerung über die Zeit?",
      "answers": [
        "Konsolidierung",
        "Gedächtniskonsolidierung"
      ],
      "wrong": [
        "Wahrnehmung",
        "Reflex"
      ],
      "hint": "Es geht um die Stabilisierung nach dem Lernen.",
      "feedback": "Dies wird Konsolidierung genannt."
    }
  },
  {
    "id": "monosaccharide-building-block",
    "node": "s27-t3-grundlagen",
    "category": "concept",
    "title": "Einfachzucker und aus mehreren Einheiten aufgebaute Zucker unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s27-t3-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein Monosaccharid ist ein einzelner Zuckerbaustein; Disaccharide bestehen aus zwei verknüpften Einfachzuckern.",
    "alternative": "Zähle die miteinander verbundenen Zuckerbausteine.",
    "example": "Glucose ist ein Monosaccharid.",
    "counterexample": "Saccharose besteht aus Glucose und Fructose und ist kein Monosaccharid.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "molekülmodell",
      "prompt": "Welches der beiden ist ein einzelner Zuckerbaustein?",
      "options": [
        "Saccharose",
        "Glucose"
      ],
      "answers": [
        "Glucose"
      ],
      "hint": "Saccharose enthält zwei Bausteine.",
      "feedback": "Glucose ist ein Monosaccharid.",
      "signals": [
        "Saccharose"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "strukturvergleich",
      "prompt": "Wie viele Monosaccharideinheiten enthält ein Disaccharid?",
      "options": [
        "Eine",
        "Zwei"
      ],
      "answers": [
        "Zwei"
      ],
      "hint": "Di bedeutet zwei.",
      "feedback": "Zwei Zuckerbausteine sind verbunden."
    },
    "repair": {
      "type": "number",
      "context": "zuckermodell",
      "prompt": "Drei Saccharosemoleküle bestehen insgesamt aus wie vielen Monosaccharideinheiten?",
      "answers": [
        "6"
      ],
      "hint": "Jedes enthält zwei Einheiten.",
      "feedback": "3·2=6."
    },
    "transfer": {
      "type": "free",
      "context": "kohlenhydratvergleich",
      "prompt": "Wie heißt die Stoffklasse eines einzelnen Zuckerbausteins wie Fructose?",
      "answers": [
        "Monosaccharid",
        "Einfachzucker"
      ],
      "wrong": [
        "Disaccharid",
        "Polysaccharid"
      ],
      "hint": "Mono bedeutet eins.",
      "feedback": "Fructose ist ein Monosaccharid."
    }
  },
  {
    "id": "language-mediation-purpose",
    "node": "s1-t11-grundlagen",
    "category": "interpretation",
    "title": "Sprachmittlung am Informationsbedarf ausrichten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s1-t11-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Sprachmittlung überträgt relevante Inhalte adressaten- und situationsgerecht, nicht zwingend Wort für Wort.",
    "alternative": "Bestimme zuerst, welche Informationen die andere Person für ihre Aufgabe benötigt.",
    "example": "Bei einer Wegbeschreibung sind Ziel, Richtung und markante Orientierungspunkte wichtiger als Nebendetails.",
    "counterexample": "Eine wörtliche Übertragung kann unverständlich sein, obwohl jedes einzelne Wort berücksichtigt wurde.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "bahnhof",
      "prompt": "Eine Freundin benötigt Abfahrt und Gleis aus einer langen französischen Durchsage. Welche Strategie passt?",
      "options": [
        "Alle Nebensätze wörtlich übersetzen, auch wenn das Gleis unklar bleibt.",
        "Die benötigten Informationen verständlich auf Deutsch wiedergeben."
      ],
      "answers": [
        "Die benötigten Informationen verständlich auf Deutsch wiedergeben."
      ],
      "hint": "Was benötigt die Adressatin?",
      "feedback": "Sprachmittlung richtet sich nach dem Informationsbedarf.",
      "signals": [
        "Alle Nebensätze wörtlich übersetzen, auch wenn das Gleis unklar bleibt."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "museum",
      "prompt": "Ein französischer Aushang enthält Öffnungszeiten und Architekturgeschichte. Jemand fragt nur nach dem Eintrittsende. Was ist relevant?",
      "options": [
        "Zwingend den gesamten Aushang übersetzen.",
        "Die Eintrittszeit verständlich übermitteln."
      ],
      "answers": [
        "Die Eintrittszeit verständlich übermitteln."
      ],
      "hint": "Beachte die konkrete Frage.",
      "feedback": "Die Aufgabe bestimmt den relevanten Inhalt."
    },
    "repair": {
      "type": "free",
      "context": "sprachlernbegriff",
      "prompt": "Wie nennt man die bedarfsgerechte Übertragung relevanter Informationen zwischen Sprachen ohne Pflicht zur Wort-für-Wort-Übersetzung?",
      "answers": [
        "Sprachmittlung",
        "Mediation"
      ],
      "wrong": [
        "Diktat",
        "Konjugation"
      ],
      "hint": "Der GER verwendet auch den Begriff Mediation.",
      "feedback": "Es handelt sich um Sprachmittlung."
    },
    "transfer": {
      "type": "free",
      "context": "schulausflug",
      "prompt": "Ein Aushang sagt Dernière entrée à 16 h. Gesucht ist nur die Uhrzeit des letzten Einlasses. Gib sie im 24-Stunden-Format an.",
      "answers": [
        "16 Uhr",
        "16:00",
        "16 h",
        "16"
      ],
      "wrong": [
        "18 Uhr",
        "6 Uhr"
      ],
      "hint": "Dernière entrée bedeutet letzter Einlass.",
      "feedback": "Der letzte Einlass ist um 16 Uhr."
    }
  },
  {
    "id": "japanese-vowel-length",
    "node": "s8-t7-grundlagen",
    "category": "language",
    "title": "Vokallänge als bedeutungsunterscheidend erkennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s8-t7-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Im Japanischen kann die Dauer eines Vokals lexikalisch relevant sein.",
    "alternative": "Zähle Moren und behandle lange Vokale nicht nur als Betonung.",
    "example": "おばさん (obasan) und おばあさん (obaasan) unterscheiden sich unter anderem durch die Vokallänge.",
    "counterexample": "Das Verlängern eines Vokals ist daher nicht immer eine bloße Stilvariation.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "lautvergleich",
      "prompt": "Welche Aussage zu おばさん und おばあさん trifft zu?",
      "options": [
        "Die zusätzliche Mora kann die Wortbedeutung unterscheiden.",
        "Die Wörter unterscheiden sich grundsätzlich nie in der Bedeutung."
      ],
      "answers": [
        "Die zusätzliche Mora kann die Wortbedeutung unterscheiden."
      ],
      "hint": "Beachte das zusätzliche あ.",
      "feedback": "Die Länge kann lexikalisch relevant sein.",
      "signals": [
        "Die Wörter unterscheiden sich grundsätzlich nie in der Bedeutung."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "rhythmus",
      "prompt": "Wird ein langer Vokal im japanischen Morenrhythmus typischerweise als eine oder zwei Moren gezählt?",
      "options": [
        "Eine Mora",
        "Zwei Moren"
      ],
      "answers": [
        "Zwei Moren"
      ],
      "hint": "Die Dauer wird als zusätzliche rhythmische Einheit erfasst.",
      "feedback": "Ein langer Vokal umfasst typischerweise zwei Moren."
    },
    "repair": {
      "type": "number",
      "context": "silbenmodell",
      "prompt": "Wie viele Moren hat おばあさん (o-ba-a-sa-n)?",
      "answers": [
        "5"
      ],
      "hint": "Zähle auch das zusätzliche あ und ん.",
      "feedback": "o, ba, a, sa, n ergeben fünf Moren."
    },
    "transfer": {
      "type": "number",
      "context": "wortvergleich",
      "prompt": "Wie viele Moren hat おばさん (o-ba-sa-n)?",
      "answers": [
        "4"
      ],
      "hint": "Zähle jede angegebene rhythmische Einheit.",
      "feedback": "Vier Moren."
    }
  },
  {
    "id": "russian-stress-variable",
    "node": "s10-t6-grundlagen",
    "category": "language",
    "title": "Russischen Wortakzent als lexikalisch variabel erkennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s10-t6-grundlagen-i2",
        "answers": [
          "Ja"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Der russische Wortakzent ist nicht grundsätzlich auf eine feste Silbenposition beschränkt.",
    "alternative": "Lerne den Akzent zusammen mit dem Wort und beachte mögliche Verschiebungen in Wortformen.",
    "example": "молоко́ hat den Akzent auf der letzten Silbe.",
    "counterexample": "Ein automatisch auf die erste Silbe gesetzter Akzent wäre hier falsch.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "leseübung",
      "prompt": "Wo liegt der markierte Akzent in молоко́?",
      "options": [
        "Auf der ersten Silbe.",
        "Auf der letzten Silbe."
      ],
      "answers": [
        "Auf der letzten Silbe."
      ],
      "hint": "Das Akzentzeichen steht über dem letzten о.",
      "feedback": "Die letzte Silbe ist betont.",
      "signals": [
        "Auf der ersten Silbe."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "wortvergleich",
      "prompt": "Welche Strategie ist beim Erlernen russischer Wörter angemessen?",
      "options": [
        "Die Betonung des jeweiligen Wortes mitlernen.",
        "Immer die erste Silbe betonen."
      ],
      "answers": [
        "Die Betonung des jeweiligen Wortes mitlernen."
      ],
      "hint": "Es gibt keine allgemeine feste erste Silbe.",
      "feedback": "Akzentpositionen sind wortabhängig."
    },
    "repair": {
      "type": "number",
      "context": "akzentposition",
      "prompt": "In вода́ ist die zweite Silbe betont. Gib ihre Position als Zahl an.",
      "answers": [
        "2"
      ],
      "hint": "Lies во-да́.",
      "feedback": "Der Akzent steht auf Position 2."
    },
    "transfer": {
      "type": "number",
      "context": "lexikon",
      "prompt": "In ма́ма liegt die markierte Betonung auf welcher Silbe? Gib die Position an.",
      "answers": [
        "1"
      ],
      "hint": "Das erste а trägt den Akzent.",
      "feedback": "Die erste Silbe ist betont."
    }
  },
  {
    "id": "mandarin-tone-lexical",
    "node": "s7-t7-grundlagen",
    "category": "language",
    "title": "Mandarin-Töne nicht nur als Satzmelodie behandeln",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s7-t7-grundlagen-i2",
        "answers": [
          "Nein"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Im Standardmandarin können Tonverläufe bei derselben segmentalen Silbe unterschiedliche Wörter unterscheiden.",
    "alternative": "Lerne Silbe, Ton und Bedeutung gemeinsam.",
    "example": "mā und mǎ unterscheiden sich im Ton und können unterschiedliche Wörter bezeichnen.",
    "counterexample": "Der dritte Ton ist nicht einfach eine frei wählbare Betonung des ersten Tons.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "pinyin",
      "prompt": "Welche Eigenschaft unterscheidet mā und mǎ in der Pinyin-Schreibung?",
      "options": [
        "Der Anfangskonsonant.",
        "Der markierte lexikalische Ton."
      ],
      "answers": [
        "Der markierte lexikalische Ton."
      ],
      "hint": "Vergleiche die Tonzeichen über a.",
      "feedback": "Die Zeichen markieren unterschiedliche Töne.",
      "signals": [
        "Der Anfangskonsonant."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "hörmodell",
      "prompt": "Kann derselbe Anfangs- und Endlaut bei geändertem Ton ein anderes Wort ergeben?",
      "options": [
        "Ja, der Ton kann bedeutungsunterscheidend sein.",
        "Nein, der Ton dient nur der Lautstärke."
      ],
      "answers": [
        "Ja, der Ton kann bedeutungsunterscheidend sein."
      ],
      "hint": "Betrachte den lexikalischen Kontrast.",
      "feedback": "Tonverlauf und Wortbedeutung können zusammenhängen."
    },
    "repair": {
      "type": "number",
      "context": "tonzeichen",
      "prompt": "Welcher Standardton wird in mā durch den waagerechten Strich angezeigt? Gib die Tonnummer an.",
      "answers": [
        "1"
      ],
      "hint": "Der Strich kennzeichnet den hohen ebenen Ton.",
      "feedback": "Es ist der erste Ton."
    },
    "transfer": {
      "type": "number",
      "context": "tonlexikon",
      "prompt": "Welcher Standardton wird in mǎ durch das Häkchen über a angezeigt? Gib die Tonnummer an.",
      "answers": [
        "3"
      ],
      "hint": "Das Häkchen markiert den dritten Ton.",
      "feedback": "Es ist der dritte Ton."
    }
  },
  {
    "id": "english-past-perfect-reference",
    "node": "s2-evo07-past-perfect",
    "category": "language",
    "title": "Past perfect an einem vergangenen Bezugspunkt erkennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s2-evo07-past-perfect-q2",
        "answers": [
          "have"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Das Past perfect wird mit had und Past participle gebildet und kann einen Vorgang vor einem vergangenen Bezugspunkt ausdrücken.",
    "alternative": "Zeichne zwei Zeitpunkte: früherer Vorgang und späterer vergangener Bezugspunkt.",
    "example": "When we arrived, the film had started.",
    "counterexample": "Has started verknüpft den Vorgang normalerweise mit der Gegenwart, nicht mit einem bereits vergangenen Bezugspunkt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "kinobesuch",
      "prompt": "By the time I reached the cinema, the film ___ begun. Welche Form passt?",
      "options": [
        "has",
        "had"
      ],
      "answers": [
        "had"
      ],
      "hint": "Reached setzt den Bezugspunkt in die Vergangenheit.",
      "feedback": "Had begun bezeichnet den davor liegenden Beginn.",
      "signals": [
        "has"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "zeitvergleich",
      "prompt": "Which sentence explicitly places the earlier action before a past reference?",
      "options": [
        "When she called, he had left.",
        "He has left now."
      ],
      "answers": [
        "When she called, he had left."
      ],
      "hint": "Vergleiche past und present reference.",
      "feedback": "Had left ordnet das Gehen vor dem Anruf ein."
    },
    "repair": {
      "type": "free",
      "context": "reisebericht",
      "prompt": "Complete: We ___ already packed when the taxi arrived.",
      "answers": [
        "had"
      ],
      "wrong": [
        "have",
        "has"
      ],
      "hint": "Gesucht ist nur das Hilfsverb.",
      "feedback": "Had + packed bildet das Past perfect."
    },
    "transfer": {
      "type": "free",
      "context": "projektbericht",
      "prompt": "Complete: The team ___ finished the draft before the meeting began.",
      "answers": [
        "had"
      ],
      "wrong": [
        "have",
        "has"
      ],
      "hint": "Der Bezugspunkt began liegt in der Vergangenheit.",
      "feedback": "Had markiert die frühere Handlung."
    }
  },
  {
    "id": "spanish-relative-person-place",
    "node": "s3-evo07-relative",
    "category": "language",
    "title": "Spanische Relativformen nach Bezugswort und Präposition wählen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s3-evo07-relative-q2",
        "answers": [
          "donde"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Quien kann sich nach einer Präposition auf Personen beziehen; donde leitet eine Ortsbeziehung ein.",
    "alternative": "Bestimme, ob das Bezugswort eine Person oder einen Ort bezeichnet.",
    "example": "La amiga con quien hablo ist die Freundin, mit der ich spreche.",
    "counterexample": "Donde passt als Ortsrelativ zu la ciudad donde vivo, nicht zur Person nach con.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "kollegin",
      "prompt": "La mujer con ___ estudio es simpática. Welche Form passt?",
      "options": [
        "donde",
        "quien"
      ],
      "answers": [
        "quien"
      ],
      "hint": "La mujer ist eine Person.",
      "feedback": "Con quien bezieht sich auf die Person.",
      "signals": [
        "donde"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "ort",
      "prompt": "El barrio ___ vivo es tranquilo. Welche der beiden Formen drückt den Ort aus?",
      "options": [
        "quien",
        "donde"
      ],
      "answers": [
        "donde"
      ],
      "hint": "El barrio bezeichnet einen Ort.",
      "feedback": "Donde leitet die Ortsbeziehung ein."
    },
    "repair": {
      "type": "free",
      "context": "dialog",
      "prompt": "Completa: El profesor con ___ hablé ayer.",
      "answers": [
        "quien",
        "el que",
        "el cual"
      ],
      "wrong": [
        "donde"
      ],
      "hint": "Die Präposition con bezieht sich auf eine Person.",
      "feedback": "Quien oder eine passende präpositionale Relativform ist möglich."
    },
    "transfer": {
      "type": "free",
      "context": "stadtplan",
      "prompt": "Completa: La ciudad ___ nací. Gesucht ist ein Ortsrelativ ohne zusätzliche Präposition.",
      "answers": [
        "donde"
      ],
      "wrong": [
        "quien"
      ],
      "hint": "Die Stadt ist der Ort der Geburt.",
      "feedback": "Donde drückt den Ort aus."
    }
  },
  {
    "id": "italian-relative-after-preposition",
    "node": "s4-evo07-relative",
    "category": "language",
    "title": "Italienisches cui nach Präpositionen verwenden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s4-evo07-relative-q2",
        "answers": [
          "che"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Che kann als Subjekt oder direktes Objekt eines Relativsatzes dienen; cui wird häufig nach Präpositionen verwendet.",
    "alternative": "Suche die Präposition direkt vor der Lücke.",
    "example": "La persona con cui lavoro ist die Person, mit der ich arbeite.",
    "counterexample": "Con che ist in diesem standardsprachlichen Relativsatz nicht die entsprechende Personenform.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "büro",
      "prompt": "Il collega con ___ parlo è qui. Welche Form passt in diesem Satz?",
      "options": [
        "cui",
        "che"
      ],
      "answers": [
        "cui"
      ],
      "hint": "Con ist eine Präposition.",
      "feedback": "Con cui bildet die Relativkonstruktion.",
      "signals": [
        "che"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "objekt",
      "prompt": "Il libro ___ leggo è interessante. Welche einfache Relativform passt ohne Präposition?",
      "options": [
        "che",
        "cui"
      ],
      "answers": [
        "che"
      ],
      "hint": "Leggere il libro hat ein direktes Objekt.",
      "feedback": "Che übernimmt hier die Objektrolle."
    },
    "repair": {
      "type": "free",
      "context": "freundschaft",
      "prompt": "Completa: L’amica a ___ scrivo vive a Roma.",
      "answers": [
        "cui"
      ],
      "wrong": [
        "che"
      ],
      "hint": "A steht vor dem Relativpronomen.",
      "feedback": "A cui bedeutet hier der bzw. an die."
    },
    "transfer": {
      "type": "free",
      "context": "interesse",
      "prompt": "Completa: L’argomento di ___ parliamo è interessante.",
      "answers": [
        "cui"
      ],
      "wrong": [
        "che"
      ],
      "hint": "Di steht bereits vor der Lücke.",
      "feedback": "Di cui ist die passende Relativform."
    }
  },
  {
    "id": "euclid-remainder-quotient",
    "node": "s11-evo07-euclid",
    "category": "arithmetic",
    "title": "Divisionsrest und Quotient im euklidischen Algorithmus unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s11-evo07-euclid-q2",
        "answers": [
          "7"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei ganzzahliger Division gilt a=b·q+r mit 0≤r\u003cb. Der euklidische Algorithmus ersetzt das Zahlenpaar durch Divisor und Rest.",
    "alternative": "Bestimme zunächst das größte Vielfache des Divisors, das nicht größer als der Dividend ist.",
    "example": "98=35·2+28, der Rest ist 28.",
    "counterexample": "7 ist ein später möglicher Rest im Algorithmus, aber nicht der erste Rest bei 98 durch 35.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "restschritt",
      "prompt": "72 geteilt durch 25: Welcher Rest entsteht?",
      "options": [
        "22",
        "2"
      ],
      "answers": [
        "22"
      ],
      "hint": "25·2=50, 25·3=75 ist zu groß.",
      "feedback": "72−50=22.",
      "signals": [
        "2"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "algorithmus",
      "prompt": "84=30·2+24. Welches Zahlenpaar folgt im euklidischen Algorithmus?",
      "options": [
        "84 und 2",
        "30 und 24"
      ],
      "answers": [
        "30 und 24"
      ],
      "hint": "Verwende Divisor und Rest.",
      "feedback": "Der nächste Schritt teilt 30 durch 24."
    },
    "repair": {
      "type": "number",
      "context": "teilungsrechnung",
      "prompt": "Welcher Rest entsteht bei 137 geteilt durch 40?",
      "answers": [
        "17"
      ],
      "hint": "40·3=120.",
      "feedback": "137−120=17."
    },
    "transfer": {
      "type": "number",
      "context": "gruppenproblem",
      "prompt": "Bestimme den größten gemeinsamen Teiler von 84 und 30.",
      "answers": [
        "6"
      ],
      "hint": "84 mod 30=24; 30 mod 24=6.",
      "feedback": "24 mod 6=0, also ggT=6."
    }
  },
  {
    "id": "circle-center-sign",
    "node": "s13-evo07-circle-equation",
    "category": "rule",
    "title": "Mittelpunkt aus der Kreisgleichung mit Vorzeichen lesen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s13-evo07-circle-equation-q2",
        "answers": [
          "(3, −2)"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die Kreisgleichung lautet (x−mₓ)²+(y−mᵧ)²=r². Die Koordinaten des Mittelpunkts sind die Werte, die die Klammern null machen.",
    "alternative": "Setze gedanklich jede Klammer gleich null.",
    "example": "Bei (x+3)²+(y−2)²=16 ist der Mittelpunkt (−3,2).",
    "counterexample": "Die sichtbaren Vorzeichen in den Klammern direkt abzulesen ergibt die falschen Koordinaten.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "koordinatenmodell",
      "prompt": "Welcher Mittelpunkt passt zu (x−5)²+(y+1)²=9?",
      "options": [
        "(−5, 1)",
        "(5, −1)"
      ],
      "answers": [
        "(5, −1)"
      ],
      "hint": "Welche Werte lassen beide Klammern verschwinden?",
      "feedback": "x=5 und y=−1.",
      "signals": [
        "(−5, 1)"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "radiusvergleich",
      "prompt": "Was bedeutet die rechte Seite 25 in einer Kreisgleichung?",
      "options": [
        "Der Radius beträgt 5.",
        "Der Radius beträgt 25."
      ],
      "answers": [
        "Der Radius beträgt 5."
      ],
      "hint": "Die rechte Seite ist r².",
      "feedback": "Die Quadratwurzel ergibt den Radius."
    },
    "repair": {
      "type": "number",
      "context": "kreisplot",
      "prompt": "Wie lautet die x-Koordinate des Mittelpunkts von (x+8)²+(y−4)²=36?",
      "answers": [
        "-8"
      ],
      "hint": "Setze x+8=0.",
      "feedback": "x=−8."
    },
    "transfer": {
      "type": "number",
      "context": "sensorbereich",
      "prompt": "Ein Kreis ist durch (x−2)²+(y+6)²=49 definiert. Gib die y-Koordinate seines Mittelpunkts an.",
      "answers": [
        "-6"
      ],
      "hint": "Setze y+6=0.",
      "feedback": "y=−6."
    }
  },
  {
    "id": "riemann-endpoint-width",
    "node": "s14-evo07-riemann",
    "category": "sequence",
    "title": "Riemann-Summe mit richtigen Stützstellen und Breiten bilden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s14-evo07-riemann-q2",
        "answers": [
          "3"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine rechte Riemann-Summe multipliziert jede Rechteckhöhe am rechten Teilintervallende mit der Intervallbreite.",
    "alternative": "Schreibe die Teilintervalle auf und markiere jeweils das rechte Ende.",
    "example": "Bei f(x)=x auf [0,3] mit Breite 1 ergibt die rechte Summe 1+2+3=6.",
    "counterexample": "Die linke Summe 0+1+2=3 ist hier eine andere Näherung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "rechtecke",
      "prompt": "Für f(x)=x auf [0,4] mit zwei gleich breiten Intervallen: Welche Stützstellen nutzt die rechte Summe?",
      "options": [
        "2 und 4",
        "0 und 2"
      ],
      "answers": [
        "2 und 4"
      ],
      "hint": "Markiere die rechten Intervallgrenzen.",
      "feedback": "[0,2] endet bei 2, [2,4] bei 4.",
      "signals": [
        "0 und 2"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "breitenfaktor",
      "prompt": "Bei Breite 2 und Höhen 3 und 5: Welcher Summenausdruck passt?",
      "options": [
        "3+5",
        "2·3+2·5"
      ],
      "answers": [
        "2·3+2·5"
      ],
      "hint": "Jedes Rechteck benötigt Breite mal Höhe.",
      "feedback": "Beide Höhen werden mit 2 multipliziert."
    },
    "repair": {
      "type": "number",
      "context": "integralnäherung",
      "prompt": "Berechne die rechte Summe für f(x)=x auf [0,4] mit zwei gleich breiten Teilintervallen.",
      "answers": [
        "12"
      ],
      "hint": "Breite 2; Höhen 2 und 4.",
      "feedback": "2·2+2·4=12."
    },
    "transfer": {
      "type": "number",
      "context": "messreihe",
      "prompt": "Ein Modell f(x)=2x auf [0,6] wird mit drei gleich breiten rechten Rechtecken angenähert. Welche Summe ergibt sich?",
      "answers": [
        "48"
      ],
      "hint": "Breite 2, Höhen 4, 8, 12.",
      "feedback": "2·(4+8+12)=48."
    }
  },
  {
    "id": "projection-component-direction",
    "node": "s15-evo07-gram-schmidt",
    "category": "concept",
    "title": "Projektion und orthogonalen Rest auseinanderhalten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s15-evo07-gram-schmidt-q2",
        "answers": [
          "(0, 2)"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die orthogonale Projektion eines Vektors auf eine Richtung ist sein Anteil entlang dieser Richtung.",
    "alternative": "Zerlege v in den parallelen Anteil und den senkrechten Rest.",
    "example": "Die Projektion von (3,2) auf die x-Achse ist (3,0).",
    "counterexample": "(0,2) ist der dazu senkrechte Rest, nicht die Projektion auf die x-Achse.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "vektorbild",
      "prompt": "Welche Projektion erhältst du für (5,−2) auf die x-Achse?",
      "options": [
        "(5,0)",
        "(0,−2)"
      ],
      "answers": [
        "(5,0)"
      ],
      "hint": "Welche Koordinate liegt entlang der x-Achse?",
      "feedback": "Nur die x-Komponente bleibt.",
      "signals": [
        "(0,−2)"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "zerlegung",
      "prompt": "Wenn v=(4,3) und die Projektion auf x gleich (4,0) ist, welcher Rest bleibt?",
      "options": [
        "(4,0)",
        "(0,3)"
      ],
      "answers": [
        "(0,3)"
      ],
      "hint": "Subtrahiere die Projektion von v.",
      "feedback": "Der senkrechte Rest ist (0,3)."
    },
    "repair": {
      "type": "number",
      "context": "achsenprojektion",
      "prompt": "Projiziere (−7,4) auf (1,0). Welche erste Koordinate hat die Projektion?",
      "answers": [
        "-7"
      ],
      "hint": "Der Anteil entlang x bleibt.",
      "feedback": "Die Projektion ist (−7,0)."
    },
    "transfer": {
      "type": "number",
      "context": "geometriemodell",
      "prompt": "Projiziere (2,9) auf die y-Achse. Wie groß ist die zweite Koordinate der Projektion?",
      "answers": [
        "9"
      ],
      "hint": "Der Anteil entlang y bleibt.",
      "feedback": "Die Projektion ist (0,9)."
    }
  },
  {
    "id": "iqr-quartile-difference",
    "node": "s16-evo07-iqr",
    "category": "arithmetic",
    "title": "Interquartilsabstand als Differenz statt Summe berechnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s16-evo07-iqr-q2",
        "answers": [
          "32"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Der Interquartilsabstand misst die Breite der mittleren Hälfte einer Verteilung: IQR=Q₃−Q₁.",
    "alternative": "Zeichne Q₁ und Q₃ auf einen Zahlenstrahl und miss ihren Abstand.",
    "example": "Bei Q₁=12 und Q₃=20 beträgt der IQR 8.",
    "counterexample": "Die Summe 32 beschreibt nicht den Abstand der beiden Quartile.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "boxplot",
      "prompt": "Q₁=5 und Q₃=17. Welcher Ausdruck beschreibt die Boxbreite?",
      "options": [
        "17−5",
        "17+5"
      ],
      "answers": [
        "17−5"
      ],
      "hint": "Die Box reicht von Q₁ bis Q₃.",
      "feedback": "Ihre Breite ist die Differenz.",
      "signals": [
        "17+5"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "verschiebung",
      "prompt": "Alle Daten werden um 10 erhöht. Was passiert mit dem IQR?",
      "options": [
        "Er bleibt gleich.",
        "Er steigt um 20."
      ],
      "answers": [
        "Er bleibt gleich."
      ],
      "hint": "Beide Quartile verschieben sich gleich stark.",
      "feedback": "Die Differenz bleibt unverändert."
    },
    "repair": {
      "type": "number",
      "context": "messwerte",
      "prompt": "Q₁=14 und Q₃=39. Berechne den IQR.",
      "answers": [
        "25"
      ],
      "hint": "Ziehe das untere Quartil ab.",
      "feedback": "39−14=25."
    },
    "transfer": {
      "type": "number",
      "context": "zeitdaten",
      "prompt": "Zwei Quartile liegen bei −4 und 7. Welchen Interquartilsabstand ergibt das?",
      "answers": [
        "11"
      ],
      "hint": "7 minus −4.",
      "feedback": "7−(−4)=11."
    }
  },
  {
    "id": "covariance-scale-factor",
    "node": "s17-evo07-covariance",
    "category": "model",
    "title": "Kovarianz von normierter Korrelation unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s17-evo07-covariance-q2",
        "answers": [
          "Sie bleibt gleich"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Kovarianz ist von der Skalierung abhängig: Cov(aX,Y)=a·Cov(X,Y). Die Pearson-Korrelation bleibt bei positiver Skalierung einer Variablen unverändert.",
    "alternative": "Trenne das Produkt zentrierter Abweichungen von der durch Standardabweichungen normierten Größe.",
    "example": "Cov(2X,Y)=2Cov(X,Y).",
    "counterexample": "Die Unveränderlichkeit bei positiver Skalierung betrifft die Korrelation, nicht allgemein die Kovarianz.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "skalierung",
      "prompt": "Cov(X,Y)=5. Was ist Cov(3X,Y)?",
      "options": [
        "5",
        "15"
      ],
      "answers": [
        "15"
      ],
      "hint": "Die zentrierte X-Abweichung wird verdreifacht.",
      "feedback": "3·5=15.",
      "signals": [
        "5"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "vergleich",
      "prompt": "Welche Größe bleibt bei positiver Multiplikation einer Variablen unverändert, sofern sie definiert ist?",
      "options": [
        "Kovarianz",
        "Pearson-Korrelation"
      ],
      "answers": [
        "Pearson-Korrelation"
      ],
      "hint": "Welche Größe ist normiert?",
      "feedback": "Die Korrelation teilt durch die Standardabweichungen."
    },
    "repair": {
      "type": "number",
      "context": "datenmodell",
      "prompt": "Cov(X,Y)=−4. Berechne Cov(2X,Y).",
      "answers": [
        "-8"
      ],
      "hint": "Multipliziere mit 2.",
      "feedback": "2·(−4)=−8."
    },
    "transfer": {
      "type": "number",
      "context": "einheitenwechsel",
      "prompt": "Cov(X,Y)=0,03. X wird mit 100 skaliert, Y bleibt gleich. Wie lautet die neue Kovarianz?",
      "answers": [
        "3"
      ],
      "hint": "Nur die X-Skalierung wirkt als Faktor.",
      "feedback": "100·0,03=3."
    }
  },
  {
    "id": "proof-cases-zero-boundary",
    "node": "s18-evo07-proof-cases",
    "category": "sequence",
    "title": "Fallunterscheidung vollständig einschließlich Randfällen machen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s18-evo07-proof-cases-q2",
        "answers": [
          "x>0 oder x\u003c0"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine Fallunterscheidung muss alle zulässigen Fälle abdecken, einschließlich der Grenzwerte.",
    "alternative": "Suche Werte, die in keiner Fallbedingung enthalten sind.",
    "example": "Für reelles x decken x≥0 und x\u003c0 gemeinsam alle Werte ab.",
    "counterexample": "x>0 und x\u003c0 vergessen x=0.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "fallprüfung",
      "prompt": "Welche Zweiteilung erfasst alle reellen x?",
      "options": [
        "x\u003c2 oder x>2",
        "x≤2 oder x>2"
      ],
      "answers": [
        "x≤2 oder x>2"
      ],
      "hint": "Was passiert genau bei x=2?",
      "feedback": "Der erste Fall enthält den Randwert.",
      "signals": [
        "x\u003c2 oder x>2"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "parität",
      "prompt": "Eine Aussage betrifft ganze Zahlen. Welche Fallaufteilung deckt alle ab?",
      "options": [
        "Positiv oder negativ, ohne Null.",
        "Gerade oder ungerade."
      ],
      "answers": [
        "Gerade oder ungerade."
      ],
      "hint": "Null ist eine ganze Zahl.",
      "feedback": "Jede ganze Zahl ist gerade oder ungerade."
    },
    "repair": {
      "type": "number",
      "context": "randwert",
      "prompt": "Welcher einzelne reelle Wert fehlt in der Aufteilung x\u003c−3 oder x>−3?",
      "answers": [
        "-3"
      ],
      "hint": "Die strikten Ungleichungen schließen den Grenzwert aus.",
      "feedback": "−3 ist nicht abgedeckt."
    },
    "transfer": {
      "type": "number",
      "context": "beweischeck",
      "prompt": "Ein Beweis verwendet die Fälle x\u003c10 und x>10. Welcher Wert muss zusätzlich betrachtet werden?",
      "answers": [
        "10"
      ],
      "hint": "Prüfe die Grenze.",
      "feedback": "x=10 fehlt."
    }
  },
  {
    "id": "torque-lever-product",
    "node": "s19-evo07-momentum-angular",
    "category": "arithmetic",
    "title": "Drehmoment aus senkrechtem Hebelarm und Kraft berechnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s19-evo07-momentum-angular-q2",
        "answers": [
          "24 N·m"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei senkrechter Kraft ist der Drehmomentbetrag M=F·r. Bei anderem Winkel zählt der senkrechte Hebelarm.",
    "alternative": "Prüfe die Einheit Newtonmeter und die Wirkung eines größeren Hebelarms.",
    "example": "12 N bei 0,5 m ergeben 6 N·m.",
    "counterexample": "12 durch 0,5 ergibt keine richtige Drehmomentrechnung.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "hebelmodell",
      "prompt": "8 N wirken senkrecht bei 0,25 m. Welche Rechnung passt?",
      "options": [
        "8/0,25",
        "8·0,25"
      ],
      "answers": [
        "8·0,25"
      ],
      "hint": "Drehmoment ist Kraft mal Hebelarm.",
      "feedback": "Das Ergebnis beträgt 2 N·m.",
      "signals": [
        "8/0,25"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "wirkungsvergleich",
      "prompt": "Bei gleicher senkrechter Kraft wird der Hebelarm verdoppelt. Was passiert mit dem Drehmoment?",
      "options": [
        "Es halbiert sich.",
        "Es verdoppelt sich."
      ],
      "answers": [
        "Es verdoppelt sich."
      ],
      "hint": "Betrachte das Produkt.",
      "feedback": "M ist proportional zum Hebelarm."
    },
    "repair": {
      "type": "number",
      "context": "virtueller-hebel",
      "prompt": "Berechne das Drehmoment in N·m bei einer senkrechten Kraft von 15 N und einem Hebelarm von 0,4 m.",
      "answers": [
        "6"
      ],
      "hint": "Multipliziere 15 mit 0,4.",
      "feedback": "15·0,4=6."
    },
    "transfer": {
      "type": "number",
      "context": "gleichgewichtmodell",
      "prompt": "Ein ideales Hebelmodell hat ein Drehmoment von 9 N·m bei 0,3 m senkrechtem Hebelarm. Wie groß ist die Kraft in N?",
      "answers": [
        "30"
      ],
      "hint": "Stelle M=F·r nach F um.",
      "feedback": "9/0,3=30."
    }
  },
  {
    "id": "bond-energy-balance-sign",
    "node": "s20-evo07-bond-energy",
    "category": "rule",
    "title": "Bindungsenergieaufnahme und Energieabgabe in der Bilanz trennen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s20-evo07-bond-energy-q2",
        "answers": [
          "+150 kJ/mol"
        ],
        "type": "choice"
      }
    ],
    "explanation": "In einer vereinfachten Bindungsenthalpiebilanz ist das Trennen von Bindungen ein positiver Energiebedarf und die Bildung von Bindungen eine negative Energiebilanz.",
    "alternative": "Addiere die Beträge mit Vorzeichen: Bedarf minus freigesetzte Energie.",
    "example": "400−550=−150 kJ/mol.",
    "counterexample": "Das positive Vorzeichen würde bei dieser Bilanz fälschlich eine Nettoaufnahme ausdrücken.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "modellbilanz",
      "prompt": "Ein fiktiver Bindungsumbau benötigt 200 Einheiten und setzt 350 frei. Welche Bilanz ergibt sich?",
      "options": [
        "−150",
        "+150"
      ],
      "answers": [
        "−150"
      ],
      "hint": "Setze die Freisetzung negativ an.",
      "feedback": "200−350=−150.",
      "signals": [
        "+150"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "vorzeichen",
      "prompt": "Was bedeutet eine negative Reaktionsenthalpie im betrachteten Modell?",
      "options": [
        "Netto wird Wärme abgegeben.",
        "Netto muss Wärme aufgenommen werden."
      ],
      "answers": [
        "Netto wird Wärme abgegeben."
      ],
      "hint": "Das Vorzeichen bezieht sich auf das System.",
      "feedback": "Negative Enthalpieänderung bedeutet exotherm."
    },
    "repair": {
      "type": "number",
      "context": "rechenmodell",
      "prompt": "Ein rein rechnerisches Modell hat 320 kJ/mol Bindungstrennungsbedarf und 500 kJ/mol Freisetzung. Gib die Bilanz an.",
      "answers": [
        "-180"
      ],
      "hint": "320−500.",
      "feedback": "Die Bilanz ist −180 kJ/mol."
    },
    "transfer": {
      "type": "number",
      "context": "virtuelle-energiebilanz",
      "prompt": "Ein Modell benötigt 710 und setzt 560 Energieeinheiten frei. Wie groß ist die vorzeichenbehaftete Nettoänderung?",
      "answers": [
        "150"
      ],
      "hint": "Bedarf minus Freisetzung.",
      "feedback": "710−560=150."
    }
  },
  {
    "id": "recombination-frequency-denominator",
    "node": "s21-evo07-linkage",
    "category": "arithmetic",
    "title": "Rekombinationshäufigkeit als Anteil aller Nachkommen berechnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s21-evo07-linkage-q2",
        "answers": [
          "40 %"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Die beobachtete Rekombinationshäufigkeit ist die Zahl rekombinanter Nachkommen geteilt durch die Gesamtzahl, häufig in Prozent.",
    "alternative": "Markiere Zähler und Nenner und multipliziere den Anteil erst am Ende mit 100.",
    "example": "40 von 200 sind 20 %.",
    "counterexample": "40 rekombinante Individuen sind nicht automatisch 40 %.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "kreuzungsmodell",
      "prompt": "30 von 150 fiktiven Nachkommen sind rekombinant. Welche Häufigkeit folgt?",
      "options": [
        "20 %",
        "30 %"
      ],
      "answers": [
        "20 %"
      ],
      "hint": "Teile 30 durch 150.",
      "feedback": "30/150=0,2.",
      "signals": [
        "30 %"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "nenner",
      "prompt": "Wenn 12 von 80 Nachkommen rekombinant sind, welche Zahl ist der Nenner?",
      "options": [
        "80",
        "12"
      ],
      "answers": [
        "80"
      ],
      "hint": "Der Nenner enthält alle beobachteten Nachkommen.",
      "feedback": "80 ist die Gesamtzahl."
    },
    "repair": {
      "type": "number",
      "context": "genetikdaten",
      "prompt": "In einem fiktiven Datensatz sind 45 von 300 Nachkommen rekombinant. Gib die Häufigkeit in Prozent ohne Zeichen an.",
      "answers": [
        "15"
      ],
      "hint": "45/300·100.",
      "feedback": "Das Ergebnis ist 15 %."
    },
    "transfer": {
      "type": "number",
      "context": "datenvergleich",
      "prompt": "60 von 240 Nachkommen sind rekombinant. Wie viel Prozent sind das?",
      "answers": [
        "25"
      ],
      "hint": "60 ist ein Viertel von 240.",
      "feedback": "25 %."
    }
  },
  {
    "id": "magnitude-log-scale",
    "node": "s22-evo07-magnitude",
    "category": "model",
    "title": "Astronomische Magnituden als logarithmische Helligkeitsskala lesen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s22-evo07-magnitude-q2",
        "answers": [
          "5"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Ein Unterschied von fünf Magnituden entspricht einem Faktor 100 im gemessenen Fluss; kleinere Magnituden bedeuten größere beobachtete Helligkeit.",
    "alternative": "Trenne die Differenz der Skalenwerte vom Verhältnis physikalischer Flüsse.",
    "example": "Magnitude 2 gegenüber 7 bedeutet hundertfachen Fluss des Objekts mit Magnitude 2.",
    "counterexample": "Ein Unterschied von 5 bedeutet nicht nur fünffachen Fluss.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "sternvergleich",
      "prompt": "Objekt A hat Magnitude 1, Objekt B Magnitude 6. Welches Flussverhältnis A/B gilt?",
      "options": [
        "5",
        "100"
      ],
      "answers": [
        "100"
      ],
      "hint": "Fünf Magnituden bedeuten Faktor 100.",
      "feedback": "A hat 100-mal den Fluss von B.",
      "signals": [
        "5"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "richtung",
      "prompt": "Welches Objekt ist bei gleicher Beobachtungsdefinition heller?",
      "options": [
        "Magnitude 3",
        "Magnitude 8"
      ],
      "answers": [
        "Magnitude 3"
      ],
      "hint": "Kleinere Magnitude bedeutet größeren Fluss.",
      "feedback": "Magnitude 3 ist heller."
    },
    "repair": {
      "type": "number",
      "context": "messmodell",
      "prompt": "Zwei Objekte haben Magnitude 4 und 9. Gib das Flussverhältnis heller zu schwächer an.",
      "answers": [
        "100"
      ],
      "hint": "Die Differenz beträgt fünf.",
      "feedback": "Das Verhältnis ist 100."
    },
    "transfer": {
      "type": "number",
      "context": "weitere-skala",
      "prompt": "Ein Objekt hat Magnitude 0, ein anderes 10. Wie groß ist das Flussverhältnis heller zu schwächer?",
      "answers": [
        "10000"
      ],
      "hint": "Zwei Schritte à fünf Magnituden, also 100·100.",
      "feedback": "Das Verhältnis ist 10000."
    }
  },
  {
    "id": "porosity-permeability-connectivity",
    "node": "s23-evo07-porosity",
    "category": "concept",
    "title": "Porenvolumen von Durchlässigkeit unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s23-evo07-porosity-q2",
        "answers": [
          "Ein Material mit breiten verbundenen Poren"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Porosität misst den Anteil des Porenvolumens; Permeabilität beschreibt die Durchlässigkeit für Fluide.",
    "alternative": "Prüfe neben dem Porenanteil die Verbindung und Größe der Fließwege.",
    "example": "Ein Gestein kann viele isolierte Poren besitzen und dennoch kaum durchströmbar sein.",
    "counterexample": "Hohe Porosität allein garantiert keine hohe Permeabilität.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "gesteinsmodell",
      "prompt": "Ein Material besitzt zahlreiche voneinander isolierte Poren. Welche Aussage passt?",
      "options": [
        "Es muss sehr gut durchlässig sein.",
        "Es kann porös und trotzdem schlecht durchlässig sein."
      ],
      "answers": [
        "Es kann porös und trotzdem schlecht durchlässig sein."
      ],
      "hint": "Sind die Poren miteinander verbunden?",
      "feedback": "Isolierte Poren bilden keine durchgehenden Fließwege.",
      "signals": [
        "Es muss sehr gut durchlässig sein."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "probenvergleich",
      "prompt": "Zwei Proben besitzen gleich viel Porenvolumen. Was kann ihre Durchlässigkeit unterscheiden?",
      "options": [
        "Nur die Gesamtzahl der Proben.",
        "Die Vernetzung der Poren."
      ],
      "answers": [
        "Die Vernetzung der Poren."
      ],
      "hint": "Betrachte zusammenhängende Wege.",
      "feedback": "Die Porengeometrie beeinflusst Permeabilität."
    },
    "repair": {
      "type": "number",
      "context": "volumenmodell",
      "prompt": "Eine Probe hat 100 cm³ Gesamtvolumen und 25 cm³ Porenvolumen. Wie viel Prozent Porosität hat sie?",
      "answers": [
        "25"
      ],
      "hint": "Porenvolumen durch Gesamtvolumen.",
      "feedback": "25/100=25 %."
    },
    "transfer": {
      "type": "free",
      "context": "grundwassermodell",
      "prompt": "Welche Eigenschaft beschreibt, wie leicht Wasser durch verbundene Poren eines Gesteins strömen kann?",
      "answers": [
        "Permeabilität",
        "Durchlässigkeit"
      ],
      "wrong": [
        "Porosität allein",
        "Dichte"
      ],
      "hint": "Gesucht ist die Durchströmbarkeit.",
      "feedback": "Diese wird durch Permeabilität beschrieben."
    }
  },
  {
    "id": "relative-humidity-ratio",
    "node": "s24-evo07-humidity",
    "category": "arithmetic",
    "title": "Relative Luftfeuchte aus tatsächlichem und Sättigungsdampfdruck berechnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s24-evo07-humidity-q2",
        "answers": [
          "200 %"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Relative Luftfeuchte ist das Verhältnis des tatsächlichen Wasserdampfdrucks zum Sättigungsdampfdruck bei der betrachteten Temperatur.",
    "alternative": "Der Sättigungsdampfdruck bildet den Bezugswert im Nenner.",
    "example": "12 hPa geteilt durch 24 hPa entsprechen 50 %.",
    "counterexample": "Der umgekehrte Quotient 24/12 ergibt hier einen falschen Anteil.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "wettermodell",
      "prompt": "8 hPa tatsächlicher und 20 hPa Sättigungsdampfdruck. Welche relative Feuchte folgt?",
      "options": [
        "250 %",
        "40 %"
      ],
      "answers": [
        "40 %"
      ],
      "hint": "Tatsächlich geteilt durch Sättigung.",
      "feedback": "8/20=0,4.",
      "signals": [
        "250 %"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "temperaturvergleich",
      "prompt": "Der tatsächliche Dampfdruck bleibt konstant, der Sättigungsdampfdruck steigt. Was passiert mit der relativen Feuchte?",
      "options": [
        "Sie sinkt.",
        "Sie steigt zwingend."
      ],
      "answers": [
        "Sie sinkt."
      ],
      "hint": "Der Nenner wird größer.",
      "feedback": "Bei konstantem Zähler sinkt der Quotient."
    },
    "repair": {
      "type": "number",
      "context": "messstation",
      "prompt": "Tatsächlicher Dampfdruck 15 hPa, Sättigungsdampfdruck 30 hPa. Gib die relative Feuchte in Prozent an.",
      "answers": [
        "50"
      ],
      "hint": "15/30·100.",
      "feedback": "50 %."
    },
    "transfer": {
      "type": "number",
      "context": "raumluftmodell",
      "prompt": "Bei 6 hPa tatsächlichem und 24 hPa Sättigungsdampfdruck: Wie viel Prozent relative Feuchte folgen?",
      "answers": [
        "25"
      ],
      "hint": "6 ist ein Viertel von 24.",
      "feedback": "25 %."
    }
  },
  {
    "id": "albedo-absorbed-reflected",
    "node": "s25-evo07-albedo",
    "category": "rule",
    "title": "Reflektierten und absorbierten Strahlungsanteil unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s25-evo07-albedo-q2",
        "answers": [
          "60 W/m²"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Albedo ist der reflektierte Anteil einfallender Strahlung. Im vereinfachten Modell ohne Transmission ist der absorbierte Anteil 1−Albedo.",
    "alternative": "Berechne reflektierte und absorbierte Strahlung getrennt und prüfe die Bilanz.",
    "example": "Bei 300 W/m² und Albedo 0,2 werden 60 reflektiert und 240 absorbiert.",
    "counterexample": "60 W/m² als absorbierten Fluss zu bezeichnen vertauscht beide Anteile.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "oberflächenmodell",
      "prompt": "Einfall 200 W/m², Albedo 0,3. Welcher Anteil wird absorbiert?",
      "options": [
        "60 W/m²",
        "140 W/m²"
      ],
      "answers": [
        "140 W/m²"
      ],
      "hint": "Absorption ist Einfall mal (1−0,3).",
      "feedback": "200·0,7=140.",
      "signals": [
        "60 W/m²"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "vergleich",
      "prompt": "Welche Oberfläche absorbiert bei gleichem Einfall im Modell mehr?",
      "options": [
        "Albedo 0,1",
        "Albedo 0,8"
      ],
      "answers": [
        "Albedo 0,1"
      ],
      "hint": "Kleinere Albedo bedeutet geringeren reflektierten Anteil.",
      "feedback": "Die Oberfläche mit 0,1 absorbiert mehr."
    },
    "repair": {
      "type": "number",
      "context": "virtuelle-strahlungsbilanz",
      "prompt": "Einfall 500 W/m² und Albedo 0,4. Berechne den absorbierten Fluss in W/m².",
      "answers": [
        "300"
      ],
      "hint": "500·0,6.",
      "feedback": "300 W/m²."
    },
    "transfer": {
      "type": "number",
      "context": "schneemodell",
      "prompt": "Bei Einfall 250 W/m² und Albedo 0,6: Wie groß ist im Modell der reflektierte Fluss in W/m²?",
      "answers": [
        "150"
      ],
      "hint": "Hier ist Reflexion gefragt: 250·0,6.",
      "feedback": "150 W/m²."
    }
  },
  {
    "id": "working-memory-externalization",
    "node": "s26-evo07-working-memory",
    "category": "model",
    "title": "Arbeitsgedächtnisbelastung durch externe Zwischenschritte reduzieren",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s26-evo07-working-memory-q2",
        "answers": [
          "Alle Zwischenwerte gleichzeitig im Kopf behalten"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Das Arbeitsgedächtnis hält und verarbeitet begrenzt viele Informationen; sichtbare Zwischenschritte können unnötige Belastung reduzieren.",
    "alternative": "Lagere nicht benötigte Zwischenwerte aus, ohne den eigentlichen Denkprozess zu ersetzen.",
    "example": "Eine mehrstufige Gleichung schrittweise zu notieren kann die Verarbeitung erleichtern.",
    "counterexample": "Alle Zwischenwerte im Kopf zu halten erhöht oft die Belastung, ohne zusätzliches fachliches Verständnis zu prüfen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "rechenstrategie",
      "prompt": "Eine Aufgabe hat vier Zwischenwerte. Welche Strategie kann unnötige Gedächtnisbelastung reduzieren?",
      "options": [
        "Alle vier Werte gleichzeitig im Kopf behalten.",
        "Zwischenergebnisse beschriftet notieren."
      ],
      "answers": [
        "Zwischenergebnisse beschriftet notieren."
      ],
      "hint": "Externe Notizen können Informationen verfügbar halten.",
      "feedback": "Sichtbare Zwischenschritte entlasten die kurzfristige Verarbeitung.",
      "signals": [
        "Alle vier Werte gleichzeitig im Kopf behalten."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "lernsituation",
      "prompt": "Was ist eine sinnvolle Grenze dieser Strategie?",
      "options": [
        "Notizen helfen, ersetzen aber nicht die fachliche Begründung.",
        "Notizen garantieren automatisch vollständiges Verständnis."
      ],
      "answers": [
        "Notizen helfen, ersetzen aber nicht die fachliche Begründung."
      ],
      "hint": "Verfügbarkeit und Verständnis sind nicht dasselbe.",
      "feedback": "Die fachliche Prüfung bleibt erforderlich."
    },
    "repair": {
      "type": "free",
      "context": "lernplanung",
      "prompt": "Wie heißt das Gedächtnissystem, das Informationen kurzzeitig verfügbar hält und verarbeitet?",
      "answers": [
        "Arbeitsgedächtnis",
        "working memory"
      ],
      "wrong": [
        "Langzeitgedächtnis allein",
        "Reflex"
      ],
      "hint": "Es wird bei mehrstufigem Denken beansprucht.",
      "feedback": "Gemeint ist das Arbeitsgedächtnis."
    },
    "transfer": {
      "type": "free",
      "context": "projektaufgabe",
      "prompt": "Wie nennt man das Auslagern eines Zwischenwerts in eine sichtbare Notiz, damit er nicht im Kopf gehalten werden muss?",
      "answers": [
        "Externalisierung",
        "kognitive Auslagerung",
        "Cognitive offloading",
        "Offloading"
      ],
      "wrong": [
        "Auswendiglernen",
        "Verdrängung"
      ],
      "hint": "Der Wert wird außerhalb des Gedächtnisses verfügbar.",
      "feedback": "Das ist eine Form kognitiver Auslagerung."
    }
  },
  {
    "id": "cambium-xylem-direction",
    "node": "s29-evo10-cambium",
    "category": "sequence",
    "title": "Sekundäres Xylem und Phloem nach Bildungsrichtung unterscheiden",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s29-evo10-cambium-q2",
        "answers": [
          "Nach außen"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Das vaskuläre Kambium bildet bei typischem sekundärem Dickenwachstum sekundäres Xylem nach innen und sekundäres Phloem nach außen.",
    "alternative": "Zeichne einen Stammquerschnitt und markiere die Richtung vom Kambium zur Mitte.",
    "example": "Sekundäres Xylem bildet einen großen Teil des Holzes.",
    "counterexample": "Das nach außen gebildete Gewebe ist nicht sekundäres Xylem, sondern typischerweise Phloem.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "stammquerschnitt",
      "prompt": "Welche Gewebeschicht entsteht vom vaskulären Kambium aus zur Stammmitte hin?",
      "options": [
        "Sekundäres Xylem",
        "Sekundäres Phloem"
      ],
      "answers": [
        "Sekundäres Xylem"
      ],
      "hint": "Innen liegt die Holzseite.",
      "feedback": "Sekundäres Xylem entsteht nach innen.",
      "signals": [
        "Sekundäres Phloem"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "geweberichtung",
      "prompt": "Welche Richtung gilt für sekundäres Phloem?",
      "options": [
        "Nach außen",
        "Nach innen"
      ],
      "answers": [
        "Nach außen"
      ],
      "hint": "Es entsteht auf der anderen Seite des Kambiums.",
      "feedback": "Phloem wird nach außen gebildet."
    },
    "repair": {
      "type": "free",
      "context": "holzmodell",
      "prompt": "Wie heißt das beim sekundären Dickenwachstum nach innen gebildete Leitgewebe?",
      "answers": [
        "sekundäres Xylem",
        "Xylem",
        "Holz"
      ],
      "wrong": [
        "Phloem",
        "Rinde allein"
      ],
      "hint": "Es liegt zur Stammmitte hin.",
      "feedback": "Es ist sekundäres Xylem."
    },
    "transfer": {
      "type": "free",
      "context": "pflanzenquerschnitt",
      "prompt": "Welches Leitgewebe wird beim typischen vaskulären Kambium nach außen neu gebildet?",
      "answers": [
        "sekundäres Phloem",
        "Phloem",
        "Bast"
      ],
      "wrong": [
        "Xylem"
      ],
      "hint": "Die Richtung ist von der Mitte weg.",
      "feedback": "Sekundäres Phloem entsteht außen."
    }
  },
  {
    "id": "allometry-volume-cubic",
    "node": "s30-evo10-allometry",
    "category": "transfer",
    "title": "Lineare Größenfaktoren nicht direkt auf Volumen übertragen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s30-evo10-allometry-q2",
        "answers": [
          "Es verdoppelt sich"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Bei geometrisch ähnlichen Modellen skaliert Länge mit k, Fläche mit k² und Volumen mit k³.",
    "alternative": "Zähle die drei Raumdimensionen, die sich gemeinsam verändern.",
    "example": "Eine Verdopplung der Länge führt bei geometrischer Ähnlichkeit zum achtfachen Volumen.",
    "counterexample": "Das Volumen nur mit 2 zu multiplizieren ignoriert zwei Dimensionen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "würfelmodell",
      "prompt": "Ein Modellwürfel wird in jeder Richtung um Faktor 3 vergrößert. Wie skaliert sein Volumen?",
      "options": [
        "Faktor 27",
        "Faktor 3"
      ],
      "answers": [
        "Faktor 27"
      ],
      "hint": "Drei Raumdimensionen ändern sich.",
      "feedback": "3³=27.",
      "signals": [
        "Faktor 3"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "flächenvergleich",
      "prompt": "Wie skaliert eine entsprechende Oberfläche bei Längenfaktor 2?",
      "options": [
        "Faktor 8",
        "Faktor 4"
      ],
      "answers": [
        "Faktor 4"
      ],
      "hint": "Eine Fläche besitzt zwei Dimensionen.",
      "feedback": "2²=4."
    },
    "repair": {
      "type": "number",
      "context": "tiermodell",
      "prompt": "Ein geometrisch ähnliches Modell besitzt anfangs 5 Volumeneinheiten. Bei Längenfaktor 2 beträgt das neue Volumen wie viel?",
      "answers": [
        "40"
      ],
      "hint": "5·2³.",
      "feedback": "5·8=40."
    },
    "transfer": {
      "type": "number",
      "context": "miniatur",
      "prompt": "Ein geometrisch ähnliches Modell hat 216 cm³. Alle Längen werden halbiert. Welches Volumen hat die Miniatur in cm³?",
      "answers": [
        "27"
      ],
      "hint": "Volumenfaktor (1/2)³=1/8.",
      "feedback": "216/8=27."
    }
  },
  {
    "id": "topological-prerequisite-order",
    "node": "s31-evo10-topological-sort",
    "category": "sequence",
    "title": "Topologische Sortierung nach allen Voraussetzungen prüfen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s31-evo10-topological-sort-q2",
        "answers": [
          "C, A, B"
        ],
        "type": "choice"
      }
    ],
    "explanation": "In einer topologischen Sortierung steht bei jeder gerichteten Voraussetzung A→B der Knoten A vor B.",
    "alternative": "Prüfe alle Kanten; unabhängige Knoten können unterschiedliche Positionen einnehmen.",
    "example": "Bei A→C und B→C sind A,B,C und B,A,C beide zulässig.",
    "counterexample": "C,A,B verletzt beide Voraussetzungen.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "projektgraph",
      "prompt": "X muss vor Z, Y muss vor Z liegen. Welche Reihenfolge ist gültig?",
      "options": [
        "Z,X,Y",
        "Y,X,Z"
      ],
      "answers": [
        "Y,X,Z"
      ],
      "hint": "Beide Voraussetzungen müssen vor Z erfüllt sein.",
      "feedback": "Y,X,Z erfüllt beide Kanten.",
      "signals": [
        "Z,X,Y"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "zyklus",
      "prompt": "A muss vor B und B muss vor A stehen. Was folgt?",
      "options": [
        "Es gibt keine topologische Sortierung.",
        "A,B ist trotzdem gültig."
      ],
      "answers": [
        "Es gibt keine topologische Sortierung."
      ],
      "hint": "Die Bedingungen widersprechen sich.",
      "feedback": "Ein gerichteter Zyklus verhindert die Sortierung."
    },
    "repair": {
      "type": "free",
      "context": "lernroute",
      "prompt": "Für P→Q und Q→R: Gib eine zulässige Reihenfolge mit Leerzeichen an.",
      "answers": [
        "P Q R",
        "P,Q,R",
        "P, Q, R",
        "PQR"
      ],
      "wrong": [
        "R Q P",
        "Q P R"
      ],
      "hint": "P ist Voraussetzung von Q, Q von R.",
      "feedback": "P Q R ist die einzige Reihenfolge."
    },
    "transfer": {
      "type": "free",
      "context": "bauplan",
      "prompt": "Für A→B, A→C und B→C: Welcher Knoten muss zuletzt stehen?",
      "answers": [
        "C"
      ],
      "wrong": [
        "A",
        "B"
      ],
      "hint": "C benötigt beide anderen Knoten.",
      "feedback": "C steht zuletzt."
    }
  },
  {
    "id": "property-test-sort-invariants",
    "node": "s32-evo10-property-tests",
    "category": "concept",
    "title": "Sortiereigenschaften unabhängig von Einzelbeispielen prüfen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s32-evo10-property-tests-q2",
        "answers": [
          "Die Länge wird immer null"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine reine Sortierung verändert die Reihenfolge, soll aber die Anzahl und Multimenge der Elemente erhalten.",
    "alternative": "Prüfe sowohl Ordnung als auch Erhaltung der Eingabewerte.",
    "example": "Sortieren von [3,1,3] kann [1,3,3] ergeben.",
    "counterexample": "[1,3] ist zwar geordnet, aber keine korrekte Sortierung dieser Eingabe, weil ein Element fehlt.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "duplikate",
      "prompt": "Welche Ausgabe ist eine aufsteigende Sortierung von [2,1,2]?",
      "options": [
        "[1,2,2]",
        "[1,2]"
      ],
      "answers": [
        "[1,2,2]"
      ],
      "hint": "Duplikate dürfen nicht verschwinden.",
      "feedback": "Die Multimenge bleibt erhalten.",
      "signals": [
        "[1,2]"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "testdesign",
      "prompt": "Welche zusätzliche Eigenschaft ist neben aufsteigender Ordnung nötig?",
      "options": [
        "Die Eingabeelemente samt Häufigkeiten bleiben erhalten.",
        "Die Ausgabeliste muss immer leer sein."
      ],
      "answers": [
        "Die Eingabeelemente samt Häufigkeiten bleiben erhalten."
      ],
      "hint": "Eine leere Liste wäre trivial geordnet.",
      "feedback": "Erhaltung verhindert diesen falschen Erfolg."
    },
    "repair": {
      "type": "number",
      "context": "listenprüfung",
      "prompt": "Eine Liste enthält vor dem Sortieren 17 Einträge, einschließlich Duplikaten. Wie viele müssen danach vorhanden sein?",
      "answers": [
        "17"
      ],
      "hint": "Sortieren entfernt keine Einträge.",
      "feedback": "Die Länge bleibt 17."
    },
    "transfer": {
      "type": "number",
      "context": "multimengenprüfung",
      "prompt": "Eine Eingabe enthält den Wert 5 viermal. Wie oft muss 5 nach korrekter Sortierung vorkommen?",
      "answers": [
        "4"
      ],
      "hint": "Die Häufigkeit jedes Werts bleibt erhalten.",
      "feedback": "Vier Vorkommen."
    }
  },
  {
    "id": "progressive-enhancement-content-first",
    "node": "s33-evo10-progressive-enhancement",
    "category": "model",
    "title": "Grundfunktion und optionale Erweiterung getrennt verfügbar halten",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s33-evo10-progressive-enhancement-q2",
        "answers": [
          "Ausschließlich eine leere Ladeanzeige"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Progressive Enhancement baut auf zugänglichen Grundinhalten auf und ergänzt zusätzliche Funktionen, sofern die Umgebung sie unterstützt.",
    "alternative": "Prüfe zuerst die Basisaufgabe, dann die optionale Interaktion.",
    "example": "Ein Artikel kann als Text lesbar sein, auch wenn ein interaktives Diagramm nicht lädt.",
    "counterexample": "Eine leere Seite bis zum Laden einer optionalen Erweiterung macht die Grundfunktion davon abhängig.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "webdesign",
      "prompt": "Eine optionale Kartenanimation ist nicht verfügbar. Was sollte weiterhin funktionieren?",
      "options": [
        "Nur ein leerer Animationsplatzhalter.",
        "Die Ortsinformationen als zugänglicher Text."
      ],
      "answers": [
        "Die Ortsinformationen als zugänglicher Text."
      ],
      "hint": "Der Inhalt ist die Basisfunktion.",
      "feedback": "Grundinformationen bleiben nutzbar.",
      "signals": [
        "Nur ein leerer Animationsplatzhalter."
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "formular",
      "prompt": "Welche Umsetzung entspricht dem Prinzip besser?",
      "options": [
        "Eine reine Animation ersetzt sämtliche Formularbeschriftungen.",
        "Ein beschriftetes Formular funktioniert grundsätzlich, Zusatzfunktionen verbessern es."
      ],
      "answers": [
        "Ein beschriftetes Formular funktioniert grundsätzlich, Zusatzfunktionen verbessern es."
      ],
      "hint": "Beginne mit der Kernfunktion.",
      "feedback": "Erweiterungen sollen die Basis nicht verdecken."
    },
    "repair": {
      "type": "free",
      "context": "architekturbegriff",
      "prompt": "Wie heißt der Webdesignansatz, der auf einer funktionierenden Basis aufbaut und verfügbare Zusatzfunktionen ergänzt?",
      "answers": [
        "Progressive Enhancement",
        "progressive Verbesserung"
      ],
      "wrong": [
        "Graceful degradation allein",
        "Lazy Loading"
      ],
      "hint": "Der englische Begriff beginnt mit Progressive.",
      "feedback": "Das Prinzip heißt Progressive Enhancement."
    },
    "transfer": {
      "type": "free",
      "context": "offlineansicht",
      "prompt": "Ein optionales Diagramm fehlt. Welche einfache Darstellungsform kann dieselben Werte barrierearm bereitstellen?",
      "answers": [
        "Tabelle",
        "Datentabelle",
        "Texttabelle",
        "Liste",
        "Text"
      ],
      "wrong": [
        "Leere Fläche",
        "Ladeanimation"
      ],
      "hint": "Die Werte selbst müssen zugänglich bleiben.",
      "feedback": "Tabelle oder Text kann die Grundinformation erhalten."
    }
  },
  {
    "id": "focus-return-trigger",
    "node": "s34-evo10-accessibility-focus",
    "category": "sequence",
    "title": "Tastaturfokus nach einem Dialog sinnvoll wiederherstellen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s34-evo10-accessibility-focus-q2",
        "answers": [
          "Zwangsläufig an den Anfang des gesamten Dokuments"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Nach Schließen eines modalen Dialogs kehrt der Fokus normalerweise zum auslösenden Element oder einem logisch passenden Nachfolger zurück.",
    "alternative": "Frage, wo der Nutzer seine begonnene Aktion sinnvoll fortsetzen kann.",
    "example": "Ein Einstellungsdialog wird von einem Button geöffnet; nach Schließen erhält dieser Button wieder den Fokus.",
    "counterexample": "Ein Sprung an den Dokumentanfang kann die Orientierung unnötig erschweren.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "dialogablauf",
      "prompt": "Ein Nutzer öffnet einen Hilfedialog mit der Tastatur. Wohin sollte der Fokus nach dem Schließen normalerweise zurückkehren?",
      "options": [
        "Zum Hilfebutton",
        "Immer zum Seitenanfang"
      ],
      "answers": [
        "Zum Hilfebutton"
      ],
      "hint": "Dort begann die Interaktion.",
      "feedback": "Der Auslöser ist der übliche Rückkehrpunkt.",
      "signals": [
        "Immer zum Seitenanfang"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "sonderfall",
      "prompt": "Der auslösende Button wurde beim Bestätigen gelöscht. Was ist sinnvoll?",
      "options": [
        "Den Fokus zwingend auf ein nicht mehr existierendes Element setzen.",
        "Einen logisch passenden verbleibenden Fokuspunkt wählen."
      ],
      "answers": [
        "Einen logisch passenden verbleibenden Fokuspunkt wählen."
      ],
      "hint": "Prüfe, welche Elemente noch vorhanden sind.",
      "feedback": "Der nächste sinnvolle Fokuspunkt erhält Orientierung."
    },
    "repair": {
      "type": "free",
      "context": "barrierefreiheit",
      "prompt": "Wie heißt der Zustand eines UI-Elements, das die aktuelle Tastatureingabe erhält?",
      "answers": [
        "Fokus",
        "Tastaturfokus",
        "Focus"
      ],
      "wrong": [
        "Hover",
        "Zoom"
      ],
      "hint": "Es geht um das aktive Tastaturziel.",
      "feedback": "Das Element besitzt Fokus."
    },
    "transfer": {
      "type": "free",
      "context": "lernapp",
      "prompt": "Eine Hilfekarte wird über den Button Hinweis geöffnet und geschlossen. Welches Element ist normalerweise das passende Rückkehrziel?",
      "answers": [
        "Hinweis",
        "Hinweisbutton",
        "Button Hinweis",
        "auslösender Button",
        "Auslöser"
      ],
      "wrong": [
        "Seitenanfang",
        "beliebiger Link"
      ],
      "hint": "Das Element, das die Karte geöffnet hat.",
      "feedback": "Der Hinweisbutton erhält normalerweise den Fokus zurück."
    }
  },
  {
    "id": "baseline-imbalanced-accuracy",
    "node": "s36-evo10-baseline-models",
    "category": "arithmetic",
    "title": "Mehrheitsklassen-Baseline bei ungleichen Klassenanteilen richtig berechnen",
    "status": "author-draft",
    "triggers": [
      {
        "item": "s36-evo10-baseline-models-q2",
        "answers": [
          "5 %"
        ],
        "type": "choice"
      }
    ],
    "explanation": "Eine konstante Mehrheitsklassenvorhersage erzielt eine Genauigkeit entsprechend dem Anteil der Mehrheitsklasse.",
    "alternative": "Zähle alle Beispiele, bei denen die immer gleiche Vorhersage tatsächlich stimmt.",
    "example": "Bei 95 % Klasse A erzielt die konstante Vorhersage A 95 % Genauigkeit.",
    "counterexample": "Hohe Accuracy allein zeigt bei stark ungleichen Klassen nicht, dass die Minderheitsklasse erkannt wird.",
    "prerequisites": [],
    "diagnostic": {
      "type": "choice",
      "context": "klassifikation",
      "prompt": "90 von 100 Beispielen sind Klasse X. Ein Modell sagt immer X. Welche Accuracy ergibt sich?",
      "options": [
        "90 %",
        "10 %"
      ],
      "answers": [
        "90 %"
      ],
      "hint": "Wie viele der 100 Vorhersagen stimmen?",
      "feedback": "90 sind korrekt.",
      "signals": [
        "10 %"
      ]
    },
    "contrast": {
      "type": "choice",
      "context": "metriken",
      "prompt": "Was sagt 90 % Accuracy bei einer konstanten Mehrheitsvorhersage über die Minderheitsklasse aus?",
      "options": [
        "Sie kann vollständig unerkannt bleiben.",
        "Die Minderheitsklasse wird zwangsläufig gut erkannt."
      ],
      "answers": [
        "Sie kann vollständig unerkannt bleiben."
      ],
      "hint": "Die Minderheitsklasse wird nie vorhergesagt.",
      "feedback": "Accuracy allein reicht nicht für diese Beurteilung."
    },
    "repair": {
      "type": "number",
      "context": "datensatz",
      "prompt": "In einem Datensatz sind 160 von 200 Beispielen Klasse A. Wie viel Prozent Accuracy erzielt immer A?",
      "answers": [
        "80"
      ],
      "hint": "160/200·100.",
      "feedback": "80 %."
    },
    "transfer": {
      "type": "number",
      "context": "vergleichsmodell",
      "prompt": "Ein Klassifikator sagt immer die Klasse voraus, die 420 von 600 Fällen umfasst. Welche Genauigkeit in Prozent erreicht er?",
      "answers": [
        "70"
      ],
      "hint": "420/600=0,7.",
      "feedback": "70 %."
    }
  }
],
  {"id":"polynomial-degree-count","node":"s12-t4-grundlagen","category":"concept","title":"Polynomgrad statt Anzahl der Terme","status":"author-draft","triggers":[{"item":"s12-t4-grundlagen-i2","answers":["2"],"type":"number"}],"explanation":"Der Grad ist die höchste Potenz mit nichtverschwindendem Koeffizienten.","alternative":"Ordne Terme nach ihren Exponenten.","example":"7x⁵+2 hat Grad fünf.","counterexample":"Zwei Terme bedeuten nicht Grad zwei.","prerequisites":[],"diagnostic":{"type":"number","context":"Terme","prompt":"Grad von 3x⁴+x?","answers":["4"],"hint":"Höchster Exponent.","feedback":"4.","signals":["2"]},"contrast":{"type":"number","context":"Nullkoeffizient","prompt":"Grad von 0x⁶+2x²+1?","answers":["2"],"hint":"Nullterm entfällt.","feedback":"2."},"repair":{"type":"number","context":"Vereinfachen","prompt":"Grad von x⁵−x⁵+4x³+8?","answers":["3"],"hint":"Gleichartige Terme zusammenfassen.","feedback":"3."},"transfer":{"type":"number","context":"Funktionsmodell","prompt":"Grad von 3t²+0,1t⁷+9?","answers":["7"],"hint":"Auch kleine Koeffizienten zählen.","feedback":"7."}},
  {"id":"system-elimination-missing-division","node":"s12-t5-grundlagen","category":"sequence","title":"Nach Elimination durch Koeffizienten teilen","status":"author-draft","triggers":[{"item":"s12-t5-grundlagen-i2","answers":["6"],"type":"number"}],"explanation":"Nach Addition der Gleichungen muss die neue Gleichung gelöst werden.","alternative":"Schreibe die Koeffizienten mit.","example":"x+y=7 und x−y=3 ergibt 2x=10, x=5.","counterexample":"10 ist nicht direkt x.","prerequisites":[],"diagnostic":{"type":"number","context":"Addition","prompt":"x+y=9, x−y=3: x?","answers":["6"],"hint":"Addieren, durch zwei teilen.","feedback":"2x=12.","signals":["12"]},"contrast":{"type":"number","context":"Koeffizient","prompt":"3x=18: x?","answers":["6"],"hint":"Beide Seiten durch drei.","feedback":"6."},"repair":{"type":"number","context":"Gleichungen","prompt":"2x+y=14, x−y=1: x?","answers":["5"],"hint":"Addiert 3x=15.","feedback":"5."},"transfer":{"type":"number","context":"Ticketmodell","prompt":"Zwei Preise x,y erfüllen x+y=18 und x−y=4. x in Euro?","answers":["11"],"hint":"2x=22.","feedback":"11."}},
  {"id":"triangle-angle-sum-not-third","node":"s13-t1-grundlagen","category":"rule","title":"Bekannte Winkel von 180 Grad abziehen","status":"author-draft","triggers":[{"item":"s13-t1-grundlagen-i2","answers":["110"],"type":"number"}],"explanation":"Die Innenwinkel eines ebenen Dreiecks ergeben 180°.","alternative":"Die Summe bekannter Winkel ist ein Zwischenergebnis.","example":"Bei 30° und 60° fehlt 90°.","counterexample":"Bei 20° und 40° fehlt 120°, nicht 60°.","prerequisites":[],"diagnostic":{"type":"number","context":"Dreieck","prompt":"Innenwinkel 35° und 45°: dritter Winkel?","answers":["100"],"hint":"Von 180 abziehen.","feedback":"180−80=100.","signals":["80"]},"contrast":{"type":"number","context":"Winkelvergleich","prompt":"Innenwinkel 20° und 40°: dritter Winkel?","answers":["120"],"hint":"180−60.","feedback":"120°."},"repair":{"type":"number","context":"Konstruktion","prompt":"Innenwinkel 72° und 31°: dritter Winkel?","answers":["77"],"hint":"180−72−31.","feedback":"77°."},"transfer":{"type":"number","context":"Dachquerschnitt","prompt":"Beide Basiswinkel eines dreieckigen Querschnitts sind je 48°. Spitzenwinkel?","answers":["84"],"hint":"Beide abziehen.","feedback":"180−96=84."}},
  {"id":"cuboid-volume-addition","node":"s13-t2-grundlagen","category":"rule","title":"Volumen als Produkt berechnen","status":"author-draft","triggers":[{"item":"s13-t2-grundlagen-i2","answers":["9"],"type":"number"}],"explanation":"Quader­volumen ist Grundfläche mal Höhe.","alternative":"Zähle Würfel pro Schicht und Schichten.","example":"2×4×3 enthält 24 Einheitswürfel.","counterexample":"2+4+3 zählt keine Kubikeinheiten.","prerequisites":[],"diagnostic":{"type":"number","context":"Würfelmodell","prompt":"Quader 2×5×3 cm: Volumen in cm³?","answers":["30"],"hint":"Drei Maße multiplizieren.","feedback":"30.","signals":["10"]},"contrast":{"type":"number","context":"Fläche","prompt":"Rechteck 2×5 cm: Fläche in cm²?","answers":["10"],"hint":"Nur zwei Dimensionen.","feedback":"10."},"repair":{"type":"number","context":"Packung","prompt":"Karton 4×7×2 cm: Volumen in cm³?","answers":["56"],"hint":"28 mal 2.","feedback":"56."},"transfer":{"type":"number","context":"Behälter","prompt":"Rechteckiger Behälter 10×8×6 cm: Volumen in cm³?","answers":["480"],"hint":"Alle Innenmaße multiplizieren.","feedback":"480."}},
  {"id":"sine-ratio-inversion","node":"s13-t4-grundlagen","category":"rule","title":"Sinusverhältnis nicht umkehren","status":"author-draft","triggers":[{"item":"s13-t4-grundlagen-i2","answers":["1,6666666667"],"type":"number"}],"explanation":"Sinus ist Gegenkathete/Hypotenuse.","alternative":"Die Hypotenuse ist die längste Seite.","example":"4/5=0,8.","counterexample":"5/4 ist nicht der Sinus.","prerequisites":[],"diagnostic":{"type":"number","context":"Dreieck","prompt":"Gegenkathete 5, Hypotenuse 10: sin α als Dezimalzahl?","answers":["0.5"],"hint":"Gegenkathete im Zähler.","feedback":"0,5.","signals":["2"]},"contrast":{"type":"number","context":"Plausibilität","prompt":"Gegenkathete 6, Hypotenuse 10: sin α?","answers":["0.6"],"hint":"Quotient kleiner als eins.","feedback":"0,6."},"repair":{"type":"number","context":"Rechnung","prompt":"Gegenkathete 7, Hypotenuse 25: sin α?","answers":["0.28"],"hint":"7 durch 25.","feedback":"0,28."},"transfer":{"type":"number","context":"Neigung","prompt":"Modellrampe mit 3 m Höhendifferenz und 12 m schräger Länge: Sinus des Neigungswinkels?","answers":["0.25"],"hint":"Höhe durch schräge Länge.","feedback":"3/12=0,25."}},
  {"id":"arithmetic-sequence-multiplying","node":"s14-t2-grundlagen","category":"rule","title":"Konstante Differenz statt Verdopplung","status":"author-draft","triggers":[{"item":"s14-t2-grundlagen-i2","answers":["22"],"type":"number"}],"explanation":"Arithmetische Folgen addieren dieselbe Differenz.","alternative":"Berechne benachbarte Differenzen.","example":"4,7,10,13: plus drei.","counterexample":"Verdopplung führt zu einer anderen Folge.","prerequisites":[],"diagnostic":{"type":"number","context":"Folge","prompt":"3,7,11,15,… nächstes Glied?","answers":["19"],"hint":"Differenz vier.","feedback":"19.","signals":["30"]},"contrast":{"type":"number","context":"Geometrische Folge","prompt":"2,4,8,16,… nächstes Glied?","answers":["32"],"hint":"Hier Faktor zwei.","feedback":"32."},"repair":{"type":"number","context":"Abstieg","prompt":"20,17,14,11,… nächstes Glied?","answers":["8"],"hint":"Differenz −3.","feedback":"8."},"transfer":{"type":"number","context":"Sparmodell","prompt":"Ohne Zinsen nach gleichen Einzahlungen: 30,45,60,75 Euro. Nächster Stand?","answers":["90"],"hint":"Je Einzahlung 15 Euro.","feedback":"90."}},
  {"id":"geometric-series-ratio-not-sum","node":"s14-t3-grundlagen","category":"concept","title":"Quotient einer Reihe nicht als Summe lesen","status":"author-draft","triggers":[{"item":"s14-t3-grundlagen-i2","answers":["0.5"],"type":"number"}],"explanation":"Für |q| kleiner als eins gilt Summe 1/(1−q).","alternative":"q bestimmt die Folgeterme, nicht die Gesamtsumme.","example":"Bei q=1/2 ist die Summe 2.","counterexample":"Der Startterm ist bereits 1.","prerequisites":[],"diagnostic":{"type":"number","context":"Reihe","prompt":"Summe 1+1/4+1/16+… auf zwei Dezimalstellen gerundet?","answers":["1.33"],"hint":"1/(1−0,25).","feedback":"4/3≈1,33.","signals":["0.25"]},"contrast":{"type":"number","context":"Startterm","prompt":"Für q=0: Summe 1+q+q²+…?","answers":["1"],"hint":"Der Startterm bleibt.","feedback":"1."},"repair":{"type":"number","context":"Grenzwert","prompt":"q=0,75. Berechne 1/(1−q).","answers":["4"],"hint":"Nenner 0,25.","feedback":"4."},"transfer":{"type":"number","context":"Wegmodell","prompt":"Ein Weg besteht aus 8 m, danach 4 m, 2 m und immer halb so viel. Gesamtlänge im Grenzwert?","answers":["16"],"hint":"8/(1−0,5).","feedback":"16."}},
  {"id":"integral-height-without-width","node":"s14-t7-grundlagen","category":"concept","title":"Konstante Rate über das Intervall akkumulieren","status":"author-draft","triggers":[{"item":"s14-t7-grundlagen-i2","answers":["2"],"type":"number"}],"explanation":"Integral einer Konstanten c über [a,b] ist c·(b−a).","alternative":"Zeichne das Rechteck unter der Funktion.","example":"f=4 auf [1,3] ergibt 8.","counterexample":"Der Funktionswert 4 allein ist nicht das Integral.","prerequisites":[],"diagnostic":{"type":"number","context":"Rechteck","prompt":"Integral von 3 über [0,5]?","answers":["15"],"hint":"Höhe mal Breite.","feedback":"15.","signals":["3"]},"contrast":{"type":"number","context":"Verschiebung","prompt":"Integral von 3 über [2,3]?","answers":["3"],"hint":"Breite eins.","feedback":"3."},"repair":{"type":"number","context":"Orientierung","prompt":"Integral von −2 über [1,5]?","answers":["-8"],"hint":"Negative Höhe mal Breite.","feedback":"−8."},"transfer":{"type":"number","context":"Zufluss","prompt":"Konstanter Zufluss 4 Liter pro Minute über 7 Minuten. Gesamtmenge in Litern?","answers":["28"],"hint":"Rate mal Dauer.","feedback":"28."}},
  {"id":"vector-sign-loss","node":"s15-t1-grundlagen","category":"arithmetic","title":"Vorzeichen bei Vektoraddition erhalten","status":"author-draft","triggers":[{"item":"s15-t1-grundlagen-07-recall","answers":["6"],"type":"number"}],"explanation":"Vektoren komponentenweise mit Vorzeichen addieren.","alternative":"Negative Komponenten bedeuten entgegengesetzte Richtung.","example":"(3,2)+(−5,1)=(−2,3).","counterexample":"3+5 ist nicht 3+(−5).","prerequisites":[],"diagnostic":{"type":"number","context":"Koordinaten","prompt":"Erste Komponente von (4,2)+(−7,5)?","answers":["-3"],"hint":"4−7.","feedback":"−3.","signals":["11"]},"contrast":{"type":"number","context":"Zweite Komponente","prompt":"Zweite Komponente von (4,2)+(−7,5)?","answers":["7"],"hint":"2+5.","feedback":"7."},"repair":{"type":"number","context":"Vektorrechnung","prompt":"Erste Komponente von (−6,8)+(2,−1)?","answers":["-4"],"hint":"−6+2.","feedback":"−4."},"transfer":{"type":"number","context":"Karte","prompt":"Ein Objekt bewegt sich 9 m nach Osten, dann 13 m nach Westen. Netto-Ostkomponente in Metern?","answers":["-4"],"hint":"Westen zählt negativ.","feedback":"9−13=−4."}},
  {"id":"determinant-diagonal-sum","node":"s15-t5-grundlagen","category":"concept","title":"Determinante einer Diagonalmatrix ist Produkt","status":"author-draft","triggers":[{"item":"s15-t5-grundlagen-i2","answers":["5"],"type":"number"}],"explanation":"Bei einer Diagonalmatrix ist die Determinante das Produkt der Diagonalelemente.","alternative":"Bei 2×2 gilt ad−bc; b und c sind null.","example":"diag(4,5) hat Determinante 20.","counterexample":"Die Summe 9 ist die Spur.","prerequisites":[],"diagnostic":{"type":"number","context":"Matrix","prompt":"Determinante von diag(3,4)?","answers":["12"],"hint":"Multiplizieren.","feedback":"12.","signals":["7"]},"contrast":{"type":"number","context":"Spur","prompt":"Spur von diag(3,4)?","answers":["7"],"hint":"Addieren.","feedback":"7."},"repair":{"type":"number","context":"Nullfaktor","prompt":"Determinante von diag(0,8)?","answers":["0"],"hint":"Ein Nullfaktor reicht.","feedback":"0."},"transfer":{"type":"number","context":"Flächenmodell","prompt":"Lineare Abbildung skaliert x mit 2 und y mit 5. Flächenfaktor?","answers":["10"],"hint":"Betrag der Determinante.","feedback":"10."}},
  {"id":"quadrat-presence-versus-abundance","node":"s109-feldbuch-quadrat","category":"concept","title":"Präsenz pro Probefläche statt Individuenzahl","status":"author-draft","triggers":[{"item":"s109-feldbuch-quadrat-q1","answers":["12"],"type":"number"}],"explanation":"Eine besetzte Fläche zählt bei Präsenzzählung einmal.","alternative":"Trenne besetzte Flächen und Triebe.","example":"30 Triebe in einer Fläche ergeben eine besetzte Fläche.","counterexample":"Viele Triebe sind nicht viele Flächen.","prerequisites":[],"diagnostic":{"type":"number","context":"Wiesenraster","prompt":"Drei Quadrate enthalten 0,4,9 Triebe. Wie viele sind besetzt?","answers":["2"],"hint":"Zähle Quadrate mit mindestens einem Trieb.","feedback":"Zwei.","signals":["13"]},"contrast":{"type":"number","context":"Abundanz","prompt":"Dieselben drei Quadrate enthalten 0,4,9 Triebe. Gesamtzahl Triebe?","answers":["13"],"hint":"Individuen zählen.","feedback":"13."},"repair":{"type":"number","context":"Proben","prompt":"Fünf Quadrate enthalten 3,0,0,8,1 Triebe. Besetzte Quadrate?","answers":["3"],"hint":"Zähle positive Werte.","feedback":"Drei."},"transfer":{"type":"number","context":"Monitoring","prompt":"20 Probeflächen, Art auf 8 vorhanden. Präsenzanteil in Prozent?","answers":["40"],"hint":"8/20·100.","feedback":"40 %."}},
  {"id":"survey-denominator-missing-members","node":"s16-feldbuch-grenzen","category":"concept","title":"Bezugsgruppe einschließlich fehlender Antworten","status":"author-draft","triggers":[{"item":"s16-feldbuch-grenzen-q1","answers":["24"],"type":"number"}],"explanation":"Für einen Anteil unter allen Mitgliedern ist die Gesamtzahl der Nenner.","alternative":"Unterscheide Antwortende und Zielgruppe.","example":"Bei 30 Mitgliedern, 20 Antworten bleibt 30 der Nenner für alle.","counterexample":"20 beantwortet nur Fragen zur antwortenden Teilgruppe.","prerequisites":[],"diagnostic":{"type":"number","context":"Abstimmung","prompt":"40 Mitglieder, 30 Antworten. Nenner für Anteil aller Mitglieder?","answers":["40"],"hint":"Alle sind Zielgruppe.","feedback":"40.","signals":["30"]},"contrast":{"type":"number","context":"Teilgruppe","prompt":"40 Mitglieder, 30 Antworten, 15 Ja. Nenner für Anteil unter Antwortenden?","answers":["30"],"hint":"Nur Antwortende.","feedback":"30."},"repair":{"type":"number","context":"Grenzen","prompt":"50 Mitglieder, 30 Antworten, 20 Ja. Untergrenze der Ja-Quote aller in Prozent?","answers":["40"],"hint":"Keine weiteren Ja annehmen.","feedback":"20/50·100=40."},"transfer":{"type":"number","context":"Befragung","prompt":"100 eingeladene Personen, 70 Antworten, 42 Ja. Obergrenze des Ja-Anteils aller in Prozent?","answers":["72"],"hint":"30 fehlende könnten Ja sein.","feedback":"(42+30)/100·100=72."}},
  {"id":"raster-cell-center-edge","node":"s62-feldbuch-rastermitte","category":"concept","title":"Zellmitte nicht mit Zellkante gleichsetzen","status":"author-draft","triggers":[{"item":"s62-feldbuch-rastermitte-q1","answers":["1"],"type":"number"}],"explanation":"Die Mitte liegt eine halbe Zellbreite von der linken Kante entfernt.","alternative":"Halbiere die Strecke.","example":"Zelle x=10 bis 14: Mitte 12.","counterexample":"14 ist die rechte Kante.","prerequisites":[],"diagnostic":{"type":"number","context":"Raster","prompt":"Zelle x=0 bis x=8: Mittelpunktkoordinate?","answers":["4"],"hint":"Breite halbieren.","feedback":"4.","signals":["8"]},"contrast":{"type":"number","context":"Kante","prompt":"Zelle x=2 bis x=8: rechte Kante?","answers":["8"],"hint":"Grenze statt Mitte.","feedback":"8."},"repair":{"type":"number","context":"Versatz","prompt":"Linke Kante 15, Breite 6: Mitte?","answers":["18"],"hint":"15+6/2.","feedback":"18."},"transfer":{"type":"number","context":"Kartenpixel","prompt":"Linke Kante 120 m, Breite 20 m: Mittelpunktkoordinate in Metern?","answers":["130"],"hint":"Halbe Breite addieren.","feedback":"130."}},
  {"id":"linear-forcing-ignore-coefficient","node":"s126-10x14-atlas-linear-forcing","category":"rule","title":"Stationären Zustand durch Koeffizienten teilen","status":"author-draft","triggers":[{"item":"s126-10x14-atlas-linear-forcing-q1","answers":["12"],"type":"number"}],"explanation":"Im konstanten Zustand ist die Ableitung null; bei y′+ay=b bleibt ay=b.","alternative":"Setze y′=0, dann löse nach y.","example":"y′+2y=10: y=5.","counterexample":"y=10 wäre nur bei a=1 korrekt.","prerequisites":[],"diagnostic":{"type":"number","context":"Modellgleichung","prompt":"Konstante Lösung von y′+4y=20?","answers":["5"],"hint":"4y=20.","feedback":"5.","signals":["20"]},"contrast":{"type":"number","context":"Spezialfall","prompt":"Konstante Lösung von y′+y=7?","answers":["7"],"hint":"Ableitung null, y nicht zwingend.","feedback":"7."},"repair":{"type":"number","context":"Gleichgewicht","prompt":"Konstante Lösung von y′+5y=−15?","answers":["-3"],"hint":"Durch fünf teilen.","feedback":"−3."},"transfer":{"type":"number","context":"Temperaturmodell","prompt":"Modell einer Temperaturdifferenz y′+0,5y=6. Stationäre Differenz?","answers":["12"],"hint":"0,5y=6.","feedback":"12."}},
  {"id":"climate-weather-single-day","node":"s25-t4-grundlagen","category":"model","title":"Wetter und Klimaprojektion auseinanderhalten","explanation":"Klimaprojektionen beschreiben statistische Eigenschaften unter Modellannahmen, nicht den exakten Wetterablauf eines bestimmten Tages.","alternative":"Vergleiche Verteilungen über viele Jahre statt Kalenderdaten.","example":"Eine Projektion kann eine Zunahme heißer Tage untersuchen.","counterexample":"Ein kühler Tag widerlegt keinen langfristigen Erwärmungstrend.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s25-t4-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Projektion","prompt":"Was ist für eine langfristige Klimaprojektion ein sinnvolles Ergebnis?","answers":["Verteilung der Sommertemperaturen"],"options":["Temperatur am 7. Juli in 2070","Verteilung der Sommertemperaturen"],"hint":"Frage nach einer statistischen Größe.","feedback":"Verteilung der Sommertemperaturen. Frage nach einer statistischen Größe.","signals":["Temperatur am 7. Juli in 2070"]},"contrast":{"type":"choice","context":"Wetterdienst","prompt":"Welche Frage betrifft Wetter?","answers":["Regnet es morgen in der Stadt?"],"options":["Wie ändert sich die mittlere Niederschlagsmenge über Jahrzehnte?","Regnet es morgen in der Stadt?"],"hint":"Achte auf den Zeitraum.","feedback":"Regnet es morgen in der Stadt?. Achte auf den Zeitraum."},"repair":{"type":"choice","context":"Auswertung","prompt":"Eine Region hat 30 Jahre Messwerte. Welche Auswertung beschreibt Klima eher?","answers":["Häufigkeit heißer Tage pro Jahr"],"options":["Nur der heutige Höchstwert","Häufigkeit heißer Tage pro Jahr"],"hint":"Vergleiche viele Jahre.","feedback":"Häufigkeit heißer Tage pro Jahr. Vergleiche viele Jahre."},"transfer":{"type":"free","context":"Stadtplanung","prompt":"Eine Modellstudie vergleicht die Häufigkeit heißer Tage in zwei 30-jährigen Zeiträumen. Untersucht sie Wetter oder Klima?","answers":["Klima"],"hint":"Achte auf Häufigkeiten über Jahrzehnte.","feedback":"Klima: langfristige Verteilungen statt einzelner Wettertage."}},
  {"id":"climate-proxy-not-thermometer","node":"s25-t5-grundlagen","category":"source","title":"Indirekte Klimaarchive als Evidenz erkennen","explanation":"Ein Proxy liefert indirekte Hinweise auf vergangene Umweltbedingungen, wenn die Beziehung fachlich kalibriert ist.","alternative":"Unterscheide Messgröße und rekonstruierte Zielgröße.","example":"Isotopenverhältnisse in Eis können Hinweise auf frühere Temperaturen geben.","counterexample":"Ein Isotopenwert ist nicht unmittelbar eine Thermometerablesung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s25-t5-grundlagen-i2","answers":["Nein"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Eisarchiv","prompt":"Wie lässt sich ein Eisbohrkern zur Klimageschichte nutzen?","answers":["Über kalibrierte indirekte Indikatoren"],"options":["Nur wenn ein Thermometer mit eingefroren war","Über kalibrierte indirekte Indikatoren"],"hint":"Suche indirekte Hinweise.","feedback":"Über kalibrierte indirekte Indikatoren. Suche indirekte Hinweise.","signals":["Nur wenn ein Thermometer mit eingefroren war"]},"contrast":{"type":"choice","context":"Messverfahren","prompt":"Was ist eine direkte Temperaturmessung?","answers":["Eine Thermometerablesung"],"options":["Eine Thermometerablesung","Die Breite eines alten Baumrings"],"hint":"Unterscheide Messung und Proxy.","feedback":"Eine Thermometerablesung. Unterscheide Messung und Proxy."},"repair":{"type":"choice","context":"Rekonstruktion","prompt":"Wie gehst du mit einem Proxy um, den auch Niederschlag beeinflusst?","answers":["Einflussfaktoren und Unsicherheit prüfen"],"options":["Jeden Wert ausschließlich als Temperatur behandeln","Einflussfaktoren und Unsicherheit prüfen"],"hint":"Ein Proxy kann mehrere Einflüsse haben.","feedback":"Einflussfaktoren und Unsicherheit prüfen. Ein Proxy kann mehrere Einflüsse haben."},"transfer":{"type":"free","context":"Baumarchiv","prompt":"Wie nennt man einen indirekten Indikator, der vergangene Umweltbedingungen rekonstruieren hilft?","answers":["Proxy"],"hint":"Gesucht ist ein Fachwort.","feedback":"Proxy. Gesucht ist ein Fachwort."}},
  {"id":"ocean-expansion-sea-level","node":"s25-t6-grundlagen","category":"model","title":"Thermische Ausdehnung und Wasserzufluss unterscheiden","explanation":"Erwärmtes Meerwasser nimmt unter typischen Meeresbedingungen mehr Volumen ein; zusätzliche Wassermasse ist dafür nicht nötig.","alternative":"Denke an dieselbe Wassermasse bei anderer Dichte.","example":"Ein Modellbecken mit gleicher Wassermasse kann bei Erwärmung einen höheren Pegel zeigen.","counterexample":"Steigender Meeresspiegel setzt nicht in jedem Fall Schmelzwasser voraus.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s25-t6-grundlagen-i2","answers":["Nein"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Modellbecken","prompt":"Ein geschlossenes Becken enthält gleich viel Meerwasser und wird erwärmt. Was kann sich erhöhen?","answers":["Das Volumen"],"options":["Das Volumen","Die Masse des Wassers durch die Erwärmung"],"hint":"Unterscheide Masse und Volumen.","feedback":"Das Volumen. Unterscheide Masse und Volumen.","signals":["Die Masse des Wassers durch die Erwärmung"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Welcher Vorgang führt zusätzlich Wasser in den Ozean?","answers":["Abfluss von schmelzendem Landeis"],"options":["Thermische Ausdehnung des vorhandenen Meerwassers","Abfluss von schmelzendem Landeis"],"hint":"Nur einer verändert die Wassermasse.","feedback":"Abfluss von schmelzendem Landeis. Nur einer verändert die Wassermasse."},"repair":{"type":"choice","context":"Meeresspiegel","prompt":"Welche zwei Mechanismen können den Pegel erhöhen?","answers":["Thermische Ausdehnung und zusätzliches Wasser"],"options":["Thermische Ausdehnung und zusätzliches Wasser","Ausschließlich zusätzliches Wasser"],"hint":"Berücksichtige beide Ursachen.","feedback":"Thermische Ausdehnung und zusätzliches Wasser. Berücksichtige beide Ursachen."},"transfer":{"type":"free","context":"Forschungsbericht","prompt":"Welcher Begriff bezeichnet die Volumenzunahme einer Substanz bei Erwärmung?","answers":["thermische Ausdehnung"],"hint":"Gesucht ist der physikalische Begriff.","feedback":"thermische Ausdehnung. Gesucht ist der physikalische Begriff."}},
  {"id":"weather-heat-wave-duration","node":"s24-t7-grundlagen","category":"generalization","title":"Einzelnen Hitzetag nicht automatisch als Hitzewelle bezeichnen","explanation":"Eine Hitzewelle umfasst eine Folge ungewöhnlich heißer Tage; genaue Kriterien hängen von der Definition ab.","alternative":"Prüfe Dauer und Schwellenwert gemeinsam.","example":"Mehrere heiße Tage können eine definierte Schwelle erfüllen.","counterexample":"Ein einzelner heißer Nachmittag genügt bei mehrtägiger Definition nicht.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s24-t7-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Zeitreihe","prompt":"Was braucht eine Definition einer mehrtägigen Hitzewelle?","answers":["Temperatur und Dauer"],"options":["Nur einen einzelnen Tageshöchstwert","Temperatur und Dauer"],"hint":"Achte auf mehrere Tage.","feedback":"Temperatur und Dauer. Achte auf mehrere Tage.","signals":["Nur einen einzelnen Tageshöchstwert"]},"contrast":{"type":"choice","context":"Einzeltag","prompt":"Drei kühle Tage und danach ein heißer Tag: Was lässt sich sicher sagen?","answers":["Es gab einen heißen Tag"],"options":["Es gab einen heißen Tag","Es gab nach jeder Definition eine Hitzewelle"],"hint":"Die Dauer fehlt.","feedback":"Es gab einen heißen Tag. Die Dauer fehlt."},"repair":{"type":"choice","context":"Regel","prompt":"Eine Modellregel verlangt mindestens drei Tage über 30 °C. 31, 32, 29, 33 °C: erfüllt?","answers":["Nein"],"options":["Ja","Nein"],"hint":"Der dritte Tag unterbricht die Serie.","feedback":"Nein. Der dritte Tag unterbricht die Serie."},"transfer":{"type":"number","context":"Zeitreihe neu","prompt":"Modellregel: mindestens drei aufeinanderfolgende Tage über 30 °C. Werte 31,32,33,29. Wie viele Tage dauert die erfüllte Serie?","answers":["3"],"hint":"Zähle aufeinanderfolgende Überschreitungen.","feedback":"3. Zähle aufeinanderfolgende Überschreitungen."}},
  {"id":"cell-signaling-external-receptor","node":"s27-t7-grundlagen","category":"model","title":"Signalwirkung ohne Eintritt des Signalstoffs","explanation":"Ein Signal kann durch Bindung an einen Membranrezeptor intrazelluläre Prozesse auslösen.","alternative":"Trenne äußeren Botenstoff und innere Weiterleitung.","example":"Ein membranständiger Rezeptor kann nach Bindung seine Aktivität verändern.","counterexample":"Nicht jeder Signalstoff muss die Membran passieren.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s27-t7-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Rezeptormodell","prompt":"Ein Botenstoff bindet außen an einen Rezeptor. Kann innen ein Signal entstehen?","answers":["Ja, durch Signalweiterleitung"],"options":["Ja, durch Signalweiterleitung","Nein, solange der Stoff außen bleibt"],"hint":"Die Rezeptorbindung verändert den Zustand.","feedback":"Ja, durch Signalweiterleitung. Die Rezeptorbindung verändert den Zustand.","signals":["Nein, solange der Stoff außen bleibt"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Was unterscheidet einen intrazellulären Rezeptor?","answers":["Der Rezeptor befindet sich im Zellinneren"],"options":["Der Rezeptor befindet sich im Zellinneren","Er sitzt zwingend außen an der Membran"],"hint":"Unterscheide Rezeptorort.","feedback":"Der Rezeptor befindet sich im Zellinneren. Unterscheide Rezeptorort."},"repair":{"type":"choice","context":"Signalweg","prompt":"Membranrezeptor aktiviert ein intrazelluläres Protein. Welche Kette ist plausibel?","answers":["Bindung → Rezeptoraktivierung → Signalweiterleitung"],"options":["Bindung → Rezeptoraktivierung → Signalweiterleitung","Signalstoff muss selbst das innere Protein ersetzen"],"hint":"Verfolge die Kette.","feedback":"Bindung → Rezeptoraktivierung → Signalweiterleitung. Verfolge die Kette."},"transfer":{"type":"free","context":"Zellmodell","prompt":"Wie heißt das Protein, das einen bestimmten Botenstoff erkennt und die Signalantwort auslöst?","answers":["Rezeptor"],"hint":"Gesucht ist der allgemeine Begriff.","feedback":"Rezeptor. Gesucht ist der allgemeine Begriff."}},
  {"id":"virus-host-dependence","node":"s28-t2-grundlagen","category":"model","title":"Viren und selbstständig vermehrungsfähige Zellen unterscheiden","explanation":"Viren benötigen geeignete Wirtszellen für die Replikation.","alternative":"Trenne Viruspartikel außerhalb der Zelle und Replikationsprozess.","example":"Ein Viruspartikel kann genetische Information tragen, ohne sich alleine zu vervielfältigen.","counterexample":"Eine Nährlösung ohne geeignete Wirtszellen genügt nicht für virale Replikation.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s28-t2-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Biologisches Modell","prompt":"Was braucht ein Virus für seine Replikation?","answers":["Geeignete Wirtszelle"],"options":["Geeignete Wirtszelle","Nur Wasser und Mineralstoffe"],"hint":"Virale Replikation nutzt zelluläre Prozesse.","feedback":"Geeignete Wirtszelle. Virale Replikation nutzt zelluläre Prozesse.","signals":["Nur Wasser und Mineralstoffe"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Was unterscheidet eine vermehrungsfähige Bakterienzelle grundsätzlich vom Viruspartikel?","answers":["Eigene zelluläre Vermehrungsmaschinerie"],"options":["Eigene zelluläre Vermehrungsmaschinerie","Beide benötigen zwingend eine andere lebende Zelle"],"hint":"Unterscheide Zellaufbau.","feedback":"Eigene zelluläre Vermehrungsmaschinerie. Unterscheide Zellaufbau."},"repair":{"type":"choice","context":"Klassifikation","prompt":"Ein Partikel repliziert nur in einem geeigneten Zelltyp. Welche Aussage ist vertretbar?","answers":["Wirtsabhängigkeit passt zu Viren"],"options":["Wirtsabhängigkeit passt zu Viren","Es ist damit unabhängig von Zellen"],"hint":"Beobachte die Voraussetzung.","feedback":"Wirtsabhängigkeit passt zu Viren. Beobachte die Voraussetzung."},"transfer":{"type":"free","context":"Transfer","prompt":"Wie nennt man eine Zelle, die für die Vermehrung eines Virus genutzt wird?","answers":["Wirtszelle"],"hint":"Gesucht ist der biologische Begriff.","feedback":"Wirtszelle. Gesucht ist der biologische Begriff."}},
  {"id":"homology-function-confusion","node":"s30-t2-grundlagen","category":"concept","title":"Gemeinsamen Grundbau von gleicher Funktion unterscheiden","explanation":"Homologie bezieht sich auf gemeinsame evolutionäre Herkunft; gleiche Funktion allein belegt sie nicht.","alternative":"Vergleiche strukturelle Entsprechungen und Abstammung.","example":"Menschenarm und Fledermausflügel besitzen einen entsprechenden Knochen-Grundbau.","counterexample":"Vogelflügel und Insektenflügel sind als Flugorgane nicht allein wegen ihrer Funktion homolog.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s30-t2-grundlagen-i2","answers":["Nein"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Vergleich","prompt":"Warum gelten Menschenarm und Walflosse im Grundbau als homolog?","answers":["Gemeinsame Abstammung des Grundbaus"],"options":["Weil beide dieselbe Bewegung ausführen","Gemeinsame Abstammung des Grundbaus"],"hint":"Funktion und Herkunft trennen.","feedback":"Gemeinsame Abstammung des Grundbaus. Funktion und Herkunft trennen.","signals":["Weil beide dieselbe Bewegung ausführen"]},"contrast":{"type":"choice","context":"Analogie","prompt":"Welche Aussage ist bei gleicher Funktion zulässig?","answers":["Ähnliche Funktion allein belegt keine Homologie"],"options":["Ähnliche Funktion allein belegt keine Homologie","Gleiche Funktion beweist gemeinsame Herkunft"],"hint":"Suche weitere Evidenz.","feedback":"Ähnliche Funktion allein belegt keine Homologie. Suche weitere Evidenz."},"repair":{"type":"choice","context":"Knochenmodell","prompt":"Zwei Gliedmaßen haben entsprechenden Knochenbau, aber andere Funktion. Was ist plausibel?","answers":["Homologie trotz Funktionsunterschied"],"options":["Homologie trotz Funktionsunterschied","Homologie ist ausgeschlossen"],"hint":"Grundbau kann sich umformen.","feedback":"Homologie trotz Funktionsunterschied. Grundbau kann sich umformen."},"transfer":{"type":"free","context":"Evolution","prompt":"Walflosse und Maulwurfvorderbein haben trotz unterschiedlicher Nutzung einen gemeinsamen evolutionären Knochen-Grundbau. Homologie oder Analogie bezogen auf diesen Grundbau?","answers":["Homologie"],"hint":"Gemeinsame Herkunft ist entscheidend.","feedback":"Der Grundbau ist homolog."}},
  {"id":"loop-iterations-not-elements-sum","node":"s32-t2-grundlagen","category":"sequence","title":"Schleifendurchläufe statt Summe der Werte zählen","explanation":"Bei einer Schleife über eine Liste entspricht die Durchlaufzahl normalerweise der Zahl der Elemente, nicht ihrer Summe.","alternative":"Verfolge je einen Durchlauf pro Element.","example":"[7,8] hat zwei Elemente und zwei Durchläufe.","counterexample":"7+8=15 zählt die Werte, nicht die Durchläufe.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s32-t2-grundlagen-i2","answers":["12"],"type":"number"}],"diagnostic":{"type":"choice","context":"Liste","prompt":"Eine Schleife besucht jedes Element von [3,5,9] einmal. Durchläufe?","answers":["3"],"options":["3","17"],"hint":"Zähle Positionen.","feedback":"3. Zähle Positionen.","signals":["17"]},"contrast":{"type":"choice","context":"Summe","prompt":"Eine Schleife addiert 3,5,9. Was ist die Summe?","answers":["17"],"options":["3","17"],"hint":"Jetzt wird addiert.","feedback":"17. Jetzt wird addiert."},"repair":{"type":"choice","context":"Filter","prompt":"Eine Schleife besucht [2,4,6,8], verarbeitet aber nur Werte >4. Besuchte Elemente?","answers":["4"],"options":["4","2"],"hint":"Besuch und Verarbeitung trennen.","feedback":"4. Besuch und Verarbeitung trennen."},"transfer":{"type":"number","context":"Messdaten","prompt":"Eine Schleife besucht jeden Eintrag von [9,0,9,3,3] genau einmal. Durchläufe?","answers":["5"],"hint":"Zähle Einträge.","feedback":"5. Zähle Einträge."}},
  {"id":"fairness-aggregate-accuracy","node":"s35-t7-grundlagen","category":"generalization","title":"Gesamtgenauigkeit nicht als Beweis fairer Gruppenleistung behandeln","explanation":"Ein Gesamtwert kann Unterschiede zwischen Teilgruppen verdecken.","alternative":"Vergleiche relevante Gruppenmetriken und Unsicherheit.","example":"Ein Modell kann insgesamt 90 % erreichen, während eine kleinere Gruppe deutlich schlechter abschneidet.","counterexample":"Hohe Gesamtgenauigkeit beweist keine gleichmäßige Fehlerverteilung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s35-t7-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Modellvergleich","prompt":"Gruppe A erreicht 95 %, B 60 %. Was bleibt trotz hoher Gesamtquote sichtbar?","answers":["Unterschiedliche Gruppenleistung"],"options":["Unterschiedliche Gruppenleistung","Gleiche Leistung in allen Gruppen"],"hint":"Achte auf Teilgruppen.","feedback":"Unterschiedliche Gruppenleistung. Achte auf Teilgruppen.","signals":["Gleiche Leistung in allen Gruppen"]},"contrast":{"type":"choice","context":"Daten","prompt":"Welche Aussage ist bei sehr kleinen Gruppen nötig?","answers":["Die Unsicherheit der Gruppenmetrik berücksichtigen"],"options":["Jede beobachtete Differenz ist sicher exakt","Die Unsicherheit der Gruppenmetrik berücksichtigen"],"hint":"Stichprobengröße beachten.","feedback":"Die Unsicherheit der Gruppenmetrik berücksichtigen. Stichprobengröße beachten."},"repair":{"type":"choice","context":"Auswertung","prompt":"Welche Prüfung ergänzt Gesamtgenauigkeit sinnvoll?","answers":["Geeignete Fehlerquoten nach Gruppen"],"options":["Geeignete Fehlerquoten nach Gruppen","Nur dieselbe Gesamtquote erneut berechnen"],"hint":"Vergleiche relevante Fehlertypen.","feedback":"Geeignete Fehlerquoten nach Gruppen. Vergleiche relevante Fehlertypen."},"transfer":{"type":"number","context":"Statistikmodell","prompt":"90 von 100 Fällen richtig in Gruppe A, 5 von 10 in Gruppe B. Genauigkeit in B als Prozent?","answers":["50"],"hint":"5/10·100.","feedback":"50. 5/10·100."}},
  {"id":"missing-is-not-zero","node":"s36-t2-grundlagen","category":"concept","title":"Fehlende Messung nicht als Nullwert interpretieren","explanation":"Ein fehlender Wert ist unbekannt; null kann eine tatsächlich beobachtete Menge sein.","alternative":"Kennzeichne Nichtmessung separat von einer Messung mit Ergebnis null.","example":"Ein ausgefallener Regensensor hat unbekannten Niederschlag.","counterexample":"0 mm Niederschlag ist eine gültige Beobachtung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s36-t2-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Messreihe","prompt":"Ein Sensor hat keinen Datensatz gespeichert. Wie kennzeichnest du den Wert?","answers":["Fehlend"],"options":["Sicher 0","Fehlend"],"hint":"Nichtmessung ist keine Nullmessung.","feedback":"Fehlend. Nichtmessung ist keine Nullmessung.","signals":["Sicher 0"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Ein funktionsfähiger Zähler erfasst keine Ereignisse. Ist 0 eine mögliche Beobachtung?","answers":["Ja"],"options":["Ja","Nein, immer fehlend"],"hint":"Hier wurde gemessen.","feedback":"Ja. Hier wurde gemessen."},"repair":{"type":"choice","context":"Auswertung","prompt":"Werte 4, fehlend, 8. Mittelwert der zwei beobachteten Werte?","answers":["6"],"options":["6","4"],"hint":"Teile durch zwei Beobachtungen.","feedback":"6. Teile durch zwei Beobachtungen."},"transfer":{"type":"number","context":"Datenbericht","prompt":"Werte 5, fehlend, 15. Mittelwert ausschließlich der vorhandenen Messungen?","answers":["10"],"hint":"20 durch zwei.","feedback":"10. 20 durch zwei."}},
  {"id":"index-write-cost","node":"s38-t5-grundlagen","category":"model","title":"Index verbessert nicht jede Datenbankoperation","explanation":"Ein Index kann Suchvorgänge beschleunigen, muss bei Änderungen aber gepflegt werden.","alternative":"Vergleiche Lesevorteil und Pflegeaufwand.","example":"Ein Index auf einer häufig gefilterten Spalte kann nützlich sein.","counterexample":"Viele Indizes können Schreibarbeit erhöhen.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s38-t5-grundlagen-i2","answers":["Nein"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Datenbank","prompt":"Was muss beim Einfügen eines Datensatzes zusätzlich geschehen, wenn passende Indizes existieren?","answers":["Indexeinträge aktualisieren"],"options":["Indexeinträge aktualisieren","Keine zusätzliche Arbeit"],"hint":"Indizes müssen konsistent bleiben.","feedback":"Indexeinträge aktualisieren. Indizes müssen konsistent bleiben.","signals":["Keine zusätzliche Arbeit"]},"contrast":{"type":"choice","context":"Abfrage","prompt":"Wann kann ein Index besonders nützlich sein?","answers":["Häufige gezielte Suche nach einem Schlüssel"],"options":["Ausschließlich vollständige Ausgabe aller Zeilen","Häufige gezielte Suche nach einem Schlüssel"],"hint":"Achte auf Selektivität.","feedback":"Häufige gezielte Suche nach einem Schlüssel. Achte auf Selektivität."},"repair":{"type":"choice","context":"Entwurf","prompt":"Eine Tabelle wird häufig beschrieben und selten durchsucht. Was ist sinnvoll?","answers":["Nutzen jedes Index prüfen"],"options":["Immer jede Spalte indizieren","Nutzen jedes Index prüfen"],"hint":"Vergleiche Lese- und Schreibkosten.","feedback":"Nutzen jedes Index prüfen. Vergleiche Lese- und Schreibkosten."},"transfer":{"type":"free","context":"Transfer","prompt":"Welcher Datenbankbegriff bezeichnet eine zusätzliche Suchstruktur, die auch Pflegeaufwand erzeugt?","answers":["Index"],"hint":"Gesucht ist die Struktur.","feedback":"Index. Gesucht ist die Struktur."}},
  {"id":"series-resistance-parallel-rule","node":"s41-t1-grundlagen","category":"rule","title":"Reihen- und Parallelschaltung unterscheiden","explanation":"In einer Reihenschaltung addieren sich Widerstände; der Strom ist durch beide gleich.","alternative":"Prüfe, ob ein einziger Strompfad vorliegt.","example":"3 Ω und 4 Ω in Reihe ergeben 7 Ω.","counterexample":"Die Kehrwertformel gehört zur Parallelschaltung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s41-t1-grundlagen-i2","answers":["1.7142857143"],"type":"number"}],"diagnostic":{"type":"choice","context":"Schaltbild","prompt":"Zwei Widerstände 5 Ω und 7 Ω in Reihe. Gesamtwiderstand?","answers":["12"],"options":["12","2.9166666667"],"hint":"Addiere die Werte.","feedback":"12. Addiere die Werte.","signals":["2.9166666667"]},"contrast":{"type":"choice","context":"Parallelmodell","prompt":"Zwei gleiche Widerstände von 8 Ω parallel. Gesamtwiderstand?","answers":["4"],"options":["16","4"],"hint":"Zwei gleichwertige Strompfade.","feedback":"4. Zwei gleichwertige Strompfade."},"repair":{"type":"choice","context":"Reihenmodell","prompt":"Drei Widerstände 2,3,5 Ω in Reihe. Gesamtwiderstand?","answers":["10"],"options":["5","10"],"hint":"Alle addieren.","feedback":"10. Alle addieren."},"transfer":{"type":"number","context":"Virtueller Schaltkreis","prompt":"Ein Modell hat drei Widerstände 1,4,6 Ω in Reihe. Gesamtwiderstand in Ω?","answers":["11"],"hint":"Ein gemeinsamer Strompfad.","feedback":"11. Ein gemeinsamer Strompfad."}},
  {"id":"and-or-gate-confusion","node":"s41-t5-grundlagen","category":"rule","title":"UND und ODER im Logikmodell unterscheiden","explanation":"UND ist genau dann wahr, wenn beide Eingänge wahr sind.","alternative":"Schreibe die beiden Eingangszustände aus.","example":"UND(1,1)=1.","counterexample":"UND(1,0)=0, anders als ODER.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s41-t5-grundlagen-i2","answers":["1"],"type":"number"}],"diagnostic":{"type":"choice","context":"Logiktafel","prompt":"UND(0,1) ergibt?","answers":["0"],"options":["1","0"],"hint":"Beide müssen 1 sein.","feedback":"0. Beide müssen 1 sein.","signals":["1"]},"contrast":{"type":"choice","context":"ODER","prompt":"ODER(0,1) ergibt?","answers":["1"],"options":["1","0"],"hint":"Mindestens einer genügt.","feedback":"1. Mindestens einer genügt."},"repair":{"type":"choice","context":"Bedingung","prompt":"Zugang im Modell nur wenn Karte und Code gültig sind. Karte gültig, Code ungültig. Zugang?","answers":["Nein"],"options":["Nein","Ja"],"hint":"Es gilt UND.","feedback":"Nein. Es gilt UND."},"transfer":{"type":"number","context":"Software","prompt":"Zwei Bedingungen sind 1 und 0. Ausgabewert einer UND-Verknüpfung?","answers":["0"],"hint":"Beide müssen wahr sein.","feedback":"0. Beide müssen wahr sein."}},
  {"id":"federal-states-not-agencies","node":"s44-t5-grundlagen","category":"model","title":"Gliedstaaten nicht als bloße Verwaltungsstellen verstehen","explanation":"Föderalismus verteilt staatliche Zuständigkeiten zwischen Bund und Ländern; Länder haben eigene staatliche Organe.","alternative":"Vergleiche eigene Zuständigkeiten mit bloß delegierten Aufgaben.","example":"Länder besitzen eigene Parlamente.","counterexample":"Ein Land ist nicht lediglich ein nachgeordnetes Bundesamt.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s44-t5-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Institutionenmodell","prompt":"Was kennzeichnet ein Bundesland im föderalen Modell?","answers":["Eigene staatliche Organe und Zuständigkeiten"],"options":["Eigene staatliche Organe und Zuständigkeiten","Nur ein Büro der Bundesverwaltung"],"hint":"Prüfe eigene Kompetenzen.","feedback":"Eigene staatliche Organe und Zuständigkeiten. Prüfe eigene Kompetenzen.","signals":["Nur ein Büro der Bundesverwaltung"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Was kennzeichnet eine nachgeordnete Behörde eher?","answers":["Aufgaben innerhalb einer vorgegebenen Hierarchie"],"options":["Aufgaben innerhalb einer vorgegebenen Hierarchie","Eigene verfassungsrechtliche Stellung als Gliedstaat"],"hint":"Unterscheide Organ und Gliedstaat.","feedback":"Aufgaben innerhalb einer vorgegebenen Hierarchie. Unterscheide Organ und Gliedstaat."},"repair":{"type":"choice","context":"Staatsmodell","prompt":"Mehrere regionale Parlamente entscheiden über eigene Zuständigkeitsbereiche. Welches Prinzip wird sichtbar?","answers":["Föderalismus"],"options":["Föderalismus","Ausschließlich zentralisierte Verwaltung"],"hint":"Suche Kompetenzverteilung.","feedback":"Föderalismus. Suche Kompetenzverteilung."},"transfer":{"type":"free","context":"Staatskunde","prompt":"Welcher Begriff bezeichnet die Aufteilung staatlicher Zuständigkeiten auf Bund und Gliedstaaten?","answers":["Föderalismus"],"hint":"Gesucht ist das Organisationsprinzip.","feedback":"Föderalismus. Gesucht ist das Organisationsprinzip."}},
  {"id":"mediation-not-adjudication","node":"s47-t4-grundlagen","category":"concept","title":"Mediation und verbindliche Entscheidung unterscheiden","explanation":"Mediation unterstützt die Parteien bei einer selbst erarbeiteten Lösung; die vermittelnde Person entscheidet typischerweise nicht den Streit.","alternative":"Frage, wer die Einigung bestimmt.","example":"Ein Mediator strukturiert Interessen und Gespräch.","counterexample":"Ein richterlicher Spruch ist keine typische Mediationsentscheidung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s47-t4-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Konfliktmodell","prompt":"Was macht eine vermittelnde Person in einer typischen Mediation?","answers":["Unterstützt die Parteien bei ihrer eigenen Einigung"],"options":["Verordnet zwingend eine verbindliche Lösung","Unterstützt die Parteien bei ihrer eigenen Einigung"],"hint":"Die Parteien bestimmen die Einigung.","feedback":"Unterstützt die Parteien bei ihrer eigenen Einigung. Die Parteien bestimmen die Einigung.","signals":["Verordnet zwingend eine verbindliche Lösung"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Welcher Vorgang ist eher gerichtliche Entscheidung?","answers":["Ein Gericht erlässt ein Urteil"],"options":["Parteien einigen sich nach moderiertem Gespräch","Ein Gericht erlässt ein Urteil"],"hint":"Unterscheide Entscheidungsbefugnis.","feedback":"Ein Gericht erlässt ein Urteil. Unterscheide Entscheidungsbefugnis."},"repair":{"type":"choice","context":"Teamkonflikt","prompt":"Beide Seiten können einen Vorschlag ablehnen. Welche Rolle passt?","answers":["Mediator moderiert den Prozess"],"options":["Mediator moderiert den Prozess","Mediator erlässt ein zwingendes Urteil"],"hint":"Freiwillige Einigung.","feedback":"Mediator moderiert den Prozess. Freiwillige Einigung."},"transfer":{"type":"free","context":"Konfliktanalyse","prompt":"Wie heißt das strukturierte Vermittlungsverfahren, in dem Parteien selbst eine Einigung erarbeiten?","answers":["Mediation"],"hint":"Gesucht ist die Verfahrensform.","feedback":"Mediation. Gesucht ist die Verfahrensform."}},
  {"id":"ownership-possession-confusion","node":"s49-t4-grundlagen","category":"concept","title":"Eigentum und tatsächlichen Besitz unterscheiden","explanation":"Im deutschen Grundmodell bezeichnet Eigentum die rechtliche Zuordnung einer Sache; Besitz meint tatsächliche Sachherrschaft.","alternative":"Frage getrennt nach rechtlicher Zuordnung und tatsächlicher Kontrolle.","example":"Ein Bibliotheksbuch bleibt regelmäßig Eigentum der Bibliothek, während es ausgeliehen ist.","counterexample":"Vorübergehendes Ausleihen überträgt nicht automatisch Eigentum.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s49-t4-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Bibliothek","prompt":"Wer hat während einer üblichen Ausleihe das Buch in tatsächlicher Sachherrschaft?","answers":["Die ausleihende Person"],"options":["Die ausleihende Person","Ausschließlich die Bibliothek, weil sie Eigentümerin ist"],"hint":"Unterscheide tatsächliche und rechtliche Beziehung.","feedback":"Die ausleihende Person. Unterscheide tatsächliche und rechtliche Beziehung.","signals":["Ausschließlich die Bibliothek, weil sie Eigentümerin ist"]},"contrast":{"type":"choice","context":"Rechtszuordnung","prompt":"Was beschreibt Eigentum in diesem Modell?","answers":["Rechtliche Zuordnung"],"options":["Rechtliche Zuordnung","Bloße tatsächliche Sachherrschaft"],"hint":"Gesucht ist die Rechtsposition.","feedback":"Rechtliche Zuordnung. Gesucht ist die Rechtsposition."},"repair":{"type":"choice","context":"Alltagsfall","prompt":"Ein Fahrrad wird für einen Tag geliehen. Was ist ohne weitere Vereinbarung naheliegend?","answers":["Besitz und Eigentum können auseinanderfallen"],"options":["Ausleihe überträgt automatisch Eigentum","Besitz und Eigentum können auseinanderfallen"],"hint":"Ausleihen und Übereignung unterscheiden.","feedback":"Besitz und Eigentum können auseinanderfallen. Ausleihen und Übereignung unterscheiden."},"transfer":{"type":"free","context":"Begriff","prompt":"Wie heißt die tatsächliche Sachherrschaft im sachenrechtlichen Grundmodell?","answers":["Besitz"],"hint":"Gesucht ist das Gegenstück zum Eigentum.","feedback":"Besitz. Gesucht ist das Gegenstück zum Eigentum."}},
  {"id":"social-norm-not-statute","node":"s53-t5-grundlagen","category":"concept","title":"Informelle Normen von staatlichen Gesetzen unterscheiden","explanation":"Soziale Normen sind Verhaltenserwartungen; sie können informell sein, ohne als Gesetz festgeschrieben zu sein.","alternative":"Trenne soziale Erwartungen von formaler Rechtssetzung.","example":"Ausredenlassen kann eine Gruppennorm sein.","counterexample":"Nicht jede unhöfliche Handlung verletzt ein Gesetz.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s53-t5-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Gruppengespräch","prompt":"Welche Regel ist eine typische informelle Norm?","answers":["Andere ausreden lassen"],"options":["Eine gesetzliche Steuerpflicht","Andere ausreden lassen"],"hint":"Achte auf informelle Erwartungen.","feedback":"Andere ausreden lassen. Achte auf informelle Erwartungen.","signals":["Eine gesetzliche Steuerpflicht"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Was zeichnet ein staatliches Gesetz aus?","answers":["Formale Rechtssetzung"],"options":["Formale Rechtssetzung","Bloßes gemeinsames Gewohnheitsverhalten"],"hint":"Unterscheide Rechtsnorm und Gruppenerwartung.","feedback":"Formale Rechtssetzung. Unterscheide Rechtsnorm und Gruppenerwartung."},"repair":{"type":"choice","context":"Arbeitsgruppe","prompt":"Alle räumen nach einem Treffen gemeinsam auf, ohne schriftliche Regel. Was ist plausibel?","answers":["Informelle Norm"],"options":["Zwingend staatliches Gesetz","Informelle Norm"],"hint":"Gemeinsame Erwartung.","feedback":"Informelle Norm. Gemeinsame Erwartung."},"transfer":{"type":"free","context":"Soziologie","prompt":"Wie heißt eine sozial geteilte Verhaltenserwartung, die auch informell bestehen kann?","answers":["soziale Norm"],"hint":"Gesucht ist der Fachbegriff.","feedback":"soziale Norm. Gesucht ist der Fachbegriff."}},
  {"id":"depopulation-density-denominator","node":"s61-t1-grundlagen","category":"concept","title":"Bevölkerungsdichte statt Gesamtzahl vergleichen","explanation":"Bevölkerungsdichte ist die Einwohnerzahl geteilt durch Fläche.","alternative":"Berechne Einwohner pro Flächeneinheit.","example":"500 Menschen auf 5 km² ergeben 100 pro km².","counterexample":"Eine größere Bevölkerung kann eine geringere Dichte haben.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s61-t1-grundlagen-i2","answers":["2000"],"type":"number"}],"diagnostic":{"type":"choice","context":"Gemeinde","prompt":"600 Einwohner auf 3 km². Dichte pro km²?","answers":["200"],"options":["600","200"],"hint":"Einwohner durch Fläche.","feedback":"200. Einwohner durch Fläche.","signals":["600"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"600 Einwohner auf 6 km². Dichte?","answers":["100"],"options":["600","100"],"hint":"Der Nenner hat sich verändert.","feedback":"100. Der Nenner hat sich verändert."},"repair":{"type":"choice","context":"Karte","prompt":"A: 1200 auf 12 km², B: 800 auf 4 km². Welche Region ist dichter?","answers":["B"],"options":["A","B"],"hint":"Vergleiche Quotienten, nicht Gesamtzahlen.","feedback":"B. Vergleiche Quotienten, nicht Gesamtzahlen."},"transfer":{"type":"number","context":"Stadtregion","prompt":"3600 Einwohner auf 18 km². Dichte pro km²?","answers":["200"],"hint":"3600/18.","feedback":"200. 3600/18."}},
  {"id":"migration-internal-international","node":"s61-t2-grundlagen","category":"generalization","title":"Binnenmigration und grenzüberschreitende Migration","explanation":"Migration umfasst nach geeigneter Definition räumliche Verlagerung des gewöhnlichen Wohnorts auch innerhalb eines Staates.","alternative":"Prüfe Wohnortwechsel und dann Grenzübertritt separat.","example":"Ein langfristiger Umzug zwischen zwei Städten eines Landes kann Binnenmigration sein.","counterexample":"Nicht jede Migration überschreitet eine Staatsgrenze.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s61-t2-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Wohnortwechsel","prompt":"Eine Person verlegt ihren gewöhnlichen Wohnort in eine andere Region desselben Landes. Welche Kategorie passt?","answers":["Binnenmigration"],"options":["Binnenmigration","Nur internationale Migration"],"hint":"Es gibt keine Staatsgrenze.","feedback":"Binnenmigration. Es gibt keine Staatsgrenze.","signals":["Nur internationale Migration"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Welcher Fall ist grenzüberschreitende Migration?","answers":["Dauerhafter Wohnortwechsel in einen anderen Staat"],"options":["Täglicher Arbeitsweg ohne Wohnortwechsel","Dauerhafter Wohnortwechsel in einen anderen Staat"],"hint":"Achte auf Wohnort und Grenze.","feedback":"Dauerhafter Wohnortwechsel in einen anderen Staat. Achte auf Wohnort und Grenze."},"repair":{"type":"choice","context":"Statistik","prompt":"Welche Zählung erfasst ausschließlich Wanderung innerhalb des Landes?","answers":["Binnenwanderung"],"options":["Binnenwanderung","Nur internationale Wanderung"],"hint":"Grenze bleibt unverändert.","feedback":"Binnenwanderung. Grenze bleibt unverändert."},"transfer":{"type":"free","context":"Geographie","prompt":"Wie nennt man Migration innerhalb eines Staatsgebiets?","answers":["Binnenmigration"],"hint":"Gesucht ist der Fachbegriff.","feedback":"Binnenmigration. Gesucht ist der Fachbegriff."}},
  {"id":"gdp-development-dimensions","node":"s61-t5-grundlagen","category":"generalization","title":"Wirtschaftsleistung nicht mit gesamter Entwicklung gleichsetzen","explanation":"Das BIP misst wirtschaftliche Produktion nach bestimmten Regeln, nicht sämtliche Dimensionen menschlicher Entwicklung.","alternative":"Ergänze geeignete Indikatoren für Gesundheit, Bildung und Verteilung.","example":"Zwei Regionen mit ähnlichem BIP können unterschiedliche Bildungschancen haben.","counterexample":"Hohes BIP beweist nicht automatisch gleichmäßigen Wohlstand.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s61-t5-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Regionenvergleich","prompt":"Zwei Regionen haben gleiches BIP pro Kopf. Was folgt daraus?","answers":["Andere Entwicklungsindikatoren können verschieden sein"],"options":["Andere Entwicklungsindikatoren können verschieden sein","Alle Lebensbedingungen müssen identisch sein"],"hint":"Ein Indikator erfasst nur einen Teil.","feedback":"Andere Entwicklungsindikatoren können verschieden sein. Ein Indikator erfasst nur einen Teil.","signals":["Alle Lebensbedingungen müssen identisch sein"]},"contrast":{"type":"choice","context":"Bildung","prompt":"Welche Größe ergänzt BIP bei der Untersuchung von Bildung?","answers":["Schulbesuch oder Bildungsdauer"],"options":["Nur erneute BIP-Messung","Schulbesuch oder Bildungsdauer"],"hint":"Wähle passende Dimension.","feedback":"Schulbesuch oder Bildungsdauer. Wähle passende Dimension."},"repair":{"type":"choice","context":"Bericht","prompt":"Welche Vorgehensweise erfasst Entwicklung breiter?","answers":["Mehrere begründete Indikatoren vergleichen"],"options":["BIP allein als vollständiges Urteil nehmen","Mehrere begründete Indikatoren vergleichen"],"hint":"Vermeide Verallgemeinerung.","feedback":"Mehrere begründete Indikatoren vergleichen. Vermeide Verallgemeinerung."},"transfer":{"type":"number","context":"Regionenvergleich","prompt":"Zwei Regionen haben dasselbe BIP pro Kopf. In A beträgt die durchschnittliche Bildungsdauer 12 Jahre, in B 8 Jahre. Um wie viele Jahre unterscheiden sie sich?","answers":["4"],"hint":"Gleiche Wirtschaftsleistung schließt Unterschiede in anderen Dimensionen nicht aus.","feedback":"12−8=4 Jahre."}},
  {"id":"map-projection-tradeoffs","node":"s62-t3-grundlagen","category":"model","title":"Kartenprojektionen haben unvermeidliche Verzerrungen","explanation":"Eine ebene Darstellung der gekrümmten Erdoberfläche kann nicht überall gleichzeitig sämtliche geometrischen Eigenschaften exakt erhalten.","alternative":"Unterscheide Flächentreue, Winkeltreue und Distanztreue.","example":"Eine flächentreue Projektion kann Formen verzerren.","counterexample":"Eine ebene Weltkarte ist nicht zugleich überall exakt flächen-, winkel- und längentreu.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s62-t3-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Weltkarte","prompt":"Welche Anforderung kann nicht weltweit gleichzeitig erfüllt werden?","answers":["Alle Flächen, Winkel und Distanzen exakt erhalten"],"options":["Eine ausgewählte Eigenschaft möglichst erhalten","Alle Flächen, Winkel und Distanzen exakt erhalten"],"hint":"Es gibt Projektions-Zielkonflikte.","feedback":"Alle Flächen, Winkel und Distanzen exakt erhalten. Es gibt Projektions-Zielkonflikte.","signals":["Eine ausgewählte Eigenschaft möglichst erhalten"]},"contrast":{"type":"choice","context":"Kartenauswahl","prompt":"Welche Eigenschaft ist für einen globalen Flächenvergleich besonders wichtig?","answers":["Flächentreue"],"options":["Flächentreue","Ausschließlich dekorative Farbgebung"],"hint":"Achte auf die Fragestellung.","feedback":"Flächentreue. Achte auf die Fragestellung."},"repair":{"type":"choice","context":"Interpretation","prompt":"Zwei Weltkarten zeigen verschieden große Flächen derselben Region. Was sollte geprüft werden?","answers":["Projektion und deren Flächenverzerrung"],"options":["Projektion und deren Flächenverzerrung","Nur die politische Bedeutung der Region"],"hint":"Vergleiche Darstellungsregeln.","feedback":"Projektion und deren Flächenverzerrung. Vergleiche Darstellungsregeln."},"transfer":{"type":"free","context":"Kartografie","prompt":"Wie heißt die Eigenschaft einer Projektion, die Flächenverhältnisse erhält?","answers":["Flächentreue"],"hint":"Gesucht ist die Eigenschaft.","feedback":"Flächentreue. Gesucht ist die Eigenschaft."}},
  {"id":"heuristic-not-optimum-guarantee","node":"s64-t2-grundlagen","category":"generalization","title":"Heuristik nicht als Optimalitätsbeweis verstehen","explanation":"Heuristiken sind vereinfachte Such- oder Entscheidungsregeln, die oft nützlich sind, aber nicht generell ein Optimum garantieren.","alternative":"Trenne eine brauchbare Lösung von einem mathematischen Nachweis.","example":"Die jeweils nächste Station zu wählen kann eine Route schnell erzeugen.","counterexample":"Die lokal nächste Station ergibt nicht bei jedem Netzwerk die kürzeste Gesamtroute.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s64-t2-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Planung","prompt":"Was beweist eine schnelle heuristische Lösung allein?","answers":["Dass eine Lösung gefunden wurde, nicht zwingend das Optimum"],"options":["Dass eine Lösung gefunden wurde, nicht zwingend das Optimum","Dass keine bessere Lösung existiert"],"hint":"Suche einen Nachweis.","feedback":"Dass eine Lösung gefunden wurde, nicht zwingend das Optimum. Suche einen Nachweis.","signals":["Dass keine bessere Lösung existiert"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Wann ist ein garantiertes Optimum belegt?","answers":["Wenn die Voraussetzungen eines passenden Beweises erfüllt sind"],"options":["Wenn die Voraussetzungen eines passenden Beweises erfüllt sind","Wenn eine Regel intuitiv gut erscheint"],"hint":"Intuition ersetzt keinen Beweis.","feedback":"Wenn die Voraussetzungen eines passenden Beweises erfüllt sind. Intuition ersetzt keinen Beweis."},"repair":{"type":"choice","context":"Routenmodell","prompt":"Eine Heuristik erzeugt 18 km, eine andere gültige Route 15 km. Was folgt?","answers":["Die erste Lösung ist nicht optimal"],"options":["Die erste ist garantiert optimal","Die erste Lösung ist nicht optimal"],"hint":"Eine kürzere Alternative existiert.","feedback":"Die erste Lösung ist nicht optimal. Eine kürzere Alternative existiert."},"transfer":{"type":"number","context":"Entscheidung","prompt":"Eine heuristische Routenwahl liefert 26 km; eine andere gültige Route ist 21 km lang. Um wie viele Kilometer ist die erste Route länger?","answers":["5"],"hint":"Eine kürzere Alternative widerlegt hier die Optimalität der ersten.","feedback":"26−21=5 km."}},
  {"id":"outcome-not-decision-quality","node":"s64-t4-grundlagen","category":"interpretation","title":"Entscheidungsqualität und Zufallsergebnis trennen","explanation":"Bei Unsicherheit kann eine gute Entscheidung schlecht ausgehen und eine schlechte Entscheidung zufällig gut.","alternative":"Bewerte Informationen und Alternativen zum Entscheidungszeitpunkt.","example":"Ein gut begründeter Plan kann durch ein unerwartetes Ereignis scheitern.","counterexample":"Ein einzelner glücklicher Ausgang beweist keinen guten Prozess.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s64-t4-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Entscheidungsfall","prompt":"Ein sinnvoll begründeter Plan scheitert wegen eines nicht vorhersehbaren Ereignisses. Was ist vertretbar?","answers":["Der Prozess kann trotzdem gut gewesen sein"],"options":["Der Prozess muss zwingend schlecht gewesen sein","Der Prozess kann trotzdem gut gewesen sein"],"hint":"Trenne Prozess und Ausgang.","feedback":"Der Prozess kann trotzdem gut gewesen sein. Trenne Prozess und Ausgang.","signals":["Der Prozess muss zwingend schlecht gewesen sein"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Ein unbegründeter Tipp trifft zufällig zu. Was folgt?","answers":["Ein Treffer beweist keine verlässliche Methode"],"options":["Die Methode ist dadurch optimal","Ein Treffer beweist keine verlässliche Methode"],"hint":"Zufall berücksichtigen.","feedback":"Ein Treffer beweist keine verlässliche Methode. Zufall berücksichtigen."},"repair":{"type":"choice","context":"Bewertung","prompt":"Welche Information hilft beim Prozessvergleich?","answers":["Damals verfügbare Evidenz und erwartete Folgen"],"options":["Damals verfügbare Evidenz und erwartete Folgen","Nur der spätere Ausgang"],"hint":"Bewerte ex ante.","feedback":"Damals verfügbare Evidenz und erwartete Folgen. Bewerte ex ante."},"transfer":{"type":"number","context":"Wahrscheinlichkeit","prompt":"Eine faire Münze wird einmal geworfen, Kopf tritt ein. Wie hoch war zuvor die Wahrscheinlichkeit für Kopf in Prozent?","answers":["50"],"hint":"Ein einzelner Ausgang ändert die vorherige Modellwahrscheinlichkeit nicht.","feedback":"50. Ein einzelner Ausgang ändert die vorherige Modellwahrscheinlichkeit nicht."}},
  {"id":"encoding-retrieval-distinction","node":"s68-t1-grundlagen","category":"concept","title":"Enkodierung und Abruf als unterschiedliche Prozesse","explanation":"Enkodierung bezeichnet die anfängliche Verarbeitung neuer Information; Abruf ist späteres Wiederverfügbar­machen.","alternative":"Unterscheide erste Verarbeitung und Erinnerungsversuch.","example":"Ein neuer Begriff wird verstanden und verknüpft.","counterexample":"Den Begriff später ohne Vorlage zu nennen ist nicht bloß erneute Enkodierung.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s68-t1-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Lernsituation","prompt":"Welche Tätigkeit prüft späteren Abruf?","answers":["Begriff ohne Vorlage erklären"],"options":["Begriff zum ersten Mal lesen","Begriff ohne Vorlage erklären"],"hint":"Achte auf den Zeitpunkt.","feedback":"Begriff ohne Vorlage erklären. Achte auf den Zeitpunkt.","signals":["Begriff zum ersten Mal lesen"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Welche Tätigkeit gehört besonders zur anfänglichen Enkodierung?","answers":["Neuen Begriff verstehen und mit Vorwissen verbinden"],"options":["Neuen Begriff verstehen und mit Vorwissen verbinden","Später aus dem Gedächtnis nennen"],"hint":"Erste Verarbeitung.","feedback":"Neuen Begriff verstehen und mit Vorwissen verbinden. Erste Verarbeitung."},"repair":{"type":"choice","context":"Lernplan","prompt":"Wie prüfst du, ob gestern gelernter Stoff verfügbar ist?","answers":["Ohne Unterlagen selbst antworten"],"options":["Ohne Unterlagen selbst antworten","Nur die Überschrift wieder lesen"],"hint":"Eigenständiger Abruf.","feedback":"Ohne Unterlagen selbst antworten. Eigenständiger Abruf."},"transfer":{"type":"free","context":"Gedächtnis","prompt":"Wie heißt das Wiederverfügbarmachen gespeicherter Information?","answers":["Abruf"],"hint":"Gesucht ist der Prozess.","feedback":"Abruf. Gesucht ist der Prozess."}},
  {"id":"transfer-not-identical-repetition","node":"s68-t5-grundlagen","category":"concept","title":"Transfer von identischer Wiederholung unterscheiden","explanation":"Transfer zeigt Anwendung eines Prinzips in einem anderen geeigneten Kontext.","alternative":"Prüfe, ob das zugrunde liegende Wissen in einer neuen Aufgabe nötig ist.","example":"Prozentrechnung aus dem Unterricht wird auf eine Verkehrszählung angewendet.","counterexample":"Dieselbe Multiple-Choice-Aufgabe erneut zu lösen belegt nicht allein Transfer.","status":"author-draft","prerequisites":[],"triggers":[{"item":"s68-t5-grundlagen-i2","answers":["Ja"],"type":"choice"}],"diagnostic":{"type":"choice","context":"Lernprüfung","prompt":"Welche Aufgabe liefert eher Transfer-Evidenz?","answers":["Ein bekanntes Prinzip in einem neuen Fall anwenden"],"options":["Ein bekanntes Prinzip in einem neuen Fall anwenden","Identische Frage mit denselben Antworten wiederholen"],"hint":"Achte auf Kontextwechsel.","feedback":"Ein bekanntes Prinzip in einem neuen Fall anwenden. Achte auf Kontextwechsel.","signals":["Identische Frage mit denselben Antworten wiederholen"]},"contrast":{"type":"choice","context":"Vergleich","prompt":"Was kann identische Wiederholung dennoch trainieren?","answers":["Abruf der bereits geübten Antwort"],"options":["Automatisch jede neue Anwendung","Abruf der bereits geübten Antwort"],"hint":"Wiederholung ist nicht wertlos.","feedback":"Abruf der bereits geübten Antwort. Wiederholung ist nicht wertlos."},"repair":{"type":"choice","context":"Aufgabenplanung","prompt":"Welche Änderung prüft das Prinzip besser?","answers":["Neuen Kontext und eigenständige Lösung verwenden"],"options":["Neuen Kontext und eigenständige Lösung verwenden","Nur die Buttonfarbe ändern"],"hint":"Fachliche Anforderung muss sich ändern.","feedback":"Neuen Kontext und eigenständige Lösung verwenden. Fachliche Anforderung muss sich ändern."},"transfer":{"type":"free","context":"Lernwissenschaft","prompt":"Eine Person löst eine neue Verkehrsstatistik-Aufgabe mithilfe eines früher an Rabattpreisen gelernten Prozentprinzips. Welche Art der Anwendung wird geprüft?","answers":["Transfer"],"hint":"Das Prinzip wird in einem anderen Kontext angewendet.","feedback":"Die neue Anwendung prüft Transfer."}}
 ];
})();
if(typeof module!=='undefined') module.exports=NovaDebuggerContent;
