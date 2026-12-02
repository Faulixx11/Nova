'use strict';

const NovaJourneys = (() => {
 const lesson = (id, node, item, title, reason) =>
  ({id,kind:'atlas',node,item,title,reason,intro:true,minutes:5});
 const diagnostic = (id, node, item, title, reason) =>
  ({id,kind:'diagnostic',node,item,title,reason,minutes:2});
 const forge = (id, node, activity, title, reason) =>
  ({id,kind:'forge',node,activity,title,reason,minutes:5});
 const reality = (id, node, activity, title, reason) =>
  ({id,kind:'reality',node,activity,title,reason,minutes:5});
 const echo = (id, node, activity, readinessStep, title, reason) =>
  ({id,kind:'echo',node,activity,readinessStep,title,reason,minutes:3});

 return [
  {
   id:'wirtschaft-im-alltag',
   goal:'wirtschaft',
   title:'Wirtschaftliche Zusammenhänge verstehen',
   description:'Verfolge veränderte Preise, rekonstruiere ein Marktmodell und untersuche den Wohnungsmarkt einer fiktiven Stadt.',
   prerequisites:[],
   steps:[
    {id:'economy-diagnosis',kind:'diagnostic',node:'s11-n1',item:'s11-n1-i3',title:'Prozentänderungen berechnen',minutes:3,reason:'Prüfe, wie sich der Bezugswert bei aufeinanderfolgenden Änderungen verschiebt.'},
    {id:'economy-model',kind:'forge',node:'s71-n1',activity:'forge-market-demand',title:'Ein Marktmodell konstruieren',minutes:5,reason:'Verknüpfe Preis, Nachfrage und Angebot.'},
    {id:'economy-city',kind:'reality',node:'s71-n1',activity:'city-housing-supply',title:'Den Wohnungsmarkt im Stadtlabor untersuchen',minutes:5,reason:'Teste das Marktmodell an einer städtischen Entscheidung.'},
    echo('economy-delayed','s11-n1','echo-percent-energy','economy-diagnosis','Prozentänderungen im Energiekontext prüfen','Wende die Rechnung nach einem Lernabstand in einem anderen Kontext an.')
   ]
  },
  {
   id:'glaubwuerdig-verhandeln',goal:'diplomatie',
   title:'Eine internationale Konferenz bewältigen',
   description:'Entwirf eine Zusage, die innerhalb eines Mandats liegt, und prüfe, woran die andere Seite ihre Einhaltung erkennen kann.',
   prerequisites:[],
   steps:[
    diagnostic('summit-check','s45-k13-credible-commitments-lesson','s45-k13-credible-commitments-lesson-q1','Zwischenziele und Vertrauen','Rufe ab, was überprüfbare Zwischenziele in Verhandlungen verbessern.'),
    lesson('summit-commitment','s45-k13-credible-commitments-lesson','s45-k13-credible-commitments-lesson-q2','Eine glaubwürdige Zusage erkennen','Unterscheide die Unterschrift vom später beobachtbaren Verhalten.'),
    forge('summit-map','s47-u08-mandate-lesson','forge-policy-mandate','Mandat und Zusage verknüpfen','Verbinde ein politisches Versprechen mit seinem Zustimmungs- und Überprüfungsweg.'),
    reality('summit-delegation','s47-u08-mandate-lesson','summit-mandate','Mit begrenztem Mandat verhandeln','Wähle im Gespräch eine Zusage, die deine Delegation tatsächlich machen darf.'),
    echo('summit-delayed','s45-k13-credible-commitments-lesson','echo-monitoring-pledge','summit-commitment','Eine Zusage nach der Unterschrift prüfen','Übertrage später die Idee der Überprüfbarkeit auf eine konkrete Vereinbarung.')
   ]
  },
  {
   id:'franzoesisch-unterwegs',goal:'franzoesisch-alltag',
   title:'Französisch unterwegs anwenden',
   description:'Formuliere höfliche Bitten, bestelle in einem Café und prüfe in einer Unterkunft, ob die Antwort zu deiner Absicht passt.',
   prerequisites:[],
   steps:[
    diagnostic('french-check','s1-k13-conditionnel-lesson','s1-k13-conditionnel-lesson-q1','Eine höfliche Form abrufen','Bilde die erste Person von vouloir im Conditionnel.'),
    lesson('french-forms','s1-k13-conditionnel-lesson','s1-k13-conditionnel-lesson-q2','Das Conditionnel bilden','Erarbeite das Muster aus Stamm und Endung und nutze es in einem anderen Satz.'),
    forge('french-request','s1-k13-conditionnel-lesson','forge-cafe-politeness','Eine Bestellung zusammensetzen','Baue eine höfliche Bestellung aus passenden französischen Satzbausteinen.'),
    reality('french-booking','s1-k13-conditionnel-lesson','language-hostel','In der Unterkunft höflich nachfragen','Formuliere eine Bitte und prüfe die Aufenthaltsdauer im Gespräch.'),
    echo('french-delayed','s1-k13-conditionnel-lesson','echo-french-ticket','french-request','Höflich um eine Fahrkarte bitten','Formuliere die Bitte später in einer anderen Alltagssituation aus dem Gedächtnis.')
   ]
  },
  {
   id:'energie-im-nahrungsnetz',goal:'oekosystem',
   title:'Energie in einem Ökosystem verfolgen',
   description:'Rechne mit trophischen Ebenen und beobachte im Wiesenmodell, wie sich eine Veränderung an der Basis des Nahrungsnetzes auswirkt.',
   prerequisites:[],
   steps:[
    diagnostic('ecosystem-check','s21-k13-ecosystem-energy-lesson','s21-k13-ecosystem-energy-lesson-q1','Die Basis des Nahrungsnetzes benennen','Überprüfe, welche Organismen organische Stoffe an der Basis eines Nahrungsnetzes bereitstellen.'),
    lesson('ecosystem-efficiency','s21-k13-ecosystem-energy-lesson','s21-k13-ecosystem-energy-lesson-q2','Energie auf zwei Ebenen vergleichen','Verwende die Energie der Ausgangsebene als Bezugsgröße der Übertragung.'),
    forge('ecosystem-network','s21-k13-ecosystem-energy-lesson','forge-trophic-energy','Energiebeziehungen rekonstruieren','Baue ein Modell, das die verfügbare Energie zwischen trophischen Ebenen sichtbar macht.'),
    reality('ecosystem-meadow','s21-k13-ecosystem-energy-lesson','eco-food-web','Das Wiesenmodell verändern','Teste, welche Folgen sich aus einer Änderung im Nahrungsnetz ergeben.'),
    echo('ecosystem-delayed','s21-k13-ecosystem-energy-lesson','echo-wetland-energy','ecosystem-efficiency','Energieebenen im Feuchtgebiet berechnen','Bestimme den Energieübergang später in einem anderen Ökosystem.')
   ]
  },
  {
   id:'buchdruck-und-quellen',goal:'buchdruck',
   title:'Den Buchdruck als historischen Wandel analysieren',
   description:'Rekonstruiere die Verbreitung gedruckter Nachrichten und unterscheide eine sichtbare technische Veränderung von späteren sozialen Folgen.',
   prerequisites:[],
   steps:[
    diagnostic('printing-check','s95-t2-grundlagen','s95-t2-grundlagen-i1','Merkmale geeigneter Quellen erkennen','Überprüfe, worauf es ankommt, wenn du einen historischen Text als Beleg verwendest.'),
    lesson('printing-context','s57-u08-printing-lesson','s57-u08-printing-lesson-open','Technik und gesellschaftliche Folgen unterscheiden','Vergleiche, wie Herstellung, Kosten und Lesefähigkeit den Zugang zu Informationen beeinflussen.'),
    forge('printing-chain','s57-u08-printing-lesson','forge-print-distribution','Verbreitungswege rekonstruieren','Ordne die Schritte vom Manuskript zur gedruckten Ausgabe.'),
    reality('printing-town','s57-u08-printing-lesson','time-printing','Die Druckstadt aus verschiedenen Perspektiven betrachten','Werte die vorliegenden Informationen aus und prüfe, welche Folgen plausibel sind.'),
    echo('printing-delayed','s57-u08-printing-lesson','echo-print-context','printing-chain','Zugang zu einem gedruckten Text einordnen','Prüfe später an einer anderen Quelle, welche Aussage über die Leserschaft begründet ist.')
   ]
  },
  {
   id:'bezugsgruppen-und-warnsignale',goal:'statistik-kritisch',
   title:'Statistische Aussagen kritisch bewerten',
   description:'Bestimme, welche Gruppe eine Beobachtung tatsächlich beschreibt, bevor du aus einer Stichprobe oder einer Warnung eine Schlussfolgerung ziehst.',
   prerequisites:['s36-t1-grundlagen'],
   steps:[
    diagnostic('stats-check','s36-t1-grundlagen','s36-t1-grundlagen-i1','Grundbegriffe einer Datenanalyse erkennen','Kläre, welche Daten deiner späteren Auswertung zugrunde liegen.'),
    lesson('stats-base','s96-u08-base-lesson','s96-u08-base-lesson-recall','Eine Basisrate bestimmen','Betrachte, wie die Ausgangshäufigkeit die Interpretation eines positiven Signals beeinflusst.'),
    forge('stats-sample','s36-evo10-sampling-bias','forge-sampling-school','Die Reichweite einer Stichprobe modellieren','Verknüpfe die beobachteten Stimmen mit einer Aussage über die tatsächlich befragte Gruppe.'),
    reality('stats-detect','s96-u08-base-lesson','detective-base-rate','Auffällige Lieferkisten einordnen','Wähle bei einem Warnsignal den Nenner, der zur Fragestellung passt.'),
    echo('stats-delayed','s96-u08-base-lesson','echo-rare-classes','stats-detect','Ein Modell mit seltenen Treffern beurteilen','Prüfe später an einer neuen Auswertung, wie die Seltenheit eines Ereignisses eine Kennzahl beeinflusst.')
   ]
  },
  {
   id:'fahrt-mit-zeitreserve',goal:'alltag-planen',
   title:'Eine Reise mit Zeit- und Budgetgrenze planen',
   description:'Berechne eine Zeitreserve, erkenne einen Ressourcenkonflikt und wähle eine passende Verbindung zu einem festen Termin.',
   prerequisites:['s72-t2-grundlagen'],
   steps:[
    diagnostic('travel-check','s74-v05-3','s74-v05-3-i1','Gebundene Ausgaben abziehen','Prüfe, welcher Spielraum nach bereits verplanten Kosten bleibt.'),
    lesson('travel-time','s97-v05-2','s97-v05-2-i1','Einen Zeitpuffer einplanen','Berechne die notwendige Gesamtzeit und halte eine Reserve separat fest.'),
    forge('travel-bottleneck','s72-k09-z12-bottleneck-lesson','forge-road-bottleneck','Eine Warteschlange modellieren','Erkenne eine mögliche Ursache für zusätzliche Wartezeit, die ein enger Zeitplan nicht auffängt.'),
    reality('travel-route','s71-k13-opportunity-cost-lesson','life-train-plan','Eine Verbindung zur Ausstellung auswählen','Vergleiche Fahrpreis und Zeitreserve einschließlich des Fußwegs.'),
    echo('travel-delayed','s97-v05-2','echo-clinic-access','travel-time','Wegzeiten mit Reserve übertragen','Plane später in einer anderen Umgebung mit einer festen Ankunftszeit.')
   ]
  },
  {
   id:'belege-und-schlussregeln',goal:'argumentieren',
   title:'Eine schlüssige Argumentation entwickeln',
   description:'Prüfe beim Lesen und Schreiben, wie ein Beleg eine Behauptung trägt und wo du deine Schlussfolgerung einschränken solltest.',
   prerequisites:[],
   steps:[
    diagnostic('argument-check','s93-k13-b06-toulmin-lesson','s93-k13-b06-toulmin-lesson-q1','Die Schlussregel erkennen','Rufe ab, wie die Verbindung zwischen Beleg und Behauptung heißt.'),
    lesson('argument-qualifier','s93-k13-b06-toulmin-lesson','s93-k13-b06-toulmin-lesson-q4','Einen Schluss angemessen einschränken','Ordne eine sprachliche Einschränkung von Unsicherheit ihrer Funktion im Argument zu.'),
    forge('argument-map','s93-k13-b06-toulmin-lesson','forge-lending-books','Ein Argument zur Bibliothek rekonstruieren','Verbinde die Ausgangsdaten mit einer begrenzten Empfehlung und einem passenden Vorbehalt.'),
    reality('argument-letters','s95-t2-grundlagen','detective-archive-letter','Zwei Briefe als Evidenz vergleichen','Entscheide, welche Schlüsse ein Dokument über eine Sitzung zulässt.'),
    echo('argument-delayed','s93-k13-b06-toulmin-lesson','echo-letter-warrant','argument-qualifier','Die unsichtbare Brücke im Argument prüfen','Bestimme später im Archivkontext, welche Schlussregel eine Behauptung nachvollziehbar macht.')
   ]
  },
  {
   id:'kosten-in-gleichungen',goal:'mathematik-anwenden',
   title:'Lineare Modelle für Kosten und Grenzen anwenden',
   description:'Stelle mit fixen und variablen Beträgen ein Modell auf. Nutze es, um Kostendeckung und verfügbaren Spielraum zu unterscheiden.',
   prerequisites:[],
   steps:[
    diagnostic('linear-check','s12-n1','s12-n1-i1','Eine lineare Gleichung lösen','Prüfe, ob du eine Zahl durch schrittweises Umformen bestimmen kannst.'),
    lesson('linear-price','s12-n1','s12-n1-i3','Einen Tarif modellieren','Verknüpfe Grundpreis, Stückpreis und Gesamtbetrag in einer linearen Gleichung.'),
    forge('linear-costs','s72-k13-break-even-lesson','forge-margin-threshold','Ein Modell für die Kostendeckung bauen','Konstruiere den Zusammenhang zwischen Absatzmenge, Deckungsbeitrag und Fixkosten.'),
    reality('linear-budget','s74-v05-3','life-market-budget','Eine Budgetobergrenze einhalten','Rechne im Planspiel mit einem festen Betrag, veränderlichen Kosten und einer Reserve.'),
    echo('linear-delayed','s12-n1','echo-fixed-cost','linear-price','Die Absatzmenge eines Infostands berechnen','Bestimme später eine gesuchte Menge, indem du Gesamtkosten und Erlös gleichsetzt.')
   ]
  },
  {
   id:'experimente-und-vergleiche',goal:'hypothesen',
   title:'Eine wissenschaftliche Hypothese untersuchen',
   description:'Plane einen Vergleich, der den gewünschten Einfluss prüft, und unterscheide unabhängige Beobachtungen von wiederholten Messungen.',
   prerequisites:['s95-t3-grundlagen'],
   steps:[
    diagnostic('science-check','s95-t3-grundlagen','s95-t3-grundlagen-k09-design-recall','Die veränderte Größe erkennen','Rufe ab, wie die im Experiment gezielt veränderte Größe heißt.'),
    lesson('science-controls','s95-k09-z12-controls-lesson','s95-k09-z12-controls-lesson-k09-z12-controls-application','Geeignete Vergleichsgruppen erklären','Vergleiche freiwillige Selbstzuordnung und kontrollierte Zuteilung.'),
    forge('science-build','s95-k09-z12-controls-lesson','forge-causal-claim-registry','Versuchsbedingungen und Schlussfolgerung verknüpfen','Zeige im Lernexperiment, welche Intervention einen getrennten Schluss noch verhindert.'),
    reality('science-lab','s95-2x02-unit-of-analysis','science-survey-design','Unabhängige Einheiten im Pflanzenlabor bestimmen','Prüfe, wie du einen Lichtversuch auswertest, wenn pro Pflanze mehrere Blätter gemessen werden.'),
    echo('science-delayed','s95-k09-z12-controls-lesson','echo-randomized-landing','science-build','Faire Zuteilung in einem Formularvergleich erkennen','Prüfe später in einer anderen Untersuchung, was die Zuteilung für die Interpretation leistet.')
   ]
  }
 ];
})();

if (typeof module !== 'undefined') module.exports = NovaJourneys;
