'use strict';
// Original synthetic cases and independent knowledge checks. Editorial drafts.
const NOVA_ASSESSMENTS=[
  {
    "id": "case-budget",
    "subject": 11,
    "kind": "case",
    "version": 1,
    "title": "Klassenfahrt abrechnen",
    "context": "Eine Klasse sammelt Geld. 24 Personen zahlen je 18 €. Die Fahrt kostet 390 €. Der Überschuss wird gleichmäßig zurückgegeben.",
    "evidence": [
      "24 Beiträge à 18 €",
      "390 € Gesamtkosten",
      "24 gleich große Rückzahlungen"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-budget-1",
        "type": "number",
        "prompt": "Wie viel Euro wurden eingesammelt?",
        "answers": [
          "432"
        ],
        "feedback": "24 · 18 = 432.",
        "points": 1
      },
      {
        "id": "case-budget-2",
        "type": "number",
        "prompt": "Wie viel Euro erhält jede Person zurück?",
        "answers": [
          "1.75"
        ],
        "feedback": "(432 − 390) / 24 = 1,75.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-budget",
    "subject": 11,
    "kind": "knowledge",
    "version": 1,
    "title": "Grundrechenarten und Anteile",
    "objectives": [
      "Multiplikation und Prozentrechnung"
    ],
    "questions": [
      {
        "id": "test-budget-1",
        "type": "number",
        "prompt": "48 · 7 = ?",
        "answers": [
          "336"
        ],
        "feedback": "280 + 56 = 336.",
        "points": 1
      },
      {
        "id": "test-budget-2",
        "type": "number",
        "prompt": "15 % von 240 = ?",
        "answers": [
          "36"
        ],
        "feedback": "0,15 · 240 = 36.",
        "points": 1
      },
      {
        "id": "test-budget-3",
        "type": "choice",
        "prompt": "80 € werden auf 60 € reduziert. Welcher prozentuale Anstieg führt zurück auf 80 €?",
        "options": [
          "25 %",
          "33⅓ %",
          "20 %"
        ],
        "answers": [
          "33⅓ %"
        ],
        "feedback": "20 / 60 = 1/3; die Bezugsgröße ist der neue Preis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-tariff",
    "subject": 12,
    "kind": "case",
    "version": 1,
    "title": "Welcher Tarif passt?",
    "context": "Ein fiktiver Kulturverein vergleicht Raumtarife. A verlangt 20 € Grundgebühr und 6 €/h, B verlangt 8 € und 9 €/h.",
    "evidence": [
      "A(h)=20+6h",
      "B(h)=8+9h",
      "Keine weiteren Gebühren"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-tariff-1",
        "type": "number",
        "prompt": "Bei wie vielen Stunden sind die Kosten gleich?",
        "answers": [
          "4"
        ],
        "feedback": "20 + 6h = 8 + 9h; h = 4.",
        "points": 1
      },
      {
        "id": "case-tariff-2",
        "type": "choice",
        "prompt": "Welcher Tarif ist bei sieben Stunden günstiger?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A kostet 62 €, B 71 €.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-tariff",
    "subject": 12,
    "kind": "knowledge",
    "version": 1,
    "title": "Lineare Gleichungen",
    "objectives": [
      "Äquivalenzumformungen und Terme"
    ],
    "questions": [
      {
        "id": "test-tariff-1",
        "type": "number",
        "prompt": "Löse 5x−7=18.",
        "answers": [
          "5"
        ],
        "feedback": "25/5=5.",
        "points": 1
      },
      {
        "id": "test-tariff-2",
        "type": "choice",
        "prompt": "Vereinfache 3(2x−4)+x.",
        "options": [
          "7x−12",
          "6x−4",
          "7x−4"
        ],
        "answers": [
          "7x−12"
        ],
        "feedback": "Ausmultiplizieren und gleichartige Terme addieren.",
        "points": 1
      },
      {
        "id": "test-tariff-3",
        "type": "number",
        "prompt": "Löse 2(x+3)=3x.",
        "answers": [
          "6"
        ],
        "feedback": "2x+6=3x.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-garden",
    "subject": 13,
    "kind": "case",
    "version": 1,
    "title": "Schulgarten vermessen",
    "context": "Der Garten besteht aus einem Rechteck mit 12 m × 8 m und einem außen anschließenden Dreieck mit Grundseite 8 m und senkrechter Höhe 5 m.",
    "evidence": [
      "Rechteck: 12 m × 8 m",
      "Dreieck: g=8 m, h=5 m",
      "Keine Überlappung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-garden-1",
        "type": "number",
        "prompt": "Dreiecksfläche in m²?",
        "answers": [
          "20"
        ],
        "feedback": "8·5/2=20.",
        "points": 1
      },
      {
        "id": "case-garden-2",
        "type": "number",
        "prompt": "Gesamtfläche in m²?",
        "answers": [
          "116"
        ],
        "feedback": "96+20=116.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-garden",
    "subject": 13,
    "kind": "knowledge",
    "version": 1,
    "title": "Geometrische Größen",
    "objectives": [
      "Fläche, Ähnlichkeit und Satz des Pythagoras"
    ],
    "questions": [
      {
        "id": "test-garden-1",
        "type": "number",
        "prompt": "Rechtwinkliges Dreieck mit Katheten 6 und 8: Hypotenuse?",
        "answers": [
          "10"
        ],
        "feedback": "√(36+64)=10.",
        "points": 1
      },
      {
        "id": "test-garden-2",
        "type": "number",
        "prompt": "Längenfaktor 3: Flächenfaktor?",
        "answers": [
          "9"
        ],
        "feedback": "Flächen skalieren quadratisch.",
        "points": 1
      },
      {
        "id": "test-garden-3",
        "type": "choice",
        "prompt": "Welche Höhe gehört zur Dreiecksgrundseite?",
        "options": [
          "Eine beliebige schräge Seite.",
          "Die senkrechte Entfernung zur Gegenecke.",
          "Der Umfang."
        ],
        "answers": [
          "Die senkrechte Entfernung zur Gegenecke."
        ],
        "feedback": "Die Höhe muss zur gewählten Grundseite senkrecht stehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-water",
    "subject": 14,
    "kind": "case",
    "version": 1,
    "title": "Wasserstand im Modellbecken",
    "context": "Der idealisierte Wasserstand folgt h(t)=2t²+3 in cm, t in Minuten. Der Zeitpunkt t=4 interessiert.",
    "evidence": [
      "h(t)=2t²+3",
      "t=4 min",
      "Momentane Rate = Ableitung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-water-1",
        "type": "number",
        "prompt": "Wasserstand bei t=4 in cm?",
        "answers": [
          "35"
        ],
        "feedback": "2·16+3=35.",
        "points": 1
      },
      {
        "id": "case-water-2",
        "type": "number",
        "prompt": "Momentane Rate bei t=4 in cm/min?",
        "answers": [
          "16"
        ],
        "feedback": "h′(t)=4t.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-water",
    "subject": 14,
    "kind": "knowledge",
    "version": 1,
    "title": "Ableitungen",
    "objectives": [
      "Potenzregel, Tangente und Stammfunktion"
    ],
    "questions": [
      {
        "id": "test-water-1",
        "type": "number",
        "prompt": "f(x)=x³. Bestimme f′(2).",
        "answers": [
          "12"
        ],
        "feedback": "3·2²=12.",
        "points": 1
      },
      {
        "id": "test-water-2",
        "type": "choice",
        "prompt": "Was folgt aus f′(a)=0 allein?",
        "options": [
          "Ein globales Maximum.",
          "f(a)=0.",
          "Die Tangente ist waagerecht."
        ],
        "answers": [
          "Die Tangente ist waagerecht."
        ],
        "feedback": "Eine stationäre Stelle ist nicht zwingend ein Extremum.",
        "points": 1
      },
      {
        "id": "test-water-3",
        "type": "choice",
        "prompt": "Welche Stammfunktion gehört zu 6x?",
        "options": [
          "3x²+C",
          "6x²+C",
          "6+C"
        ],
        "answers": [
          "3x²+C"
        ],
        "feedback": "Ableitung von 3x² ist 6x.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-vectors",
    "subject": 15,
    "kind": "case",
    "version": 1,
    "title": "Punkt verschieben",
    "context": "Ein Zeichenprogramm verschiebt P=(1,2) nacheinander um u=(3,−1) und v=(−2,4).",
    "evidence": [
      "Start P=(1,2)",
      "u=(3,−1)",
      "v=(−2,4)"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-vectors-1",
        "type": "number",
        "prompt": "Endgültige x-Koordinate?",
        "answers": [
          "2"
        ],
        "feedback": "1+3−2=2.",
        "points": 1
      },
      {
        "id": "case-vectors-2",
        "type": "number",
        "prompt": "Endgültige y-Koordinate?",
        "answers": [
          "5"
        ],
        "feedback": "2−1+4=5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-vectors",
    "subject": 15,
    "kind": "knowledge",
    "version": 1,
    "title": "Vektorrechnung",
    "objectives": [
      "Skalarprodukt, Norm und Abhängigkeit"
    ],
    "questions": [
      {
        "id": "test-vectors-1",
        "type": "number",
        "prompt": "Skalarprodukt (2,3)·(4,−1)?",
        "answers": [
          "5"
        ],
        "feedback": "8−3=5.",
        "points": 1
      },
      {
        "id": "test-vectors-2",
        "type": "choice",
        "prompt": "Welches Paar ist linear abhängig?",
        "options": [
          "(1,0) und (0,1)",
          "(1,2) und (2,4)",
          "(1,1) und (1,−1)"
        ],
        "answers": [
          "(1,2) und (2,4)"
        ],
        "feedback": "Der zweite Vektor ist ein Vielfaches des ersten.",
        "points": 1
      },
      {
        "id": "test-vectors-3",
        "type": "number",
        "prompt": "Länge des Vektors (5,12)?",
        "answers": [
          "13"
        ],
        "feedback": "√169=13.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-median",
    "subject": 16,
    "kind": "case",
    "version": 1,
    "title": "Wartezeiten in der Mensa",
    "context": "Eine Gruppe misst die Wartezeiten 3, 5, 6, 8 und 28 Minuten. Die letzte könnte durch eine kurzfristige Störung entstanden sein.",
    "evidence": [
      "Fünf Beobachtungen",
      "Sortierte Werte 3,5,6,8,28",
      "28 ist ein hoher Extremwert"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-median-1",
        "type": "number",
        "prompt": "Median in Minuten?",
        "answers": [
          "6"
        ],
        "feedback": "Die dritte von fünf sortierten Beobachtungen.",
        "points": 1
      },
      {
        "id": "case-median-2",
        "type": "choice",
        "prompt": "Welches Lagemaß ist robuster gegen den Extremwert?",
        "options": [
          "Median",
          "Arithmetisches Mittel",
          "Beide immer gleich"
        ],
        "answers": [
          "Median"
        ],
        "feedback": "Das Mittel ist 10; der Median bleibt bei 6.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-median",
    "subject": 16,
    "kind": "knowledge",
    "version": 1,
    "title": "Beschreibende Statistik",
    "objectives": [
      "Lagemaße, Spannweite, Stichproben"
    ],
    "questions": [
      {
        "id": "test-median-1",
        "type": "number",
        "prompt": "Arithmetisches Mittel von 2,4,9?",
        "answers": [
          "5"
        ],
        "feedback": "15/3=5.",
        "points": 1
      },
      {
        "id": "test-median-2",
        "type": "choice",
        "prompt": "Eine Zufallsstichprobe liefert…",
        "options": [
          "Eine Schätzung mit möglicher Zufallsschwankung.",
          "Immer den exakten Populationswert.",
          "Keine Information."
        ],
        "answers": [
          "Eine Schätzung mit möglicher Zufallsschwankung."
        ],
        "feedback": "Zufallsauswahl beseitigt Stichprobenunsicherheit nicht.",
        "points": 1
      },
      {
        "id": "test-median-3",
        "type": "number",
        "prompt": "Spannweite von 7,11,12,19?",
        "answers": [
          "12"
        ],
        "feedback": "19−7=12.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-museum",
    "subject": 17,
    "kind": "case",
    "version": 1,
    "title": "Zwei Karten ziehen",
    "context": "Aus einem Beutel mit drei blauen und sieben weißen Karten werden zweimal Karten mit Zurücklegen gezogen.",
    "evidence": [
      "3 blaue, 7 weiße Karten",
      "Ziehen mit Zurücklegen",
      "Gleich wahrscheinliche Karten"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-museum-1",
        "type": "number",
        "prompt": "Wahrscheinlichkeit für zweimal blau in Prozent?",
        "answers": [
          "9"
        ],
        "feedback": "0,3²=0,09.",
        "points": 1
      },
      {
        "id": "case-museum-2",
        "type": "number",
        "prompt": "Wahrscheinlichkeit für mindestens einmal blau in Prozent?",
        "answers": [
          "51"
        ],
        "feedback": "1−0,7²=0,51.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-museum",
    "subject": 17,
    "kind": "knowledge",
    "version": 1,
    "title": "Wahrscheinlichkeit",
    "objectives": [
      "Gegenereignis, Unabhängigkeit, Ergebnisse"
    ],
    "questions": [
      {
        "id": "test-museum-1",
        "type": "number",
        "prompt": "Wie viele Würfelergebnisse sind größer als 4?",
        "answers": [
          "2"
        ],
        "feedback": "5 und 6.",
        "points": 1
      },
      {
        "id": "test-museum-2",
        "type": "choice",
        "prompt": "Unabhängige Ereignisse A und B bedeuten bei P(B)>0…",
        "options": [
          "P(A|B)=P(A).",
          "A und B schließen einander aus.",
          "P(A)=P(B) zwingend."
        ],
        "answers": [
          "P(A|B)=P(A)."
        ],
        "feedback": "Die Information B ändert die Wahrscheinlichkeit A nicht.",
        "points": 1
      },
      {
        "id": "test-museum-3",
        "type": "number",
        "prompt": "P(A)=0,18. Gegenwahrscheinlichkeit in Prozent?",
        "answers": [
          "82"
        ],
        "feedback": "1−0,18=0,82.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-logic",
    "subject": 18,
    "kind": "case",
    "version": 1,
    "title": "Bibliotheksregel prüfen",
    "context": "Ein Raum ist reservierbar, wenn Ausweis UND Mindestalter 16 erfüllt sind. A hat einen Ausweis und ist 15; B hat einen Ausweis und ist 18.",
    "evidence": [
      "Konjunktion beider Bedingungen",
      "A: Ausweis, 15",
      "B: Ausweis, 18"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-logic-1",
        "type": "choice",
        "prompt": "Wer darf reservieren?",
        "options": [
          "Nur A",
          "Nur B",
          "Beide"
        ],
        "answers": [
          "Nur B"
        ],
        "feedback": "B erfüllt beide Bedingungen.",
        "points": 1
      },
      {
        "id": "case-logic-2",
        "type": "choice",
        "prompt": "Welche Änderung reicht für A?",
        "options": [
          "Zweiter Ausweis ohne Altersänderung",
          "Ausweis abgeben",
          "16 werden, Ausweis behalten"
        ],
        "answers": [
          "16 werden, Ausweis behalten"
        ],
        "feedback": "Beide Teile der Konjunktion müssen wahr sein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-logic",
    "subject": 18,
    "kind": "knowledge",
    "version": 1,
    "title": "Aussagenlogik",
    "objectives": [
      "Konnektoren und Implikation"
    ],
    "questions": [
      {
        "id": "test-logic-1",
        "type": "choice",
        "prompt": "Wann ist inklusives A ODER B falsch?",
        "options": [
          "Beide wahr",
          "Beide falsch",
          "Genau eine wahr"
        ],
        "answers": [
          "Beide falsch"
        ],
        "feedback": "Eine wahre Teilaussage genügt.",
        "points": 1
      },
      {
        "id": "test-logic-2",
        "type": "choice",
        "prompt": "Negation von 'Alle Bücher sind rot'?",
        "options": [
          "Kein Buch ist rot.",
          "Alle Bücher sind blau.",
          "Mindestens ein Buch ist nicht rot."
        ],
        "answers": [
          "Mindestens ein Buch ist nicht rot."
        ],
        "feedback": "Ein Gegenbeispiel negiert die Allaussage.",
        "points": 1
      },
      {
        "id": "test-logic-3",
        "type": "choice",
        "prompt": "Aus A ⇒ B und B folgt…",
        "options": [
          "Weder A noch ¬A zwingend.",
          "A zwingend.",
          "¬A zwingend."
        ],
        "answers": [
          "Weder A noch ¬A zwingend."
        ],
        "feedback": "Die Umkehrung einer Implikation ist nicht automatisch gültig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-motion",
    "subject": 19,
    "kind": "case",
    "version": 1,
    "title": "Wagen auf der Modellbahn",
    "context": "Ein idealisierter Wagen mit Masse 2 kg startet aus Ruhe und beschleunigt 6 s lang mit 0,5 m/s².",
    "evidence": [
      "m=2 kg",
      "a=0,5 m/s²",
      "v₀=0; t=6 s"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-motion-1",
        "type": "number",
        "prompt": "Resultierende Kraft in Newton?",
        "answers": [
          "1"
        ],
        "feedback": "F=ma=1 N.",
        "points": 1
      },
      {
        "id": "case-motion-2",
        "type": "number",
        "prompt": "Endgeschwindigkeit in m/s?",
        "answers": [
          "3"
        ],
        "feedback": "v=at=3.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-motion",
    "subject": 19,
    "kind": "knowledge",
    "version": 1,
    "title": "Kräfte und Bewegung",
    "objectives": [
      "Einheiten, Kinematik, Energie"
    ],
    "questions": [
      {
        "id": "test-motion-1",
        "type": "number",
        "prompt": "4 m/s gleichförmig für 12 s: Strecke in m?",
        "answers": [
          "48"
        ],
        "feedback": "s=vt.",
        "points": 1
      },
      {
        "id": "test-motion-2",
        "type": "choice",
        "prompt": "Kräftegleichgewicht bedeutet…",
        "options": [
          "Resultierende Kraft null.",
          "Alle Einzelkräfte null.",
          "Geschwindigkeit zwingend null."
        ],
        "answers": [
          "Resultierende Kraft null."
        ],
        "feedback": "Keine Beschleunigung im Inertialsystem.",
        "points": 1
      },
      {
        "id": "test-motion-3",
        "type": "number",
        "prompt": "Kinetische Energie von 2 kg bei 3 m/s in J?",
        "answers": [
          "9"
        ],
        "feedback": "½·2·9=9.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-cell",
    "subject": 21,
    "kind": "case",
    "version": 1,
    "title": "Zwei pflanzliche Zellproben",
    "context": "Pflanzenzellen kommen in zwei Lösungen. A enthält außen mehr osmotisch wirksame gelöste Stoffe als innen, B weniger. Wasser passiert die Membran leichter als diese Stoffe.",
    "evidence": [
      "A außen hypertonisch",
      "B außen hypotonisch",
      "Membran selektiv permeabel"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-cell-1",
        "type": "choice",
        "prompt": "Welche Probe verliert netto Wasser?",
        "options": [
          "A",
          "B",
          "Beide zwingend gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Wasser bewegt sich netto zur höheren wirksamen Konzentration.",
        "points": 1
      },
      {
        "id": "case-cell-2",
        "type": "choice",
        "prompt": "Was begrenzt das Aufquellen intakter Pflanzenzellen?",
        "options": [
          "Ribosom",
          "Zellwand",
          "Zellkern"
        ],
        "answers": [
          "Zellwand"
        ],
        "feedback": "Die Zellwand ermöglicht Turgordruck.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-cell",
    "subject": 21,
    "kind": "knowledge",
    "version": 1,
    "title": "Zellen und Vererbung",
    "objectives": [
      "Zellorganellen und DNA"
    ],
    "questions": [
      {
        "id": "test-cell-1",
        "type": "choice",
        "prompt": "Ort oxidativer ATP-Bildung in Eukaryoten?",
        "options": [
          "Mitochondrien",
          "Zellwand",
          "Golgi-Apparat"
        ],
        "answers": [
          "Mitochondrien"
        ],
        "feedback": "Die Atmungskette liegt an der inneren Mitochondrienmembran.",
        "points": 1
      },
      {
        "id": "test-cell-2",
        "type": "choice",
        "prompt": "Wo wird mRNA in eine Aminosäuresequenz übersetzt?",
        "options": [
          "Lysosom",
          "Ribosom",
          "Centriol"
        ],
        "answers": [
          "Ribosom"
        ],
        "feedback": "Ribosomen vermitteln Translation.",
        "points": 1
      },
      {
        "id": "test-cell-3",
        "type": "choice",
        "prompt": "Wie wird DNA repliziert?",
        "options": [
          "Durch Ersatz aller Basen",
          "Unmittelbar in Protein",
          "Semikonservativ"
        ],
        "answers": [
          "Semikonservativ"
        ],
        "feedback": "Je ein alter und ein neuer Strang pro Doppelhelix.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-orbit",
    "subject": 22,
    "kind": "case",
    "version": 1,
    "title": "Jahreszeiten eines Modellplaneten",
    "context": "Ein Planet umkreist einen Stern auf annähernd kreisförmiger Bahn. Seine Achse ist um 25° gegen die Senkrechte der Bahnebene geneigt. Am Ort A ist Norden maximal zum Stern geneigt.",
    "evidence": [
      "Geneigte Rotationsachse",
      "Näherungsweise Kreisbahn",
      "Nordhalbkugel zum Stern"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-orbit-1",
        "type": "choice",
        "prompt": "Welche Jahreszeit beginnt dort ungefähr?",
        "options": [
          "Winter auf der Nordhalbkugel",
          "Sommer auf der Nordhalbkugel",
          "Keine Jahreszeit möglich"
        ],
        "answers": [
          "Sommer auf der Nordhalbkugel"
        ],
        "feedback": "Um die Sommersonnenwende sind Tage lang und Einstrahlungswinkel groß.",
        "points": 1
      },
      {
        "id": "case-orbit-2",
        "type": "choice",
        "prompt": "Was erklärt gegenläufige Jahreszeiten?",
        "options": [
          "Tägliche Rotation allein",
          "Starker Abstandswechsel zwingend",
          "Achsneigung und wechselnde Einstrahlung"
        ],
        "answers": [
          "Achsneigung und wechselnde Einstrahlung"
        ],
        "feedback": "Beleuchtung beider Hemisphären verändert sich gegenläufig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-orbit",
    "subject": 22,
    "kind": "knowledge",
    "version": 1,
    "title": "Sonnensystem und Licht",
    "objectives": [
      "Lichtlaufzeit und geometrische Anordnungen"
    ],
    "questions": [
      {
        "id": "test-orbit-1",
        "type": "choice",
        "prompt": "Ein Lichtjahr ist eine Einheit für…",
        "options": [
          "Zeit",
          "Entfernung",
          "Masse"
        ],
        "answers": [
          "Entfernung"
        ],
        "feedback": "Strecke des Lichts im Vakuum in einem Jahr.",
        "points": 1
      },
      {
        "id": "test-orbit-2",
        "type": "choice",
        "prompt": "Mondphasen entstehen gewöhnlich durch…",
        "options": [
          "Erdschatten bei jeder Phase.",
          "Änderung des Mondradius.",
          "Die wechselnde sichtbare beleuchtete Mondhälfte."
        ],
        "answers": [
          "Die wechselnde sichtbare beleuchtete Mondhälfte."
        ],
        "feedback": "Die Anordnung von Sonne, Erde und Mond bestimmt die sichtbare beleuchtete Fläche.",
        "points": 1
      },
      {
        "id": "test-orbit-3",
        "type": "choice",
        "prompt": "Warum sehen wir entfernte Sterne in vergangenen Zuständen?",
        "options": [
          "Licht braucht Laufzeit.",
          "Licht ist unbegrenzt schnell.",
          "Alle Sterne entstehen gleichzeitig."
        ],
        "answers": [
          "Licht braucht Laufzeit."
        ],
        "feedback": "Endliche Lichtgeschwindigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-rock",
    "subject": 23,
    "kind": "case",
    "version": 1,
    "title": "Gesteinsausstellung",
    "context": "Drei Proben werden beschrieben: A aus erstarrtem Magma; B verfestigte Sandlagen; C gerichtete Mineralanordnung bei Druck und Wärme ohne vollständiges Schmelzen.",
    "evidence": [
      "A: Erstarrung",
      "B: verfestigter Sand",
      "C: Umwandlung im festen Zustand"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-rock-1",
        "type": "choice",
        "prompt": "Zu welcher Gesteinsgruppe gehört B?",
        "options": [
          "Sedimentgestein",
          "Magmatit",
          "Metamorphit"
        ],
        "answers": [
          "Sedimentgestein"
        ],
        "feedback": "Ablagerung und Verfestigung von Sediment.",
        "points": 1
      },
      {
        "id": "case-rock-2",
        "type": "choice",
        "prompt": "Prozess bei C?",
        "options": [
          "Ausschließlich Verdunstung",
          "Metamorphose",
          "Vollständiges Schmelzen und Erstarren"
        ],
        "answers": [
          "Metamorphose"
        ],
        "feedback": "Veränderung von Mineralbestand oder Gefüge im festen Zustand.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-rock",
    "subject": 23,
    "kind": "knowledge",
    "version": 1,
    "title": "Gesteinskreislauf und Tektonik",
    "objectives": [
      "Gesteinsbildung und Plattengrenzen"
    ],
    "questions": [
      {
        "id": "test-rock-1",
        "type": "choice",
        "prompt": "Divergierende Plattengrenze bedeutet…",
        "options": [
          "Platten entfernen sich voneinander.",
          "Platten nähern sich ausschließlich.",
          "Erdrotation stoppt."
        ],
        "answers": [
          "Platten entfernen sich voneinander."
        ],
        "feedback": "Divergenz ist Auseinanderbewegung.",
        "points": 1
      },
      {
        "id": "test-rock-2",
        "type": "choice",
        "prompt": "Welche Verwitterung verändert die chemische Zusammensetzung?",
        "options": [
          "Reine Zerkleinerung",
          "Chemische Verwitterung",
          "Transport ohne Reaktion"
        ],
        "answers": [
          "Chemische Verwitterung"
        ],
        "feedback": "Lösung und Oxidation können Minerale verändern.",
        "points": 1
      },
      {
        "id": "test-rock-3",
        "type": "choice",
        "prompt": "Verfestigung lockerer Sedimente heißt…",
        "options": [
          "Sonnenfinsternis",
          "Kernfusion",
          "Diagenese"
        ],
        "answers": [
          "Diagenese"
        ],
        "feedback": "Verdichtung und Zementation gehören zur Diagenese.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-weather",
    "subject": 24,
    "kind": "case",
    "version": 1,
    "title": "Feuchte Luft vergleichen",
    "context": "Zwei Stationen messen 15 °C bei vergleichbarem Luftdruck. A meldet 90 % relative Feuchte, B 40 %.",
    "evidence": [
      "A: 15 °C, 90 %",
      "B: 15 °C, 40 %",
      "Vergleichbarer Druck"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-weather-1",
        "type": "choice",
        "prompt": "Welche Luft ist näher an der Sättigung?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "90 % ist näher an 100 %.",
        "points": 1
      },
      {
        "id": "case-weather-2",
        "type": "choice",
        "prompt": "Was kann bei ausreichender Abkühlung von A passieren?",
        "options": [
          "Zwingende Erwärmung",
          "Kondensation",
          "Luftdruck wird null"
        ],
        "answers": [
          "Kondensation"
        ],
        "feedback": "Am Taupunkt kann Wasser kondensieren.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-weather",
    "subject": 24,
    "kind": "knowledge",
    "version": 1,
    "title": "Meteorologische Grundlagen",
    "objectives": [
      "Druck, Feuchte und Wolken"
    ],
    "questions": [
      {
        "id": "test-weather-1",
        "type": "choice",
        "prompt": "Ein Barometer misst…",
        "options": [
          "Luftdruck",
          "Niederschlag",
          "Windrichtung"
        ],
        "answers": [
          "Luftdruck"
        ],
        "feedback": "Barometer messen atmosphärischen Druck.",
        "points": 1
      },
      {
        "id": "test-weather-2",
        "type": "choice",
        "prompt": "Was fördert Wolkenbildung beim Aufsteigen feuchter Luft?",
        "options": [
          "Unbegrenzte Erwärmung",
          "Adiabatische Abkühlung",
          "Stopp der Verdunstung unabhängig von Feuchte"
        ],
        "answers": [
          "Adiabatische Abkühlung"
        ],
        "feedback": "Expansion kann zur Abkühlung bis zur Sättigung führen.",
        "points": 1
      },
      {
        "id": "test-weather-3",
        "type": "choice",
        "prompt": "Relative Feuchte bezeichnet…",
        "options": [
          "Masse des Luftvolumens.",
          "Windgeschwindigkeit.",
          "Verhältnis von vorhandenem zu Sättigungsdampfdruck."
        ],
        "answers": [
          "Verhältnis von vorhandenem zu Sättigungsdampfdruck."
        ],
        "feedback": "Der Sättigungsdampfdruck hängt von der Temperatur ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-climate",
    "subject": 25,
    "kind": "case",
    "version": 1,
    "title": "Zwei Klimaperioden vergleichen",
    "context": "Ein synthetischer Messort hat 30 Jahre lang 9,0 °C im Mittel und in den nächsten 30 Jahren 10,2 °C. Ein Winter der zweiten Periode war kälter als das erste Periodenmittel.",
    "evidence": [
      "Periode 1: 9,0 °C",
      "Periode 2: 10,2 °C",
      "Ein einzelner kalter Winter"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-climate-1",
        "type": "number",
        "prompt": "Differenz der Mittelwerte in °C?",
        "answers": [
          "1.2"
        ],
        "feedback": "10,2−9,0=1,2.",
        "points": 1
      },
      {
        "id": "case-climate-2",
        "type": "choice",
        "prompt": "Widerlegt der kalte Winter die Differenz der Periodenmittel?",
        "options": [
          "Ja, jeder Winter muss wärmer sein.",
          "Nein, einzelne Ereignisse können vom langfristigen Mittel abweichen.",
          "Ja, Mittelwerte dürfen keine kalten Winter enthalten."
        ],
        "answers": [
          "Nein, einzelne Ereignisse können vom langfristigen Mittel abweichen."
        ],
        "feedback": "Klima wird langfristig statistisch beschrieben.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-climate",
    "subject": 25,
    "kind": "knowledge",
    "version": 1,
    "title": "Klima und Rückkopplung",
    "objectives": [
      "Strahlung, Trends und Rückkopplung"
    ],
    "questions": [
      {
        "id": "test-climate-1",
        "type": "choice",
        "prompt": "Positive Rückkopplung bedeutet…",
        "options": [
          "Verstärkung einer anfänglichen Änderung.",
          "Vollständige Beseitigung jeder Änderung.",
          "Moralisch gute Folge."
        ],
        "answers": [
          "Verstärkung einer anfänglichen Änderung."
        ],
        "feedback": "Positiv ist eine mathematische Wirkungsrichtung.",
        "points": 1
      },
      {
        "id": "test-climate-2",
        "type": "choice",
        "prompt": "Sinkende Albedo bei gleicher Einstrahlung bewirkt…",
        "options": [
          "Weniger Absorption.",
          "Mehr Absorption.",
          "Keine Absorption."
        ],
        "answers": [
          "Mehr Absorption."
        ],
        "feedback": "Weniger reflektierter Anteil bedeutet mehr absorbierten Anteil.",
        "points": 1
      },
      {
        "id": "test-climate-3",
        "type": "choice",
        "prompt": "Was stützt eine Trendanalyse am besten?",
        "options": [
          "Ein ausgewählter Tag.",
          "Unbeschriftete Grafik.",
          "Konsistente lange Messreihe mit Unsicherheitsanalyse."
        ],
        "answers": [
          "Konsistente lange Messreihe mit Unsicherheitsanalyse."
        ],
        "feedback": "Vergleichbare Beobachtungen und Unsicherheiten sind erforderlich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-plants",
    "subject": 29,
    "kind": "case",
    "version": 1,
    "title": "Bohnen im Lichtversuch",
    "context": "Zwei Gruppen gleicher Bohnensorte wachsen bei gleicher Erde, Wassermenge und Temperatur. A erhält mehr Licht. Der Zuwachs wird zwei Wochen lang gemessen.",
    "evidence": [
      "A: mehr Licht",
      "B: weniger Licht",
      "Sonstige genannte Bedingungen gleich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-plants-1",
        "type": "choice",
        "prompt": "Welche Variable wird manipuliert?",
        "options": [
          "Sorte",
          "Wassermenge",
          "Lichtangebot"
        ],
        "answers": [
          "Lichtangebot"
        ],
        "feedback": "Nur das Lichtangebot wird gezielt verändert.",
        "points": 1
      },
      {
        "id": "case-plants-2",
        "type": "choice",
        "prompt": "Wie lässt sich die Aussagekraft erhöhen?",
        "options": [
          "Mehrere Pflanzen zufällig pro Gruppe zuordnen.",
          "Nur größte Pflanze auswählen.",
          "A gleichzeitig stärker düngen."
        ],
        "answers": [
          "Mehrere Pflanzen zufällig pro Gruppe zuordnen."
        ],
        "feedback": "Replikation und zufällige Zuordnung reduzieren alternative Erklärungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-plants",
    "subject": 29,
    "kind": "knowledge",
    "version": 1,
    "title": "Pflanzenfunktion",
    "objectives": [
      "Photosynthese, Leitgewebe, Gasaustausch"
    ],
    "questions": [
      {
        "id": "test-plants-1",
        "type": "choice",
        "prompt": "Kohlenstoffquelle der Photosynthese?",
        "options": [
          "Stickstoffgas",
          "Helium",
          "Kohlenstoffdioxid"
        ],
        "answers": [
          "Kohlenstoffdioxid"
        ],
        "feedback": "CO₂ liefert den Kohlenstoff für organische Stoffe.",
        "points": 1
      },
      {
        "id": "test-plants-2",
        "type": "choice",
        "prompt": "Wassertransport von der Wurzel nach oben hauptsächlich durch…",
        "options": [
          "Xylem",
          "Phloem",
          "Epidermis allein"
        ],
        "answers": [
          "Xylem"
        ],
        "feedback": "Xylem transportiert Wasser und Mineralstoffe.",
        "points": 1
      },
      {
        "id": "test-plants-3",
        "type": "choice",
        "prompt": "Spaltöffnungen regulieren…",
        "options": [
          "Chromosomenzahl.",
          "Gasaustausch und Wasserverlust.",
          "Erdanziehung."
        ],
        "answers": [
          "Gasaustausch und Wasserverlust."
        ],
        "feedback": "Stomata beeinflussen CO₂-Aufnahme und Transpiration.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-search",
    "subject": 31,
    "kind": "case",
    "version": 1,
    "title": "Sortierte Titelliste durchsuchen",
    "context": "Eine Bibliothek führt eine alphabetische Liste mit 1024 unterschiedlichen Titeln. Ein Vergleich kann die Suche auf eine Hälfte einschränken.",
    "evidence": [
      "1024 sortierte Titel",
      "Vergleich mit der Mitte",
      "Gesuchte Position unbekannt"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-search-1",
        "type": "choice",
        "prompt": "Welches Verfahren nutzt die Sortierung?",
        "options": [
          "Zufälliges Durchmischen",
          "Liste vollständig kopieren",
          "Binäre Suche"
        ],
        "answers": [
          "Binäre Suche"
        ],
        "feedback": "Binäre Suche verwirft jeweils eine Hälfte.",
        "points": 1
      },
      {
        "id": "case-search-2",
        "type": "number",
        "prompt": "Wie oft muss man 1024 Positionen halbieren, bis eine übrig ist?",
        "answers": [
          "10"
        ],
        "feedback": "1024=2¹⁰; tatsächliche Vergleichszahl hängt von der Implementierung ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-search",
    "subject": 31,
    "kind": "knowledge",
    "version": 1,
    "title": "Algorithmen und Datenstrukturen",
    "objectives": [
      "Warteschlange, Suche und Wachstum"
    ],
    "questions": [
      {
        "id": "test-search-1",
        "type": "choice",
        "prompt": "FIFO bedeutet…",
        "options": [
          "Zuletzt eingefügt, zuerst entnommen.",
          "Immer sortiert.",
          "Zuerst eingefügt, zuerst entnommen."
        ],
        "answers": [
          "Zuerst eingefügt, zuerst entnommen."
        ],
        "feedback": "First in, first out.",
        "points": 1
      },
      {
        "id": "test-search-2",
        "type": "choice",
        "prompt": "Suche in unsortierter Liste ohne Zusatzindex?",
        "options": [
          "Lineares Durchsuchen",
          "Binärsuche ohne Vorbedingung",
          "Nur Halbierung nach Wert"
        ],
        "answers": [
          "Lineares Durchsuchen"
        ],
        "feedback": "Lineare Suche setzt keine Sortierung voraus.",
        "points": 1
      },
      {
        "id": "test-search-3",
        "type": "choice",
        "prompt": "Was wächst asymptotisch am langsamsten?",
        "options": [
          "n",
          "log₂(n)",
          "n²"
        ],
        "answers": [
          "log₂(n)"
        ],
        "feedback": "Logarithmisches Wachstum ist langsamer als lineares und quadratisches.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-debug",
    "subject": 32,
    "kind": "case",
    "version": 1,
    "title": "Summenprogramm reparieren",
    "context": "Pseudocode: summe=0; für jeden wert in [2,5,7]: summe=wert; gib summe zurück. Erwartet ist die Summe aller Werte.",
    "evidence": [
      "Liste [2,5,7]",
      "Zuweisung überschreibt Summe",
      "Erwartete Ausgabe 14"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-debug-1",
        "type": "number",
        "prompt": "Tatsächliche Ausgabe?",
        "answers": [
          "7"
        ],
        "feedback": "Die letzte Zuweisung überschreibt vorherige Werte.",
        "points": 1
      },
      {
        "id": "case-debug-2",
        "type": "choice",
        "prompt": "Welche Änderung behebt den Fehler?",
        "options": [
          "summe=0 je Durchlauf",
          "Liste umkehren ohne Zuweisungsänderung",
          "summe=summe+wert"
        ],
        "answers": [
          "summe=summe+wert"
        ],
        "feedback": "Der bisherige Summenwert muss erhalten bleiben.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-debug",
    "subject": 32,
    "kind": "knowledge",
    "version": 1,
    "title": "Programmieren und Testen",
    "objectives": [
      "Variablen, Schleifen und Randfälle"
    ],
    "questions": [
      {
        "id": "test-debug-1",
        "type": "number",
        "prompt": "Start x=3; viermal je 2 addieren. Endwert?",
        "answers": [
          "11"
        ],
        "feedback": "3+4·2=11.",
        "points": 1
      },
      {
        "id": "test-debug-2",
        "type": "choice",
        "prompt": "Guter Randfall für Summenfunktion?",
        "options": [
          "Nur eine bereits bekannte lange Liste",
          "Ausschließlich die Ausgabe selbst",
          "Leere Liste"
        ],
        "answers": [
          "Leere Liste"
        ],
        "feedback": "Prüft Initialwert und Verhalten ohne Iteration.",
        "points": 1
      },
      {
        "id": "test-debug-3",
        "type": "choice",
        "prompt": "Warum klare Funktionsschnittstellen?",
        "options": [
          "Separate Tests und Wiederverwendung werden leichter.",
          "Fehler sind logisch unmöglich.",
          "Immer globale Variablen nötig."
        ],
        "answers": [
          "Separate Tests und Wiederverwendung werden leichter."
        ],
        "feedback": "Klare Eingaben und Ausgaben erleichtern lokales Verständnis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-access",
    "subject": 33,
    "kind": "case",
    "version": 1,
    "title": "Kursseite zugänglich machen",
    "context": "Eine Kursseite hat ein klickbares div ohne Tastaturfokus, ein Eingabefeld nur mit Platzhalter und eine informative Grafik ohne Alternativtext.",
    "evidence": [
      "Nicht fokussierbares div",
      "Kein label am Eingabefeld",
      "Informative Grafik ohne Alt-Text"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-access-1",
        "type": "choice",
        "prompt": "Wie das klickbare Symbol verbessern?",
        "options": [
          "Nur div vergrößern.",
          "Hintergrundbild hinzufügen.",
          "Semantisches button mit verständlichem Namen."
        ],
        "answers": [
          "Semantisches button mit verständlichem Namen."
        ],
        "feedback": "Native Schaltflächen bieten passende Semantik und Tastaturbedienung.",
        "points": 1
      },
      {
        "id": "case-access-2",
        "type": "choice",
        "prompt": "Wie Eingabefeld zuverlässig benennen?",
        "options": [
          "Zugeordnetes sichtbares label.",
          "Nur Farbe.",
          "Nur verschwindender Platzhalter."
        ],
        "answers": [
          "Zugeordnetes sichtbares label."
        ],
        "feedback": "Ein label bleibt auch nach Eingabe verständlich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-access",
    "subject": 33,
    "kind": "knowledge",
    "version": 1,
    "title": "HTML und CSS",
    "objectives": [
      "Semantik, Darstellung, Alt-Text"
    ],
    "questions": [
      {
        "id": "test-access-1",
        "type": "choice",
        "prompt": "Zentrale Hauptüberschrift typischerweise?",
        "options": [
          "span",
          "br",
          "h1"
        ],
        "answers": [
          "h1"
        ],
        "feedback": "h1 markiert eine Überschrift erster Ebene.",
        "points": 1
      },
      {
        "id": "test-access-2",
        "type": "choice",
        "prompt": "CSS dient vor allem…",
        "options": [
          "Darstellung und Layout.",
          "HTTP-Verschlüsselung.",
          "Datenbanktransaktionen."
        ],
        "answers": [
          "Darstellung und Layout."
        ],
        "feedback": "CSS beschreibt Präsentation.",
        "points": 1
      },
      {
        "id": "test-access-3",
        "type": "choice",
        "prompt": "Rein dekoratives Bild: was ist häufig angemessen?",
        "options": [
          "Erfundener langer Text",
          "alt=\"\"",
          "Dateisystem als Beschreibung"
        ],
        "answers": [
          "alt=\"\""
        ],
        "feedback": "Assistive Technik kann dekorative Bilder mit leerem Alt-Text überspringen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-classifier",
    "subject": 35,
    "kind": "case",
    "version": 1,
    "title": "Pflanzenfotos klassifizieren",
    "context": "Von 100 Testbildern zeigen 40 Art A und 60 Art B. Das Modell erkennt 30 A korrekt, stuft 15 B fälschlich als A ein. Alle anderen gelten als B.",
    "evidence": [
      "40 A, 60 B",
      "30 korrekt erkannte A",
      "15 falsch als A erkannte B"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-classifier-1",
        "type": "number",
        "prompt": "Anzahl korrekter Klassifikationen?",
        "answers": [
          "75"
        ],
        "feedback": "30+45=75.",
        "points": 1
      },
      {
        "id": "case-classifier-2",
        "type": "number",
        "prompt": "Recall für A in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "30/40=0,75.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-classifier",
    "subject": 35,
    "kind": "knowledge",
    "version": 1,
    "title": "Modellbewertung",
    "objectives": [
      "Generalisierung, Datenaufteilung, Accuracy"
    ],
    "questions": [
      {
        "id": "test-classifier-1",
        "type": "choice",
        "prompt": "Warum Testdaten nicht für Training nutzen?",
        "options": [
          "Unverzerrtere Bewertung neuer Daten.",
          "Modell soll nichts vorhersagen.",
          "Trainingsfehler werden null."
        ],
        "answers": [
          "Unverzerrtere Bewertung neuer Daten."
        ],
        "feedback": "Die Testmenge soll Generalisierung messen.",
        "points": 1
      },
      {
        "id": "test-classifier-2",
        "type": "choice",
        "prompt": "Overfitting bedeutet…",
        "options": [
          "Immer zu geringe Modellkomplexität.",
          "Gute Trainingsanpassung bei schlechterer Generalisierung.",
          "Garantiert perfekte Vorhersage."
        ],
        "answers": [
          "Gute Trainingsanpassung bei schlechterer Generalisierung."
        ],
        "feedback": "Das Modell lernt trainingsspezifische Strukturen oder Rauschen.",
        "points": 1
      },
      {
        "id": "test-classifier-3",
        "type": "number",
        "prompt": "80 von 100 korrekt: Accuracy in Prozent?",
        "answers": [
          "80"
        ],
        "feedback": "Korrekte geteilt durch alle Vorhersagen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-missing",
    "subject": 36,
    "kind": "case",
    "version": 1,
    "title": "Fehlende Umfragedaten",
    "context": "100 fiktive Rückmeldungen liegen vor. Bei 20 fehlt die Bewertung. Unter 80 vorhandenen Bewertungen sind 60 positiv.",
    "evidence": [
      "100 Rückmeldungen",
      "20 fehlend",
      "60 von 80 vorhandenen positiv"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-missing-1",
        "type": "number",
        "prompt": "Positive Bewertungen unter vorhandenen in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "60/80=0,75.",
        "points": 1
      },
      {
        "id": "case-missing-2",
        "type": "choice",
        "prompt": "Wie viele der 100 könnten positiv sein?",
        "options": [
          "Genau 75.",
          "Mindestens 60, höchstens 80.",
          "Genau 60 ohne Ausnahme."
        ],
        "answers": [
          "Mindestens 60, höchstens 80."
        ],
        "feedback": "Die 20 fehlenden können zwischen 0 und 20 weitere positive sein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-missing",
    "subject": 36,
    "kind": "knowledge",
    "version": 1,
    "title": "Datenanalyse und Fehlerquellen",
    "objectives": [
      "Leakage, Visualisierung und Korrelation"
    ],
    "questions": [
      {
        "id": "test-missing-1",
        "type": "choice",
        "prompt": "Was ist Datenleck bei Modellbewertung?",
        "options": [
          "Ziel- oder Testinformation gelangt unzulässig ins Training.",
          "Tippfehler in Farbe.",
          "Nur numerische Daten."
        ],
        "answers": [
          "Ziel- oder Testinformation gelangt unzulässig ins Training."
        ],
        "feedback": "Leakage kann Leistung künstlich erhöhen.",
        "points": 1
      },
      {
        "id": "test-missing-2",
        "type": "choice",
        "prompt": "Grafik für zwei metrische Variablen?",
        "options": [
          "Kreisdiagramm ohne beide Variablen",
          "Streudiagramm",
          "Ein einziges Symbol"
        ],
        "answers": [
          "Streudiagramm"
        ],
        "feedback": "Ein Streudiagramm stellt Beobachtungspaare dar.",
        "points": 1
      },
      {
        "id": "test-missing-3",
        "type": "choice",
        "prompt": "Korrelation allein zeigt…",
        "options": [
          "Immer direkte Ursache.",
          "Identische Variablen.",
          "Keine gesicherte Kausalrichtung."
        ],
        "answers": [
          "Keine gesicherte Kausalrichtung."
        ],
        "feedback": "Drittvariablen oder umgekehrte Kausalität sind möglich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-library-db",
    "subject": 38,
    "kind": "case",
    "version": 1,
    "title": "Bücher und Ausleihen verknüpfen",
    "context": "Buch enthält buch_id und titel. Ausleihe enthält ausleihe_id, buch_id und datum. Ein Buch kann mehrere historische Ausleihen haben.",
    "evidence": [
      "Buch(buch_id,titel)",
      "Ausleihe(ausleihe_id,buch_id,datum)",
      "1:n-Beziehung"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-library-db-1",
        "type": "choice",
        "prompt": "Primärschlüssel der Ausleihe?",
        "options": [
          "ausleihe_id",
          "datum",
          "titel"
        ],
        "answers": [
          "ausleihe_id"
        ],
        "feedback": "Eine eindeutige ID unterscheidet jede Ausleihe.",
        "points": 1
      },
      {
        "id": "case-library-db-2",
        "type": "choice",
        "prompt": "Fremdschlüssel zum Buch?",
        "options": [
          "datum",
          "buch_id",
          "ausleihe_id"
        ],
        "answers": [
          "buch_id"
        ],
        "feedback": "buch_id verweist auf den Schlüssel der Buchtabelle.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-library-db",
    "subject": 38,
    "kind": "knowledge",
    "version": 1,
    "title": "Relationale Daten",
    "objectives": [
      "JOIN, Aggregation und Schlüssel"
    ],
    "questions": [
      {
        "id": "test-library-db-1",
        "type": "choice",
        "prompt": "SQL-Operator zur Tabellenverknüpfung?",
        "options": [
          "JOIN",
          "DROP",
          "ORDER BY allein"
        ],
        "answers": [
          "JOIN"
        ],
        "feedback": "JOIN verknüpft passende Zeilen.",
        "points": 1
      },
      {
        "id": "test-library-db-2",
        "type": "choice",
        "prompt": "COUNT(*) in einer Gruppe zählt…",
        "options": [
          "Den Durchschnitt von Text.",
          "Ihre Zeilen.",
          "Die maximale Spaltenzahl."
        ],
        "answers": [
          "Ihre Zeilen."
        ],
        "feedback": "COUNT(*) zählt alle Zeilen.",
        "points": 1
      },
      {
        "id": "test-library-db-3",
        "type": "choice",
        "prompt": "Welcher Schlüssel muss eindeutig sein?",
        "options": [
          "Jeder beliebige Fremdschlüssel",
          "Jeder Textwert",
          "Primärschlüssel"
        ],
        "answers": [
          "Primärschlüssel"
        ],
        "feedback": "Primärschlüssel identifizieren Datensätze eindeutig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-release",
    "subject": 39,
    "kind": "case",
    "version": 1,
    "title": "Suchfilter ausliefern",
    "context": "Ein Team entwickelt einen Suchfilter auf einem Branch. Alte Lernprofile sollen weiterhin funktionieren; automatisierte Tests und Rollback sind vorhanden.",
    "evidence": [
      "Separater Branch",
      "Bestehende Lernprofile",
      "Rollback möglich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-release-1",
        "type": "choice",
        "prompt": "Welche Vorgehensweise ist sinnvoll?",
        "options": [
          "Review, Tests, Integration und Verifikation.",
          "Lernprofile löschen und danach testen.",
          "Hauptbranch ohne Prüfung ersetzen."
        ],
        "answers": [
          "Review, Tests, Integration und Verifikation."
        ],
        "feedback": "Kontrollierte Integration reduziert Risiken.",
        "points": 1
      },
      {
        "id": "case-release-2",
        "type": "choice",
        "prompt": "Welcher Test prüft den Profilerhalt direkt?",
        "options": [
          "Nur Schriftfarbe.",
          "Regressionstest mit altem Profil.",
          "Wetterfunktion."
        ],
        "answers": [
          "Regressionstest mit altem Profil."
        ],
        "feedback": "Ein vorhandenes Profil prüft Rückwärtskompatibilität.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-release",
    "subject": 39,
    "kind": "knowledge",
    "version": 1,
    "title": "Softwarequalität",
    "objectives": [
      "Unit-Tests, Regression und Review"
    ],
    "questions": [
      {
        "id": "test-release-1",
        "type": "choice",
        "prompt": "Unit-Test prüft typischerweise…",
        "options": [
          "Eine abgegrenzte Funktion.",
          "Nur das gesamte Produktionsnetz.",
          "Alle möglichen Systeme."
        ],
        "answers": [
          "Eine abgegrenzte Funktion."
        ],
        "feedback": "Kleine Einheiten möglichst isoliert.",
        "points": 1
      },
      {
        "id": "test-release-2",
        "type": "choice",
        "prompt": "Regression ist…",
        "options": [
          "Garantierter Geschwindigkeitsgewinn.",
          "Verschlechterung zuvor funktionierenden Verhaltens.",
          "Dokumentation ohne Code."
        ],
        "answers": [
          "Verschlechterung zuvor funktionierenden Verhaltens."
        ],
        "feedback": "Eine Änderung kann vorhandene Funktionalität beschädigen.",
        "points": 1
      },
      {
        "id": "test-release-3",
        "type": "choice",
        "prompt": "Pull Request dient…",
        "options": [
          "Verbergen aller Commits.",
          "Abschalten von Tests.",
          "Prüfung und nachvollziehbarer Integration."
        ],
        "answers": [
          "Prüfung und nachvollziehbarer Integration."
        ],
        "feedback": "Er bündelt Änderungen und Diskussion.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-representation",
    "subject": 43,
    "kind": "case",
    "version": 1,
    "title": "Sitze im Jugendparlament",
    "context": "Ein fiktives Parlament hat 100 Stimmen und 10 Sitze. A erhält 50, B 30 und C 20. Je 10 Stimmen ergeben im idealisierten Verfahren einen Sitz.",
    "evidence": [
      "A:50 B:30 C:20",
      "10 Sitze",
      "Keine Sperrklausel im Modell"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-representation-1",
        "type": "number",
        "prompt": "Sitze für B?",
        "answers": [
          "3"
        ],
        "feedback": "30/10=3.",
        "points": 1
      },
      {
        "id": "case-representation-2",
        "type": "choice",
        "prompt": "Was zeigt das Verhältnisprinzip hier?",
        "options": [
          "Größte Liste erhält alle Sitze.",
          "Alle Listen gleich viele Sitze.",
          "Sitzanteile folgen den Stimmenanteilen."
        ],
        "answers": [
          "Sitzanteile folgen den Stimmenanteilen."
        ],
        "feedback": "Die Sitzverteilung ist proportional.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-representation",
    "subject": 43,
    "kind": "knowledge",
    "version": 1,
    "title": "Politische Institutionen",
    "objectives": [
      "Institution, Machtbegrenzung und Aussagen"
    ],
    "questions": [
      {
        "id": "test-representation-1",
        "type": "choice",
        "prompt": "Politische Institution ist…",
        "options": [
          "Beliebige private Vorliebe.",
          "Stabiles Regel- oder Organisationsgefüge politischer Entscheidungen.",
          "Ausschließlich Wahlstimme."
        ],
        "answers": [
          "Stabiles Regel- oder Organisationsgefüge politischer Entscheidungen."
        ],
        "feedback": "Institutionen strukturieren Entscheidungen.",
        "points": 1
      },
      {
        "id": "test-representation-2",
        "type": "choice",
        "prompt": "Gewaltenteilung dient…",
        "options": [
          "Abschaffung jeder Kontrolle.",
          "Vereinheitlichung von Meinungen.",
          "Machtbegrenzung und Kontrolle."
        ],
        "answers": [
          "Machtbegrenzung und Kontrolle."
        ],
        "feedback": "Aufteilung kann Machtkonzentration begrenzen.",
        "points": 1
      },
      {
        "id": "test-representation-3",
        "type": "choice",
        "prompt": "Normative vs. empirische Aussagen?",
        "options": [
          "Normative bewerten, empirische sind an Beobachtungen prüfbar.",
          "Immer identisch.",
          "Empirische dürfen keine Daten nutzen."
        ],
        "answers": [
          "Normative bewerten, empirische sind an Beobachtungen prüfbar."
        ],
        "feedback": "Es handelt sich um unterschiedliche Begründungsarten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-levels",
    "subject": 46,
    "kind": "case",
    "version": 1,
    "title": "Handeln auf mehreren Ebenen",
    "context": "Ein Workshop diskutiert eine Fragestellung mit grenzüberschreitenden Wirkungen und die Öffnungszeit einer lokalen Bibliothek. Thema ist Subsidiarität bei nicht ausschließlichen EU-Zuständigkeiten.",
    "evidence": [
      "Grenzüberschreitendes Problem",
      "Lokale Öffnungszeit",
      "Zuständigkeit muss geprüft werden"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-levels-1",
        "type": "choice",
        "prompt": "Welche Frage liefert eher einen Grund für gemeinsames Handeln?",
        "options": [
          "Einzelne Bibliotheksöffnungszeit.",
          "Keine Frage betrifft mehrere Ebenen.",
          "Grenzüberschreitende Fragestellung."
        ],
        "answers": [
          "Grenzüberschreitende Fragestellung."
        ],
        "feedback": "Gemeinsames Handeln kann bei grenzüberschreitenden Wirkungen Mehrwert haben.",
        "points": 1
      },
      {
        "id": "case-levels-2",
        "type": "choice",
        "prompt": "Was ist zusätzlich zu prüfen?",
        "options": [
          "Zuständigkeit, Subsidiarität und Verhältnismäßigkeit.",
          "Anzahl der Bibliotheken allein.",
          "Ob alle Entscheidungen zentralisiert werden."
        ],
        "answers": [
          "Zuständigkeit, Subsidiarität und Verhältnismäßigkeit."
        ],
        "feedback": "EU-Handeln setzt übertragene Zuständigkeit voraus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-levels",
    "subject": 46,
    "kind": "knowledge",
    "version": 1,
    "title": "EU-Institutionen",
    "objectives": [
      "Institutionelle Aufgaben und Rechtsakte"
    ],
    "questions": [
      {
        "id": "test-levels-1",
        "type": "choice",
        "prompt": "Wer vertritt Regierungen im ordentlichen Gesetzgebungsverfahren?",
        "options": [
          "Europäischer Gerichtshof",
          "Europäische Zentralbank",
          "Rat der Europäischen Union"
        ],
        "answers": [
          "Rat der Europäischen Union"
        ],
        "feedback": "Rat und Parlament wirken an Gesetzgebung mit.",
        "points": 1
      },
      {
        "id": "test-levels-2",
        "type": "choice",
        "prompt": "Typische Rolle der Kommission?",
        "options": [
          "Initiativrecht in vielen Bereichen.",
          "Ersetzt nationale Parlamente.",
          "Entscheidet allein jede Wahl."
        ],
        "answers": [
          "Initiativrecht in vielen Bereichen."
        ],
        "feedback": "Sie legt typischerweise Legislativvorschläge vor.",
        "points": 1
      },
      {
        "id": "test-levels-3",
        "type": "choice",
        "prompt": "Verordnung gegenüber Richtlinie?",
        "options": [
          "Beide immer freiwillig.",
          "Verordnung gilt unmittelbar; Richtlinie bindet hinsichtlich des Ziels und erfordert regelmäßig Umsetzung.",
          "Richtlinie nie verbindlich."
        ],
        "answers": [
          "Verordnung gilt unmittelbar; Richtlinie bindet hinsichtlich des Ziels und erfordert regelmäßig Umsetzung."
        ],
        "feedback": "Art. 288 AEUV unterscheidet Rechtswirkungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-survey",
    "subject": 53,
    "kind": "case",
    "version": 1,
    "title": "Vereinsbeteiligung erfragen",
    "context": "Ein Fragebogen für alle Jugendlichen im Stadtteil wird ausschließlich in einer aktiven Vereinsgruppe geteilt. 80 % der 50 Antwortenden nehmen regelmäßig teil.",
    "evidence": [
      "Nur aktive Gruppe erreicht",
      "50 Antworten",
      "80 % regelmäßig aktiv"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-survey-1",
        "type": "choice",
        "prompt": "Naheliegende Verzerrung?",
        "options": [
          "Die Zahl 80 % ist verboten.",
          "Befragung unmöglich.",
          "Auswahlverzerrung."
        ],
        "answers": [
          "Auswahlverzerrung."
        ],
        "feedback": "Teilnahmebereitschaft hängt möglicherweise mit Aktivität zusammen.",
        "points": 1
      },
      {
        "id": "case-survey-2",
        "type": "choice",
        "prompt": "Unmittelbar gestützte Aussage?",
        "options": [
          "80 % der Antwortenden nehmen regelmäßig teil.",
          "80 % aller Jugendlichen nehmen teil.",
          "Alle Nichtantwortenden sind Vereinsmitglieder."
        ],
        "answers": [
          "80 % der Antwortenden nehmen regelmäßig teil."
        ],
        "feedback": "Die Daten beschreiben zunächst die tatsächlich Befragten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-survey",
    "subject": 53,
    "kind": "knowledge",
    "version": 1,
    "title": "Soziologische Forschung",
    "objectives": [
      "Normen, Operationalisierung und Methoden"
    ],
    "questions": [
      {
        "id": "test-survey-1",
        "type": "choice",
        "prompt": "Soziale Norm bedeutet…",
        "options": [
          "Physikalischer Messwert.",
          "Unveränderliche biologische Eigenschaft.",
          "Geteilte Verhaltenserwartung."
        ],
        "answers": [
          "Geteilte Verhaltenserwartung."
        ],
        "feedback": "Normen koordinieren Erwartungen.",
        "points": 1
      },
      {
        "id": "test-survey-2",
        "type": "choice",
        "prompt": "Operationalisierung dient…",
        "options": [
          "Übersetzen abstrakter Konzepte in beobachtbare Indikatoren.",
          "Erfinden von Daten.",
          "Abschaffen theoretischer Fragen."
        ],
        "answers": [
          "Übersetzen abstrakter Konzepte in beobachtbare Indikatoren."
        ],
        "feedback": "Verbindet Begriffe mit Messverfahren.",
        "points": 1
      },
      {
        "id": "test-survey-3",
        "type": "choice",
        "prompt": "Methode für individuelle Deutungen?",
        "options": [
          "Nur anonyme Summenzahl",
          "Qualitatives leitfadengestütztes Interview",
          "Würfelwurf"
        ],
        "answers": [
          "Qualitatives leitfadengestütztes Interview"
        ],
        "feedback": "Interviews vertiefen Bedeutungen und Perspektiven.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-river",
    "subject": 60,
    "kind": "case",
    "version": 1,
    "title": "Abfluss nach Regen",
    "context": "Zwei Einzugsgebiete gleicher Größe erhalten gleichen Niederschlag. A ist weitgehend versiegelt, B durchlässig und bewachsen. Alle übrigen Modellbedingungen sind gleich.",
    "evidence": [
      "A versiegelt",
      "B durchlässig und bewachsen",
      "Gleicher Niederschlag"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-river-1",
        "type": "choice",
        "prompt": "Wo ist rascher Oberflächenabfluss wahrscheinlicher?",
        "options": [
          "B",
          "A",
          "Zwingend gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Versiegelung hemmt Versickerung.",
        "points": 1
      },
      {
        "id": "case-river-2",
        "type": "choice",
        "prompt": "Geeignete Messreihe?",
        "options": [
          "Farbe der Legende.",
          "Buchstaben im Ortsnamen.",
          "Abflussganglinie am Auslass nach Regen."
        ],
        "answers": [
          "Abflussganglinie am Auslass nach Regen."
        ],
        "feedback": "Die Ganglinie zeigt zeitliche Abflussreaktion.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-river",
    "subject": 60,
    "kind": "knowledge",
    "version": 1,
    "title": "Wasser und Landschaft",
    "objectives": [
      "Wasserscheide, Ablagerung und Infiltration"
    ],
    "questions": [
      {
        "id": "test-river-1",
        "type": "choice",
        "prompt": "Wasserscheide ist…",
        "options": [
          "Horizontale Linie jeder Karte.",
          "Grenze zwischen Einzugsgebieten.",
          "Ein Regentropfen."
        ],
        "answers": [
          "Grenze zwischen Einzugsgebieten."
        ],
        "feedback": "Sie trennt Abflussgebiete.",
        "points": 1
      },
      {
        "id": "test-river-2",
        "type": "choice",
        "prompt": "Sedimente lagern sich häufig ab, wenn…",
        "options": [
          "Strömung zwingend schneller wird.",
          "Kein Material vorhanden ist.",
          "Transportkapazität abnimmt."
        ],
        "answers": [
          "Transportkapazität abnimmt."
        ],
        "feedback": "Sinkende Transportkapazität kann Ablagerung auslösen.",
        "points": 1
      },
      {
        "id": "test-river-3",
        "type": "choice",
        "prompt": "Infiltration bezeichnet…",
        "options": [
          "Eindringen von Wasser in Boden.",
          "Verdunstung aus Wolken.",
          "Plattenbewegung."
        ],
        "answers": [
          "Eindringen von Wasser in Boden."
        ],
        "feedback": "Wasser tritt in den Boden ein.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-commute",
    "subject": 61,
    "kind": "case",
    "version": 1,
    "title": "Wohnstandorte vergleichen",
    "context": "A hat Supermarkt in 400 m, Haltestelle in 250 m und Schule in 800 m. B hat dieselben Ziele in 2 km, 1,5 km und 2,5 km. Angaben zu Mietkosten und Barrieren fehlen.",
    "evidence": [
      "A:400/250/800 m",
      "B:2000/1500/2500 m",
      "Keine weiteren Qualitätsdaten"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-commute-1",
        "type": "choice",
        "prompt": "Welcher Ort hat nach Entfernungen bessere Naherreichbarkeit?",
        "options": [
          "A",
          "B",
          "Beide identisch"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A liegt näher an allen drei Zielen.",
        "points": 1
      },
      {
        "id": "case-commute-2",
        "type": "choice",
        "prompt": "Welche Aussage wäre unzulässig?",
        "options": [
          "A liegt näher an den genannten Einrichtungen.",
          "A ist für jede Person in jeder Hinsicht besser.",
          "Für Gesamtbewertung fehlen Daten."
        ],
        "answers": [
          "A ist für jede Person in jeder Hinsicht besser."
        ],
        "feedback": "Wohnqualität hängt von weiteren Faktoren ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-commute",
    "subject": 61,
    "kind": "knowledge",
    "version": 1,
    "title": "Siedlung und Mobilität",
    "objectives": [
      "Suburbanisierung, Erreichbarkeit, Segregation"
    ],
    "questions": [
      {
        "id": "test-commute-1",
        "type": "choice",
        "prompt": "Suburbanisierung ist…",
        "options": [
          "Verlagerung von Bevölkerung oder Funktionen ins Umland.",
          "Verschwinden jeder Stadt.",
          "Gebirgsentstehung."
        ],
        "answers": [
          "Verlagerung von Bevölkerung oder Funktionen ins Umland."
        ],
        "feedback": "Wachstum und Verlagerung im Umland.",
        "points": 1
      },
      {
        "id": "test-commute-2",
        "type": "choice",
        "prompt": "Was kann Erreichbarkeit trotz kurzer Luftlinie senken?",
        "options": [
          "Kürzere Distanz allein.",
          "Barriere ohne Übergang.",
          "Zusätzlicher direkter Weg."
        ],
        "answers": [
          "Barriere ohne Übergang."
        ],
        "feedback": "Wege und Zugänglichkeit bestimmen tatsächlichen Zugang.",
        "points": 1
      },
      {
        "id": "test-commute-3",
        "type": "choice",
        "prompt": "Räumliche Segregation meint…",
        "options": [
          "Zwingend gleiche Verteilung.",
          "Globale Temperaturänderung.",
          "Ungleichmäßige räumliche Verteilung sozialer Gruppen."
        ],
        "answers": [
          "Ungleichmäßige räumliche Verteilung sozialer Gruppen."
        ],
        "feedback": "Segregation beschreibt räumliche Trennung und Konzentration.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-scale",
    "subject": 62,
    "kind": "case",
    "version": 1,
    "title": "Strecke auf einer Karte",
    "context": "Eine Papierkarte hat Maßstab 1:25.000. Eine gerade Strecke misst 8 cm. Ein tatsächlicher Weg ist 2,6 km lang.",
    "evidence": [
      "1:25.000",
      "8 cm gerade Strecke",
      "2,6 km Weg"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-scale-1",
        "type": "number",
        "prompt": "Gerade Strecke in Kilometern?",
        "answers": [
          "2"
        ],
        "feedback": "8·25.000 cm = 2 km.",
        "points": 1
      },
      {
        "id": "case-scale-2",
        "type": "choice",
        "prompt": "Warum ist der Weg länger?",
        "options": [
          "Maßstab gilt nur für Farben.",
          "Eine Route kann nie länger sein.",
          "Wegenetz kann Umwege enthalten."
        ],
        "answers": [
          "Wegenetz kann Umwege enthalten."
        ],
        "feedback": "Luftlinie und Weglänge sind verschieden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-scale",
    "subject": 62,
    "kind": "knowledge",
    "version": 1,
    "title": "Maßstab und Karten",
    "objectives": [
      "Umrechnung, Legenden, Projektionen"
    ],
    "questions": [
      {
        "id": "test-scale-1",
        "type": "number",
        "prompt": "1 cm bei 1:100.000 entspricht wie vielen km?",
        "answers": [
          "1"
        ],
        "feedback": "100.000 cm = 1 km.",
        "points": 1
      },
      {
        "id": "test-scale-2",
        "type": "choice",
        "prompt": "Eine Legende erklärt…",
        "options": [
          "Zukunft aller Orte.",
          "Alter der Leser.",
          "Symbole und Farben."
        ],
        "answers": [
          "Symbole und Farben."
        ],
        "feedback": "Grafische Zeichen werden Bedeutungen zugeordnet.",
        "points": 1
      },
      {
        "id": "test-scale-3",
        "type": "choice",
        "prompt": "Warum verzerrt eine ebene Weltkarte Eigenschaften?",
        "options": [
          "Gekrümmte Oberfläche lässt sich nicht verzerrungsfrei ebnen.",
          "Jeder Maßstab ist falsch.",
          "Nur Beschriftungen verzerren."
        ],
        "answers": [
          "Gekrümmte Oberfläche lässt sich nicht verzerrungsfrei ebnen."
        ],
        "feedback": "Projektionen bewahren manche Eigenschaften zulasten anderer.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-attention",
    "subject": 64,
    "kind": "case",
    "version": 1,
    "title": "Lernen mit Unterbrechungen",
    "context": "In einem Modellversuch werden Personen zufällig zwei Gruppen zugeordnet. A arbeitet ohne Unterbrechung, B erhält regelmäßige neutrale Hinweise. Aufgaben und Zeit sind gleich.",
    "evidence": [
      "Zufällige Zuweisung",
      "A ohne, B mit Unterbrechung",
      "Gleiche Aufgaben und Zeit"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-attention-1",
        "type": "choice",
        "prompt": "Manipulierte Variable?",
        "options": [
          "Aufgabeninhalt",
          "Bearbeitungszeit",
          "Unterbrechungsbedingung"
        ],
        "answers": [
          "Unterbrechungsbedingung"
        ],
        "feedback": "Die Unterbrechung ist die unabhängige Variable.",
        "points": 1
      },
      {
        "id": "case-attention-2",
        "type": "choice",
        "prompt": "Welche Messung passt?",
        "options": [
          "Fehlerzahl nach gleicher Regel.",
          "Lieblingsfarbe.",
          "Nur Namen."
        ],
        "answers": [
          "Fehlerzahl nach gleicher Regel."
        ],
        "feedback": "Eine einheitliche Operationalisierung ermöglicht Vergleich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-attention",
    "subject": 64,
    "kind": "knowledge",
    "version": 1,
    "title": "Aufmerksamkeit und Gedächtnis",
    "objectives": [
      "Arbeitsgedächtnis, Abrufhinweise, Störvariablen"
    ],
    "questions": [
      {
        "id": "test-attention-1",
        "type": "choice",
        "prompt": "Arbeitsgedächtnis dient…",
        "options": [
          "Unbegrenzter dauerhafter Speicherung.",
          "Nur Muskelbewegungen.",
          "Vorübergehendem Aufrechterhalten und Verarbeiten von Information."
        ],
        "answers": [
          "Vorübergehendem Aufrechterhalten und Verarbeiten von Information."
        ],
        "feedback": "Es unterstützt aktuelle Verarbeitung bei begrenzter Kapazität.",
        "points": 1
      },
      {
        "id": "test-attention-2",
        "type": "choice",
        "prompt": "Beispiel für Abrufhinweis?",
        "options": [
          "Stichwort hilft beim Erinnern einer Definition.",
          "Nur Lösung erneut lesen.",
          "Beliebige Zahl löscht Wissen."
        ],
        "answers": [
          "Stichwort hilft beim Erinnern einer Definition."
        ],
        "feedback": "Hinweise können Zugang zu gespeichertem Wissen erleichtern.",
        "points": 1
      },
      {
        "id": "test-attention-3",
        "type": "choice",
        "prompt": "Was verbessert experimentelle Gruppenvergleiche?",
        "options": [
          "Nur gewünschtes Ergebnis berichten.",
          "Störvariablen kontrollieren.",
          "Bedingungen nach Ergebnis ändern."
        ],
        "answers": [
          "Störvariablen kontrollieren."
        ],
        "feedback": "Kontrolle reduziert alternative Erklärungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-recall",
    "subject": 68,
    "kind": "case",
    "version": 1,
    "title": "Zwei Lernpläne vergleichen",
    "context": "Plan A: dreimal lesen am selben Tag. Plan B: verstehen, an drei Tagen abrufen, Feedback nutzen. Ein gemeinsamer Test erfolgt nach einer Woche.",
    "evidence": [
      "A geballtes Lesen",
      "B verteilter Abruf mit Feedback",
      "Verzögerter Test"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-recall-1",
        "type": "choice",
        "prompt": "Welche Prinzipien kombiniert B?",
        "options": [
          "Nur passives Markieren.",
          "Nur längere Bildschirmzeit.",
          "Verteiltes Lernen und aktiven Abruf."
        ],
        "answers": [
          "Verteiltes Lernen und aktiven Abruf."
        ],
        "feedback": "B verteilt selbstständige Abrufgelegenheiten.",
        "points": 1
      },
      {
        "id": "case-recall-2",
        "type": "choice",
        "prompt": "Warum nach einer Woche testen?",
        "options": [
          "Längerfristigen Abruf besser erfassen.",
          "Identische Ergebnisse garantieren.",
          "Strategien bedeutungslos machen."
        ],
        "answers": [
          "Längerfristigen Abruf besser erfassen."
        ],
        "feedback": "Verzögerung trennt kurzfristige Vertrautheit eher von nachhaltigem Abruf.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-recall",
    "subject": 68,
    "kind": "knowledge",
    "version": 1,
    "title": "Lernstrategien",
    "objectives": [
      "Abruf, Feedback und Verteilung"
    ],
    "questions": [
      {
        "id": "test-recall-1",
        "type": "choice",
        "prompt": "Aktiver Abruf ist…",
        "options": [
          "Absatz erneut markieren.",
          "Lösung zuerst vollständig lesen.",
          "Frage ohne Blick auf die Lösung beantworten."
        ],
        "answers": [
          "Frage ohne Blick auf die Lösung beantworten."
        ],
        "feedback": "Wissen aus dem Gedächtnis rekonstruieren.",
        "points": 1
      },
      {
        "id": "test-recall-2",
        "type": "choice",
        "prompt": "Warum Feedback nach Fehlversuch?",
        "options": [
          "Falsche Antwort korrigieren und weiteren Abruf unterstützen.",
          "Person kann nie lernen.",
          "Jede Übung ersetzen."
        ],
        "answers": [
          "Falsche Antwort korrigieren und weiteren Abruf unterstützen."
        ],
        "feedback": "Feedback hilft korrigieren, garantiert aber kein Behalten.",
        "points": 1
      },
      {
        "id": "test-recall-3",
        "type": "choice",
        "prompt": "Verteiltes Lernen bedeutet…",
        "options": [
          "Alle Wiederholungen in einer Sitzung.",
          "Mehrere kürzere Sitzungen mit Abständen.",
          "Nie wiederholen."
        ],
        "answers": [
          "Mehrere kürzere Sitzungen mit Abständen."
        ],
        "feedback": "Übungsgelegenheiten werden zeitlich verteilt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-argument",
    "subject": 69,
    "kind": "case",
    "version": 1,
    "title": "Ein Argument über Bücher",
    "context": "Prämisse 1: Alle Bücher in Regal X sind katalogisiert. Prämisse 2: Band B steht in X. Schlussfolgerung: B ist katalogisiert.",
    "evidence": [
      "Allaussage",
      "Einzelfall erfüllt Bedingung",
      "Schlussfolgerung über B"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-argument-1",
        "type": "choice",
        "prompt": "Wie ist die Schlussform zu beurteilen?",
        "options": [
          "Nur zufällige Assoziation.",
          "Deduktiv gültig.",
          "Ungültig, weil Bücher keine Prämissen sind."
        ],
        "answers": [
          "Deduktiv gültig."
        ],
        "feedback": "Die Allaussage wird korrekt angewendet.",
        "points": 1
      },
      {
        "id": "case-argument-2",
        "type": "choice",
        "prompt": "Was ist separat zu prüfen?",
        "options": [
          "Länge des Satzes.",
          "Beliebtheit der Schlussfolgerung.",
          "Ob die Prämissen zutreffen."
        ],
        "answers": [
          "Ob die Prämissen zutreffen."
        ],
        "feedback": "Gültigkeit und Wahrheit der Prämissen unterscheiden sich.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-argument",
    "subject": 69,
    "kind": "knowledge",
    "version": 1,
    "title": "Erkenntnis und Argumentation",
    "objectives": [
      "Gegenbeispiele, Wissen und normative Fragen"
    ],
    "questions": [
      {
        "id": "test-argument-1",
        "type": "choice",
        "prompt": "Gegenbeispiel zu Allaussage?",
        "options": [
          "Beliebige Zustimmung.",
          "Ein Fall ohne die behauptete Eigenschaft.",
          "Wiederholung der Behauptung."
        ],
        "answers": [
          "Ein Fall ohne die behauptete Eigenschaft."
        ],
        "feedback": "Ein Gegenbeispiel widerlegt die Allaussage.",
        "points": 1
      },
      {
        "id": "test-argument-2",
        "type": "choice",
        "prompt": "Erkenntnistheorie untersucht…",
        "options": [
          "Nur Schriftgrößen.",
          "Nur Planetenmasse.",
          "Bedingungen und Grenzen von Wissen."
        ],
        "answers": [
          "Bedingungen und Grenzen von Wissen."
        ],
        "feedback": "Sie fragt nach Wissen und Rechtfertigung.",
        "points": 1
      },
      {
        "id": "test-argument-3",
        "type": "choice",
        "prompt": "Welche Frage ist normativ?",
        "options": [
          "Was sollte gerechterweise getan werden?",
          "Wie viele Stühle sind da?",
          "Wann wurde der Brief geschrieben?"
        ],
        "answers": [
          "Was sollte gerechterweise getan werden?"
        ],
        "feedback": "Normative Fragen betreffen Sollensmaßstäbe.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-sharing",
    "subject": 70,
    "kind": "case",
    "version": 1,
    "title": "Gemeinsamen Lernrechner verteilen",
    "context": "Vier Personen brauchen einen Rechner für unterschiedliche Aufgaben. Zwei haben zu Hause keinen eigenen Rechner. Alle benötigen mindestens kurze Bearbeitungszeit.",
    "evidence": [
      "Begrenzte Ressource",
      "Unterschiedlicher Bedarf",
      "Mindestzugang für alle erforderlich"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-sharing-1",
        "type": "choice",
        "prompt": "Welche Lösung berücksichtigt bedarfsorientierte Gerechtigkeit?",
        "options": [
          "Grundzeit für alle und nachvollziehbare Zusatzzeit nach Bedarf.",
          "Alle Zeit der ersten Person.",
          "Dauerhafter Ausschluss nach Zufall."
        ],
        "answers": [
          "Grundzeit für alle und nachvollziehbare Zusatzzeit nach Bedarf."
        ],
        "feedback": "Mindestzugang und bedarfsbezogene Zusatzzeit berücksichtigen Chancen.",
        "points": 1
      },
      {
        "id": "case-sharing-2",
        "type": "choice",
        "prompt": "Welche Frage bleibt für die Abwägung wichtig?",
        "options": [
          "Wie lässt sich jede Begründung vermeiden?",
          "Wie werden Bedarf und Gleichbehandlung begründet?",
          "Wer hat den längsten Namen?"
        ],
        "answers": [
          "Wie werden Bedarf und Gleichbehandlung begründet?"
        ],
        "feedback": "Ethische Urteile brauchen offengelegte Kriterien.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-sharing",
    "subject": 70,
    "kind": "knowledge",
    "version": 1,
    "title": "Ethische Perspektiven",
    "objectives": [
      "Konsequenz, Pflicht und Konflikt"
    ],
    "questions": [
      {
        "id": "test-sharing-1",
        "type": "choice",
        "prompt": "Konsequentialistische Frage?",
        "options": [
          "Welche Folgen haben Alternativen?",
          "Welche Schriftart?",
          "Wie viele Buchstaben?"
        ],
        "answers": [
          "Welche Folgen haben Alternativen?"
        ],
        "feedback": "Folgen sind der zentrale Beurteilungsmaßstab.",
        "points": 1
      },
      {
        "id": "test-sharing-2",
        "type": "choice",
        "prompt": "Pflichtenethische Frage?",
        "options": [
          "Welche Handlung ist zufällig kürzer?",
          "Welche moralischen Pflichten gelten?",
          "Wie warm ist die Luft?"
        ],
        "answers": [
          "Welche moralischen Pflichten gelten?"
        ],
        "feedback": "Deontologische Ansätze fokussieren Pflichten und Regeln.",
        "points": 1
      },
      {
        "id": "test-sharing-3",
        "type": "choice",
        "prompt": "Ethischer Konflikt ist…",
        "options": [
          "Jede Multiplikation.",
          "Frage ohne Werte.",
          "Spannung zwischen begründbaren moralischen Ansprüchen."
        ],
        "answers": [
          "Spannung zwischen begründbaren moralischen Ansprüchen."
        ],
        "feedback": "Werte oder Pflichten können unterschiedliche Handlungen nahelegen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-capacity",
    "subject": 71,
    "kind": "case",
    "version": 1,
    "title": "Fiktiver Markt für Schulhefte",
    "context": "Bei 2 € werden 80 Hefte nachgefragt und 40 angeboten. Bei 4 € werden 40 nachgefragt und 80 angeboten. Andere Bedingungen bleiben gleich.",
    "evidence": [
      "Preis 2 €: N80/A40",
      "Preis 4 €: N40/A80",
      "Sonstige Modellbedingungen konstant"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-capacity-1",
        "type": "choice",
        "prompt": "Zustand bei 2 €?",
        "options": [
          "Angebotsüberschuss von 40.",
          "Nachfrageüberschuss von 40.",
          "Gleichgewicht."
        ],
        "answers": [
          "Nachfrageüberschuss von 40."
        ],
        "feedback": "80−40=40.",
        "points": 1
      },
      {
        "id": "case-capacity-2",
        "type": "choice",
        "prompt": "Was zeigt der Wechsel zu 4 €?",
        "options": [
          "Beide sinken.",
          "Beide bleiben gleich.",
          "Nachfrage sinkt, Angebot steigt."
        ],
        "answers": [
          "Nachfrage sinkt, Angebot steigt."
        ],
        "feedback": "Die beiden Datenpaare zeigen gegenläufige Mengenänderungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-capacity",
    "subject": 71,
    "kind": "knowledge",
    "version": 1,
    "title": "Knappheit und Märkte",
    "objectives": [
      "Opportunitätskosten und Nachfrage"
    ],
    "questions": [
      {
        "id": "test-capacity-1",
        "type": "choice",
        "prompt": "Opportunitätskosten sind…",
        "options": [
          "Nur gezahlte Euro.",
          "Entgangener Nutzen der besten nicht gewählten Alternative.",
          "Alle denkbaren Kosten unabhängig von Wahl."
        ],
        "answers": [
          "Entgangener Nutzen der besten nicht gewählten Alternative."
        ],
        "feedback": "Sie beziehen sich auf die beste aufgegebene Alternative.",
        "points": 1
      },
      {
        "id": "test-capacity-2",
        "type": "choice",
        "prompt": "Nachfragefunktion verbindet…",
        "options": [
          "Nur Lagerbestand.",
          "Nur Unternehmenszahl.",
          "Preis und nachgefragte Menge ceteris paribus."
        ],
        "answers": [
          "Preis und nachgefragte Menge ceteris paribus."
        ],
        "feedback": "Sie zeigt nachgefragte Mengen bei Preisen.",
        "points": 1
      },
      {
        "id": "test-capacity-3",
        "type": "number",
        "prompt": "Nachfrage 120, Angebot 90: Überschuss der Nachfrage?",
        "answers": [
          "30"
        ],
        "feedback": "120−90=30.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-rhythm",
    "subject": 85,
    "kind": "case",
    "version": 1,
    "title": "Takt in einer Ensembleprobe",
    "context": "Ein 4/4-Takt enthält zwei Viertelnoten und eine punktierte Viertelnote. Ein restlicher Notenwert fehlt.",
    "evidence": [
      "Vier Viertelzählzeiten",
      "Zwei Viertelnoten",
      "Punktierte Viertelnote"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-rhythm-1",
        "type": "number",
        "prompt": "Belegte Viertelzählzeiten?",
        "answers": [
          "3.5"
        ],
        "feedback": "2+1,5=3,5.",
        "points": 1
      },
      {
        "id": "case-rhythm-2",
        "type": "choice",
        "prompt": "Welche einzelne Note füllt den Rest?",
        "options": [
          "Achtelnote",
          "Halbe Note",
          "Ganze Note"
        ],
        "answers": [
          "Achtelnote"
        ],
        "feedback": "Eine Achtel entspricht einer halben Viertelzählzeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-rhythm",
    "subject": 85,
    "kind": "knowledge",
    "version": 1,
    "title": "Rhythmus und Harmonie",
    "objectives": [
      "Notenwerte, Intervalle, Dreiklänge"
    ],
    "questions": [
      {
        "id": "test-rhythm-1",
        "type": "number",
        "prompt": "Halbtonschritte einer reinen Quinte?",
        "answers": [
          "7"
        ],
        "feedback": "Die gleichstufige Quinte hat sieben Halbtöne.",
        "points": 1
      },
      {
        "id": "test-rhythm-2",
        "type": "choice",
        "prompt": "C-Dur-Dreiklang?",
        "options": [
          "C–E–G",
          "C–Es–G",
          "C–F–A"
        ],
        "answers": [
          "C–E–G"
        ],
        "feedback": "Grundton, große Terz und reine Quinte.",
        "points": 1
      },
      {
        "id": "test-rhythm-3",
        "type": "number",
        "prompt": "Wie viele Achtel entsprechen einer halben Note?",
        "answers": [
          "4"
        ],
        "feedback": "Zwei Viertel sind vier Achtel.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-sources",
    "subject": 95,
    "kind": "case",
    "version": 1,
    "title": "Bericht zu einem Modellversuch",
    "context": "Eine Gruppe hat einen Fachaufsatz mit dokumentiertem Verfahren, ein anonymes Forum ohne Daten und drei eigene dokumentierte Messungen.",
    "evidence": [
      "A: Aufsatz mit Methode",
      "B: anonymes Forum ohne Daten",
      "Eigene Stichprobe n=3"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-sources-1",
        "type": "choice",
        "prompt": "Welcher methodische Bezug ist zunächst besser?",
        "options": [
          "A",
          "B allein",
          "Keine dokumentierte Quelle jemals"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Dokumentation ermöglicht Überprüfung, garantiert aber keine Fehlerfreiheit.",
        "points": 1
      },
      {
        "id": "case-sources-2",
        "type": "choice",
        "prompt": "Wie die drei Messungen berichten?",
        "options": [
          "Endgültiger Beweis für alle Fälle.",
          "Transparent mit kleiner Stichprobe und begrenzter Aussagekraft.",
          "Nur wenn sie die These bestätigen."
        ],
        "answers": [
          "Transparent mit kleiner Stichprobe und begrenzter Aussagekraft."
        ],
        "feedback": "Kleine Stichprobe begrenzt Schlussfolgerungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-sources",
    "subject": 95,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenschaftliches Arbeiten",
    "objectives": [
      "Hypothese, Methode, Zitation"
    ],
    "questions": [
      {
        "id": "test-sources-1",
        "type": "choice",
        "prompt": "Hypothese ist…",
        "options": [
          "Begründete prinzipiell prüfbare Annahme.",
          "Nie überprüfbares Ergebnis.",
          "Beliebiger Dateiname."
        ],
        "answers": [
          "Begründete prinzipiell prüfbare Annahme."
        ],
        "feedback": "Beobachtungen können sie stützen oder infrage stellen.",
        "points": 1
      },
      {
        "id": "test-sources-2",
        "type": "choice",
        "prompt": "Nachvollziehbarer Methodenabschnitt ermöglicht…",
        "options": [
          "Glauben ohne Daten.",
          "Prüfung und gegebenenfalls Replikation.",
          "Quellen verbergen."
        ],
        "answers": [
          "Prüfung und gegebenenfalls Replikation."
        ],
        "feedback": "Transparenz ermöglicht kritische Prüfung.",
        "points": 1
      },
      {
        "id": "test-sources-3",
        "type": "choice",
        "prompt": "Übernommene Aussage sollte…",
        "options": [
          "Als eigene Entdeckung gelten.",
          "Ohne Quelle erscheinen.",
          "Mit passender Quelle belegt werden; direkte Zitate kennzeichnen."
        ],
        "answers": [
          "Mit passender Quelle belegt werden; direkte Zitate kennzeichnen."
        ],
        "feedback": "Zitation macht Herkunft und Beleglage nachvollziehbar.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-claims",
    "subject": 96,
    "kind": "case",
    "version": 1,
    "title": "Eine auffällige Grafik prüfen",
    "context": "Eine Grafik zeigt A=49 und B=51. Die y-Achse beginnt bei 48. Ein Text behauptet, B sei mehr als dreimal so groß wie A.",
    "evidence": [
      "A=49",
      "B=51",
      "Achsenbeginn 48"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-claims-1",
        "type": "number",
        "prompt": "Absolute Differenz?",
        "answers": [
          "2"
        ],
        "feedback": "51−49=2.",
        "points": 1
      },
      {
        "id": "case-claims-2",
        "type": "choice",
        "prompt": "Was ist problematisch?",
        "options": [
          "Balkenhöhen überzeichnen den Unterschied; 51 ist nicht dreimal 49.",
          "Zahlen sind nicht vergleichbar.",
          "Abgeschnittene Achsen beweisen immer Fälschung."
        ],
        "answers": [
          "Balkenhöhen überzeichnen den Unterschied; 51 ist nicht dreimal 49."
        ],
        "feedback": "Die Zahlen müssen unabhängig von optischer Darstellung geprüft werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-claims",
    "subject": 96,
    "kind": "knowledge",
    "version": 1,
    "title": "Kritisches Denken",
    "objectives": [
      "Fehlschlüsse, Kausalität, Unsicherheit"
    ],
    "questions": [
      {
        "id": "test-claims-1",
        "type": "choice",
        "prompt": "Welches ersetzt ein Argument durch einen persönlichen Angriff?",
        "options": [
          "Rechnung enthält konkreten Fehler.",
          "Daten stützen Aussage nicht.",
          "Person unsympathisch, also These falsch."
        ],
        "answers": [
          "Person unsympathisch, also These falsch."
        ],
        "feedback": "Ad hominem ersetzt sachliche Prüfung.",
        "points": 1
      },
      {
        "id": "test-claims-2",
        "type": "choice",
        "prompt": "Sinnvolle Frage zu Kausalbehauptung?",
        "options": [
          "Welche alternative Erklärung könnte dieselbe Beobachtung verursachen?",
          "Ist die Behauptung beliebt?",
          "Ist der Satz kurz?"
        ],
        "answers": [
          "Welche alternative Erklärung könnte dieselbe Beobachtung verursachen?"
        ],
        "feedback": "Alternative Erklärungen sind zentral.",
        "points": 1
      },
      {
        "id": "test-claims-3",
        "type": "choice",
        "prompt": "Gute, nicht abschließende Evidenz verlangt…",
        "options": [
          "Absolute Sicherheit.",
          "Vorläufige Schlussfolgerung mit Unsicherheit.",
          "Evidenz ignorieren."
        ],
        "answers": [
          "Vorläufige Schlussfolgerung mit Unsicherheit."
        ],
        "feedback": "Schlussfolgerung der Belegstärke anpassen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-teaching",
    "subject": 98,
    "kind": "case",
    "version": 1,
    "title": "Unterricht über Diagramme",
    "context": "Ziel: Lernende erkennen verzerrende Skalierung und begründen sie. Entwurf A lässt Definitionen abschreiben; B lässt Diagramme vergleichen, begründen und Feedback nutzen.",
    "evidence": [
      "Beobachtbares Transferziel",
      "A: Abschreiben",
      "B: Vergleichen und Begründen"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-teaching-1",
        "type": "choice",
        "prompt": "Welcher Entwurf passt unmittelbar besser?",
        "options": [
          "A allein",
          "B",
          "Beide ohne Bezug gleichwertig"
        ],
        "answers": [
          "B"
        ],
        "feedback": "B übt die Handlungen des Lernziels.",
        "points": 1
      },
      {
        "id": "case-teaching-2",
        "type": "choice",
        "prompt": "Welcher Transfercheck ist geeigneter?",
        "options": [
          "Musterlösung abschreiben.",
          "Nur Überschrift wiederholen.",
          "Neues Diagramm ohne bekannte Lösung beurteilen."
        ],
        "answers": [
          "Neues Diagramm ohne bekannte Lösung beurteilen."
        ],
        "feedback": "Neues Beispiel prüft Übertragung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-teaching",
    "subject": 98,
    "kind": "knowledge",
    "version": 1,
    "title": "Didaktische Planung",
    "objectives": [
      "Formative Beurteilung, Lernziele, Scaffolding"
    ],
    "questions": [
      {
        "id": "test-teaching-1",
        "type": "choice",
        "prompt": "Formative Beurteilung dient…",
        "options": [
          "Ausschließlich Zeugnisnote.",
          "Steuerung des laufenden Lernprozesses.",
          "Unveränderlicher Einstufung."
        ],
        "answers": [
          "Steuerung des laufenden Lernprozesses."
        ],
        "feedback": "Sie unterstützt nächste Lernschritte.",
        "points": 1
      },
      {
        "id": "test-teaching-2",
        "type": "choice",
        "prompt": "Welches Ziel ist beobachtbar?",
        "options": [
          "Mathe irgendwie verstehen.",
          "Alles perfekt wissen.",
          "Lineare Gleichung lösen und Schritte begründen."
        ],
        "answers": [
          "Lineare Gleichung lösen und Schritte begründen."
        ],
        "feedback": "Beobachtbare Handlungen machen Kriterien planbar.",
        "points": 1
      },
      {
        "id": "test-teaching-3",
        "type": "choice",
        "prompt": "Scaffolding bedeutet…",
        "options": [
          "Vorübergehende passende, schrittweise reduzierte Unterstützung.",
          "Dauerhaft jede Antwort vorgeben.",
          "Unterstützung verweigern."
        ],
        "answers": [
          "Vorübergehende passende, schrittweise reduzierte Unterstützung."
        ],
        "feedback": "Fördert zunehmende Selbstständigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-water-quality",
    "subject": 99,
    "kind": "case",
    "version": 1,
    "title": "Teich im Umweltmonitoring",
    "context": "Ein synthetischer Nährstoffindikator steigt von 2 mg/l auf 6 mg/l nach Regen. Andere mögliche Einträge wurden nicht untersucht.",
    "evidence": [
      "Vorher 2 mg/l",
      "Nachher 6 mg/l",
      "Regen, andere Ursachen ununtersucht"
    ],
    "objectives": [
      "Die dargestellten Angaben auf konkrete Fragen anwenden und die fachliche Begründung nachvollziehen."
    ],
    "questions": [
      {
        "id": "case-water-quality-1",
        "type": "number",
        "prompt": "Um welchen Faktor steigt der Messwert?",
        "answers": [
          "3"
        ],
        "feedback": "6/2=3.",
        "points": 1
      },
      {
        "id": "case-water-quality-2",
        "type": "choice",
        "prompt": "Was ist allein gestützt?",
        "options": [
          "Einzige Ursache sicher bekannt.",
          "Wert ist nach Regen höher; genaue Ursache unsicher.",
          "Teich enthält keine Lebewesen."
        ],
        "answers": [
          "Wert ist nach Regen höher; genaue Ursache unsicher."
        ],
        "feedback": "Zeitliche Folge ist noch kein eindeutiger Kausalnachweis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-water-quality",
    "subject": 99,
    "kind": "knowledge",
    "version": 1,
    "title": "Ökosysteme und Monitoring",
    "objectives": [
      "Eutrophierung, Indikatoren, Messdesign"
    ],
    "questions": [
      {
        "id": "test-water-quality-1",
        "type": "choice",
        "prompt": "Eutrophierung ist…",
        "options": [
          "Nährstoffanreicherung, die Organismenwachstum verändern kann.",
          "Gefrieren von Wasser.",
          "Vollständiger Nährstoffverzicht."
        ],
        "answers": [
          "Nährstoffanreicherung, die Organismenwachstum verändern kann."
        ],
        "feedback": "Übermäßige Einträge können Algenwachstum und Sauerstoffhaushalt beeinflussen.",
        "points": 1
      },
      {
        "id": "test-water-quality-2",
        "type": "choice",
        "prompt": "Warum wiederholt an mehreren Orten messen?",
        "options": [
          "Garantiert fehlerfreie Geräte.",
          "Zeitliche und räumliche Schwankungen besser erfassen.",
          "Kalibrierung unnötig machen."
        ],
        "answers": [
          "Zeitliche und räumliche Schwankungen besser erfassen."
        ],
        "feedback": "Replikation und Abdeckung verbessern Beschreibung.",
        "points": 1
      },
      {
        "id": "test-water-quality-3",
        "type": "choice",
        "prompt": "Umweltindikator ist…",
        "options": [
          "Vollständige Erklärung aller Ursachen.",
          "Nur Name eines Geräts.",
          "Messbare Größe mit Hinweisen auf einen Umweltzustand."
        ],
        "answers": [
          "Messbare Größe mit Hinweisen auf einen Umweltzustand."
        ],
        "feedback": "Indikatoren haben begrenzte Aussagekraft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-fr-visit",
    "subject": 1,
    "kind": "case",
    "version": 1,
    "title": "Une visite au musée",
    "context": "Eine französische Nachricht kündigt einen Museumsbesuch an: « Le musée ouvre à neuf heures. Nous prenons le bus à huit heures et demie. »",
    "evidence": [
      "ouvre à neuf heures",
      "à huit heures et demie"
    ],
    "objectives": [
      "Uhrzeiten und häufige Verben im Alltag verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wann öffnet das französische Museum?",
        "options": [
          "8:00 Uhr",
          "9:30 Uhr",
          "9:00 Uhr"
        ],
        "answers": [
          "9:00 Uhr"
        ],
        "feedback": "Neuf heures bezeichnet neun Uhr; ouvre heißt öffnet.",
        "points": 1,
        "id": "case-fr-visit-1"
      },
      {
        "type": "choice",
        "prompt": "Wann nimmt die Gruppe laut Nachricht den Bus?",
        "options": [
          "9:30 Uhr",
          "8:30 Uhr",
          "8:15 Uhr"
        ],
        "answers": [
          "8:30 Uhr"
        ],
        "feedback": "Huit heures et demie bedeutet halb neun im Deutschen.",
        "points": 1,
        "id": "case-fr-visit-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-fr-visit",
    "subject": 1,
    "kind": "knowledge",
    "version": 1,
    "title": "Französisch: Artikel, Verben und Zeitangaben",
    "objectives": [
      "Bestimmte Artikel unterscheiden",
      "Präsens und passé composé erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher bestimmte Artikel passt zu école im Singular?",
        "options": [
          "les",
          "l’",
          "le"
        ],
        "answers": [
          "l’"
        ],
        "feedback": "Vor Vokal beginnt der bestimmte Singularartikel mit l’.",
        "points": 1,
        "id": "test-fr-visit-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form ist die 1. Person Singular von être im Präsens?",
        "options": [
          "je suis",
          "je es",
          "je sommes"
        ],
        "answers": [
          "je suis"
        ],
        "feedback": "Je suis ist die unregelmäßige Form von être.",
        "points": 1,
        "id": "test-fr-visit-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form berichtet über einen abgeschlossenen Einkauf?",
        "options": [
          "J’achète un livre demain.",
          "Je vais acheter un livre.",
          "J’ai acheté un livre."
        ],
        "answers": [
          "J’ai acheté un livre."
        ],
        "feedback": "Avoir plus Partizip acheté bildet hier das passé composé.",
        "points": 1,
        "id": "test-fr-visit-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-en-library",
    "subject": 2,
    "kind": "case",
    "version": 1,
    "title": "A library notice",
    "context": "Ein englisches Bibliotheksschild lautet: « Return books by Friday. The reading room is closed on Saturday, but the main desk stays open. »",
    "evidence": [
      "Return books by Friday",
      "reading room closed on Saturday",
      "main desk stays open"
    ],
    "objectives": [
      "Fristen und Ausnahmen aus einem kurzen englischen Text entnehmen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Bis wann sollen die Bücher zurückgegeben werden?",
        "options": [
          "Bis Samstag",
          "Bis Freitag",
          "Erst nach Freitag"
        ],
        "answers": [
          "Bis Freitag"
        ],
        "feedback": "By Friday setzt die Frist auf spätestens Freitag.",
        "points": 1,
        "id": "case-en-library-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher Bereich bleibt am Samstag offen?",
        "options": [
          "The main desk",
          "The reading room",
          "Neither area"
        ],
        "answers": [
          "The main desk"
        ],
        "feedback": "But signalisiert den Gegensatz: Der Hauptschalter bleibt offen.",
        "points": 1,
        "id": "case-en-library-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-en-library",
    "subject": 2,
    "kind": "knowledge",
    "version": 1,
    "title": "English: time and meaning",
    "objectives": [
      "Simple past und present perfect unterscheiden",
      "Modalverben im Kontext erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Which sentence describes a finished event yesterday?",
        "options": [
          "I visited the library yesterday.",
          "I have visited the library yesterday.",
          "I visit the library tomorrow."
        ],
        "answers": [
          "I visited the library yesterday."
        ],
        "feedback": "A finished past time such as yesterday normally goes with the simple past.",
        "points": 1,
        "id": "test-en-library-1"
      },
      {
        "type": "choice",
        "prompt": "What does You must return it mean?",
        "options": [
          "You are forbidden to return it.",
          "You returned it already.",
          "You are required to return it."
        ],
        "answers": [
          "You are required to return it."
        ],
        "feedback": "Must expresses an obligation here.",
        "points": 1,
        "id": "test-en-library-2"
      },
      {
        "type": "choice",
        "prompt": "Choose the natural question for an unknown location.",
        "options": [
          "How many is the reading room?",
          "Where is the reading room?",
          "When is the reading room?"
        ],
        "answers": [
          "Where is the reading room?"
        ],
        "feedback": "Where asks about a place.",
        "points": 1,
        "id": "test-en-library-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-es-meeting",
    "subject": 3,
    "kind": "case",
    "version": 1,
    "title": "Una cita en la plaza",
    "context": "Eine Nachricht lautet: « Nos vemos en la plaza a las cinco. Si llueve, vamos a la biblioteca. » Die Verabredung hängt vom Wetter ab.",
    "evidence": [
      "a las cinco",
      "en la plaza",
      "si llueve: biblioteca"
    ],
    "objectives": [
      "Einfache Orts-, Zeit- und Bedingungsangaben verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wo treffen sich die Personen normalerweise?",
        "options": [
          "Auf dem Platz",
          "Am Flughafen",
          "Im Supermarkt"
        ],
        "answers": [
          "Auf dem Platz"
        ],
        "feedback": "En la plaza bezeichnet den Treffpunkt auf dem Platz.",
        "points": 1,
        "id": "case-es-meeting-1"
      },
      {
        "type": "choice",
        "prompt": "Wohin geht die Gruppe, falls es regnet?",
        "options": [
          "Zum Bahnhof",
          "Ins Museum",
          "In die Bibliothek"
        ],
        "answers": [
          "In die Bibliothek"
        ],
        "feedback": "Si llueve bedeutet falls es regnet; biblioteca ist die Bibliothek.",
        "points": 1,
        "id": "case-es-meeting-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-es-meeting",
    "subject": 3,
    "kind": "knowledge",
    "version": 1,
    "title": "Spanisch: grundlegende Satzmuster",
    "objectives": [
      "Fragewörter verwenden",
      "Ser und estar kontextbezogen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches spanische Fragewort fragt nach einem Zeitpunkt?",
        "options": [
          "¿Dónde?",
          "¿Quién?",
          "¿Cuándo?"
        ],
        "answers": [
          "¿Cuándo?"
        ],
        "feedback": "Cuándo fragt wann; dónde nach dem Ort und quién nach einer Person.",
        "points": 1,
        "id": "test-es-meeting-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Formulierung gibt einen aktuellen Standort an?",
        "options": [
          "Tengo en casa.",
          "Estoy en casa.",
          "Soy en casa."
        ],
        "answers": [
          "Estoy en casa."
        ],
        "feedback": "Estar wird für den Standort einer Person verwendet.",
        "points": 1,
        "id": "test-es-meeting-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form bedeutet Wir sprechen Spanisch?",
        "options": [
          "Hablamos español.",
          "Hablan español.",
          "Hablo español."
        ],
        "answers": [
          "Hablamos español."
        ],
        "feedback": "Hablamos ist die erste Person Plural von hablar.",
        "points": 1,
        "id": "test-es-meeting-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-it-station",
    "subject": 4,
    "kind": "case",
    "version": 1,
    "title": "Un incontro alla stazione",
    "context": "Die Nachricht « Il treno arriva alle dieci. Aspetto davanti alla stazione. » beschreibt eine Ankunft und einen konkreten Treffpunkt.",
    "evidence": [
      "arriva alle dieci",
      "davanti alla stazione"
    ],
    "objectives": [
      "Ortsangaben und Ankunftszeit im Italienischen verstehen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wann kommt der Zug in der italienischen Nachricht an?",
        "options": [
          "Um zwei Uhr",
          "Um zwölf Uhr",
          "Um zehn Uhr"
        ],
        "answers": [
          "Um zehn Uhr"
        ],
        "feedback": "Alle dieci bedeutet um zehn Uhr.",
        "points": 1,
        "id": "case-it-station-1"
      },
      {
        "type": "choice",
        "prompt": "Wo wartet die schreibende Person?",
        "options": [
          "Im Zug",
          "Vor dem Bahnhof",
          "Hinter dem Bahnhof"
        ],
        "answers": [
          "Vor dem Bahnhof"
        ],
        "feedback": "Davanti a bedeutet vor; alla stazione ist hier die Ortsangabe.",
        "points": 1,
        "id": "case-it-station-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-it-station",
    "subject": 4,
    "kind": "knowledge",
    "version": 1,
    "title": "Italienisch: einfache Alltagssätze",
    "objectives": [
      "Artikel und Präsensformen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher Artikel passt zu libro im bestimmten Singular?",
        "options": [
          "i",
          "il",
          "la"
        ],
        "answers": [
          "il"
        ],
        "feedback": "Libro ist ein maskulines Singularwort: il libro.",
        "points": 1,
        "id": "test-it-station-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form von parlare gehört zu io im Präsens?",
        "options": [
          "parlo",
          "parli",
          "parlano"
        ],
        "answers": [
          "parlo"
        ],
        "feedback": "Die erste Person Singular lautet parlo.",
        "points": 1,
        "id": "test-it-station-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Frage erkundigt sich nach dem Preis?",
        "options": [
          "Dove sei?",
          "Come ti chiami?",
          "Quanto costa?"
        ],
        "answers": [
          "Quanto costa?"
        ],
        "feedback": "Quanto costa fragt, wie viel etwas kostet.",
        "points": 1,
        "id": "test-it-station-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-de-argument",
    "subject": 5,
    "kind": "case",
    "version": 1,
    "title": "Ein ruhiger Lernraum",
    "context": "Eine Schulzeitung fordert einen stillen Lernraum. Sie begründet dies mit störenden Gesprächen und nennt als Einwand den Bedarf an Gruppenarbeit.",
    "evidence": [
      "These: stiller Lernraum",
      "Grund: störende Gespräche",
      "Einwand: Gruppenarbeit"
    ],
    "objectives": [
      "These, Begründung und Gegenargument in einem Sachtext unterscheiden."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Aussage ist die These des Schulzeitungsbeitrags?",
        "options": [
          "Gruppenarbeit ist eine Wortart.",
          "Die Schule sollte einen stillen Lernraum anbieten.",
          "In Lernräumen gibt es Stühle."
        ],
        "answers": [
          "Die Schule sollte einen stillen Lernraum anbieten."
        ],
        "feedback": "Die These formuliert die Forderung, die anschließend begründet wird.",
        "points": 1,
        "id": "case-de-argument-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Lösung berücksichtigt beide im Text genannten Bedürfnisse?",
        "options": [
          "Getrennte Zonen für ruhige Arbeit und Gruppenarbeit",
          "Alle Gruppenarbeit grundsätzlich verbieten",
          "Den Einwand nicht erwähnen"
        ],
        "answers": [
          "Getrennte Zonen für ruhige Arbeit und Gruppenarbeit"
        ],
        "feedback": "Getrennte Bereiche nehmen den Zielkonflikt ernst, statt ein Bedürfnis auszublenden.",
        "points": 1,
        "id": "case-de-argument-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-de-argument",
    "subject": 5,
    "kind": "knowledge",
    "version": 1,
    "title": "Deutsch: sprachliche Analyse",
    "objectives": [
      "Stilmittel identifizieren",
      "Satzglieder und Textfunktionen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Stilmittel enthält der Satz Der Morgen ist ein neuer Anfang, ein unbeschriebenes Blatt?",
        "options": [
          "Metapher",
          "Alliteration",
          "Rhetorische Frage"
        ],
        "answers": [
          "Metapher"
        ],
        "feedback": "Das unbeschriebene Blatt überträgt bildlich die Möglichkeit eines Neubeginns.",
        "points": 1,
        "id": "test-de-argument-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Satzglied ist in Die Kinder lesen das Buch das Buch?",
        "options": [
          "Subjekt",
          "Prädikat",
          "Akkusativobjekt"
        ],
        "answers": [
          "Akkusativobjekt"
        ],
        "feedback": "Das Buch antwortet auf die Frage wen oder was lesen die Kinder.",
        "points": 1,
        "id": "test-de-argument-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Formulierung leitet in einer Erörterung einen Einwand ein?",
        "options": [
          "Zum ersten Mal erscheint der Buchstabe A …",
          "Allerdings ist zu berücksichtigen, dass …",
          "Daraus folgt eindeutig und ohne Prüfung …"
        ],
        "answers": [
          "Allerdings ist zu berücksichtigen, dass …"
        ],
        "feedback": "Allerdings markiert eine Einschränkung oder einen Gegensatz.",
        "points": 1,
        "id": "test-de-argument-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-latin-message",
    "subject": 6,
    "kind": "case",
    "version": 1,
    "title": "Eine lateinische Schulnotiz",
    "context": "In einem erfundenen lateinischen Text steht: « Puella librum legit. Amicus epistulam scribit. » Zwei Personen führen unterschiedliche Tätigkeiten aus.",
    "evidence": [
      "puella = Mädchen",
      "librum = Buch (Akkusativ)",
      "legit = liest",
      "amicus = Freund; scribit = schreibt"
    ],
    "objectives": [
      "Subjekt, Objekt und Verb in einfachen lateinischen Sätzen erkennen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Wer liest im ersten lateinischen Satz?",
        "options": [
          "Das Mädchen",
          "Der Freund",
          "Das Buch"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puella steht im Nominativ und ist Subjekt des Satzes.",
        "points": 1,
        "id": "case-latin-message-1"
      },
      {
        "type": "choice",
        "prompt": "Was schreibt der Freund im zweiten Satz?",
        "options": [
          "Ein Buch",
          "Eine Tür",
          "Einen Brief"
        ],
        "answers": [
          "Einen Brief"
        ],
        "feedback": "Epistulam ist die Akkusativform von epistula, Brief.",
        "points": 1,
        "id": "case-latin-message-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-latin-message",
    "subject": 6,
    "kind": "knowledge",
    "version": 1,
    "title": "Latein: Kasus und Verbformen",
    "objectives": [
      "Nominativ und Akkusativ unterscheiden",
      "Einfache Präsensformen erkennen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Funktion hat der Nominativ in einem typischen Aussagesatz?",
        "options": [
          "Er bezeichnet immer den Ort.",
          "Er kennzeichnet zwingend das Akkusativobjekt.",
          "Er bezeichnet das Subjekt."
        ],
        "answers": [
          "Er bezeichnet das Subjekt."
        ],
        "feedback": "Der Nominativ ist der typische Kasus des Subjekts.",
        "points": 1,
        "id": "test-latin-message-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Form bedeutet sie tragen in der 3. Person Plural von portare?",
        "options": [
          "porto",
          "portant",
          "portat"
        ],
        "answers": [
          "portant"
        ],
        "feedback": "Die Endung -nt markiert hier die dritte Person Plural.",
        "points": 1,
        "id": "test-latin-message-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Form ist der Akkusativ Singular von rosa?",
        "options": [
          "rosam",
          "rosa",
          "rosae"
        ],
        "answers": [
          "rosam"
        ],
        "feedback": "Die a-Deklination bildet den Akkusativ Singular hier auf -am.",
        "points": 1,
        "id": "test-latin-message-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-chem-solution",
    "subject": 20,
    "kind": "case",
    "version": 1,
    "title": "Zwei beschriftete Salzlösungen",
    "context": "In einem rein rechnerischen Laborprotokoll stehen zwei fertige wässrige Salzlösungen: A enthält 8 g Salz in 0,4 L, B enthält 12 g in 0,8 L.",
    "evidence": [
      "A: 8 g, 0,4 L",
      "B: 12 g, 0,8 L",
      "Massenkonzentration = Masse / Volumen"
    ],
    "objectives": [
      "Massenkonzentrationen berechnen und vergleichen."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Berechne die Massenkonzentration von Lösung A in g/L.",
        "answers": [
          "20"
        ],
        "feedback": "8 g geteilt durch 0,4 L ergibt 20 g/L.",
        "points": 1,
        "id": "case-chem-solution-1"
      },
      {
        "type": "choice",
        "prompt": "Welche der beiden Salzlösungen hat die höhere Massenkonzentration?",
        "options": [
          "A",
          "B",
          "Beide gleich"
        ],
        "answers": [
          "A"
        ],
        "feedback": "A: 20 g/L; B: 12/0,8 = 15 g/L.",
        "points": 1,
        "id": "case-chem-solution-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-chem-solution",
    "subject": 20,
    "kind": "knowledge",
    "version": 1,
    "title": "Chemie: Stoffe und Teilchen",
    "objectives": [
      "Ordnungszahl und Ionen unterscheiden",
      "Gemische nach Eigenschaften einordnen"
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Ein neutrales Atom hat 8 Protonen. Wie viele Elektronen besitzt es?",
        "answers": [
          "8"
        ],
        "feedback": "Im neutralen Atom stimmen Protonen- und Elektronenzahl überein.",
        "points": 1,
        "id": "test-chem-solution-1"
      },
      {
        "type": "choice",
        "prompt": "Was unterscheidet zwei Isotope desselben Elements?",
        "options": [
          "Die Protonenzahl",
          "Die Definition der Ordnungszahl",
          "Die Neutronenzahl"
        ],
        "answers": [
          "Die Neutronenzahl"
        ],
        "feedback": "Isotope haben gleiche Protonenzahl, aber unterschiedliche Neutronenzahl.",
        "points": 1,
        "id": "test-chem-solution-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Beschreibung passt zu einer vollständig gelösten homogenen Salzlösung?",
        "options": [
          "Sie besteht zwingend aus einem einzigen Reinstoff.",
          "Die Zusammensetzung ist makroskopisch gleichmäßig.",
          "Es liegen stets sichtbare Salzkristalle am Boden."
        ],
        "answers": [
          "Die Zusammensetzung ist makroskopisch gleichmäßig."
        ],
        "feedback": "Eine homogene Lösung ist ein Gemisch mit gleichmäßiger makroskopischer Zusammensetzung.",
        "points": 1,
        "id": "test-chem-solution-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-neuro-sum",
    "subject": 26,
    "kind": "case",
    "version": 1,
    "title": "Das vereinfachte Neuronenmodell",
    "context": "Ein digitales Rechenmodell besitzt eine Auslöseschwelle von 5. Erregende Beiträge sind +4 und +3; ein hemmender Beitrag ist −2. Die Beiträge werden addiert.",
    "evidence": [
      "Schwelle = 5",
      "Eingänge +4, +3 und −2",
      "Auslösung bei Summe ≥ Schwelle"
    ],
    "objectives": [
      "Erregende und hemmende Beiträge in einem vereinfachten Modell bilanzieren."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Welche Gesamtsumme ergibt sich aus den drei Modellbeiträgen?",
        "answers": [
          "5"
        ],
        "feedback": "4 + 3 − 2 = 5.",
        "points": 1,
        "id": "case-neuro-sum-1"
      },
      {
        "type": "choice",
        "prompt": "Wird die Auslöseschwelle im ausdrücklich definierten Modell erreicht?",
        "options": [
          "Ja, die Summe ist gleich der Schwelle.",
          "Nein, die Summe ist negativ.",
          "Nur wenn der hemmende Beitrag ignoriert wird."
        ],
        "answers": [
          "Ja, die Summe ist gleich der Schwelle."
        ],
        "feedback": "Die Modellregel lässt Gleichheit mit der Schwelle zu.",
        "points": 1,
        "id": "case-neuro-sum-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-neuro-sum",
    "subject": 26,
    "kind": "knowledge",
    "version": 1,
    "title": "Neurowissenschaften: Signalgrundlagen",
    "objectives": [
      "Signalrichtung und Synapsen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Struktur empfängt typischerweise zahlreiche synaptische Eingänge?",
        "options": [
          "Dendriten",
          "Die Myelinscheide als alleinige Empfangsstelle",
          "Ein Blutgefäß"
        ],
        "answers": [
          "Dendriten"
        ],
        "feedback": "Dendriten sind wichtige Empfangsbereiche vieler Neuronen.",
        "points": 1,
        "id": "test-neuro-sum-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Aufgabe hat eine chemische Synapse?",
        "options": [
          "Mechanische Verlängerung der DNA",
          "Herstellung von Knochengewebe",
          "Signalübertragung mittels Botenstoffen"
        ],
        "answers": [
          "Signalübertragung mittels Botenstoffen"
        ],
        "feedback": "Neurotransmitter vermitteln Signale an der synaptischen Kontaktstelle.",
        "points": 1,
        "id": "test-neuro-sum-2"
      },
      {
        "type": "choice",
        "prompt": "Was beschreibt ein Rechenmodell mit addierten Eingängen nicht vollständig?",
        "options": [
          "Die vorgegebene Modellschwelle",
          "Die gesamte zeitliche und biophysikalische Dynamik realer Neuronen",
          "Die vereinbarte Additionsregel"
        ],
        "answers": [
          "Die gesamte zeitliche und biophysikalische Dynamik realer Neuronen"
        ],
        "feedback": "Reale neuronale Integration umfasst unter anderem Zeitverlauf, Ort und Membraneigenschaften.",
        "points": 1,
        "id": "test-neuro-sum-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-biochem-enzyme",
    "subject": 27,
    "kind": "case",
    "version": 1,
    "title": "Das Enzymdiagramm",
    "context": "Ein fiktiver Datensatz zeigt bei gleicher Enzymmenge die Reaktionsraten 2, 5 und 5 für steigende Substratkonzentrationen. Andere Bedingungen sind konstant.",
    "evidence": [
      "Substrat niedrig: Rate 2",
      "mittel: Rate 5",
      "hoch: Rate 5"
    ],
    "objectives": [
      "Sättigung einer enzymkatalysierten Reaktion als Modellinterpretation erkennen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Änderung ist von mittlerer zu hoher Substratkonzentration beobachtet?",
        "options": [
          "Die gemessene Rate bleibt gleich.",
          "Die Rate verdoppelt sich.",
          "Die Rate sinkt auf null."
        ],
        "answers": [
          "Die gemessene Rate bleibt gleich."
        ],
        "feedback": "Beide angegebenen Raten betragen 5.",
        "points": 1,
        "id": "case-biochem-enzyme-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Erklärung ist mit diesem vereinfachten Verlauf vereinbar?",
        "options": [
          "Enzyme werden grundsätzlich als Reaktionsprodukte verbraucht.",
          "Substratkonzentration ist immer ohne Wirkung.",
          "Die verfügbaren Enzymkapazitäten können zunehmend ausgelastet sein."
        ],
        "answers": [
          "Die verfügbaren Enzymkapazitäten können zunehmend ausgelastet sein."
        ],
        "feedback": "Sättigung ist eine plausible Erklärung, der Datensatz allein beweist jedoch keinen vollständigen Mechanismus.",
        "points": 1,
        "id": "case-biochem-enzyme-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-biochem-enzyme",
    "subject": 27,
    "kind": "knowledge",
    "version": 1,
    "title": "Biochemie: Moleküle und Katalyse",
    "objectives": [
      "Proteinstruktur und katalytische Rolle unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Aus welchen Grundbausteinen bestehen gewöhnliche Proteinketten?",
        "options": [
          "Monosacchariden ausschließlich",
          "Nukleotiden",
          "Aminosäuren"
        ],
        "answers": [
          "Aminosäuren"
        ],
        "feedback": "Aminosäuren werden über Peptidbindungen zu Polypeptiden verknüpft.",
        "points": 1,
        "id": "test-biochem-enzyme-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Wirkung hat ein Katalysator auf die Aktivierungsbarriere?",
        "options": [
          "Er erhöht zwingend die Gleichgewichtskonstante.",
          "Er eröffnet einen Reaktionsweg mit niedrigerer Aktivierungsbarriere.",
          "Er macht Energieerhaltung ungültig."
        ],
        "answers": [
          "Er eröffnet einen Reaktionsweg mit niedrigerer Aktivierungsbarriere."
        ],
        "feedback": "Katalyse verändert die Geschwindigkeit, nicht das thermodynamische Gleichgewicht.",
        "points": 1,
        "id": "test-biochem-enzyme-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Ebene beschreibt die Reihenfolge der Aminosäuren eines Proteins?",
        "options": [
          "Primärstruktur",
          "Quartärstruktur",
          "Membranpotential"
        ],
        "answers": [
          "Primärstruktur"
        ],
        "feedback": "Die Primärstruktur ist die Aminosäuresequenz.",
        "points": 1,
        "id": "test-biochem-enzyme-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-micro-image",
    "subject": 28,
    "kind": "case",
    "version": 1,
    "title": "Das mikroskopische Bildarchiv",
    "context": "In einem fiktiven Bildarchiv zeigt Bild A einzelne Zellen mit Zellkern, Bild B zelluläre Strukturen ohne abgegrenzten Zellkern. Bild C zeigt Virusteilchen schematisch.",
    "evidence": [
      "A: abgegrenzter Zellkern",
      "B: kein abgegrenzter Zellkern",
      "C: Virusteilchen"
    ],
    "objectives": [
      "Zellorganisation und Viren anhand abstrakter Merkmale vergleichen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Bild ist mit einer typischen eukaryotischen Zellorganisation vereinbar?",
        "options": [
          "B",
          "C",
          "A"
        ],
        "answers": [
          "A"
        ],
        "feedback": "Ein abgegrenzter Zellkern ist ein typisches Merkmal eukaryotischer Zellen.",
        "points": 1,
        "id": "case-micro-image-1"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte Bild C nicht als Nachweis eigenständiger zellulärer Vermehrung gelten?",
        "options": [
          "Jedes Virus besitzt einen abgegrenzten Zellkern.",
          "Viren benötigen geeignete Wirtszellen zur Vermehrung.",
          "Viren sind stets Pflanzenzellen."
        ],
        "answers": [
          "Viren benötigen geeignete Wirtszellen zur Vermehrung."
        ],
        "feedback": "Virusteilchen sind keine eigenständig vermehrungsfähigen Zellen.",
        "points": 1,
        "id": "case-micro-image-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-micro-image",
    "subject": 28,
    "kind": "knowledge",
    "version": 1,
    "title": "Mikrobiologie: Zellformen und Begriffe",
    "objectives": [
      "Prokaryoten, Eukaryoten und Viren unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Struktur ist bei Bakterien typischerweise nicht vorhanden?",
        "options": [
          "Genetisches Material",
          "Ein membranumgrenzter Zellkern",
          "Eine Zellmembran"
        ],
        "answers": [
          "Ein membranumgrenzter Zellkern"
        ],
        "feedback": "Bakterien sind Prokaryoten; sie besitzen DNA, aber keinen membranumgrenzten Zellkern.",
        "points": 1,
        "id": "test-micro-image-1"
      },
      {
        "type": "choice",
        "prompt": "Was bezeichnet das Mikrobiom im allgemeinen Sinn?",
        "options": [
          "Die Gemeinschaft von Mikroorganismen in einem betrachteten Lebensraum und je nach Definition ihre genetischen Merkmale",
          "Ein einzelnes sichtbares Organ",
          "Die Gesamtheit aller Gesteine"
        ],
        "answers": [
          "Die Gemeinschaft von Mikroorganismen in einem betrachteten Lebensraum und je nach Definition ihre genetischen Merkmale"
        ],
        "feedback": "Der Begriff beschreibt mikrobiologische Gemeinschaften in einem bestimmten Kontext.",
        "points": 1,
        "id": "test-micro-image-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage über Größenmessungen mikroskopischer Objekte ist korrekt?",
        "options": [
          "Bildgröße auf dem Monitor ist immer die reale Objektgröße.",
          "Eine größere Bildschirmdarstellung verändert die reale Zelle.",
          "Ein Maßstabsbalken oder eine Kalibrierung ist für quantitative Längenangaben wichtig."
        ],
        "answers": [
          "Ein Maßstabsbalken oder eine Kalibrierung ist für quantitative Längenangaben wichtig."
        ],
        "feedback": "Kalibrierung verbindet Bildabstand und physische Länge.",
        "points": 1,
        "id": "test-micro-image-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zoo-traits",
    "subject": 30,
    "kind": "case",
    "version": 1,
    "title": "Das vergleichende Tierbildarchiv",
    "context": "Zwei fiktive Bildkarten zeigen Vordergliedmaßen mit ähnlichem Knochen-Grundbauplan, aber unterschiedlichen Funktionen. Eine dritte Karte zeigt eine ähnliche Funktion mit anderem Grundbauplan.",
    "evidence": [
      "A und B: ähnlicher Knochen-Grundbauplan",
      "A und C: ähnliche Funktion",
      "Abstammung wird zusätzlich anhand weiterer Belege geprüft"
    ],
    "objectives": [
      "Homologie und Analogie als unterschiedliche Vergleichsperspektiven einordnen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welches Kartenpaar liefert einen ersten Hinweis auf mögliche Homologie?",
        "options": [
          "A und B",
          "A und C ausschließlich wegen der Funktion",
          "Alle Paare zwingend gleichermaßen"
        ],
        "answers": [
          "A und B"
        ],
        "feedback": "Ein übereinstimmender Grundbauplan ist ein Hinweis auf gemeinsame evolutionäre Herkunft; weitere Belege sind wichtig.",
        "points": 1,
        "id": "case-zoo-traits-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage ist bei gleicher Funktion und unterschiedlichem Grundbauplan angemessen?",
        "options": [
          "Gleiche Funktion beweist unmittelbar gleiche Abstammung.",
          "Die Merkmale dürfen nicht verglichen werden.",
          "Eine analoge Entwicklung ist möglich."
        ],
        "answers": [
          "Eine analoge Entwicklung ist möglich."
        ],
        "feedback": "Funktionsähnlichkeit kann durch unabhängige Anpassung entstehen.",
        "points": 1,
        "id": "case-zoo-traits-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zoo-traits",
    "subject": 30,
    "kind": "knowledge",
    "version": 1,
    "title": "Zoologie: Bau und Funktion",
    "objectives": [
      "Anatomische Vergleiche und Anpassung erklären"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet eine Homologie im evolutionären Sinn?",
        "options": [
          "Ausschließlich gleiche heutige Funktion",
          "Beliebige äußere Ähnlichkeit",
          "Ähnlichkeit aufgrund gemeinsamer Abstammung eines Merkmals"
        ],
        "answers": [
          "Ähnlichkeit aufgrund gemeinsamer Abstammung eines Merkmals"
        ],
        "feedback": "Homologie bezieht sich auf den gemeinsamen Ursprung eines Merkmals.",
        "points": 1,
        "id": "test-zoo-traits-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Information unterstützt eine fundierte Abstammungshypothese zusätzlich zur Form?",
        "options": [
          "Die Reihenfolge der Bilddateien",
          "Vergleich weiterer Merkmale und genetischer Befunde",
          "Nur die Größe eines Fotos"
        ],
        "answers": [
          "Vergleich weiterer Merkmale und genetischer Befunde"
        ],
        "feedback": "Unabhängige Merkmalsdaten stärken oder widerlegen evolutionäre Hypothesen.",
        "points": 1,
        "id": "test-zoo-traits-2"
      },
      {
        "type": "choice",
        "prompt": "Warum kann ein Merkmal in unterschiedlichen Umwelten verschiedene Vorteile haben?",
        "options": [
          "Seine Wirkung hängt von Bedingungen und Wechselwirkungen ab.",
          "Umweltbedingungen haben nie Bedeutung.",
          "Jedes Merkmal ist überall gleich günstig."
        ],
        "answers": [
          "Seine Wirkung hängt von Bedingungen und Wechselwirkungen ab."
        ],
        "feedback": "Anpassungsvorteile sind kontextabhängig.",
        "points": 1,
        "id": "test-zoo-traits-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-app-offline",
    "subject": 34,
    "kind": "case",
    "version": 1,
    "title": "Die Offline-Lernnotiz",
    "context": "Eine fiktive Lern-App speichert Notizen zunächst lokal. Bei fehlender Verbindung sollen bestehende Notizen weiter lesbar bleiben. Neue Notizen werden später synchronisiert.",
    "evidence": [
      "Lokale Daten vorhanden",
      "Netzwerk zeitweise nicht verfügbar",
      "Synchronisierung nach Wiederverbindung vorgesehen"
    ],
    "objectives": [
      "Offline-first-Verhalten und Fehlerfälle bei Synchronisierung beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was sollte die App beim Verbindungsabbruch mit bereits lokal gespeicherten Notizen tun?",
        "options": [
          "Sie ohne Rückfrage löschen.",
          "Eine leere Liste als endgültigen Datenbestand speichern.",
          "Sie weiterhin anzeigen."
        ],
        "answers": [
          "Sie weiterhin anzeigen."
        ],
        "feedback": "Lokale Daten ermöglichen Lesen ohne Netz; fehlende Verbindung ist kein Beweis für Löschung.",
        "points": 1,
        "id": "case-app-offline-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher zusätzliche Fall muss beim späteren Synchronisieren berücksichtigt werden?",
        "options": [
          "Eine Notiz enthält einen Punkt.",
          "Dieselbe Notiz wurde auf zwei Geräten unterschiedlich geändert.",
          "Das App-Symbol besitzt eine Farbe."
        ],
        "answers": [
          "Dieselbe Notiz wurde auf zwei Geräten unterschiedlich geändert."
        ],
        "feedback": "Konkurrierende Änderungen brauchen eine nachvollziehbare Konfliktstrategie.",
        "points": 1,
        "id": "case-app-offline-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-app-offline",
    "subject": 34,
    "kind": "knowledge",
    "version": 1,
    "title": "App-Entwicklung: Zustand und Robustheit",
    "objectives": [
      "Zustand, Fehlerbehandlung und Persistenz unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist persistenter Anwendungszustand?",
        "options": [
          "Ausschließlich eine Animation",
          "Daten, die über eine gewöhnliche Sitzung hinaus gespeichert werden",
          "Nur der aktuelle Mauszeiger"
        ],
        "answers": [
          "Daten, die über eine gewöhnliche Sitzung hinaus gespeichert werden"
        ],
        "feedback": "Persistenz ermöglicht Wiederherstellung nach dem Schließen oder Neuladen.",
        "points": 1,
        "id": "test-app-offline-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Benutzeroberfläche passt zu einem laufenden Speichervorgang?",
        "options": [
          "Eine wahrheitsgemäße Statusanzeige bis zum Ergebnis",
          "Immer sofort Gespeichert anzeigen",
          "Alle Eingaben als verloren melden"
        ],
        "answers": [
          "Eine wahrheitsgemäße Statusanzeige bis zum Ergebnis"
        ],
        "feedback": "Der angezeigte Status sollte dem tatsächlichen Speicherergebnis entsprechen.",
        "points": 1,
        "id": "test-app-offline-2"
      },
      {
        "type": "choice",
        "prompt": "Was ist ein geeigneter Regressionstest nach einer Änderung der Notizfunktion?",
        "options": [
          "Nur die Hintergrundfarbe ansehen",
          "Den Test erst nach Datenverlust definieren",
          "Eine Notiz erstellen, neu laden und unverändert wiederfinden"
        ],
        "answers": [
          "Eine Notiz erstellen, neu laden und unverändert wiederfinden"
        ],
        "feedback": "Der Test prüft die bereits zugesicherte Persistenzfunktion.",
        "points": 1,
        "id": "test-app-offline-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-robot-feedback",
    "subject": 40,
    "kind": "case",
    "version": 1,
    "title": "Der virtuelle Positionierwagen",
    "context": "Ein Simulationswagen soll Position 10 erreichen. Der virtuelle Regler nutzt die Abweichung e = Soll − Ist und den Modellwert u = 2e. Bei Istwert 7 ist ein neuer Stellwert zu berechnen.",
    "evidence": [
      "Sollwert = 10",
      "Istwert = 7",
      "u = 2 · (Soll − Ist)"
    ],
    "objectives": [
      "Soll-Ist-Abweichung und proportionale Stellgröße im rein digitalen Modell bestimmen."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Wie groß ist die Abweichung e des Positionierwagens?",
        "answers": [
          "3"
        ],
        "feedback": "10 − 7 = 3.",
        "points": 1,
        "id": "case-robot-feedback-1"
      },
      {
        "type": "number",
        "prompt": "Welchen Stellwert u berechnet der virtuelle Regler?",
        "answers": [
          "6"
        ],
        "feedback": "u = 2 · 3 = 6.",
        "points": 1,
        "id": "case-robot-feedback-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-robot-feedback",
    "subject": 40,
    "kind": "knowledge",
    "version": 1,
    "title": "Robotik: Rückkopplung im Modell",
    "objectives": [
      "Messwert, Sollwert und Regelabweichung verstehen"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Information liefert ein virtueller Positionssensor im Regelkreis?",
        "options": [
          "Zwingend das zukünftige Ergebnis",
          "Den gemessenen Istwert",
          "Ausschließlich den Sollwert"
        ],
        "answers": [
          "Den gemessenen Istwert"
        ],
        "feedback": "Rückkopplung nutzt einen gemessenen Zustand zum Vergleich mit dem Ziel.",
        "points": 1,
        "id": "test-robot-feedback-1"
      },
      {
        "type": "number",
        "prompt": "Soll = 4, Ist = 6: Welche Abweichung ergibt Soll minus Ist?",
        "answers": [
          "-2"
        ],
        "feedback": "4 − 6 = −2; das Vorzeichen zeigt die Richtung der Abweichung.",
        "points": 1,
        "id": "test-robot-feedback-2"
      },
      {
        "type": "choice",
        "prompt": "Warum garantiert ein höherer Reglerfaktor nicht automatisch eine bessere reale Regelung?",
        "options": [
          "Messwerte werden dadurch überflüssig.",
          "Ein Reglerfaktor verändert keine Stellgröße.",
          "Dynamik, Verzögerung und Stabilität müssen berücksichtigt werden."
        ],
        "answers": [
          "Dynamik, Verzögerung und Stabilität müssen berücksichtigt werden."
        ],
        "feedback": "Stärkere Rückkopplung kann je nach System ungünstige Schwingungen oder Instabilität erzeugen.",
        "points": 1,
        "id": "test-robot-feedback-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-cloud-service",
    "subject": 42,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktiver Lernservice",
    "context": "Ein Dienst betreibt zwei Serverinstanzen hinter einer Verteilungskomponente. Eine Instanz meldet sich als nicht verfügbar; gespeicherte Lerndaten liegen in einem getrennten Datenspeicher.",
    "evidence": [
      "Zwei Dienstinstanzen",
      "Eine Instanz nicht verfügbar",
      "Separater Datenspeicher"
    ],
    "objectives": [
      "Verfügbarkeit, Ausfallschutz und Datenspeicherung unterscheiden."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Maßnahme ist im abstrakten Modell bei einem gesunden zweiten Server sinnvoll?",
        "options": [
          "Neue Anfragen an die gesunde Instanz verteilen.",
          "Alle gespeicherten Lernprofile löschen.",
          "Die fehlerhafte Instanz als gesund markieren."
        ],
        "answers": [
          "Neue Anfragen an die gesunde Instanz verteilen."
        ],
        "feedback": "Eine Verteilungskomponente kann bei Gesundheitsprüfungen nicht verfügbare Instanzen auslassen.",
        "points": 1,
        "id": "case-cloud-service-1"
      },
      {
        "type": "choice",
        "prompt": "Warum ersetzt eine zweite Serverinstanz keine Datensicherung?",
        "options": [
          "Datensicherung verändert stets die Serveranzahl.",
          "Zwei Instanzen machen Daten unveränderlich.",
          "Beide können denselben beschädigten oder gelöschten Datenbestand verwenden."
        ],
        "answers": [
          "Beide können denselben beschädigten oder gelöschten Datenbestand verwenden."
        ],
        "feedback": "Redundante Ausführung und Wiederherstellung gespeicherter Daten sind verschiedene Aufgaben.",
        "points": 1,
        "id": "case-cloud-service-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-cloud-service",
    "subject": 42,
    "kind": "knowledge",
    "version": 1,
    "title": "Cloud Computing: grundlegende Architektur",
    "objectives": [
      "Skalierung, Zustand und Verfügbarkeit unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bedeutet horizontale Skalierung eines Dienstes?",
        "options": [
          "Einer Instanz nur einen neuen Namen geben",
          "Alle Anfragen dauerhaft blockieren",
          "Weitere Instanzen für die Arbeitslast hinzufügen"
        ],
        "answers": [
          "Weitere Instanzen für die Arbeitslast hinzufügen"
        ],
        "feedback": "Horizontale Skalierung erweitert die Zahl der beteiligten Instanzen.",
        "points": 1,
        "id": "test-cloud-service-1"
      },
      {
        "type": "choice",
        "prompt": "Warum ist ein Wiederherstellungstest für Datensicherungen wichtig?",
        "options": [
          "Er macht Sicherungskopien unnötig.",
          "Er prüft, ob die gespeicherten Kopien tatsächlich nutzbar sind.",
          "Er beweist jede denkbare Sicherheitseigenschaft."
        ],
        "answers": [
          "Er prüft, ob die gespeicherten Kopien tatsächlich nutzbar sind."
        ],
        "feedback": "Eine Sicherung ist erst praktisch brauchbar, wenn eine Wiederherstellung funktioniert.",
        "points": 1,
        "id": "test-cloud-service-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage beschreibt eine Zustandsabhängigkeit verteilter Anwendungen?",
        "options": [
          "Eine Instanz kann für Nutzerdaten auf einen gemeinsamen oder synchronisierten Speicher angewiesen sein.",
          "Jede Anfrage löscht zwingend den Zustand.",
          "Verteilte Anwendungen kennen niemals persistenten Zustand."
        ],
        "answers": [
          "Eine Instanz kann für Nutzerdaten auf einen gemeinsamen oder synchronisierten Speicher angewiesen sein."
        ],
        "feedback": "Zustand muss bei mehreren Instanzen ausdrücklich geplant werden.",
        "points": 1,
        "id": "test-cloud-service-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-history-chronology",
    "subject": 55,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktives Weltgeschichtsarchiv",
    "context": "Eine Ausstellung ordnet ein Handelsdokument von 1600, einen Bericht von 1750 und eine rückblickende Erinnerung von 1900 über ein Ereignis im Jahr 1750.",
    "evidence": [
      "Handelsdokument entstanden 1600",
      "Bericht entstanden 1750",
      "Erinnerung entstanden 1900, Thema 1750"
    ],
    "objectives": [
      "Entstehungszeit, Ereigniszeit und zeitlichen Abstand unterscheiden."
    ],
    "questions": [
      {
        "type": "number",
        "prompt": "Wie viele Jahre liegen zwischen der Entstehung der Erinnerung und dem geschilderten Ereignis?",
        "answers": [
          "150"
        ],
        "feedback": "1900 − 1750 = 150 Jahre.",
        "points": 1,
        "id": "case-history-chronology-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Dokument ist im Modell zeitgleich mit dem Ereignis von 1750 entstanden?",
        "options": [
          "Das Handelsdokument von 1600",
          "Der Bericht von 1750",
          "Die Erinnerung von 1900"
        ],
        "answers": [
          "Der Bericht von 1750"
        ],
        "feedback": "Der Bericht trägt dasselbe Jahr; seine Aussagekraft muss dennoch geprüft werden.",
        "points": 1,
        "id": "case-history-chronology-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-history-chronology",
    "subject": 55,
    "kind": "knowledge",
    "version": 1,
    "title": "Weltgeschichte: historisches Arbeiten",
    "objectives": [
      "Chronologie und Quellenkontext analysieren"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist eine Periodisierung in der Geschichtswissenschaft?",
        "options": [
          "Die automatische Datierung eines unbekannten Objekts",
          "Eine begründete Einteilung historischer Zeiträume",
          "Die Behauptung, alle Regionen hätten gleichzeitig dieselbe Entwicklung"
        ],
        "answers": [
          "Eine begründete Einteilung historischer Zeiträume"
        ],
        "feedback": "Periodisierungen helfen beim Strukturieren, sind aber abhängig von Kriterien und Regionen.",
        "points": 1,
        "id": "test-history-chronology-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Information ist beim Vergleich zweier historischer Berichte besonders relevant?",
        "options": [
          "Entstehungskontext, Perspektive und Überlieferung",
          "Nur die Seitenzahl",
          "Ausschließlich die Schriftgröße"
        ],
        "answers": [
          "Entstehungskontext, Perspektive und Überlieferung"
        ],
        "feedback": "Quellenkritik untersucht Herkunft, Bedingungen und Aussageinteressen.",
        "points": 1,
        "id": "test-history-chronology-2"
      },
      {
        "type": "choice",
        "prompt": "Was erlaubt die zeitliche Abfolge zweier historischer Ereignisse allein?",
        "options": [
          "Den sicheren Nachweis einer Ursache",
          "Die vollständige Erklärung aller Folgen",
          "Die Feststellung, welches Ereignis früher stattfand"
        ],
        "answers": [
          "Die Feststellung, welches Ereignis früher stattfand"
        ],
        "feedback": "Chronologie ist für Kausalitätsfragen wichtig, reicht aber nicht als Nachweis einer Ursache.",
        "points": 1,
        "id": "test-history-chronology-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-eu-map",
    "subject": 57,
    "kind": "case",
    "version": 1,
    "title": "Die historische Europakarte",
    "context": "Ein fiktives Archiv stellt Karten derselben Region aus zwei unterschiedlichen Jahren nebeneinander. Die Legenden definieren Verwaltungsgrenzen und Sprachgebiete getrennt.",
    "evidence": [
      "Zwei unterschiedliche Bezugsjahre",
      "Verwaltungsgrenzen und Sprachgebiete sind getrennte Kategorien"
    ],
    "objectives": [
      "Historische Karten als kontextabhängige Darstellungen vergleichen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was muss vor dem Vergleich der beiden Europakarten geprüft werden?",
        "options": [
          "Bezugsjahr, Legende und räumliche Abdeckung",
          "Nur die Farbe des Papiers",
          "Ob beide Dateien gleich heißen"
        ],
        "answers": [
          "Bezugsjahr, Legende und räumliche Abdeckung"
        ],
        "feedback": "Verschiedene Jahre und Legenden können unterschiedliche historische Aussagen enthalten.",
        "points": 1,
        "id": "case-eu-map-1"
      },
      {
        "type": "choice",
        "prompt": "Folgt aus einer eingezeichneten Verwaltungsgrenze automatisch eine einheitliche Sprache?",
        "options": [
          "Ja, jede Grenze entspricht zwingend einer Sprache.",
          "Ja, wenn die Linie dick genug ist.",
          "Nein, Verwaltungsgrenzen und Sprachverteilungen sind verschiedene Kategorien."
        ],
        "answers": [
          "Nein, Verwaltungsgrenzen und Sprachverteilungen sind verschiedene Kategorien."
        ],
        "feedback": "Politische oder administrative Grenzen bestimmen Sprachverteilung nicht automatisch.",
        "points": 1,
        "id": "case-eu-map-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-eu-map",
    "subject": 57,
    "kind": "knowledge",
    "version": 1,
    "title": "Europäische Geschichte: Räume und Wandel",
    "objectives": [
      "Historische Kategorien und zeitlichen Kontext unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Warum ist ein heutiger Staatsname für einen mittelalterlichen historischen Raum nicht automatisch passend?",
        "options": [
          "Alle Staaten hatten immer dieselben Grenzen.",
          "Staatsnamen besitzen grundsätzlich kein Alter.",
          "Politische Räume, Grenzen und Begriffe können sich verändert haben."
        ],
        "answers": [
          "Politische Räume, Grenzen und Begriffe können sich verändert haben."
        ],
        "feedback": "Gegenwärtige Kategorien können ältere Zustände unzulässig vereinfachen.",
        "points": 1,
        "id": "test-eu-map-1"
      },
      {
        "type": "choice",
        "prompt": "Welches Verfahren hilft, grenzüberschreitende Entwicklungen zu untersuchen?",
        "options": [
          "Alle regionalen Unterschiede ignorieren",
          "Quellen mehrerer betroffener Regionen vergleichen",
          "Nur eine moderne Landkarte betrachten"
        ],
        "answers": [
          "Quellen mehrerer betroffener Regionen vergleichen"
        ],
        "feedback": "Vergleichende Quellenarbeit kann Perspektiven und Verflechtungen sichtbar machen.",
        "points": 1,
        "id": "test-eu-map-2"
      },
      {
        "type": "choice",
        "prompt": "Was beschreibt historische Migration im allgemeinen Sinn?",
        "options": [
          "Räumliche Wanderung von Menschen in einem historischen Kontext",
          "Nur eine Änderung des Kartentitels",
          "Zwingend eine Veränderung der Erdrotation"
        ],
        "answers": [
          "Räumliche Wanderung von Menschen in einem historischen Kontext"
        ],
        "feedback": "Migration umfasst unterschiedliche Bewegungen von Menschen und ihre Bedingungen.",
        "points": 1,
        "id": "test-eu-map-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ancient-inscription",
    "subject": 58,
    "kind": "case",
    "version": 1,
    "title": "Die erfundene antike Inschrift",
    "context": "Ein Museum zeigt eine fiktive Inschrift, deren Text den Bau eines Gebäudes lobt. Daneben liegen eine beschädigte Rechnung und ein späterer Bericht aus einer anderen Perspektive.",
    "evidence": [
      "Inschrift: lobende Selbstdarstellung",
      "Rechnung: fragmentarisch",
      "Bericht: später entstanden"
    ],
    "objectives": [
      "Aussageabsicht und begrenzte Beweiskraft unterschiedlicher antiker Quellen prüfen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Aussageabsicht ist bei der lobenden Inschrift besonders zu beachten?",
        "options": [
          "Sie ist zwingend eine neutrale Statistik.",
          "Sie besitzt automatisch keine historische Bedeutung.",
          "Sie könnte Ansehen oder Legitimation fördern."
        ],
        "answers": [
          "Sie könnte Ansehen oder Legitimation fördern."
        ],
        "feedback": "Öffentliche Inschriften können Selbstdarstellung enthalten; dies ist Teil der Quellenkritik.",
        "points": 1,
        "id": "case-ancient-inscription-1"
      },
      {
        "type": "choice",
        "prompt": "Wie ist mit der beschädigten Rechnung umzugehen?",
        "options": [
          "Die Rechnung allein als vollständigen Nachweis ansehen.",
          "Erhaltene Angaben und nicht rekonstruierbare Lücken trennen.",
          "Alle fehlenden Zahlen frei ergänzen."
        ],
        "answers": [
          "Erhaltene Angaben und nicht rekonstruierbare Lücken trennen."
        ],
        "feedback": "Fehlende Angaben müssen als unsicher gekennzeichnet werden.",
        "points": 1,
        "id": "case-ancient-inscription-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ancient-inscription",
    "subject": 58,
    "kind": "knowledge",
    "version": 1,
    "title": "Antike Geschichte: Quellenarten",
    "objectives": [
      "Materielle und schriftliche Überlieferung unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was ist Archäologie im historischen Kontext?",
        "options": [
          "Die Vorhersage zukünftiger Herrscher",
          "Die Untersuchung materieller Hinterlassenschaften vergangener Gesellschaften",
          "Nur das Erfinden alter Geschichten"
        ],
        "answers": [
          "Die Untersuchung materieller Hinterlassenschaften vergangener Gesellschaften"
        ],
        "feedback": "Archäologische Befunde ergänzen schriftliche und andere Quellen.",
        "points": 1,
        "id": "test-ancient-inscription-1"
      },
      {
        "type": "choice",
        "prompt": "Warum kann eine erhaltene Inschrift eine gesellschaftliche Minderheit stärker sichtbar machen als andere Gruppen?",
        "options": [
          "Zugang zu Schrift und öffentlichen Denkmälern war nicht gleich verteilt.",
          "Alle Personen hinterlassen zwangsläufig gleich viele Inschriften.",
          "Inschriften zeigen stets einen Zufallsquerschnitt."
        ],
        "answers": [
          "Zugang zu Schrift und öffentlichen Denkmälern war nicht gleich verteilt."
        ],
        "feedback": "Überlieferung kann soziale Selektionsprozesse enthalten.",
        "points": 1,
        "id": "test-ancient-inscription-2"
      },
      {
        "type": "choice",
        "prompt": "Welche Aussage ist bei unsicherer Datierung einer antiken Quelle angemessen?",
        "options": [
          "Ohne Belege ein exaktes Datum behaupten.",
          "Datierung grundsätzlich für unwichtig erklären.",
          "Einen begründeten Zeitbereich und die Unsicherheit angeben."
        ],
        "answers": [
          "Einen begründeten Zeitbereich und die Unsicherheit angeben."
        ],
        "feedback": "Datierungsbereiche zeigen, welche zeitliche Genauigkeit die vorhandenen Befunde tragen.",
        "points": 1,
        "id": "test-ancient-inscription-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-psych-memory",
    "subject": 63,
    "kind": "case",
    "version": 1,
    "title": "Das Abrufexperiment",
    "context": "In einer fiktiven Untersuchung erhalten zwei Gruppen denselben Lernstoff. Gruppe A liest erneut, Gruppe B versucht den Abruf mit anschließendem Feedback. Nach zwei Tagen folgt ein gleicher Test.",
    "evidence": [
      "Gleicher Lernstoff",
      "A: erneutes Lesen; B: Abruf mit Feedback",
      "Gleicher verzögerter Test"
    ],
    "objectives": [
      "Lernmethoden und Aussagegrenzen kontrollierter Vergleiche beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Variable unterscheidet die beiden Gruppen im beschriebenen Lernexperiment?",
        "options": [
          "Die Lernmethode",
          "Der Testzeitpunkt",
          "Der vorgegebene Lernstoff"
        ],
        "answers": [
          "Die Lernmethode"
        ],
        "feedback": "Die Gruppen unterscheiden sich in der Lernaktivität, während die übrigen Angaben gleich gehalten werden.",
        "points": 1,
        "id": "case-psych-memory-1"
      },
      {
        "type": "choice",
        "prompt": "Was sollte vor einer allgemeinen Aussage über Lernwirksamkeit zusätzlich beachtet werden?",
        "options": [
          "Nur die Anzahl der Wörter in der Überschrift",
          "Ob Gruppe B einen besseren Namen hat",
          "Stichprobe, Vorwissen und statistische Unsicherheit"
        ],
        "answers": [
          "Stichprobe, Vorwissen und statistische Unsicherheit"
        ],
        "feedback": "Ein begrenzter Vergleich lässt sich nicht ohne Prüfung auf alle Personen und Inhalte übertragen.",
        "points": 1,
        "id": "case-psych-memory-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-psych-memory",
    "subject": 63,
    "kind": "knowledge",
    "version": 1,
    "title": "Allgemeine Psychologie: Gedächtnis und Aufmerksamkeit",
    "objectives": [
      "Kodierung, Abruf und Messung unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bedeutet Abruf in einem Gedächtnismodell?",
        "options": [
          "Eine Information zwingend erstmals wahrnehmen",
          "Eine Testperson zufällig auswählen",
          "Gespeicherte Information wieder verfügbar machen"
        ],
        "answers": [
          "Gespeicherte Information wieder verfügbar machen"
        ],
        "feedback": "Abruf bezeichnet den Zugang zu bereits gespeicherter Information.",
        "points": 1,
        "id": "test-psych-memory-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Eigenschaft beschreibt die Reliabilität einer psychologischen Messung?",
        "options": [
          "Nur die Länge eines Fragebogens",
          "Zuverlässigkeit oder Konsistenz der Messung",
          "Zwingend die Richtigkeit jeder theoretischen Interpretation"
        ],
        "answers": [
          "Zuverlässigkeit oder Konsistenz der Messung"
        ],
        "feedback": "Reliabilität betrifft Messzuverlässigkeit; Validität ist eine andere Anforderung.",
        "points": 1,
        "id": "test-psych-memory-2"
      },
      {
        "type": "choice",
        "prompt": "Warum ist eine Pause zwischen Lernen und Gedächtnistest informativ?",
        "options": [
          "Sie kann zeigen, was nach einer Verzögerung noch abrufbar ist.",
          "Sie garantiert eine perfekte Erinnerung.",
          "Sie eliminiert alle Unterschiede im Vorwissen."
        ],
        "answers": [
          "Sie kann zeigen, was nach einer Verzögerung noch abrufbar ist."
        ],
        "feedback": "Ein verzögerter Test untersucht Behalten jenseits der unmittelbaren Leistung.",
        "points": 1,
        "id": "test-psych-memory-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-social-cooperation",
    "subject": 65,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Gruppenentscheidung",
    "context": "Eine Gruppe bewertet zwei Vorschläge. Zuerst stimmen alle öffentlich ab, danach werden unabhängige anonyme Rückmeldungen gesammelt. Die Verteilungen unterscheiden sich.",
    "evidence": [
      "Öffentliche Abstimmung",
      "Unabhängige anonyme Rückmeldungen",
      "Unterschiedliche Verteilungen"
    ],
    "objectives": [
      "Sozialen Einfluss als mögliche Erklärung prüfen, ohne individuelle Motive zu unterstellen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welche Erklärung ist mit den unterschiedlichen Abstimmungsverteilungen vereinbar?",
        "options": [
          "Anonymität macht alle Antworten zwangsläufig falsch.",
          "Der soziale Kontext kann Antworten beeinflussen.",
          "Jede Person hat sicher absichtlich gelogen."
        ],
        "answers": [
          "Der soziale Kontext kann Antworten beeinflussen."
        ],
        "feedback": "Öffentliche und anonyme Bedingungen können unterschiedliche soziale Erwartungen mit sich bringen.",
        "points": 1,
        "id": "case-social-cooperation-1"
      },
      {
        "type": "choice",
        "prompt": "Welche zusätzliche Untersuchung würde die Erklärung systematischer prüfen?",
        "options": [
          "Zufällig verschiedene Gruppen den Abstimmungsbedingungen zuweisen",
          "Nur den Namen der Gruppe ändern",
          "Alle Minderheitenantworten entfernen"
        ],
        "answers": [
          "Zufällig verschiedene Gruppen den Abstimmungsbedingungen zuweisen"
        ],
        "feedback": "Randomisierte Bedingungen können alternative Erklärungen reduzieren.",
        "points": 1,
        "id": "case-social-cooperation-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-social-cooperation",
    "subject": 65,
    "kind": "knowledge",
    "version": 1,
    "title": "Sozialpsychologie: Einfluss und Zuschreibung",
    "objectives": [
      "Gruppennormen, Attribution und Aussagegrenzen unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet eine Gruppennorm im allgemeinen Sinn?",
        "options": [
          "Eine geteilte Verhaltenserwartung in einer Gruppe",
          "Eine unveränderliche biologische Eigenschaft",
          "Eine mathematische Maßeinheit"
        ],
        "answers": [
          "Eine geteilte Verhaltenserwartung in einer Gruppe"
        ],
        "feedback": "Normen betreffen soziale Erwartungen, die in Gruppen unterschiedlich sein können.",
        "points": 1,
        "id": "test-social-cooperation-1"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte beobachtetes Verhalten nicht automatisch ausschließlich durch Persönlichkeit erklärt werden?",
        "options": [
          "Situationen sind immer bedeutungslos.",
          "Persönlichkeit existiert grundsätzlich nicht.",
          "Auch Situationen und Rahmenbedingungen können Verhalten beeinflussen."
        ],
        "answers": [
          "Auch Situationen und Rahmenbedingungen können Verhalten beeinflussen."
        ],
        "feedback": "Attributionen sollten mögliche situative und personenbezogene Faktoren berücksichtigen.",
        "points": 1,
        "id": "test-social-cooperation-2"
      },
      {
        "type": "choice",
        "prompt": "Was ist ein Vorteil anonym erhobener Einstellungen gegenüber einer öffentlichen Runde?",
        "options": [
          "Die Stichprobengröße wächst automatisch.",
          "Sozialer Antwortdruck kann reduziert werden.",
          "Alle Messfehler verschwinden garantiert."
        ],
        "answers": [
          "Sozialer Antwortdruck kann reduziert werden."
        ],
        "feedback": "Anonymität kann bestimmte Antwortverzerrungen vermindern, aber nicht jede Fehlerquelle beseitigen.",
        "points": 1,
        "id": "test-social-cooperation-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-design-signage",
    "subject": 88,
    "kind": "case",
    "version": 1,
    "title": "Der Ausstellungswegweiser",
    "context": "Ein fiktives Museum testet zwei Wegweiser: A verwendet ausschließlich kleine farbige Punkte; B kombiniert klaren Text, Symbole und unterscheidbare Farben. Beide nennen dieselben Ziele.",
    "evidence": [
      "A: kleine farbige Punkte",
      "B: Text, Symbole und unterscheidbare Farben",
      "Gleiche Zielinformationen"
    ],
    "objectives": [
      "Visuelle Hierarchie, Zugänglichkeit und vergleichbare Nutzertests beurteilen."
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Welcher Wegweiser bietet zusätzliche Möglichkeiten, die Bedeutung ohne Farberkennung zu verstehen?",
        "options": [
          "A",
          "Keiner der beiden",
          "B"
        ],
        "answers": [
          "B"
        ],
        "feedback": "Text und Symbole geben neben der Farbe weitere erkennbare Hinweise.",
        "points": 1,
        "id": "case-design-signage-1"
      },
      {
        "type": "choice",
        "prompt": "Welcher Test prüft die tatsächliche Orientierung im Museum am besten?",
        "options": [
          "Den Wegweiser ausschließlich nach Dateigröße beurteilen",
          "Testpersonen dieselben Ziele mit beiden Varianten finden lassen",
          "Nur die Zahl der Farben zählen"
        ],
        "answers": [
          "Testpersonen dieselben Ziele mit beiden Varianten finden lassen"
        ],
        "feedback": "Eine vergleichbare Orientierungsaufgabe misst die Nutzungsqualität direkter.",
        "points": 1,
        "id": "case-design-signage-2"
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-design-signage",
    "subject": 88,
    "kind": "knowledge",
    "version": 1,
    "title": "Design: visuelle Kommunikation",
    "objectives": [
      "Hierarchie, Kontrast und Redundanz unterscheiden"
    ],
    "questions": [
      {
        "type": "choice",
        "prompt": "Was bezeichnet visuelle Hierarchie in einer Informationsgestaltung?",
        "options": [
          "Ein Verbot aller Überschriften",
          "Die erkennbare Gewichtung und Anordnung von Informationen nach Bedeutung",
          "Ausschließlich die Zahl der verwendeten Farben"
        ],
        "answers": [
          "Die erkennbare Gewichtung und Anordnung von Informationen nach Bedeutung"
        ],
        "feedback": "Größe, Kontrast, Position und Abstände können Wichtigkeit sichtbar machen.",
        "points": 1,
        "id": "test-design-signage-1"
      },
      {
        "type": "choice",
        "prompt": "Welche Entscheidung kann Textlesbarkeit verbessern?",
        "options": [
          "Ausreichenden Kontrast zwischen Text und Hintergrund vorsehen",
          "Alle Buchstaben enger übereinander setzen",
          "Nur die Dateiendung ändern"
        ],
        "answers": [
          "Ausreichenden Kontrast zwischen Text und Hintergrund vorsehen"
        ],
        "feedback": "Ein deutlich unterscheidbarer Vorder- und Hintergrund unterstützt die Lesbarkeit.",
        "points": 1,
        "id": "test-design-signage-2"
      },
      {
        "type": "choice",
        "prompt": "Warum sollte eine Bedeutung nicht ausschließlich über eine Rot-Grün-Unterscheidung vermittelt werden?",
        "options": [
          "Rot und Grün sind immer mathematisch identisch.",
          "Farbe kann grundsätzlich nie Bedeutung vermitteln.",
          "Menschen können Farben unterschiedlich wahrnehmen."
        ],
        "answers": [
          "Menschen können Farben unterschiedlich wahrnehmen."
        ],
        "feedback": "Redundante Text- oder Formsignale machen die Information zugänglicher.",
        "points": 1,
        "id": "test-design-signage-3"
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-fr-cafe",
    "subject": 1,
    "kind": "case",
    "version": 1,
    "title": "Au café: eine Bestellung verstehen",
    "context": "Camille liest in einem fiktiven Café: « Un thé, 3 €. Un jus d'orange, 4 €. Je voudrais un thé, s'il vous plaît. »",
    "evidence": [
      "thé = Tee",
      "jus d'orange = Orangensaft",
      "Je voudrais leitet einen Wunsch ein"
    ],
    "objectives": [
      "Höfliche Bestellungen und Preisangaben verstehen"
    ],
    "questions": [
      {
        "id": "case-fr-cafe-1",
        "type": "choice",
        "prompt": "Welches Getränk bestellt Camille im Café?",
        "options": [
          "Tee",
          "Orangensaft",
          "Kaffee"
        ],
        "answers": [
          "Tee"
        ],
        "feedback": "Un thé ist ein Tee; je voudrais drückt einen Wunsch aus.",
        "points": 1
      },
      {
        "id": "case-fr-cafe-2",
        "type": "number",
        "prompt": "Wie viel Euro kosten in diesem Café ein Tee und ein Orangensaft zusammen?",
        "answers": [
          "7"
        ],
        "feedback": "3 + 4 = 7.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-fr-cafe",
    "subject": 1,
    "kind": "knowledge",
    "version": 1,
    "title": "Französische Alltagssätze",
    "objectives": [
      "Artikel, Fragewörter und höfliche Wünsche"
    ],
    "questions": [
      {
        "id": "test-fr-cafe-1",
        "type": "choice",
        "prompt": "Ergänze auf Französisch: ___ est la gare ? (Wo ist der Bahnhof?)",
        "options": [
          "Quand",
          "Où",
          "Combien"
        ],
        "answers": [
          "Où"
        ],
        "feedback": "Où fragt nach einem Ort.",
        "points": 1
      },
      {
        "id": "test-fr-cafe-2",
        "type": "choice",
        "prompt": "Welche Formulierung ist eine höfliche französische Bitte?",
        "options": [
          "Je voudrais un verre d'eau.",
          "Je suis un verre d'eau.",
          "J'habite un verre d'eau."
        ],
        "answers": [
          "Je voudrais un verre d'eau."
        ],
        "feedback": "Je voudrais + Nomen dient als höfliche Wunschformel.",
        "points": 1
      },
      {
        "id": "test-fr-cafe-3",
        "type": "choice",
        "prompt": "Welcher Artikel passt zu maison in einer unbestimmten Wortgruppe?",
        "options": [
          "un",
          "une",
          "des"
        ],
        "answers": [
          "une"
        ],
        "feedback": "Maison ist feminin und Singular: une maison.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-en-library-p64",
    "subject": 2,
    "kind": "case",
    "version": 1,
    "title": "An announcement at the library",
    "context": "A fictional library notice says: The library closes at 4 p.m. on Friday. Return borrowed books at the desk before closing. The reading room is open until 3:30 p.m.",
    "evidence": [
      "Friday closing: 4 p.m.",
      "Reading room closes: 3:30 p.m.",
      "Return books at the desk"
    ],
    "objectives": [
      "Extract key information from a short announcement"
    ],
    "questions": [
      {
        "id": "case-en-library-p64-1",
        "type": "choice",
        "prompt": "Where should a visitor return borrowed books according to the notice?",
        "options": [
          "At the desk",
          "In the reading room",
          "Outside the building"
        ],
        "answers": [
          "At the desk"
        ],
        "feedback": "The notice explicitly says at the desk.",
        "points": 1
      },
      {
        "id": "case-en-library-p64-2",
        "type": "number",
        "prompt": "How many minutes earlier does the reading room close than the library?",
        "answers": [
          "30"
        ],
        "feedback": "From 3:30 to 4:00 is 30 minutes.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-en-library-p64",
    "subject": 2,
    "kind": "knowledge",
    "version": 1,
    "title": "English tenses and instructions",
    "objectives": [
      "Distinguish simple past, present perfect and polite requests"
    ],
    "questions": [
      {
        "id": "test-en-library-p64-1",
        "type": "choice",
        "prompt": "Complete the sentence: I ___ my homework yesterday.",
        "options": [
          "have finished",
          "finished",
          "finish"
        ],
        "answers": [
          "finished"
        ],
        "feedback": "Yesterday specifies a completed past time; use simple past.",
        "points": 1
      },
      {
        "id": "test-en-library-p64-2",
        "type": "choice",
        "prompt": "Choose a polite request for opening a window.",
        "options": [
          "Open you the window?",
          "You opened the window.",
          "Could you open the window, please?"
        ],
        "answers": [
          "Could you open the window, please?"
        ],
        "feedback": "Could you + base form is a polite request.",
        "points": 1
      },
      {
        "id": "test-en-library-p64-3",
        "type": "choice",
        "prompt": "Which sentence uses the present perfect?",
        "options": [
          "She has lost her key.",
          "She lost her key yesterday.",
          "She will lose her key."
        ],
        "answers": [
          "She has lost her key."
        ],
        "feedback": "Has + past participle forms the present perfect.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-es-market",
    "subject": 3,
    "kind": "case",
    "version": 1,
    "title": "En el mercado: Preise und Mengen",
    "context": "Eine fiktive Marktanzeige nennt: « Una manzana cuesta dos euros. Un kilo de peras cuesta cuatro euros. Quiero dos manzanas. »",
    "evidence": [
      "manzana = Apfel",
      "pera = Birne",
      "cuesta = kostet"
    ],
    "objectives": [
      "Einfache spanische Preis- und Mengenangaben verstehen"
    ],
    "questions": [
      {
        "id": "case-es-market-1",
        "type": "choice",
        "prompt": "Was möchte die Person laut Quiero dos manzanas kaufen?",
        "options": [
          "Zwei Äpfel",
          "Zwei Birnen",
          "Eine Banane"
        ],
        "answers": [
          "Zwei Äpfel"
        ],
        "feedback": "Dos manzanas bedeutet zwei Äpfel.",
        "points": 1
      },
      {
        "id": "case-es-market-2",
        "type": "number",
        "prompt": "Wie viele Euro kosten die beiden Äpfel im fiktiven Markt?",
        "answers": [
          "4"
        ],
        "feedback": "Zwei Äpfel zu je zwei Euro kosten vier Euro.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-es-market",
    "subject": 3,
    "kind": "knowledge",
    "version": 1,
    "title": "Spanisch: einfache Satzbildung",
    "objectives": [
      "Numerus, Gegenwartsform und Ortsfragen"
    ],
    "questions": [
      {
        "id": "test-es-market-1",
        "type": "choice",
        "prompt": "Welche Form ergänzt: Yo ___ español. (Ich spreche Spanisch.)",
        "options": [
          "hablas",
          "hablo",
          "hablan"
        ],
        "answers": [
          "hablo"
        ],
        "feedback": "In der ersten Person Singular lautet hablar im Präsens hablo.",
        "points": 1
      },
      {
        "id": "test-es-market-2",
        "type": "choice",
        "prompt": "Was ist der Plural von la casa?",
        "options": [
          "las casas",
          "los casa",
          "la casas"
        ],
        "answers": [
          "las casas"
        ],
        "feedback": "Artikel und Nomen erhalten den femininen Plural.",
        "points": 1
      },
      {
        "id": "test-es-market-3",
        "type": "choice",
        "prompt": "Welche Frage fragt nach einem Ort?",
        "options": [
          "¿Cuándo es?",
          "¿Cuánto cuesta?",
          "¿Dónde está?"
        ],
        "answers": [
          "¿Dónde está?"
        ],
        "feedback": "Dónde bedeutet wo.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-it-station-p64",
    "subject": 4,
    "kind": "case",
    "version": 1,
    "title": "Alla stazione: eine Fahrkarte lesen",
    "context": "Eine fiktive Fahrkarte trägt die Angaben: « Partenza: 10:15. Arrivo: 11:00. Binario 2. » Eine Reisende sucht den richtigen Bahnsteig.",
    "evidence": [
      "partenza = Abfahrt",
      "arrivo = Ankunft",
      "binario = Gleis"
    ],
    "objectives": [
      "Zeitangaben und zentrale Reisewörter auf Italienisch verstehen"
    ],
    "questions": [
      {
        "id": "case-it-station-p64-1",
        "type": "choice",
        "prompt": "Welches Gleis steht auf der italienischen Fahrkarte?",
        "options": [
          "Gleis 1",
          "Gleis 2",
          "Gleis 10"
        ],
        "answers": [
          "Gleis 2"
        ],
        "feedback": "Binario 2 bezeichnet Gleis 2.",
        "points": 1
      },
      {
        "id": "case-it-station-p64-2",
        "type": "number",
        "prompt": "Wie viele Minuten liegen zwischen Abfahrt und Ankunft?",
        "answers": [
          "45"
        ],
        "feedback": "Von 10:15 bis 11:00 vergehen 45 Minuten.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-it-station-p64",
    "subject": 4,
    "kind": "knowledge",
    "version": 1,
    "title": "Italienisch: Artikel und Präsens",
    "objectives": [
      "Genus, regelmäßige Verben und Fragewörter"
    ],
    "questions": [
      {
        "id": "test-it-station-p64-1",
        "type": "choice",
        "prompt": "Welcher Artikel gehört zu libro in der bestimmten Einzahl?",
        "options": [
          "la",
          "le",
          "il"
        ],
        "answers": [
          "il"
        ],
        "feedback": "Libro ist maskulin: il libro.",
        "points": 1
      },
      {
        "id": "test-it-station-p64-2",
        "type": "choice",
        "prompt": "Ergänze: Io ___ italiano. (Ich spreche Italienisch.)",
        "options": [
          "parlo",
          "parli",
          "parlano"
        ],
        "answers": [
          "parlo"
        ],
        "feedback": "Parlare hat in der ersten Person Singular die Form parlo.",
        "points": 1
      },
      {
        "id": "test-it-station-p64-3",
        "type": "choice",
        "prompt": "Welche Frage bedeutet Wo ist das Hotel?",
        "options": [
          "Quanto costa l'hotel?",
          "Dov'è l'hotel?",
          "Quando parte il treno?"
        ],
        "answers": [
          "Dov'è l'hotel?"
        ],
        "feedback": "Dove bedeutet wo; dov'è ist die verkürzte Form von dove è.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-de-argument-p64",
    "subject": 5,
    "kind": "case",
    "version": 1,
    "title": "Der Schulhofvorschlag",
    "context": "Ein fiktiver Text argumentiert: « Der Schulhof braucht mehr Sitzplätze. In der Pause sind alle sechs Bänke häufig belegt. Zusätzliche Bänke könnten mehr Sitzmöglichkeiten schaffen. »",
    "evidence": [
      "These: mehr Sitzplätze nötig",
      "Beobachtung: sechs Bänke häufig belegt",
      "Vorschlag: zusätzliche Bänke"
    ],
    "objectives": [
      "These, Begründung und Schlussfolgerung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-de-argument-p64-1",
        "type": "choice",
        "prompt": "Welcher Satz formuliert im Schulhoftext die zentrale These?",
        "options": [
          "Der Schulhof braucht mehr Sitzplätze.",
          "Alle Bänke bestehen aus Holz.",
          "Die Pause beginnt um zehn Uhr."
        ],
        "answers": [
          "Der Schulhof braucht mehr Sitzplätze."
        ],
        "feedback": "Die These ist die Behauptung, für die der Text argumentiert.",
        "points": 1
      },
      {
        "id": "case-de-argument-p64-2",
        "type": "choice",
        "prompt": "Welche Ergänzung würde die Behauptung zur Bankbelegung am besten überprüfbar machen?",
        "options": [
          "Eine unbelegte Wiederholung",
          "Beobachtungszahlen an mehreren Pausentagen",
          "Eine andere Schriftgröße"
        ],
        "answers": [
          "Beobachtungszahlen an mehreren Pausentagen"
        ],
        "feedback": "Systematische Beobachtungen stützen die Behauptung besser als eine Wiederholung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-de-argument-p64",
    "subject": 5,
    "kind": "knowledge",
    "version": 1,
    "title": "Deutsch: Satzglieder und Argumente",
    "objectives": [
      "Haupt- und Nebensatz, Belege und Konnektoren erkennen"
    ],
    "questions": [
      {
        "id": "test-de-argument-p64-1",
        "type": "choice",
        "prompt": "Welches Satzglied ist die Bibliothekarin in Die Bibliothekarin sortiert Bücher?",
        "options": [
          "Subjekt",
          "Akkusativobjekt",
          "Adverbialbestimmung"
        ],
        "answers": [
          "Subjekt"
        ],
        "feedback": "Wer sortiert? Die Bibliothekarin; sie ist das Subjekt.",
        "points": 1
      },
      {
        "id": "test-de-argument-p64-2",
        "type": "choice",
        "prompt": "Welche Konjunktion leitet in Ich bleibe zu Hause, ___ es regnet einen kausalen Nebensatz ein?",
        "options": [
          "obwohl",
          "weil",
          "damit"
        ],
        "answers": [
          "weil"
        ],
        "feedback": "Weil drückt einen Grund aus.",
        "points": 1
      },
      {
        "id": "test-de-argument-p64-3",
        "type": "choice",
        "prompt": "Was unterscheidet ein Beispiel von einer These?",
        "options": [
          "Beide müssen immer identisch formuliert sein.",
          "Ein Beispiel ist grundsätzlich ein Gegenargument.",
          "Ein Beispiel veranschaulicht eine Behauptung konkret."
        ],
        "answers": [
          "Ein Beispiel veranschaulicht eine Behauptung konkret."
        ],
        "feedback": "Ein Beispiel kann eine These illustrieren, ist aber nicht die These selbst.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-latin-message-p64",
    "subject": 6,
    "kind": "case",
    "version": 1,
    "title": "Eine lateinische Schulnotiz: Lesen und Sehen",
    "context": "In einer fiktiven Leseübung stehen die Sätze: « Puella librum legit. Puer puellam videt. » Die Wortliste hilft bei der Übersetzung.",
    "evidence": [
      "puella = Mädchen",
      "librum = Buch im Akkusativ",
      "legit = liest; videt = sieht"
    ],
    "objectives": [
      "Nominativ und Akkusativ bei einfachen Sätzen unterscheiden"
    ],
    "questions": [
      {
        "id": "case-latin-message-p64-1",
        "type": "choice",
        "prompt": "Wer liest im Satz Puella librum legit?",
        "options": [
          "Das Mädchen",
          "Der Junge",
          "Das Buch"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puella ist hier Nominativ Singular und Subjekt.",
        "points": 1
      },
      {
        "id": "case-latin-message-p64-2",
        "type": "choice",
        "prompt": "Wen sieht der Junge laut Puer puellam videt?",
        "options": [
          "Ein Buch",
          "Das Mädchen",
          "Den Jungen"
        ],
        "answers": [
          "Das Mädchen"
        ],
        "feedback": "Puellam ist Akkusativ Singular und direktes Objekt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-latin-message-p64",
    "subject": 6,
    "kind": "knowledge",
    "version": 1,
    "title": "Latein: Kasus und Verben",
    "objectives": [
      "Formen der a-Deklination und Präsensformen erkennen"
    ],
    "questions": [
      {
        "id": "test-latin-message-p64-1",
        "type": "choice",
        "prompt": "Welche Form ist Akkusativ Singular von puella?",
        "options": [
          "puellae",
          "puellam",
          "puellas"
        ],
        "answers": [
          "puellam"
        ],
        "feedback": "Die Endung -am markiert hier den Akkusativ Singular.",
        "points": 1
      },
      {
        "id": "test-latin-message-p64-2",
        "type": "choice",
        "prompt": "Welche Übersetzung passt zu servus laborat?",
        "options": [
          "Der Sklave arbeitet.",
          "Die Sklaven arbeiten.",
          "Der Sklave arbeitete."
        ],
        "answers": [
          "Der Sklave arbeitet."
        ],
        "feedback": "Laborat ist dritte Person Singular Präsens.",
        "points": 1
      },
      {
        "id": "test-latin-message-p64-3",
        "type": "choice",
        "prompt": "Welche Form ist Nominativ Plural von amica?",
        "options": [
          "amicam",
          "amicarum",
          "amicae"
        ],
        "answers": [
          "amicae"
        ],
        "feedback": "Die a-Deklination hat im Nominativ Plural die Endung -ae.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zh-books",
    "subject": 7,
    "kind": "case",
    "version": 1,
    "title": "Mandarin: Bücher in der Bibliothek",
    "context": "Eine fiktive Beschriftung lautet « 三本书 » (sān běn shū). Daneben steht « 图书馆 » (túshūguǎn). Die Wortliste erklärt die verwendeten Zeichen.",
    "evidence": [
      "三 sān = drei",
      "本 běn = Zählwort für Bücher",
      "书 shū = Buch; 图书馆 = Bibliothek"
    ],
    "objectives": [
      "Zahlwortgruppen und einfache Ortswörter lesen"
    ],
    "questions": [
      {
        "id": "case-zh-books-1",
        "type": "number",
        "prompt": "Wie viele Bücher bezeichnet 三本书?",
        "answers": [
          "3"
        ],
        "feedback": "三 bedeutet drei; 本 ist hier das Zählwort.",
        "points": 1
      },
      {
        "id": "case-zh-books-2",
        "type": "choice",
        "prompt": "Welcher Ort ist 图书馆 (túshūguǎn)?",
        "options": [
          "Bahnhof",
          "Bibliothek",
          "Restaurant"
        ],
        "answers": [
          "Bibliothek"
        ],
        "feedback": "图书馆 bezeichnet eine Bibliothek.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zh-books",
    "subject": 7,
    "kind": "knowledge",
    "version": 1,
    "title": "Mandarin: Zahlen und Grundwörter",
    "objectives": [
      "Zahlzeichen, Fragepartikel und Personenwörter"
    ],
    "questions": [
      {
        "id": "test-zh-books-1",
        "type": "choice",
        "prompt": "Welches Schriftzeichen steht für fünf?",
        "options": [
          "二",
          "五",
          "八"
        ],
        "answers": [
          "五"
        ],
        "feedback": "五 (wǔ) bedeutet fünf.",
        "points": 1
      },
      {
        "id": "test-zh-books-2",
        "type": "choice",
        "prompt": "Welche Partikel bildet häufig eine Ja-Nein-Frage am Satzende?",
        "options": [
          "吗 (ma)",
          "的 (de)",
          "和 (hé)"
        ],
        "answers": [
          "吗 (ma)"
        ],
        "feedback": "吗 kann an einen Aussagesatz angefügt werden, um eine Ja-Nein-Frage zu bilden.",
        "points": 1
      },
      {
        "id": "test-zh-books-3",
        "type": "choice",
        "prompt": "Was bedeutet 我 (wǒ)?",
        "options": [
          "du",
          "er",
          "ich"
        ],
        "answers": [
          "ich"
        ],
        "feedback": "我 ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ja-classroom",
    "subject": 8,
    "kind": "case",
    "version": 1,
    "title": "Japanisch: eine kurze Klassenzimmernachricht",
    "context": "Eine fiktive Nachricht lautet « これは本です。 » (kore wa hon desu). Auf dem nächsten Zettel steht « それはペンです。 » (sore wa pen desu).",
    "evidence": [
      "これ kore = dies hier",
      "本 hon = Buch",
      "ペン pen = Stift"
    ],
    "objectives": [
      "Demonstrativa und einfache Nominalsätze verstehen"
    ],
    "questions": [
      {
        "id": "case-ja-classroom-1",
        "type": "choice",
        "prompt": "Was wird im ersten japanischen Satz bezeichnet?",
        "options": [
          "Ein Buch",
          "Ein Tisch",
          "Ein Stift"
        ],
        "answers": [
          "Ein Buch"
        ],
        "feedback": "本 bedeutet Buch.",
        "points": 1
      },
      {
        "id": "case-ja-classroom-2",
        "type": "choice",
        "prompt": "Welcher Gegenstand steht im zweiten Satz?",
        "options": [
          "Ein Heft",
          "Ein Stift",
          "Eine Uhr"
        ],
        "answers": [
          "Ein Stift"
        ],
        "feedback": "ペン ist das Lehnwort pen für einen Stift.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ja-classroom",
    "subject": 8,
    "kind": "knowledge",
    "version": 1,
    "title": "Japanisch: Kana und Satzstruktur",
    "objectives": [
      "Hiragana, Katakana und Themenpartikel unterscheiden"
    ],
    "questions": [
      {
        "id": "test-ja-classroom-1",
        "type": "choice",
        "prompt": "Welche Schreibweise ist Katakana?",
        "options": [
          "あ",
          "ア",
          "本"
        ],
        "answers": [
          "ア"
        ],
        "feedback": "ア ist Katakana; あ ist Hiragana.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-2",
        "type": "choice",
        "prompt": "Welche Partikel kennzeichnet häufig das Satzthema und wird dann wa gelesen?",
        "options": [
          "は",
          "を",
          "に"
        ],
        "answers": [
          "は"
        ],
        "feedback": "は wird als Themenpartikel wa ausgesprochen.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-3",
        "type": "choice",
        "prompt": "Was bedeutet ありがとう (arigatō)?",
        "options": [
          "Guten Morgen",
          "Auf Wiedersehen",
          "Danke"
        ],
        "answers": [
          "Danke"
        ],
        "feedback": "ありがとう ist eine Dankesformel.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ar-library",
    "subject": 9,
    "kind": "case",
    "version": 1,
    "title": "Arabisch: eine kurze Wegbeschriftung",
    "context": "In einer fiktiven Einrichtung stehen die Schilder « مكتبة » (maktaba) und « باب » (bāb). Eine Wortliste erklärt beide Begriffe.",
    "evidence": [
      "مكتبة = Bibliothek oder Buchhandlung, hier Bibliothek",
      "باب = Tür",
      "Die Schrift verläuft grundsätzlich von rechts nach links"
    ],
    "objectives": [
      "Einfache Beschriftungen mit Kontext deuten"
    ],
    "questions": [
      {
        "id": "case-ar-library-1",
        "type": "choice",
        "prompt": "Welches der beiden Schilder bezeichnet hier die Bibliothek?",
        "options": [
          "باب",
          "مكتبة",
          "كِتاب"
        ],
        "answers": [
          "مكتبة"
        ],
        "feedback": "مكتبة kann Bibliothek oder Buchhandlung bedeuten; die Situation legt Bibliothek fest.",
        "points": 1
      },
      {
        "id": "case-ar-library-2",
        "type": "choice",
        "prompt": "Was bedeutet باب (bāb)?",
        "options": [
          "Tür",
          "Buch",
          "Schule"
        ],
        "answers": [
          "Tür"
        ],
        "feedback": "باب bedeutet Tür.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ar-library",
    "subject": 9,
    "kind": "knowledge",
    "version": 1,
    "title": "Arabisch: Schrift und einfache Wörter",
    "objectives": [
      "Schreibrichtung, Begrüßung und Artikelpräfix"
    ],
    "questions": [
      {
        "id": "test-ar-library-1",
        "type": "choice",
        "prompt": "In welche Richtung läuft die arabische Buchstabenschrift gewöhnlich?",
        "options": [
          "Von links nach rechts",
          "Von oben nach unten",
          "Von rechts nach links"
        ],
        "answers": [
          "Von rechts nach links"
        ],
        "feedback": "Arabische Buchstaben werden grundsätzlich von rechts nach links geschrieben.",
        "points": 1
      },
      {
        "id": "test-ar-library-2",
        "type": "choice",
        "prompt": "Welche Form ist eine verbreitete Begrüßung?",
        "options": [
          "مرحبا (marḥaban)",
          "كتاب (kitāb)",
          "باب (bāb)"
        ],
        "answers": [
          "مرحبا (marḥaban)"
        ],
        "feedback": "مرحبا ist eine gebräuchliche Begrüßung.",
        "points": 1
      },
      {
        "id": "test-ar-library-3",
        "type": "choice",
        "prompt": "Welches Präfix markiert im Standardarabischen den bestimmten Artikel?",
        "options": [
          "الـ (al-)",
          "و (wa-)",
          "بـ (bi-)"
        ],
        "answers": [
          "الـ (al-)"
        ],
        "feedback": "الـ ist der bestimmte Artikel; die Aussprache kann sich vor Sonnenbuchstaben anpassen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ru-classroom",
    "subject": 10,
    "kind": "case",
    "version": 1,
    "title": "Russisch: eine Nachricht über Schulsachen",
    "context": "Eine fiktive Leseübung enthält « Это книга. Это тетрадь. » (Eto kniga. Eto tetrad'). Ein Glossar hilft beim Entschlüsseln.",
    "evidence": [
      "это = das ist",
      "книга = Buch",
      "тетрадь = Heft"
    ],
    "objectives": [
      "Einfache russische Identifikationssätze verstehen"
    ],
    "questions": [
      {
        "id": "case-ru-classroom-1",
        "type": "choice",
        "prompt": "Was bezeichnet Это книга?",
        "options": [
          "Das ist ein Buch.",
          "Das ist ein Heft.",
          "Das ist ein Stift."
        ],
        "answers": [
          "Das ist ein Buch."
        ],
        "feedback": "Книга bedeutet Buch.",
        "points": 1
      },
      {
        "id": "case-ru-classroom-2",
        "type": "choice",
        "prompt": "Welches Wort bezeichnet im zweiten Satz ein Heft?",
        "options": [
          "это",
          "книга",
          "тетрадь"
        ],
        "answers": [
          "тетрадь"
        ],
        "feedback": "Тетрадь bedeutet Heft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ru-classroom",
    "subject": 10,
    "kind": "knowledge",
    "version": 1,
    "title": "Russisch: Schrift und Grundwörter",
    "objectives": [
      "Kyrillische Zeichen, Pronomen und Begrüßung"
    ],
    "questions": [
      {
        "id": "test-ru-classroom-1",
        "type": "choice",
        "prompt": "Welche lateinische Lautentsprechung hat das russische Zeichen М in мама?",
        "options": [
          "m",
          "t",
          "s"
        ],
        "answers": [
          "m"
        ],
        "feedback": "Das kyrillische М entspricht hier dem Laut m.",
        "points": 1
      },
      {
        "id": "test-ru-classroom-2",
        "type": "choice",
        "prompt": "Was bedeutet я (ja)?",
        "options": [
          "du",
          "ich",
          "wir"
        ],
        "answers": [
          "ich"
        ],
        "feedback": "Я ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      },
      {
        "id": "test-ru-classroom-3",
        "type": "choice",
        "prompt": "Welche Form ist eine informelle russische Begrüßung?",
        "options": [
          "Спасибо",
          "Пожалуйста",
          "Привет"
        ],
        "answers": [
          "Привет"
        ],
        "feedback": "Привет bedeutet informell Hallo.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-chem-particles",
    "subject": 20,
    "kind": "case",
    "version": 1,
    "title": "Die Teilchenmodell-Werkstatt",
    "context": "Ein Papiermodell zeigt ein Gefäß mit Wasser und gelösten Zuckerteilchen sowie ein zweites mit ungelöstem Sand. Es geht nur um die Interpretation des Modells.",
    "evidence": [
      "Zucker ist im Modell gleichmäßig verteilt",
      "Sandteilchen sind als separate feste Phase sichtbar",
      "Keine chemische Reaktion wird dargestellt"
    ],
    "objectives": [
      "Homogene und heterogene Gemische unterscheiden"
    ],
    "questions": [
      {
        "id": "case-chem-particles-1",
        "type": "choice",
        "prompt": "Wie wird die modellierte Zuckerlösung eingeordnet?",
        "options": [
          "Homogenes Gemisch",
          "Reines Element",
          "Heterogenes Gemisch mit sichtbaren Schichten"
        ],
        "answers": [
          "Homogenes Gemisch"
        ],
        "feedback": "Die gelösten Teilchen sind gleichmäßig verteilt; es handelt sich um eine Lösung.",
        "points": 1
      },
      {
        "id": "case-chem-particles-2",
        "type": "choice",
        "prompt": "Welche Aussage trifft auf den dargestellten Sand im Wasser zu?",
        "options": [
          "Der Sand wurde zu Wasser.",
          "Es liegt ein heterogenes Gemisch vor.",
          "Die Mischung ist zwingend eine chemische Verbindung."
        ],
        "answers": [
          "Es liegt ein heterogenes Gemisch vor."
        ],
        "feedback": "Nicht gelöste Sandteilchen bilden eine separate Phase.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-chem-particles",
    "subject": 20,
    "kind": "knowledge",
    "version": 1,
    "title": "Chemische Grundbegriffe",
    "objectives": [
      "Stoff, Teilchen und chemische Veränderung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-chem-particles-1",
        "type": "choice",
        "prompt": "Woraus besteht ein chemisches Element nach der atomaren Definition?",
        "options": [
          "Atomen gleicher Protonenzahl",
          "Atomen mit stets gleicher Neutronenzahl",
          "Ausschließlich Molekülen mit zwei Atomen"
        ],
        "answers": [
          "Atomen gleicher Protonenzahl"
        ],
        "feedback": "Die Ordnungszahl, also die Protonenzahl, definiert das Element.",
        "points": 1
      },
      {
        "id": "test-chem-particles-2",
        "type": "choice",
        "prompt": "Welche Veränderung ist ein physikalischer Zustandswechsel?",
        "options": [
          "Rosten von Eisen",
          "Schmelzen von Eis",
          "Bildung eines neuen Stoffes aus zwei Reaktionspartnern"
        ],
        "answers": [
          "Schmelzen von Eis"
        ],
        "feedback": "Beim Schmelzen bleibt Wasser chemisch Wasser.",
        "points": 1
      },
      {
        "id": "test-chem-particles-3",
        "type": "choice",
        "prompt": "Welche Aussage passt zu einer Suspension?",
        "options": [
          "Sie enthält nur ein einziges Atom.",
          "Alle Bestandteile sind chemisch gebunden.",
          "Feststoffteilchen sind in einer Flüssigkeit verteilt."
        ],
        "answers": [
          "Feststoffteilchen sind in einer Flüssigkeit verteilt."
        ],
        "feedback": "Eine Suspension ist ein heterogenes Gemisch aus Feststoff und Flüssigkeit.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-number-theory",
    "subject": 106,
    "kind": "case",
    "version": 1,
    "title": "Die gemeinsamen Veranstaltungsrhythmen",
    "context": "Ein fiktives Kulturhaus plant zwei regelmäßige Kursangebote. Kurs A findet alle 6 Tage statt, Kurs B alle 8 Tage. Beide starten am selben Tag.",
    "evidence": [
      "Rhythmus A: 6 Tage",
      "Rhythmus B: 8 Tage",
      "Gesucht: nächster gemeinsamer Termin"
    ],
    "objectives": [
      "Kleinstes gemeinsames Vielfaches und Teilbarkeit anwenden"
    ],
    "questions": [
      {
        "id": "case-number-theory-1",
        "type": "number",
        "prompt": "Nach wie vielen Tagen finden die beiden Kurse erstmals wieder am selben Tag statt?",
        "answers": [
          "24"
        ],
        "feedback": "Das kleinste gemeinsame Vielfache von 6 und 8 ist 24.",
        "points": 1
      },
      {
        "id": "case-number-theory-2",
        "type": "number",
        "prompt": "Wie oft findet Kurs A innerhalb der folgenden 24 Tage statt, ohne den Starttag mitzuzählen?",
        "answers": [
          "4"
        ],
        "feedback": "24 / 6 = 4 Termine.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-number-theory",
    "subject": 106,
    "kind": "knowledge",
    "version": 1,
    "title": "Zahlentheorie: Teiler und Vielfache",
    "objectives": [
      "Primzahlen, größten gemeinsamen Teiler und Rest berechnen"
    ],
    "questions": [
      {
        "id": "test-number-theory-1",
        "type": "number",
        "prompt": "Wie groß ist der größte gemeinsame Teiler von 18 und 30?",
        "answers": [
          "6"
        ],
        "feedback": "18 = 2·3²; 30 = 2·3·5. Gemeinsame Faktoren: 2·3 = 6.",
        "points": 1
      },
      {
        "id": "test-number-theory-2",
        "type": "choice",
        "prompt": "Welche der folgenden Zahlen ist eine Primzahl?",
        "options": [
          "21",
          "29",
          "39"
        ],
        "answers": [
          "29"
        ],
        "feedback": "29 hat außer 1 und 29 keine positiven Teiler; 21 und 39 sind durch 3 teilbar.",
        "points": 1
      },
      {
        "id": "test-number-theory-3",
        "type": "number",
        "prompt": "Welcher Rest bleibt bei 47 geteilt durch 6?",
        "answers": [
          "5"
        ],
        "feedback": "47 = 7·6 + 5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-combinatorics",
    "subject": 107,
    "kind": "case",
    "version": 1,
    "title": "Die Ausstellungskarten",
    "context": "Eine fiktive Ausstellung entwirft Eintrittskarten mit einer von drei Hintergrundfarben und einem von vier Symbolen. Jede Farbe darf mit jedem Symbol kombiniert werden.",
    "evidence": [
      "3 Farben",
      "4 Symbole",
      "Jede Kombination ist erlaubt"
    ],
    "objectives": [
      "Produktregel und eingeschränkte Auswahl anwenden"
    ],
    "questions": [
      {
        "id": "case-combinatorics-1",
        "type": "number",
        "prompt": "Wie viele verschiedene Farb-Symbol-Kombinationen sind möglich?",
        "answers": [
          "12"
        ],
        "feedback": "Für jede der drei Farben gibt es vier Symbole: 3·4 = 12.",
        "points": 1
      },
      {
        "id": "case-combinatorics-2",
        "type": "number",
        "prompt": "Wie viele Kombinationen bleiben, wenn eine Farbe vollständig entfällt?",
        "answers": [
          "8"
        ],
        "feedback": "Zwei verbleibende Farben mal vier Symbole ergeben acht Kombinationen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-combinatorics",
    "subject": 107,
    "kind": "knowledge",
    "version": 1,
    "title": "Kombinatorik: Anordnen und Auswählen",
    "objectives": [
      "Mit und ohne Reihenfolge zählen"
    ],
    "questions": [
      {
        "id": "test-combinatorics-1",
        "type": "number",
        "prompt": "Wie viele Reihenfolgen gibt es für vier verschiedene Bücher?",
        "answers": [
          "24"
        ],
        "feedback": "4! = 4·3·2·1 = 24.",
        "points": 1
      },
      {
        "id": "test-combinatorics-2",
        "type": "number",
        "prompt": "Wie viele ungeordnete Zweiergruppen lassen sich aus fünf verschiedenen Personen bilden?",
        "answers": [
          "10"
        ],
        "feedback": "5·4/2 = 10, weil jede Gruppe in zwei Reihenfolgen gezählt würde.",
        "points": 1
      },
      {
        "id": "test-combinatorics-3",
        "type": "choice",
        "prompt": "Wann ist die Reihenfolge bei einer Auswahl relevant?",
        "options": [
          "Bei einer unnummerierten Zweiergruppe",
          "Bei der Vergabe von erstem und zweitem Platz",
          "Bei einer Menge aus zwei Farben"
        ],
        "answers": [
          "Bei der Vergabe von erstem und zweitem Platz"
        ],
        "feedback": "Erster und zweiter Platz sind unterschiedliche Rollen; ein Tausch ändert das Ergebnis.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-archive-origin",
    "subject": 112,
    "kind": "case",
    "version": 1,
    "title": "Das Archiv der Vereinsakten",
    "context": "Ein fiktiver Verein übergibt zwei Aktenordner: Protokolle des Vorstands und die persönliche Korrespondenz eines Mitglieds. Ein Archiv möchte ihren Entstehungszusammenhang dokumentieren.",
    "evidence": [
      "Ordner A entstand beim Vereinsvorstand",
      "Ordner B entstand bei einer Privatperson",
      "Beide enthalten Dokumente zum selben Jahr"
    ],
    "objectives": [
      "Provenienz von bloßer thematischer Ähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-archive-origin-1",
        "type": "choice",
        "prompt": "Welche Erschließung bewahrt den Entstehungszusammenhang besser?",
        "options": [
          "Alle Dokumente allein nach Farbe mischen",
          "Die Herkunft beider Bestände getrennt dokumentieren",
          "Jedes Dokument ohne Herkunftsangabe ablegen"
        ],
        "answers": [
          "Die Herkunft beider Bestände getrennt dokumentieren"
        ],
        "feedback": "Das Provenienzprinzip berücksichtigt die Herkunft und den Entstehungszusammenhang.",
        "points": 1
      },
      {
        "id": "case-archive-origin-2",
        "type": "choice",
        "prompt": "Was beweist das gemeinsame Entstehungsjahr allein?",
        "options": [
          "Dass beide Bestände denselben Urheber haben",
          "Dass die Dokumente inhaltlich identisch sind",
          "Nur eine zeitliche Gemeinsamkeit"
        ],
        "answers": [
          "Nur eine zeitliche Gemeinsamkeit"
        ],
        "feedback": "Ein gemeinsames Jahr sagt nichts Zwingendes über Urheber oder Inhalt aus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-archive-origin",
    "subject": 112,
    "kind": "knowledge",
    "version": 1,
    "title": "Archivwissenschaft: Bestandserhaltung",
    "objectives": [
      "Provenienz, Metadaten und Prüfsummen"
    ],
    "questions": [
      {
        "id": "test-archive-origin-1",
        "type": "choice",
        "prompt": "Was bezeichnet Provenienz bei Archivgut?",
        "options": [
          "Herkunft und Entstehungszusammenhang",
          "Dateigröße in Bytes",
          "Preis einer Archivbox"
        ],
        "answers": [
          "Herkunft und Entstehungszusammenhang"
        ],
        "feedback": "Provenienz beschreibt, aus welchem Kontext Archivgut stammt.",
        "points": 1
      },
      {
        "id": "test-archive-origin-2",
        "type": "choice",
        "prompt": "Was kann ein Vergleich von Prüfsummen bei einer unveränderten digitalen Archivdatei prüfen?",
        "options": [
          "Ob alle Aussagen wahr sind",
          "Ob die Bitfolge gleich geblieben ist, mit den Grenzen des Hashverfahrens",
          "Ob der Text gut formuliert ist"
        ],
        "answers": [
          "Ob die Bitfolge gleich geblieben ist, mit den Grenzen des Hashverfahrens"
        ],
        "feedback": "Eine Prüfsumme dient der Integritätskontrolle, nicht der inhaltlichen Beurteilung.",
        "points": 1
      },
      {
        "id": "test-archive-origin-3",
        "type": "choice",
        "prompt": "Welche Angabe ist ein Beispiel für beschreibende Metadaten?",
        "options": [
          "Die zufällige Bildschirmhelligkeit",
          "Ein nicht dokumentierter Kopiervorgang",
          "Titel und Erstellungsdatum eines Dokuments"
        ],
        "answers": [
          "Titel und Erstellungsdatum eines Dokuments"
        ],
        "feedback": "Titel und Datum helfen, ein Dokument zu identifizieren und einzuordnen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-linguistic-ambiguity",
    "subject": 115,
    "kind": "case",
    "version": 1,
    "title": "Die doppeldeutige Meldung",
    "context": "Ein fiktives Redaktionsteam liest den Satz « Die Reporterin sah den Mann mit dem Fernglas. » Unklar ist, wer das Fernglas verwendet oder besitzt.",
    "evidence": [
      "Lesart A: Reporterin verwendet das Fernglas",
      "Lesart B: Mann besitzt das Fernglas",
      "Der ursprüngliche Satz lässt beide Lesarten zu"
    ],
    "objectives": [
      "Syntaktische Mehrdeutigkeit erkennen und auflösen"
    ],
    "questions": [
      {
        "id": "case-linguistic-ambiguity-1",
        "type": "choice",
        "prompt": "Wodurch entsteht die Mehrdeutigkeit der Meldung mit dem Fernglas?",
        "options": [
          "Durch die mögliche Zuordnung der Präpositionalgruppe zu verschiedenen Satzteilen",
          "Durch eine unterschiedliche Schreibweise des Wortes Mann",
          "Durch fehlende Großschreibung des Satzanfangs"
        ],
        "answers": [
          "Durch die mögliche Zuordnung der Präpositionalgruppe zu verschiedenen Satzteilen"
        ],
        "feedback": "Die Präpositionalgruppe kann das Sehen oder den Mann näher bestimmen.",
        "points": 1
      },
      {
        "id": "case-linguistic-ambiguity-2",
        "type": "choice",
        "prompt": "Welche Umformulierung legt eindeutig fest, dass die Reporterin das Fernglas benutzt?",
        "options": [
          "Die Reporterin sah mit einem Fernglas den Mann.",
          "Der Mann mit dem Fernglas wurde gesehen.",
          "Die Reporterin sah den Mann, der ein Fernglas trug."
        ],
        "answers": [
          "Die Reporterin sah mit einem Fernglas den Mann."
        ],
        "feedback": "Die vorangestellte Werkzeugangabe bezieht sich hier auf das Sehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-linguistic-ambiguity",
    "subject": 115,
    "kind": "knowledge",
    "version": 1,
    "title": "Sprachwissenschaft: Laut, Wort und Satz",
    "objectives": [
      "Phoneme, Morpheme und syntaktische Funktionen unterscheiden"
    ],
    "questions": [
      {
        "id": "test-linguistic-ambiguity-1",
        "type": "choice",
        "prompt": "Welche Wortpaarung unterscheidet im Deutschen die Phoneme /b/ und /p/ in sonst gleicher Umgebung?",
        "options": [
          "Bein – Pein",
          "Haus – Häuser",
          "laufen – gelaufen"
        ],
        "answers": [
          "Bein – Pein"
        ],
        "feedback": "Bein und Pein unterscheiden sich am Wortanfang durch /b/ und /p/.",
        "points": 1
      },
      {
        "id": "test-linguistic-ambiguity-2",
        "type": "choice",
        "prompt": "Was ist ein Morphem?",
        "options": [
          "Eine beliebige Buchstabenfolge",
          "Eine kleinste bedeutungs- oder funktionstragende sprachliche Einheit",
          "Ein vollständiger Absatz"
        ],
        "answers": [
          "Eine kleinste bedeutungs- oder funktionstragende sprachliche Einheit"
        ],
        "feedback": "Morpheme tragen lexikalische Bedeutung oder grammatische Funktion.",
        "points": 1
      },
      {
        "id": "test-linguistic-ambiguity-3",
        "type": "choice",
        "prompt": "Welche Untersuchung betrifft Syntax?",
        "options": [
          "Messung der Stimmlippenfrequenz",
          "Bestimmung einer Druckfarbe",
          "Untersuchung der Satzgliedstellung"
        ],
        "answers": [
          "Untersuchung der Satzgliedstellung"
        ],
        "feedback": "Syntax untersucht unter anderem die Struktur und Anordnung von Satzgliedern.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-graph-route",
    "subject": 116,
    "kind": "case",
    "version": 1,
    "title": "Der Bücherwagen im Modellnetz",
    "context": "Eine Bibliothek modelliert vier Räume A, B, C und D als ungerichteten Graphen. Korridore verbinden A–B, B–C, C–D und A–D. Jede Kante kostet einen Schritt.",
    "evidence": [
      "Knoten A, B, C, D",
      "Kanten A–B, B–C, C–D, A–D",
      "Alle Kanten haben gleiche Kosten"
    ],
    "objectives": [
      "Weg, Grad und minimale Kantenzahl bestimmen"
    ],
    "questions": [
      {
        "id": "case-graph-route-1",
        "type": "number",
        "prompt": "Wie viele Schritte benötigt ein kürzester Weg von A nach C im Modellnetz?",
        "answers": [
          "2"
        ],
        "feedback": "A–B–C und A–D–C haben jeweils zwei Kanten; eine direkte Kante fehlt.",
        "points": 1
      },
      {
        "id": "case-graph-route-2",
        "type": "number",
        "prompt": "Wie groß ist der Grad des Knotens B in diesem Netz?",
        "answers": [
          "2"
        ],
        "feedback": "B ist mit A und C verbunden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-graph-route",
    "subject": 116,
    "kind": "knowledge",
    "version": 1,
    "title": "Graphentheorie: grundlegende Strukturen",
    "objectives": [
      "Zusammenhang, Bäume und Knotengrade erkennen"
    ],
    "questions": [
      {
        "id": "test-graph-route-1",
        "type": "choice",
        "prompt": "Was bedeutet es, dass ein ungerichteter Graph zusammenhängend ist?",
        "options": [
          "Jeder Knoten ist von jedem anderen über einen Weg erreichbar.",
          "Jeder Knoten muss mit jedem anderen direkt verbunden sein.",
          "Der Graph darf keine Kanten enthalten."
        ],
        "answers": [
          "Jeder Knoten ist von jedem anderen über einen Weg erreichbar."
        ],
        "feedback": "Zusammenhang verlangt Wege, nicht zwingend direkte Kanten.",
        "points": 1
      },
      {
        "id": "test-graph-route-2",
        "type": "number",
        "prompt": "Wie viele Kanten hat ein Baum mit sieben Knoten?",
        "answers": [
          "6"
        ],
        "feedback": "Ein endlicher Baum mit n Knoten hat n−1 Kanten.",
        "points": 1
      },
      {
        "id": "test-graph-route-3",
        "type": "number",
        "prompt": "Ein einfacher ungerichteter Graph besitzt fünf Kanten. Wie groß ist die Summe aller Knotengrade?",
        "answers": [
          "10"
        ],
        "feedback": "Jede Kante trägt zwei zur Gradsumme bei.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-zh-cafe",
    "subject": 7,
    "kind": "case",
    "version": 1,
    "title": "Eine Mandarin-Nachricht im Café",
    "context": "Ein fiktiver Dialog am Empfang lautet: « 你好！我叫李明。我要一杯茶。谢谢！ » Eine Person stellt sich vor und bestellt ein Getränk. Die Aufgabe nutzt vereinfachte Schriftzeichen.",
    "evidence": [
      "你好 (nǐ hǎo)",
      "我叫李明 (wǒ jiào Lǐ Míng)",
      "我要一杯茶 (wǒ yào yì bēi chá)"
    ],
    "objectives": [
      "Einfache Begrüßung und Getränkebestellung verstehen."
    ],
    "questions": [
      {
        "id": "case-zh-cafe-1",
        "type": "choice",
        "prompt": "Welches Getränk wird bestellt?",
        "options": [
          "Kaffee",
          "Tee",
          "Milch"
        ],
        "answers": [
          "Tee"
        ],
        "feedback": "茶 (chá) bedeutet Tee.",
        "points": 1
      },
      {
        "id": "case-zh-cafe-2",
        "type": "choice",
        "prompt": "Welche Bedeutung hat « 我叫李明 »?",
        "options": [
          "Ich heiße Li Ming.",
          "Ich komme aus Berlin.",
          "Ich möchte bezahlen."
        ],
        "answers": [
          "Ich heiße Li Ming."
        ],
        "feedback": "我叫 + Name ist eine häufige Form der Selbstvorstellung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-zh-cafe",
    "subject": 7,
    "kind": "knowledge",
    "version": 1,
    "title": "Mandarin: Pronomen, Zahlen und Fragepartikel",
    "objectives": [
      "Grundzeichen und die Funktion der Fragepartikel 吗 erkennen."
    ],
    "questions": [
      {
        "id": "test-zh-cafe-1",
        "type": "choice",
        "prompt": "Welches Zeichen bezeichnet in « 我是学生 » die erste Person?",
        "options": [
          "是",
          "我",
          "学生"
        ],
        "answers": [
          "我"
        ],
        "feedback": "我 (wǒ) bedeutet ich.",
        "points": 1
      },
      {
        "id": "test-zh-cafe-2",
        "type": "choice",
        "prompt": "Welches Zeichen steht für die Zahl drei?",
        "options": [
          "二",
          "五",
          "三"
        ],
        "answers": [
          "三"
        ],
        "feedback": "三 (sān) bedeutet drei.",
        "points": 1
      },
      {
        "id": "test-zh-cafe-3",
        "type": "choice",
        "prompt": "Welche Funktion hat 吗 am Ende eines Aussagesatzes?",
        "options": [
          "Es kann eine Ja-Nein-Frage bilden.",
          "Es bezeichnet immer die Vergangenheit.",
          "Es macht aus jedem Nomen einen Plural."
        ],
        "answers": [
          "Es kann eine Ja-Nein-Frage bilden."
        ],
        "feedback": "吗 (ma) markiert typischerweise eine Ja-Nein-Frage.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ja-classroom-p66",
    "subject": 8,
    "kind": "case",
    "version": 1,
    "title": "Japanische Vorstellung im Kurs",
    "context": "Eine kurze fiktive Vorstellung lautet: « はじめまして。わたしはアンナです。ドイツからきました。よろしくおねがいします。 » Die Teilnehmerin begegnet ihrer neuen Lerngruppe.",
    "evidence": [
      "わたしはアンナです。",
      "ドイツからきました。",
      "よろしくおねがいします。"
    ],
    "objectives": [
      "Selbstvorstellung und Herkunft in einem japanischen Kurztext verstehen."
    ],
    "questions": [
      {
        "id": "case-ja-classroom-p66-1",
        "type": "choice",
        "prompt": "Wie heißt die Sprecherin?",
        "options": [
          "Yuki",
          "Anna",
          "Mika"
        ],
        "answers": [
          "Anna"
        ],
        "feedback": "アンナ ist die Katakana-Schreibweise von Anna.",
        "points": 1
      },
      {
        "id": "case-ja-classroom-p66-2",
        "type": "choice",
        "prompt": "Aus welchem Land kommt sie?",
        "options": [
          "Deutschland",
          "Japan",
          "Kanada"
        ],
        "answers": [
          "Deutschland"
        ],
        "feedback": "ドイツ bedeutet Deutschland; から markiert hier die Herkunft.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ja-classroom-p66",
    "subject": 8,
    "kind": "knowledge",
    "version": 1,
    "title": "Japanisch: Partikeln und Höflichkeitsformen",
    "objectives": [
      "Thematische Partikel, Zielmarkierung und einfache Höflichkeitsform erkennen."
    ],
    "questions": [
      {
        "id": "test-ja-classroom-p66-1",
        "type": "choice",
        "prompt": "Welche Partikel markiert in « わたしは学生です » das Thema?",
        "options": [
          "を",
          "は",
          "で"
        ],
        "answers": [
          "は"
        ],
        "feedback": "は wird als Themenpartikel wa ausgesprochen.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-p66-2",
        "type": "choice",
        "prompt": "Welche Partikel markiert in « 学校へ行きます » die Richtung?",
        "options": [
          "へ",
          "が",
          "の"
        ],
        "answers": [
          "へ"
        ],
        "feedback": "へ wird als Partikel e ausgesprochen und kann die Bewegungsrichtung markieren.",
        "points": 1
      },
      {
        "id": "test-ja-classroom-p66-3",
        "type": "choice",
        "prompt": "Welche Form passt als höfliche Nichtvergangenheitsform von 食べる?",
        "options": [
          "食べた",
          "食べない",
          "食べます"
        ],
        "answers": [
          "食べます"
        ],
        "feedback": "食べます ist die höfliche bejahende Nichtvergangenheitsform.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ar-greeting",
    "subject": 9,
    "kind": "case",
    "version": 1,
    "title": "Arabischer Empfangsdialog",
    "context": "Ein kurzer fiktiver Dialog im modernen Standardarabisch: « مرحبًا، اسمي نور. أنا من ألمانيا. شكرًا. » Eine Person begrüßt die Gesprächspartner und nennt Name und Herkunft.",
    "evidence": [
      "مرحبًا (marḥaban)",
      "اسمي نور (ismī Nūr)",
      "أنا من ألمانيا (anā min Almāniyā)"
    ],
    "objectives": [
      "Name und Herkunft aus einer einfachen arabischen Vorstellung erkennen."
    ],
    "questions": [
      {
        "id": "case-ar-greeting-1",
        "type": "choice",
        "prompt": "Welchen Namen nennt die Person?",
        "options": [
          "Nūr",
          "Salmā",
          "ʿUmar"
        ],
        "answers": [
          "Nūr"
        ],
        "feedback": "اسمي نور bedeutet mein Name ist Nūr.",
        "points": 1
      },
      {
        "id": "case-ar-greeting-2",
        "type": "choice",
        "prompt": "Aus welchem Land kommt die Person laut Dialog?",
        "options": [
          "Ägypten",
          "Deutschland",
          "Jordanien"
        ],
        "answers": [
          "Deutschland"
        ],
        "feedback": "ألمانيا bezeichnet Deutschland.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ar-greeting",
    "subject": 9,
    "kind": "knowledge",
    "version": 1,
    "title": "Arabisch: Grundwortschatz und Präpositionen",
    "objectives": [
      "Einfache Personalpronomen, Fragewort und Herkunftspräposition erkennen."
    ],
    "questions": [
      {
        "id": "test-ar-greeting-1",
        "type": "choice",
        "prompt": "Welches Wort bedeutet « ich » im Standardarabischen?",
        "options": [
          "هو",
          "أنا",
          "نحن"
        ],
        "answers": [
          "أنا"
        ],
        "feedback": "أنا (anā) ist das Personalpronomen der ersten Person Singular.",
        "points": 1
      },
      {
        "id": "test-ar-greeting-2",
        "type": "choice",
        "prompt": "Welches Fragewort bedeutet « wo »?",
        "options": [
          "متى",
          "كيف",
          "أين"
        ],
        "answers": [
          "أين"
        ],
        "feedback": "أين (ayna) fragt nach dem Ort.",
        "points": 1
      },
      {
        "id": "test-ar-greeting-3",
        "type": "choice",
        "prompt": "Welche Präposition bezeichnet in « من ألمانيا » die Herkunft?",
        "options": [
          "من",
          "في",
          "إلى"
        ],
        "answers": [
          "من"
        ],
        "feedback": "من (min) bedeutet hier aus bzw. von.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-ru-travel",
    "subject": 10,
    "kind": "case",
    "version": 1,
    "title": "Russische Fahrgastinformation",
    "context": "Eine fiktive Mitteilung lautet: « Поезд отправляется в восемь часов. Билет стоит десять евро. Вокзал находится рядом с парком. » Ein Fahrgast möchte Zeit, Preis und Ort verstehen.",
    "evidence": [
      "Поезд отправляется в восемь часов.",
      "Билет стоит десять евро.",
      "Вокзал находится рядом с парком."
    ],
    "objectives": [
      "Zahlen und Ortsangaben aus einem russischen Kurztext erschließen."
    ],
    "questions": [
      {
        "id": "case-ru-travel-1",
        "type": "choice",
        "prompt": "Wann fährt der Zug laut Mitteilung ab?",
        "options": [
          "Um zehn Uhr",
          "Um acht Uhr",
          "Um sechs Uhr"
        ],
        "answers": [
          "Um acht Uhr"
        ],
        "feedback": "В восемь часов bedeutet um acht Uhr.",
        "points": 1
      },
      {
        "id": "case-ru-travel-2",
        "type": "choice",
        "prompt": "Wo liegt der Bahnhof laut Mitteilung?",
        "options": [
          "Neben dem Park",
          "Neben der Schule",
          "Am Flughafen"
        ],
        "answers": [
          "Neben dem Park"
        ],
        "feedback": "Рядом с парком bedeutet neben dem Park.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-ru-travel",
    "subject": 10,
    "kind": "knowledge",
    "version": 1,
    "title": "Russisch: Pronomen, Präsens und Grundwortschatz",
    "objectives": [
      "Häufige Formen der ersten Person, Verbkongruenz und Ortsfrage erkennen."
    ],
    "questions": [
      {
        "id": "test-ru-travel-1",
        "type": "choice",
        "prompt": "Welches russische Pronomen bedeutet « wir »?",
        "options": [
          "я",
          "ты",
          "мы"
        ],
        "answers": [
          "мы"
        ],
        "feedback": "Мы ist die erste Person Plural.",
        "points": 1
      },
      {
        "id": "test-ru-travel-2",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Я ___ книгу » von читать?",
        "options": [
          "читаю",
          "читает",
          "читают"
        ],
        "answers": [
          "читаю"
        ],
        "feedback": "Я читаю bedeutet ich lese.",
        "points": 1
      },
      {
        "id": "test-ru-travel-3",
        "type": "choice",
        "prompt": "Welches Fragewort fragt nach dem Ort, an dem etwas ist?",
        "options": [
          "когда",
          "где",
          "почему"
        ],
        "answers": [
          "где"
        ],
        "feedback": "Где bedeutet wo; когда bedeutet wann, почему warum.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-ndvi-orchard",
    "subject": 139,
    "kind": "case",
    "version": 1,
    "title": "Spektralvergleich eines Modellfeldes",
    "objectives": [
      "NDVI berechnen",
      "Messgröße von biologischer Interpretation trennen"
    ],
    "questions": [
      {
        "id": "case-depth14-ndvi-orchard-1",
        "type": "number",
        "prompt": "Welchen NDVI besitzt Fläche A?",
        "answers": [
          "0.5"
        ],
        "feedback": "(0,6 − 0,2)/(0,6 + 0,2) = 0,5.",
        "points": 1
      },
      {
        "id": "case-depth14-ndvi-orchard-2",
        "type": "choice",
        "prompt": "Was folgt aus den beiden Reflexionswerten von Fläche B?",
        "options": [
          "Ihr NDVI ist null.",
          "Sie besitzt zwingend keine Pflanzen.",
          "Ihre Biomasse ist genau null."
        ],
        "answers": [
          "Ihr NDVI ist null."
        ],
        "feedback": "Zähler null, Nenner positiv; eine ökologische Diagnose benötigt weitere Informationen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Zwei fiktive Flächen werden bei gleichem Beleuchtungsmodell verglichen. Die Messwerte sind normierte Oberflächenreflexionen, nicht direkt gemessene Pflanzenmassen.",
    "evidence": [
      "Fläche A: Rot 0,2; nahes Infrarot 0,6.",
      "Fläche B: Rot 0,3; nahes Infrarot 0,3."
    ]
  },
  {
    "id": "test-depth14-ndvi-orchard",
    "subject": 139,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: NDVI berechnen und Messgröße von biologischer Interpretation trennen",
    "objectives": [
      "NDVI berechnen",
      "Messgröße von biologischer Interpretation trennen"
    ],
    "questions": [
      {
        "id": "test-depth14-ndvi-orchard-1",
        "type": "number",
        "prompt": "NDVI bei Rot 0,1 und nahem Infrarot 0,9?",
        "answers": [
          "0.8"
        ],
        "feedback": "(0,9 − 0,1)/(0,9 + 0,1) = 0,8.",
        "points": 1
      },
      {
        "id": "test-depth14-ndvi-orchard-2",
        "type": "choice",
        "prompt": "Welche beiden Spektralbereiche werden beim üblichen NDVI kombiniert?",
        "options": [
          "Blau und thermisches Infrarot",
          "Mikrowellen und Ultraviolett",
          "Rot und nahes Infrarot"
        ],
        "answers": [
          "Rot und nahes Infrarot"
        ],
        "feedback": "Der normierte Differenzindex nutzt rote und nahinfrarote Reflexion.",
        "points": 1
      },
      {
        "id": "test-depth14-ndvi-orchard-3",
        "type": "choice",
        "prompt": "Was begrenzt einen Vergleich von NDVI-Bildern unterschiedlicher Aufnahmetage?",
        "options": [
          "Jede Vegetation reflektiert exakt dieselbe Menge.",
          "Atmosphäre, Beleuchtung und Sensorbedingungen können sich unterscheiden.",
          "Der Index besitzt grundsätzlich nur zwei mögliche Werte."
        ],
        "answers": [
          "Atmosphäre, Beleuchtung und Sensorbedingungen können sich unterscheiden."
        ],
        "feedback": "Vergleichbarkeit setzt geeignete Korrekturen und Kontextinformationen voraus.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-pulse-window",
    "subject": 140,
    "kind": "case",
    "version": 1,
    "title": "Das gefilterte Messprotokoll",
    "objectives": [
      "Gleitendes Mittel anwenden",
      "Filterverzögerung und Grenzen erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-pulse-window-1",
        "type": "number",
        "prompt": "Welcher Mittelwert gehört zum dritten Messwert der Sensorfolge?",
        "answers": [
          "4"
        ],
        "feedback": "(2+2+8)/3=4.",
        "points": 1
      },
      {
        "id": "case-depth14-pulse-window-2",
        "type": "choice",
        "prompt": "Was passiert bei diesem Dreierfenster mit der kurzen Spitze?",
        "options": [
          "Sie beeinflusst drei aufeinanderfolgende vollständige Fenster.",
          "Sie verschwindet ohne jede Änderung aller Ausgaben.",
          "Sie wird auf den neunfachen Wert verstärkt."
        ],
        "answers": [
          "Sie beeinflusst drei aufeinanderfolgende vollständige Fenster."
        ],
        "feedback": "Die Spitze ist in den Fenstern 1–3, 2–4 und 3–5 enthalten.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Sensor liefert sechs diskrete Werte. Ein nachlaufender gleitender Mittelwert soll einzelne kurze Spitzen abmildern, ohne eine nicht definierte Randbehandlung anzunehmen.",
    "evidence": [
      "Messfolge: 2, 2, 8, 2, 2, 2.",
      "Fensterbreite: drei aufeinanderfolgende Werte, beginnend beim dritten Messwert."
    ]
  },
  {
    "id": "test-depth14-pulse-window",
    "subject": 140,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Gleitendes Mittel anwenden und Filterverzögerung und Grenzen erklären",
    "objectives": [
      "Gleitendes Mittel anwenden",
      "Filterverzögerung und Grenzen erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-pulse-window-1",
        "type": "number",
        "prompt": "Welchen Dreiermittelwert ergeben 3, 6 und 12?",
        "answers": [
          "7"
        ],
        "feedback": "Die Summe 21 geteilt durch drei ergibt sieben.",
        "points": 1
      },
      {
        "id": "test-depth14-pulse-window-2",
        "type": "choice",
        "prompt": "Warum sind die ersten zwei Ausgabewerte eines nachlaufenden Dreierfensters ohne Randregel nicht definiert?",
        "options": [
          "Alle Eingangswerte sind automatisch null.",
          "Die Abtastfrequenz ist stets unendlich.",
          "Es fehlen frühere Stichproben."
        ],
        "answers": [
          "Es fehlen frühere Stichproben."
        ],
        "feedback": "Ein vollständiges Fenster benötigt drei Werte.",
        "points": 1
      },
      {
        "id": "test-depth14-pulse-window-3",
        "type": "choice",
        "prompt": "Welcher Nachteil kann bei stärkerer Glättung auftreten?",
        "options": [
          "Die zeitliche Auflösung steigt zwangsläufig.",
          "Kurze echte Änderungen werden abgeschwächt.",
          "Alle Messfehler werden exakt erkannt."
        ],
        "answers": [
          "Kurze echte Änderungen werden abgeschwächt."
        ],
        "feedback": "Glättung kann wichtige zeitliche Details verdecken.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-curve-editor",
    "subject": 144,
    "kind": "case",
    "version": 1,
    "title": "Die Kurve für das Museumslogo",
    "objectives": [
      "Endpunkte und Kontrollpunkte unterscheiden",
      "Endtangenten erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-curve-editor-1",
        "type": "choice",
        "prompt": "Welcher innere Kontrollpunkt bestimmt zusammen mit P0 die Starttangente?",
        "options": [
          "P1",
          "P2",
          "P3"
        ],
        "answers": [
          "P1"
        ],
        "feedback": "Die Ableitung bei t=0 ist 3(P1−P0).",
        "points": 1
      },
      {
        "id": "case-depth14-curve-editor-2",
        "type": "choice",
        "prompt": "Muss die kubische Kurve bei diesem Modell durch P1 und P2 verlaufen?",
        "options": [
          "Ja, immer durch beide.",
          "Nur P2 ist zwingend ein Kurvenpunkt.",
          "Nein, im Allgemeinen nicht."
        ],
        "answers": [
          "Nein, im Allgemeinen nicht."
        ],
        "feedback": "Die inneren Kontrollpunkte steuern die Form; sie sind normalerweise keine Interpolationspunkte.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein Gestaltungsteam verwendet eine kubische Bézier-Kurve mit vier Kontrollpunkten. Es möchte die Austrittsrichtung am Anfang ändern, ohne die beiden Endpunkte zu verschieben.",
    "evidence": [
      "P0=(0,0), P1=(1,2), P2=(3,2), P3=(4,0).",
      "Die Endpunkte sollen P0 und P3 bleiben."
    ]
  },
  {
    "id": "test-depth14-curve-editor",
    "subject": 144,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Endpunkte und Kontrollpunkte unterscheiden und Endtangenten erklären",
    "objectives": [
      "Endpunkte und Kontrollpunkte unterscheiden",
      "Endtangenten erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-curve-editor-1",
        "type": "number",
        "prompt": "Wie viele Kontrollpunkte besitzt eine kubische Bézier-Kurve?",
        "answers": [
          "4"
        ],
        "feedback": "Der Grad drei benötigt vier Kontrollpunkte.",
        "points": 1
      },
      {
        "id": "test-depth14-curve-editor-2",
        "type": "choice",
        "prompt": "Welche Kombination ergibt den Endpunkt bei Parameter t=1?",
        "options": [
          "Mittelwert aller Kontrollpunkte",
          "P3",
          "P0"
        ],
        "answers": [
          "P3"
        ],
        "feedback": "Am rechten Parameterende bleibt nur das Gewicht von P3.",
        "points": 1
      },
      {
        "id": "test-depth14-curve-editor-3",
        "type": "choice",
        "prompt": "Wo liegt die gesamte Bézier-Kurve für t zwischen null und eins?",
        "options": [
          "In der konvexen Hülle ihrer Kontrollpunkte.",
          "Immer auf einer Geraden zwischen P0 und P3.",
          "Zwingend außerhalb des Kontrollpolygons."
        ],
        "answers": [
          "In der konvexen Hülle ihrer Kontrollpunkte."
        ],
        "feedback": "Die Bernstein-Gewichte sind nichtnegativ und summieren sich zu eins.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-project-room",
    "subject": 166,
    "kind": "case",
    "version": 1,
    "title": "Die parallele Ausstellungsvorbereitung",
    "objectives": [
      "Abhängigkeiten erkennen",
      "Kritischen Pfad und Puffer bestimmen"
    ],
    "questions": [
      {
        "id": "case-depth14-project-room-1",
        "type": "number",
        "prompt": "Wie viele Tage beträgt die früheste Projektdauer im Ausstellungsmodell?",
        "answers": [
          "8"
        ],
        "feedback": "Maximal 6 Tage Vorarbeit plus 2 Tage Abnahme.",
        "points": 1
      },
      {
        "id": "case-depth14-project-room-2",
        "type": "number",
        "prompt": "Wie viele Tage Puffer besitzt der Plakatpfad im Modell?",
        "answers": [
          "2"
        ],
        "feedback": "Die Plakate dauern zwei Tage weniger als die parallele Beschriftung.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Verein plant eine Ausstellung. Plakate und Raumbeschriftung können gleichzeitig erstellt werden; die abschließende Abnahme benötigt beide Ergebnisse.",
    "evidence": [
      "Plakate: 4 Tage; Raumbeschriftung: 6 Tage.",
      "Abnahme: 2 Tage nach Abschluss beider Vorarbeiten."
    ]
  },
  {
    "id": "test-depth14-project-room",
    "subject": 166,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Abhängigkeiten erkennen und Kritischen Pfad und Puffer bestimmen",
    "objectives": [
      "Abhängigkeiten erkennen",
      "Kritischen Pfad und Puffer bestimmen"
    ],
    "questions": [
      {
        "id": "test-depth14-project-room-1",
        "type": "choice",
        "prompt": "Was beschreibt der kritische Pfad bei festgelegten Abhängigkeiten?",
        "options": [
          "Die größte Zahl gleichzeitig aktiver Personen.",
          "Den Pfad mit den billigsten Aufgaben.",
          "Den längsten zeitlich abhängigen Vorgangspfad."
        ],
        "answers": [
          "Den längsten zeitlich abhängigen Vorgangspfad."
        ],
        "feedback": "Er bestimmt unter den Modellannahmen die früheste Fertigstellung.",
        "points": 1
      },
      {
        "id": "test-depth14-project-room-2",
        "type": "choice",
        "prompt": "Welche Eigenschaft macht ein Abnahmekriterium prüfbar?",
        "options": [
          "Eine beliebige nachträgliche Änderung der Zieldefinition.",
          "Beobachtbare Bedingung und klarer erwarteter Zustand.",
          "Möglichst viele unbestimmte Qualitätsadjektive."
        ],
        "answers": [
          "Beobachtbare Bedingung und klarer erwarteter Zustand."
        ],
        "feedback": "Prüfbare Kriterien ermöglichen nachvollziehbare Abnahmeentscheidungen.",
        "points": 1
      },
      {
        "id": "test-depth14-project-room-3",
        "type": "choice",
        "prompt": "Was ist bei einem neuen Projektumfang unmittelbar zu untersuchen?",
        "options": [
          "Auswirkungen auf Termine, Ressourcen und abhängige Aufgaben.",
          "Nur die Dateinamen der Dokumente.",
          "Ob alle bisherigen Tests gelöscht werden können."
        ],
        "answers": [
          "Auswirkungen auf Termine, Ressourcen und abhängige Aufgaben."
        ],
        "feedback": "Änderungsmanagement prüft Folgen, bevor ein Umfang angepasst wird.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-compact-exhibit",
    "subject": 176,
    "kind": "case",
    "version": 1,
    "title": "Der mathematische Intervallvergleich",
    "objectives": [
      "Offenheit und Kompaktheit unterscheiden",
      "Heine-Borel korrekt anwenden"
    ],
    "questions": [
      {
        "id": "case-depth14-compact-exhibit-1",
        "type": "choice",
        "prompt": "Welche der beiden Mengen A und B ist kompakt?",
        "options": [
          "Nur B",
          "Beide Mengen",
          "Nur A"
        ],
        "answers": [
          "Nur A"
        ],
        "feedback": "A ist abgeschlossen und beschränkt, B ist nicht abgeschlossen in R.",
        "points": 1
      },
      {
        "id": "case-depth14-compact-exhibit-2",
        "type": "choice",
        "prompt": "Warum bilden die Mengen (1/n,1), n≥2, keine endliche Überdeckung von B?",
        "options": [
          "B enthält den Randpunkt 0.",
          "Jede endliche Auswahl lässt hinreichend kleine positive Zahlen frei.",
          "Die einzelnen Intervalle sind alle leer."
        ],
        "answers": [
          "Jede endliche Auswahl lässt hinreichend kleine positive Zahlen frei."
        ],
        "feedback": "Die kleinste linke Grenze der ausgewählten Intervalle bleibt positiv.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine mathematische Ausstellung zeigt zwei Teilmengen der reellen Zahlengeraden. Besucher sollen unterscheiden, welche topologischen Eigenschaften aus den eingezeichneten Endpunkten folgen.",
    "evidence": [
      "A=[0,1], B=(0,1); übliche Topologie der reellen Zahlen.",
      "Betrachtet werden die Mengen jeweils mit ihrer Teilraumtopologie."
    ]
  },
  {
    "id": "test-depth14-compact-exhibit",
    "subject": 176,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Offenheit und Kompaktheit unterscheiden und Heine-Borel korrekt anwenden",
    "objectives": [
      "Offenheit und Kompaktheit unterscheiden",
      "Heine-Borel korrekt anwenden"
    ],
    "questions": [
      {
        "id": "test-depth14-compact-exhibit-1",
        "type": "choice",
        "prompt": "Was fordert die Überdeckungsdefinition eines kompakten Raums?",
        "options": [
          "Jede offene Überdeckung besitzt eine endliche Teilüberdeckung.",
          "Jede offene Menge enthält endlich viele Punkte.",
          "Jede Teilmenge ist automatisch offen."
        ],
        "answers": [
          "Jede offene Überdeckung besitzt eine endliche Teilüberdeckung."
        ],
        "feedback": "Kompaktheit betrifft die Auswahl endlich vieler Mengen aus einer Überdeckung.",
        "points": 1
      },
      {
        "id": "test-depth14-compact-exhibit-2",
        "type": "choice",
        "prompt": "Welche Eigenschaft besitzt das stetige Bild eines kompakten Raums?",
        "options": [
          "Es ist immer unendlich.",
          "Es ist in jedem Zielraum offen.",
          "Es ist kompakt."
        ],
        "answers": [
          "Es ist kompakt."
        ],
        "feedback": "Stetigkeit erhält Kompaktheit.",
        "points": 1
      },
      {
        "id": "test-depth14-compact-exhibit-3",
        "type": "choice",
        "prompt": "Warum darf Heine-Borel nicht blind auf beliebige topologische Räume übertragen werden?",
        "options": [
          "Der Begriff Beschränktheit ist in jeder Topologie automatisch definiert.",
          "Seine klassische Charakterisierung gilt für Teilmengen euklidischer Räume.",
          "Alle topologischen Räume sind identisch."
        ],
        "answers": [
          "Seine klassische Charakterisierung gilt für Teilmengen euklidischer Räume."
        ],
        "feedback": "Zusätzliche Struktur und Voraussetzungen sind notwendig.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-message-groups",
    "subject": 178,
    "kind": "case",
    "version": 1,
    "title": "Die Gruppenkennung",
    "objectives": [
      "Shannon-Entropie berechnen",
      "Bedingte Unsicherheit interpretieren"
    ],
    "questions": [
      {
        "id": "case-depth14-message-groups-1",
        "type": "number",
        "prompt": "Wie viele Bit Unsicherheit bestehen vor Empfang der Gruppenkennung?",
        "answers": [
          "3"
        ],
        "feedback": "log₂(8)=3.",
        "points": 1
      },
      {
        "id": "case-depth14-message-groups-2",
        "type": "number",
        "prompt": "Wie viele Bit bleiben nach eindeutiger Gruppenkennung über die Nachricht übrig?",
        "answers": [
          "2"
        ],
        "feedback": "Innerhalb der Gruppe gibt es vier gleich wahrscheinliche Möglichkeiten: log₂(4)=2.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Sender wählt mit gleicher Wahrscheinlichkeit eine von acht Nachrichten. Eine Kennung verrät sicher, in welcher von zwei gleich großen Gruppen die Nachricht liegt, aber nicht die Nachricht selbst.",
    "evidence": [
      "8 gleich wahrscheinliche Nachrichten.",
      "Zwei disjunkte Gruppen mit je vier Nachrichten."
    ]
  },
  {
    "id": "test-depth14-message-groups",
    "subject": 178,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Shannon-Entropie berechnen und Bedingte Unsicherheit interpretieren",
    "objectives": [
      "Shannon-Entropie berechnen",
      "Bedingte Unsicherheit interpretieren"
    ],
    "questions": [
      {
        "id": "test-depth14-message-groups-1",
        "type": "number",
        "prompt": "Wie viele Bit Entropie haben 16 gleich wahrscheinliche Ausgänge?",
        "answers": [
          "4"
        ],
        "feedback": "log₂(16)=4.",
        "points": 1
      },
      {
        "id": "test-depth14-message-groups-2",
        "type": "choice",
        "prompt": "Welche Beziehung gilt für eine unabhängige Beobachtung Y?",
        "options": [
          "H(X|Y)=H(X).",
          "H(X|Y) ist immer null.",
          "H(X|Y) ist immer doppelt so groß wie H(X)."
        ],
        "answers": [
          "H(X|Y)=H(X)."
        ],
        "feedback": "Unabhängige Beobachtungen ändern die Verteilung von X nicht.",
        "points": 1
      },
      {
        "id": "test-depth14-message-groups-3",
        "type": "choice",
        "prompt": "Welche Größe beschreibt die durchschnittliche Verringerung der Unsicherheit über X durch Y?",
        "options": [
          "Die Einheit Hertz",
          "Die Stichprobengröße allein",
          "Gegenseitige Information I(X;Y)"
        ],
        "answers": [
          "Gegenseitige Information I(X;Y)"
        ],
        "feedback": "I(X;Y)=H(X)−H(X|Y).",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-two-state-stationary",
    "subject": 180,
    "kind": "case",
    "version": 1,
    "title": "Das Ausleihzustandsmodell",
    "objectives": [
      "Übergangswahrscheinlichkeiten lesen",
      "Stationären Fluss und Verteilung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-two-state-stationary-1",
        "type": "number",
        "prompt": "Welcher Anteil befindet sich in A, wenn die Verteilung stationär ist?",
        "answers": [
          "0.6"
        ],
        "feedback": "0,2p=0,3(1−p) ergibt p=0,6.",
        "points": 1
      },
      {
        "id": "case-depth14-two-state-stationary-2",
        "type": "number",
        "prompt": "Wie groß ist bei dieser stationären Verteilung der Fluss von B nach A je Schritt?",
        "answers": [
          "0.12"
        ],
        "feedback": "Der Anteil B beträgt 0,4; multipliziert mit 0,3 ergibt sich 0,12.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine vereinfachte Markov-Kette beschreibt zwei Zustände eines fiktiven Leihobjekts: verfügbar und ausgeliehen. Pro Zeitschritt sind die angegebenen Übergangswahrscheinlichkeiten konstant.",
    "evidence": [
      "A→B: 0,2; A→A: 0,8.",
      "B→A: 0,3; B→B: 0,7."
    ]
  },
  {
    "id": "test-depth14-two-state-stationary",
    "subject": 180,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Übergangswahrscheinlichkeiten lesen und Stationären Fluss und Verteilung unterscheiden",
    "objectives": [
      "Übergangswahrscheinlichkeiten lesen",
      "Stationären Fluss und Verteilung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-two-state-stationary-1",
        "type": "choice",
        "prompt": "Was bedeutet die Markov-Eigenschaft im Zustandsmodell?",
        "options": [
          "Alle Zustände besitzen zwangsläufig dieselbe Wahrscheinlichkeit.",
          "Die bedingte Verteilung des nächsten Zustands hängt bei gegebenem aktuellem Zustand nicht zusätzlich von der früheren Zustandsfolge ab.",
          "Der nächste Zustand bleibt immer gleich."
        ],
        "answers": [
          "Die bedingte Verteilung des nächsten Zustands hängt bei gegebenem aktuellem Zustand nicht zusätzlich von der früheren Zustandsfolge ab."
        ],
        "feedback": "Der aktuelle Zustand enthält die relevante Information für den nächsten Übergang im Modell.",
        "points": 1
      },
      {
        "id": "test-depth14-two-state-stationary-2",
        "type": "choice",
        "prompt": "Was bedeutet eine stationäre Verteilung?",
        "options": [
          "Sie bleibt durch Anwendung der Übergangsmatrix unverändert.",
          "Jedes einzelne Objekt bleibt dauerhaft im selben Zustand.",
          "Alle Übergänge sind ausgeschlossen."
        ],
        "answers": [
          "Sie bleibt durch Anwendung der Übergangsmatrix unverändert."
        ],
        "feedback": "Stationäre Anteile können trotz individueller Wechsel bestehen.",
        "points": 1
      },
      {
        "id": "test-depth14-two-state-stationary-3",
        "type": "number",
        "prompt": "Wie groß ist die Wahrscheinlichkeit A→B→A bei Übergängen 0,2 und 0,3?",
        "answers": [
          "0.06"
        ],
        "feedback": "Die Pfadwahrscheinlichkeit ergibt sich als Produkt 0,2·0,3.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-habitat-sizes",
    "subject": 185,
    "kind": "case",
    "version": 1,
    "title": "Vergleich fiktiver Schutzflächen",
    "objectives": [
      "Arten-Areal-Modell anwenden",
      "Modellannahmen und Grenzen unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-habitat-sizes-1",
        "type": "number",
        "prompt": "Welche Artenzahl ergibt das Modell für A1=4?",
        "answers": [
          "16"
        ],
        "feedback": "8·√4=16.",
        "points": 1
      },
      {
        "id": "case-depth14-habitat-sizes-2",
        "type": "number",
        "prompt": "Welche Artenzahl ergibt das Modell für A2=9?",
        "answers": [
          "24"
        ],
        "feedback": "8·√9=24.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein Modell verwendet S=8·√A als Arten-Areal-Beziehung für zwei hypothetische Flächen. Das Modell dient nur zur Illustration, nicht zur Planung realer Schutzgebiete.",
    "evidence": [
      "Fläche A1=4 Flächeneinheiten.",
      "Fläche A2=9 Flächeneinheiten."
    ]
  },
  {
    "id": "test-depth14-habitat-sizes",
    "subject": 185,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Arten-Areal-Modell anwenden und Modellannahmen und Grenzen unterscheiden",
    "objectives": [
      "Arten-Areal-Modell anwenden",
      "Modellannahmen und Grenzen unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-habitat-sizes-1",
        "type": "choice",
        "prompt": "Was kennzeichnet ein Arten-Areal-Modell mit Exponent z=0,5?",
        "options": [
          "Die Artenzahl fällt immer mit zunehmender Fläche.",
          "Die Artenzahl wächst bei jeder Vergrößerung um denselben absoluten Betrag.",
          "Die Artenzahl wächst unterproportional mit der Fläche."
        ],
        "answers": [
          "Die Artenzahl wächst unterproportional mit der Fläche."
        ],
        "feedback": "Eine Vervierfachung der Fläche verdoppelt bei z=0,5 den Modellwert.",
        "points": 1
      },
      {
        "id": "test-depth14-habitat-sizes-2",
        "type": "choice",
        "prompt": "Warum können gleich große Lebensräume verschiedene Artenzahlen besitzen?",
        "options": [
          "Eine gleiche Fläche garantiert dieselben Arten.",
          "Lebensraumqualität, Isolation und Geschichte unterscheiden sich.",
          "Fläche bestimmt sämtliche Artenzahlen exakt."
        ],
        "answers": [
          "Lebensraumqualität, Isolation und Geschichte unterscheiden sich."
        ],
        "feedback": "Fläche allein erklärt nicht alle ökologischen Einflussgrößen.",
        "points": 1
      },
      {
        "id": "test-depth14-habitat-sizes-3",
        "type": "choice",
        "prompt": "Welche Aussage ist für die Auswertung einer modellierten Artenzahl angemessen?",
        "options": [
          "Modellschätzung und beobachtete Artenzahl getrennt kennzeichnen.",
          "Jeden berechneten Wert als reale Messung ausgeben.",
          "Modellannahmen aus der Dokumentation entfernen."
        ],
        "answers": [
          "Modellschätzung und beobachtete Artenzahl getrennt kennzeichnen."
        ],
        "feedback": "Modelle sind abstrahierte Beschreibungen und benötigen empirische Prüfung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-transcript-archive",
    "subject": 187,
    "kind": "case",
    "version": 1,
    "title": "Zwei Transkripte eines Modellgens",
    "objectives": [
      "Transkriptverarbeitung erklären",
      "RNA- und Proteinvarianten unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-transcript-archive-1",
        "type": "choice",
        "prompt": "Welche Verarbeitung erklärt die beiden reifen RNA-Varianten im Modell?",
        "options": [
          "Chromosomenverdopplung",
          "Austausch der gesamten DNA",
          "Alternatives Spleißen"
        ],
        "answers": [
          "Alternatives Spleißen"
        ],
        "feedback": "Unterschiedliche Exonwahl erzeugt verschiedene RNA-Produkte.",
        "points": 1
      },
      {
        "id": "case-depth14-transcript-archive-2",
        "type": "choice",
        "prompt": "Was folgt ohne weitere Information aus dem Fehlen von Exon B für die Proteinsequenz?",
        "options": [
          "Es existiert sicher kein Protein.",
          "Eine Veränderung ist möglich, aber nicht zwingend.",
          "Die Proteinsequenz muss doppelt so lang sein."
        ],
        "answers": [
          "Eine Veränderung ist möglich, aber nicht zwingend."
        ],
        "feedback": "Nicht alle RNA-Abschnitte werden translatiert; die Konsequenz hängt vom betroffenen Abschnitt ab.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein vereinfachtes Vorläufertranskript enthält drei Exons und zwei Introns. Bei zwei beobachteten reifen RNA-Varianten ist einmal der mittlere Exonabschnitt enthalten und einmal nicht.",
    "evidence": [
      "Vorläufer: A–Intron 1–B–Intron 2–C.",
      "Reife Varianten: A–B–C und A–C."
    ]
  },
  {
    "id": "test-depth14-transcript-archive",
    "subject": 187,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Transkriptverarbeitung erklären und RNA- und Proteinvarianten unterscheiden",
    "objectives": [
      "Transkriptverarbeitung erklären",
      "RNA- und Proteinvarianten unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-transcript-archive-1",
        "type": "choice",
        "prompt": "Welche RNA-Abschnitte werden beim beschriebenen gewöhnlichen Spleißen entfernt?",
        "options": [
          "Introns",
          "Sämtliche Exons",
          "Alle Nukleotide der reifen RNA"
        ],
        "answers": [
          "Introns"
        ],
        "feedback": "Introns werden entfernt und ausgewählte Exons verbunden.",
        "points": 1
      },
      {
        "id": "test-depth14-transcript-archive-2",
        "type": "choice",
        "prompt": "Welcher Vorgang erzeugt eine RNA anhand einer DNA-Vorlage?",
        "options": [
          "Translation",
          "Diffusion",
          "Transkription"
        ],
        "answers": [
          "Transkription"
        ],
        "feedback": "Die Transkription synthetisiert RNA anhand einer DNA-Vorlage.",
        "points": 1
      },
      {
        "id": "test-depth14-transcript-archive-3",
        "type": "choice",
        "prompt": "Welche Aufgabe erfüllt eine tRNA bei der Translation?",
        "options": [
          "Sie bestimmt die Zahl der Chromosomen.",
          "Sie vermittelt zwischen Codon und passender Aminosäure.",
          "Sie ersetzt das gesamte Ribosom."
        ],
        "answers": [
          "Sie vermittelt zwischen Codon und passender Aminosäure."
        ],
        "feedback": "Die passende tRNA trägt eine Aminosäure und erkennt über ihr Anticodon ein Codon.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-membrane-balance",
    "subject": 190,
    "kind": "case",
    "version": 1,
    "title": "Der Membranvergleich",
    "objectives": [
      "Passiven Nettotransport erklären",
      "Gleichgewicht von Bewegung unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-membrane-balance-1",
        "type": "choice",
        "prompt": "In welche Richtung erfolgt anfangs der passive Nettotransport des neutralen Stoffs?",
        "options": [
          "Von links nach rechts",
          "Von rechts nach links",
          "Es findet zwingend kein Transport statt"
        ],
        "answers": [
          "Von links nach rechts"
        ],
        "feedback": "Der Konzentrationsgradient begünstigt in diesem vereinfachten Modell den Nettotransport zur niedrigeren Konzentration.",
        "points": 1
      },
      {
        "id": "case-depth14-membrane-balance-2",
        "type": "choice",
        "prompt": "Was kann im dynamischen Gleichgewicht trotz fehlenden Nettotransports weiterhin geschehen?",
        "options": [
          "Jedes Teilchen steht vollständig still.",
          "Die Membran muss sich auflösen.",
          "Teilchen können in beide Richtungen wechseln."
        ],
        "answers": [
          "Teilchen können in beide Richtungen wechseln."
        ],
        "feedback": "Gleich große gegenläufige Flüsse können sich im Mittel ausgleichen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Zwei vereinfachte Kammern sind durch eine Membran getrennt. Betrachtet wird ein neutraler Stoff, der über einen geeigneten passiven Kanal transportiert werden kann; weitere treibende Kräfte sind ausgeschlossen.",
    "evidence": [
      "Konzentration links: 8 Einheiten/L; rechts: 2 Einheiten/L.",
      "Keine zusätzliche aktive Energiezufuhr für den betrachteten Transport."
    ]
  },
  {
    "id": "test-depth14-membrane-balance",
    "subject": 190,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Passiven Nettotransport erklären und Gleichgewicht von Bewegung unterscheiden",
    "objectives": [
      "Passiven Nettotransport erklären",
      "Gleichgewicht von Bewegung unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-membrane-balance-1",
        "type": "choice",
        "prompt": "Was unterscheidet primär aktiven Transport von einfacher Diffusion?",
        "options": [
          "Er setzt keine Transportproteine oder Energie voraus.",
          "Er koppelt Transport unmittelbar an eine Energiequelle.",
          "Er findet ausschließlich entlang eines Konzentrationsgefälles statt."
        ],
        "answers": [
          "Er koppelt Transport unmittelbar an eine Energiequelle."
        ],
        "feedback": "Primär aktive Transporter können beispielsweise chemische Energie nutzen.",
        "points": 1
      },
      {
        "id": "test-depth14-membrane-balance-2",
        "type": "choice",
        "prompt": "Was bedeutet selektive Permeabilität einer biologischen Membran?",
        "options": [
          "Unterschiedliche Stoffe passieren sie unterschiedlich gut.",
          "Jeder Stoff passiert sie mit exakt gleicher Geschwindigkeit.",
          "Kein Stoff kann jemals eine Membran passieren."
        ],
        "answers": [
          "Unterschiedliche Stoffe passieren sie unterschiedlich gut."
        ],
        "feedback": "Membranstruktur und Transportproteine beeinflussen den Durchtritt.",
        "points": 1
      },
      {
        "id": "test-depth14-membrane-balance-3",
        "type": "choice",
        "prompt": "Welche Größe muss bei Ionen zusätzlich zum Konzentrationsgradienten berücksichtigt werden?",
        "options": [
          "Die Farbe des Gefäßes",
          "Die alphabetische Reihenfolge der Ionennamen",
          "Der elektrische Potentialunterschied"
        ],
        "answers": [
          "Der elektrische Potentialunterschied"
        ],
        "feedback": "Für geladene Teilchen ist der elektrochemische Gradient relevant.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-merge-list",
    "subject": 193,
    "kind": "case",
    "version": 1,
    "title": "Die sortierte Buchnummernliste",
    "objectives": [
      "Merge-Schritt nachvollziehen",
      "Sortierinvarianten und Laufzeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-merge-list-1",
        "type": "choice",
        "prompt": "Welche Folge entsteht aus den zwei sortierten Teilfolgen?",
        "options": [
          "9, 8, 6, 5, 2, 1",
          "1, 2, 5, 6, 8, 9",
          "2, 6, 9, 1, 5, 8"
        ],
        "answers": [
          "1, 2, 5, 6, 8, 9"
        ],
        "feedback": "Beim Zusammenführen wird jeweils das kleinste nächste Element gewählt.",
        "points": 1
      },
      {
        "id": "case-depth14-merge-list-2",
        "type": "number",
        "prompt": "Welches Element wird im beschriebenen Merge-Schritt als viertes ausgegeben?",
        "answers": [
          "6"
        ],
        "feedback": "Die ersten vier Elemente sind 1, 2, 5 und 6.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein vereinfachter Bibliotheksalgorithmus soll zwei bereits sortierte Teilfolgen zusammenführen. Jeweils die kleinsten noch nicht übernommenen Elemente stehen am Anfang ihrer Folge.",
    "evidence": [
      "Linke Teilfolge: 2, 6, 9.",
      "Rechte Teilfolge: 1, 5, 8."
    ]
  },
  {
    "id": "test-depth14-merge-list",
    "subject": 193,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Merge-Schritt nachvollziehen und Sortierinvarianten und Laufzeit unterscheiden",
    "objectives": [
      "Merge-Schritt nachvollziehen",
      "Sortierinvarianten und Laufzeit unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-merge-list-1",
        "type": "choice",
        "prompt": "Welche Voraussetzung benötigt der einfache lineare Merge-Schritt?",
        "options": [
          "Beide Eingabefolgen sind bereits sortiert.",
          "Die Eingabefolgen besitzen dieselbe Länge.",
          "Alle Elemente sind paarweise verschieden."
        ],
        "answers": [
          "Beide Eingabefolgen sind bereits sortiert."
        ],
        "feedback": "Mit sortierten Folgen genügt die Prüfung der jeweils nächsten Elemente.",
        "points": 1
      },
      {
        "id": "test-depth14-merge-list-2",
        "type": "choice",
        "prompt": "Welche asymptotische Laufzeit hat gewöhnliches Mergesort für n Elemente?",
        "options": [
          "O(1)",
          "O(2^n)",
          "O(n log n)"
        ],
        "answers": [
          "O(n log n)"
        ],
        "feedback": "Logarithmisch viele Teilungsebenen mit linearer Zusammenführungsarbeit ergeben n log n.",
        "points": 1
      },
      {
        "id": "test-depth14-merge-list-3",
        "type": "choice",
        "prompt": "Wie bleibt Mergesort bei gleichen Schlüsseln stabil?",
        "options": [
          "Bei jeder Gleichheit wird die gesamte Folge umgedreht.",
          "Bei Gleichheit wird zuerst das frühere Element aus der linken Teilfolge übernommen.",
          "Gleiche Schlüssel werden vollständig gelöscht."
        ],
        "answers": [
          "Bei Gleichheit wird zuerst das frühere Element aus der linken Teilfolge übernommen."
        ],
        "feedback": "Stabilität erhält die relative Reihenfolge gleichwertiger Elemente.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-uncertainty-bars",
    "subject": 194,
    "kind": "case",
    "version": 1,
    "title": "Zwei Schätzungen im Vereinsbericht",
    "objectives": [
      "Punktschätzung und Unsicherheit lesen",
      "Grenzen visueller Inferenz erkennen"
    ],
    "questions": [
      {
        "id": "case-depth14-uncertainty-bars-1",
        "type": "number",
        "prompt": "Wie groß ist die Differenz der Punktschätzungen B minus A?",
        "answers": [
          "2"
        ],
        "feedback": "14−12=2; das ist eine Differenz der Schätzwerte.",
        "points": 1
      },
      {
        "id": "case-depth14-uncertainty-bars-2",
        "type": "choice",
        "prompt": "Was lässt sich allein aus der Überlappung der beiden Intervalle ableiten?",
        "options": [
          "Sie überlappen; ein konkreter Signifikanztest benötigt weitere Angaben.",
          "Die Gruppenwerte sind sicher exakt gleich.",
          "Ein Unterschied ist grundsätzlich unmöglich."
        ],
        "answers": [
          "Sie überlappen; ein konkreter Signifikanztest benötigt weitere Angaben."
        ],
        "feedback": "Für eine statistische Prüfung der Differenz sind Methode, Abhängigkeit und Standardfehler relevant.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Bericht zeigt zwei Punktschätzungen mit 95-%-Konfidenzintervallen. Die Grafik soll verständlich sein, ohne aus der bloßen Überlappung einen Signifikanztest abzuleiten.",
    "evidence": [
      "Gruppe A: Schätzung 12; Intervall 9–15.",
      "Gruppe B: Schätzung 14; Intervall 11–17."
    ]
  },
  {
    "id": "test-depth14-uncertainty-bars",
    "subject": 194,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Punktschätzung und Unsicherheit lesen und Grenzen visueller Inferenz erkennen",
    "objectives": [
      "Punktschätzung und Unsicherheit lesen",
      "Grenzen visueller Inferenz erkennen"
    ],
    "questions": [
      {
        "id": "test-depth14-uncertainty-bars-1",
        "type": "choice",
        "prompt": "Welche Darstellungsform unterstützt den genauen Vergleich numerischer Werte oft besonders gut?",
        "options": [
          "Ausschließlich zufällige Flächenformen",
          "Dekorative Symbole ohne Skala",
          "Positionen auf einer gemeinsamen Skala"
        ],
        "answers": [
          "Positionen auf einer gemeinsamen Skala"
        ],
        "feedback": "Positionskodierungen auf gemeinsamer Skala ermöglichen vergleichsweise präzise Vergleiche.",
        "points": 1
      },
      {
        "id": "test-depth14-uncertainty-bars-2",
        "type": "choice",
        "prompt": "Was muss bei einem Konfidenzintervall in einer Grafik erläutert werden?",
        "options": [
          "Dass die Intervallgrenzen immer absolute Gewissheiten sind.",
          "Intervallart, Konfidenzniveau und relevante Methode.",
          "Nur die gewählte Schriftfarbe."
        ],
        "answers": [
          "Intervallart, Konfidenzniveau und relevante Methode."
        ],
        "feedback": "Fehlerbalken können verschiedene statistische Bedeutungen besitzen.",
        "points": 1
      },
      {
        "id": "test-depth14-uncertainty-bars-3",
        "type": "choice",
        "prompt": "Wann kann eine abgeschnittene Balkenachse eine irreführende Wirkung haben?",
        "options": [
          "Wenn Balkenlängen dadurch relative Unterschiede übertreiben.",
          "Wenn die Achse korrekt mit null beginnt.",
          "Wenn die Legende lesbar ist."
        ],
        "answers": [
          "Wenn Balkenlängen dadurch relative Unterschiede übertreiben."
        ],
        "feedback": "Balken kodieren Werte über Länge; eine veränderte Basis beeinflusst deren visuelle Relation.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-authority-catalog",
    "subject": 203,
    "kind": "case",
    "version": 1,
    "title": "Zwei gleichnamige Autoren",
    "objectives": [
      "Normdaten zur Identifikation einsetzen",
      "Identität von Namensähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "case-depth14-authority-catalog-1",
        "type": "choice",
        "prompt": "Welche Information hilft am zuverlässigsten bei der eindeutigen Zuordnung?",
        "options": [
          "Die Farbe des Buchumschlags",
          "Nur die Anzahl der Buchstaben des Namens",
          "Der dokumentierte eindeutige Normdatenidentifikator"
        ],
        "answers": [
          "Der dokumentierte eindeutige Normdatenidentifikator"
        ],
        "feedback": "Ein Identifikator verweist auf einen bestimmten Normdatensatz.",
        "points": 1
      },
      {
        "id": "case-depth14-authority-catalog-2",
        "type": "choice",
        "prompt": "Wie gehst du mit einer Publikation um, deren Zuordnung nicht ausreichend belegt ist?",
        "options": [
          "Den Normdatensatz der anderen Person löschen.",
          "Unsicherheit kennzeichnen und weitere Quellen prüfen.",
          "Sie automatisch beiden Personen eindeutig zuschreiben."
        ],
        "answers": [
          "Unsicherheit kennzeichnen und weitere Quellen prüfen."
        ],
        "feedback": "Unbelegte Zusammenführungen können Fehlzuordnungen in den gesamten Katalog übertragen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Bibliothekskatalog enthält zwei Personen mit identischem Namen. Die vorhandenen Publikationen sollen eindeutig der jeweiligen Person zugeordnet werden, ohne allein nach dem Namen zu entscheiden.",
    "evidence": [
      "Person A publiziert zur Musikgeschichte; Person B zur Pflanzenökologie.",
      "Für beide existieren getrennte dokumentierte Normdatensätze."
    ]
  },
  {
    "id": "test-depth14-authority-catalog",
    "subject": 203,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Normdaten zur Identifikation einsetzen und Identität von Namensähnlichkeit unterscheiden",
    "objectives": [
      "Normdaten zur Identifikation einsetzen",
      "Identität von Namensähnlichkeit unterscheiden"
    ],
    "questions": [
      {
        "id": "test-depth14-authority-catalog-1",
        "type": "choice",
        "prompt": "Wozu dienen Normdaten in einem Bibliothekskatalog?",
        "options": [
          "Sie machen Entitäten und Namensvarianten konsistent identifizierbar.",
          "Sie ersetzen sämtliche bibliografischen Angaben.",
          "Sie garantieren, dass keine zwei Personen gleich heißen."
        ],
        "answers": [
          "Sie machen Entitäten und Namensvarianten konsistent identifizierbar."
        ],
        "feedback": "Normdaten unterstützen Verknüpfung und eindeutige Referenzierung.",
        "points": 1
      },
      {
        "id": "test-depth14-authority-catalog-2",
        "type": "choice",
        "prompt": "Warum können verschiedene Schreibweisen zu demselben Personendatensatz gehören?",
        "options": [
          "Alle verschiedenen Namen bezeichnen automatisch dieselbe Person.",
          "Ein Name ist immer eine unveränderliche eindeutige Kennung.",
          "Namen können Varianten, Transliterationen und frühere Formen besitzen."
        ],
        "answers": [
          "Namen können Varianten, Transliterationen und frühere Formen besitzen."
        ],
        "feedback": "Varianten müssen durch nachvollziehbare Informationen derselben Entität zugeordnet werden.",
        "points": 1
      },
      {
        "id": "test-depth14-authority-catalog-3",
        "type": "choice",
        "prompt": "Was ist der Unterschied zwischen einem bibliografischen Datensatz und einem Personennormdatensatz?",
        "options": [
          "Ein Normdatensatz darf nie mit Publikationen verknüpft werden.",
          "Der erste beschreibt eine Publikation, der zweite eine identifizierte Person.",
          "Beide beschreiben grundsätzlich nur Regalnummern."
        ],
        "answers": [
          "Der erste beschreibt eine Publikation, der zweite eine identifizierte Person."
        ],
        "feedback": "Unterschiedliche Entitätstypen erfüllen unterschiedliche Katalogfunktionen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-exhibit-object",
    "subject": 204,
    "kind": "case",
    "version": 1,
    "title": "Das lückenhafte Objektetikett",
    "objectives": [
      "Provenienz von Vermutung unterscheiden",
      "Unsicherheit verständlich kommunizieren"
    ],
    "questions": [
      {
        "id": "case-depth14-exhibit-object-1",
        "type": "choice",
        "prompt": "Welche Formulierung ist auf dem Etikett fachlich vertretbar?",
        "options": [
          "Seit 1920 dokumentiert; frühere Herkunft unbekannt.",
          "Die gesamte Objektgeschichte ist lückenlos belegt.",
          "Das Objekt wurde sicher 1920 hergestellt."
        ],
        "answers": [
          "Seit 1920 dokumentiert; frühere Herkunft unbekannt."
        ],
        "feedback": "Der Inventareintrag belegt einen Erwerb, nicht Herstellungsdatum oder frühere Geschichte.",
        "points": 1
      },
      {
        "id": "case-depth14-exhibit-object-2",
        "type": "choice",
        "prompt": "Welche zusätzliche Recherche könnte die Provenienzlücke gezielt verkleinern?",
        "options": [
          "Eine passende Herkunftsgeschichte erfinden.",
          "Die Lücke aus der Dokumentation entfernen.",
          "Zeitgenössische Kaufunterlagen und frühere Sammlungsinventare prüfen."
        ],
        "answers": [
          "Zeitgenössische Kaufunterlagen und frühere Sammlungsinventare prüfen."
        ],
        "feedback": "Weitere belastbare Dokumente können frühere Stationen belegen oder Unsicherheit reduzieren.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktives Museum bereitet ein Etikett für eine historische Schale vor. Ein alter Inventareintrag dokumentiert einen Erwerb, enthält aber keine Angaben zur Zeit davor.",
    "evidence": [
      "Inventareintrag von 1920: Erwerb aus einer Privatsammlung.",
      "Herkunft vor 1920 und Herstellungsort nicht dokumentiert."
    ]
  },
  {
    "id": "test-depth14-exhibit-object",
    "subject": 204,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Provenienz von Vermutung unterscheiden und Unsicherheit verständlich kommunizieren",
    "objectives": [
      "Provenienz von Vermutung unterscheiden",
      "Unsicherheit verständlich kommunizieren"
    ],
    "questions": [
      {
        "id": "test-depth14-exhibit-object-1",
        "type": "choice",
        "prompt": "Was bedeutet Provenienz eines Museumsobjekts?",
        "options": [
          "Nur sein heutiger Versicherungswert.",
          "Seine dokumentierte Herkunfts- und Besitzgeschichte.",
          "Ausschließlich seine aktuelle Ausstellungsbeleuchtung."
        ],
        "answers": [
          "Seine dokumentierte Herkunfts- und Besitzgeschichte."
        ],
        "feedback": "Provenienz umfasst nachvollziehbare Stationen der Objektgeschichte.",
        "points": 1
      },
      {
        "id": "test-depth14-exhibit-object-2",
        "type": "choice",
        "prompt": "Welche Funktion erfüllt eine gute Objektbeschriftung?",
        "options": [
          "Sie verbindet beobachtbare Eigenschaften, belegte Informationen und verständlichen Kontext.",
          "Sie ersetzt die wissenschaftliche Dokumentation vollständig.",
          "Sie stellt jede Hypothese als gesicherte Tatsache dar."
        ],
        "answers": [
          "Sie verbindet beobachtbare Eigenschaften, belegte Informationen und verständlichen Kontext."
        ],
        "feedback": "Eine Beschriftung soll verständlich und zugleich evidenzbewusst sein.",
        "points": 1
      },
      {
        "id": "test-depth14-exhibit-object-3",
        "type": "choice",
        "prompt": "Warum sollten Objektbeschreibung und Interpretation unterscheidbar bleiben?",
        "options": [
          "Interpretationen sind grundsätzlich verboten.",
          "Beobachtungen benötigen keine Dokumentation.",
          "Besucher können Belege und Schlussfolgerungen nachvollziehen."
        ],
        "answers": [
          "Besucher können Belege und Schlussfolgerungen nachvollziehen."
        ],
        "feedback": "Transparenz erleichtert kritische Einordnung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-coset-cards",
    "subject": 207,
    "kind": "case",
    "version": 1,
    "title": "Die Restklassenkartei",
    "objectives": [
      "Nebenklassen bilden",
      "Lagrange-Satz anwenden"
    ],
    "questions": [
      {
        "id": "case-depth14-coset-cards-1",
        "type": "choice",
        "prompt": "Welche Elemente enthält die Nebenklasse 2+H?",
        "options": [
          "2 und 3",
          "2 und 5",
          "0 und 2"
        ],
        "answers": [
          "2 und 5"
        ],
        "feedback": "2+0=2 und 2+3=5 modulo 6.",
        "points": 1
      },
      {
        "id": "case-depth14-coset-cards-2",
        "type": "number",
        "prompt": "Wie viele Nebenklassen besitzt H in dieser Gruppe?",
        "answers": [
          "3"
        ],
        "feedback": "Die Gruppenordnung 6 geteilt durch die Untergruppenordnung 2 ergibt 3.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine mathematische Kartei enthält die sechs Elemente der additiven Gruppe Z modulo 6. Die Untergruppe H besteht aus den Elementen 0 und 3; die Kartei soll in linke Nebenklassen aufgeteilt werden.",
    "evidence": [
      "G={0,1,2,3,4,5} mit Addition modulo 6.",
      "H={0,3}."
    ]
  },
  {
    "id": "test-depth14-coset-cards",
    "subject": 207,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Nebenklassen bilden und Lagrange-Satz anwenden",
    "objectives": [
      "Nebenklassen bilden",
      "Lagrange-Satz anwenden"
    ],
    "questions": [
      {
        "id": "test-depth14-coset-cards-1",
        "type": "number",
        "prompt": "Wie groß ist der Index einer Untergruppe der Ordnung 5 in einer Gruppe der Ordnung 30?",
        "answers": [
          "6"
        ],
        "feedback": "30/5=6.",
        "points": 1
      },
      {
        "id": "test-depth14-coset-cards-2",
        "type": "choice",
        "prompt": "Was gilt für zwei linke Nebenklassen derselben Untergruppe?",
        "options": [
          "Sie sind gleich oder disjunkt.",
          "Sie überlappen stets teilweise.",
          "Sie enthalten zwingend das neutrale Element."
        ],
        "answers": [
          "Sie sind gleich oder disjunkt."
        ],
        "feedback": "Nebenklassen bilden eine Partition der Gruppe.",
        "points": 1
      },
      {
        "id": "test-depth14-coset-cards-3",
        "type": "choice",
        "prompt": "Welche Schlussfolgerung erlaubt der Lagrange-Satz über eine Gruppe der Ordnung 14?",
        "options": [
          "Sie besitzt zwingend eine Untergruppe jeder beliebigen Ordnung.",
          "Jede Teilmenge mit sieben Elementen ist eine Untergruppe.",
          "Sie kann keine Untergruppe der Ordnung 3 besitzen."
        ],
        "answers": [
          "Sie kann keine Untergruppe der Ordnung 3 besitzen."
        ],
        "feedback": "Die Ordnung einer Untergruppe muss die Gruppenordnung teilen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-catchment-map",
    "subject": 209,
    "kind": "case",
    "version": 1,
    "title": "Die vereinfachte Abflusskarte",
    "objectives": [
      "Wasserscheiden und Einzugsgebiete zuordnen",
      "Grenzen der Oberflächentopografie erklären"
    ],
    "questions": [
      {
        "id": "case-depth14-catchment-map-1",
        "type": "choice",
        "prompt": "Welcher Geländebereich trennt in diesem Modell die beiden oberirdischen Abflussrichtungen?",
        "options": [
          "Die tiefste Stelle eines Tals",
          "Der Höhenrücken",
          "Das Bett eines der Nebenbäche"
        ],
        "answers": [
          "Der Höhenrücken"
        ],
        "feedback": "Der Rücken bildet die topografische Wasserscheide.",
        "points": 1
      },
      {
        "id": "case-depth14-catchment-map-2",
        "type": "choice",
        "prompt": "Welche Flächen tragen zum topografischen Einzugsgebiet des Pegels in Tal A bei?",
        "options": [
          "Die zum Pegel entwässernden Teileinzugsgebiete beider Bäche.",
          "Alle Flächen im gegenüberliegenden Tal.",
          "Nur die Wasseroberfläche am Pegel."
        ],
        "answers": [
          "Die zum Pegel entwässernden Teileinzugsgebiete beider Bäche."
        ],
        "feedback": "Ein Einzugsgebiet umfasst die zum betrachteten Auslass entwässernden Landflächen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Ein fiktiver Landschaftsquerschnitt zeigt zwei Täler, getrennt durch einen Höhenrücken. In einem Tal vereinigen sich zwei Bäche vor einem Pegel; unterirdische Fließwege werden nicht dargestellt.",
    "evidence": [
      "Tal A und B liegen auf unterschiedlichen Seiten des Höhenrückens.",
      "Zwei Nebenbäche im Tal A vereinigen sich vor dem Pegel."
    ]
  },
  {
    "id": "test-depth14-catchment-map",
    "subject": 209,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Wasserscheiden und Einzugsgebiete zuordnen und Grenzen der Oberflächentopografie erklären",
    "objectives": [
      "Wasserscheiden und Einzugsgebiete zuordnen",
      "Grenzen der Oberflächentopografie erklären"
    ],
    "questions": [
      {
        "id": "test-depth14-catchment-map-1",
        "type": "choice",
        "prompt": "Welche Information fehlt für die zuverlässige Abgrenzung unterirdischer Fließwege?",
        "options": [
          "Die Schriftgröße auf der Karte.",
          "Nur die Farbe der Gewässerlinien.",
          "Geologische und hydraulische Eigenschaften des Untergrunds."
        ],
        "answers": [
          "Geologische und hydraulische Eigenschaften des Untergrunds."
        ],
        "feedback": "Grundwasserbewegung kann von oberirdischer Topografie abweichen.",
        "points": 1
      },
      {
        "id": "test-depth14-catchment-map-2",
        "type": "choice",
        "prompt": "Was kann die Abflussmenge gleichermaßen großer Einzugsgebiete unterscheiden?",
        "options": [
          "Ausschließlich die Bezeichnung des Pegels.",
          "Niederschlag, Speicherung und Verdunstung.",
          "Nur die gewählte Kartensprache."
        ],
        "answers": [
          "Niederschlag, Speicherung und Verdunstung."
        ],
        "feedback": "Die Wasserbilanz hängt von mehreren hydrologischen Größen ab.",
        "points": 1
      },
      {
        "id": "test-depth14-catchment-map-3",
        "type": "choice",
        "prompt": "Was unterscheidet Abtragung von Ablagerung?",
        "options": [
          "Abtragung entfernt Material, Ablagerung lagert es an einem Ort ab.",
          "Beide Begriffe meinen grundsätzlich nur chemische Lösung.",
          "Ablagerung ist immer schneller als Abtragung."
        ],
        "answers": [
          "Abtragung entfernt Material, Ablagerung lagert es an einem Ort ab."
        ],
        "feedback": "Die Prozesse beschreiben verschiedene Phasen des Materialtransports.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-point-polygons",
    "subject": 215,
    "kind": "case",
    "version": 1,
    "title": "Die Stadtteilbibliotheken",
    "objectives": [
      "Räumliche Prädikate auswählen",
      "Mehrfachtreffer und Grenzfälle behandeln"
    ],
    "questions": [
      {
        "id": "case-depth14-point-polygons-1",
        "type": "choice",
        "prompt": "Was ist für die Zuordnung des Grenzpunkts vorab festzulegen?",
        "options": [
          "Die alphabetische Reihenfolge der Standortnamen.",
          "Die Farbe des Symbols als einziger Zuordnungsmaßstab.",
          "Ein geeignetes räumliches Prädikat und eine dokumentierte Grenzregel."
        ],
        "answers": [
          "Ein geeignetes räumliches Prädikat und eine dokumentierte Grenzregel."
        ],
        "feedback": "Unterschiedliche Prädikate behandeln Grenzlagen unterschiedlich.",
        "points": 1
      },
      {
        "id": "case-depth14-point-polygons-2",
        "type": "choice",
        "prompt": "Wie vermeidest du Doppelzählungen des Punkts in der Überlappungsfläche?",
        "options": [
          "Alle Punkte in der Stadt grundsätzlich löschen.",
          "Eine transparente eindeutige Zuordnungsregel vor der Aggregation anwenden.",
          "Den Punkt automatisch in jeder Fläche voll zählen."
        ],
        "answers": [
          "Eine transparente eindeutige Zuordnungsregel vor der Aggregation anwenden."
        ],
        "feedback": "Die Aggregation muss Mehrfachtreffer bewusst behandeln.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine fiktive GIS-Auswertung verbindet Bibliotheksstandorte als Punkte mit Stadtteilflächen. Ein Punkt liegt genau auf einer gemeinsamen Grenze, ein anderer liegt in einer Überlappungsfläche.",
    "evidence": [
      "Punktdaten und Polygonflächen besitzen dieselbe Koordinatenreferenz.",
      "Eine eindeutige Zuordnung ist für die geplante Gesamtzählung erforderlich."
    ]
  },
  {
    "id": "test-depth14-point-polygons",
    "subject": 215,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Räumliche Prädikate auswählen und Mehrfachtreffer und Grenzfälle behandeln",
    "objectives": [
      "Räumliche Prädikate auswählen",
      "Mehrfachtreffer und Grenzfälle behandeln"
    ],
    "questions": [
      {
        "id": "test-depth14-point-polygons-1",
        "type": "choice",
        "prompt": "Was verbindet ein Spatial Join?",
        "options": [
          "Attribute anhand einer räumlichen Beziehung zwischen Geometrien.",
          "Dateien ausschließlich anhand ihres Erstellungsdatums.",
          "Nur Datensätze mit identischer Zeilennummer."
        ],
        "answers": [
          "Attribute anhand einer räumlichen Beziehung zwischen Geometrien."
        ],
        "feedback": "Geometrische Prädikate ersetzen oder ergänzen den klassischen Tabellenschlüssel.",
        "points": 1
      },
      {
        "id": "test-depth14-point-polygons-2",
        "type": "choice",
        "prompt": "Warum müssen Koordinatenreferenzsysteme vor einer räumlichen Analyse geprüft werden?",
        "options": [
          "Alle Koordinatenwerte sind automatisch Meter.",
          "Koordinatensysteme sind ausschließlich visuelle Farben.",
          "Koordinaten benötigen eine gemeinsame räumliche Interpretation."
        ],
        "answers": [
          "Koordinaten benötigen eine gemeinsame räumliche Interpretation."
        ],
        "feedback": "Unterschiedliche Referenzsysteme können gleiche Zahlen räumlich unterschiedlich interpretieren.",
        "points": 1
      },
      {
        "id": "test-depth14-point-polygons-3",
        "type": "choice",
        "prompt": "Wie unterscheidet sich Raster- von Vektordarstellung?",
        "options": [
          "Raster kennt grundsätzlich keine räumliche Lage.",
          "Raster speichert Zellwerte, Vektor geometrische Objekte.",
          "Vektor besteht immer nur aus Tonaufnahmen."
        ],
        "answers": [
          "Raster speichert Zellwerte, Vektor geometrische Objekte."
        ],
        "feedback": "Die Repräsentationen besitzen unterschiedliche geometrische Strukturen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-cadence-phrases",
    "subject": 218,
    "kind": "case",
    "version": 1,
    "title": "Der zweiteilige musikalische Entwurf",
    "objectives": [
      "Halbschluss und Tonikaauflösung erkennen",
      "Harmonie im Phrasenkontext interpretieren"
    ],
    "questions": [
      {
        "id": "case-depth14-cadence-phrases-1",
        "type": "choice",
        "prompt": "Wie bezeichnet die klassische Harmonielehre den Abschluss der ersten Phrase auf V?",
        "options": [
          "Halbschluss",
          "Authentischer Ganzschluss auf I",
          "Zwingend eine Modulation"
        ],
        "answers": [
          "Halbschluss"
        ],
        "feedback": "Ein Halbschluss endet auf der Dominante und kann Fortsetzung erwarten lassen.",
        "points": 1
      },
      {
        "id": "case-depth14-cadence-phrases-2",
        "type": "choice",
        "prompt": "Welche Schlusswirkung ist für die zweite Phrase im beschriebenen Kontext naheliegend?",
        "options": [
          "Ein vollständiger Verlust jeder Tonart.",
          "Eine notwendige Verdopplung des Tempos.",
          "Eine stärkere tonikale Auflösung."
        ],
        "answers": [
          "Eine stärkere tonikale Auflösung."
        ],
        "feedback": "Die Dominante-Tonika-Wendung kann die Phrase auf dem tonalen Zentrum abschließen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine kurze fiktive Melodie steht in C-Dur. Die erste Phrase endet auf G-Dur, die zweite auf einer G-Dur–C-Dur-Wendung. Rhythmus und melodische Gestaltung lassen beide Phrasen als Abschlüsse erkennen.",
    "evidence": [
      "Erste Phrase: Abschluss auf der Dominante V.",
      "Zweite Phrase: Schlusswendung V–I."
    ]
  },
  {
    "id": "test-depth14-cadence-phrases",
    "subject": 218,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Halbschluss und Tonikaauflösung erkennen und Harmonie im Phrasenkontext interpretieren",
    "objectives": [
      "Halbschluss und Tonikaauflösung erkennen",
      "Harmonie im Phrasenkontext interpretieren"
    ],
    "questions": [
      {
        "id": "test-depth14-cadence-phrases-1",
        "type": "choice",
        "prompt": "Welche harmonische Funktion erfüllt in C-Dur der G-Dur-Dreiklang gewöhnlich?",
        "options": [
          "Subdominante IV",
          "Dominante V",
          "Tonika I"
        ],
        "answers": [
          "Dominante V"
        ],
        "feedback": "G ist die fünfte Stufe von C-Dur.",
        "points": 1
      },
      {
        "id": "test-depth14-cadence-phrases-2",
        "type": "choice",
        "prompt": "Warum ist nicht jede V–I-Wendung automatisch ein Phrasenschluss?",
        "options": [
          "Rhythmus, Melodie und formaler Kontext beeinflussen die Schlusswirkung.",
          "Akkorde besitzen niemals eine harmonische Funktion.",
          "V und I dürfen in derselben Phrase nicht vorkommen."
        ],
        "answers": [
          "Rhythmus, Melodie und formaler Kontext beeinflussen die Schlusswirkung."
        ],
        "feedback": "Die Kadenzwirkung hängt von ihrer musikalischen Platzierung ab.",
        "points": 1
      },
      {
        "id": "test-depth14-cadence-phrases-3",
        "type": "choice",
        "prompt": "Was beschreibt eine motivische Transformation?",
        "options": [
          "Die vollständige Entfernung sämtlicher Rhythmen.",
          "Nur die Umbenennung der Tonart im Titel.",
          "Eine erkennbare Abwandlung eines musikalischen Ausgangsmotivs."
        ],
        "answers": [
          "Eine erkennbare Abwandlung eines musikalischen Ausgangsmotivs."
        ],
        "feedback": "Motive können etwa durch Sequenz, Variation oder rhythmische Veränderung weiterentwickelt werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-process-signals",
    "subject": 221,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Werkstattkennzahl",
    "objectives": [
      "Eingriffs- und Spezifikationsgrenzen trennen",
      "Prozessfähigkeit nicht mit Stabilität verwechseln"
    ],
    "questions": [
      {
        "id": "case-depth14-process-signals-1",
        "type": "choice",
        "prompt": "Wie ist der beobachtete Wert 12 Minuten bezüglich der angegebenen Grenzen einzuordnen?",
        "options": [
          "Innerhalb der Kundenspezifikation.",
          "Unter der oberen Eingriffsgrenze, aber außerhalb der Kundenspezifikation.",
          "Oberhalb beider Grenzen."
        ],
        "answers": [
          "Unter der oberen Eingriffsgrenze, aber außerhalb der Kundenspezifikation."
        ],
        "feedback": "12 ist kleiner als 14, überschreitet jedoch die geforderten 11 Minuten.",
        "points": 1
      },
      {
        "id": "case-depth14-process-signals-2",
        "type": "choice",
        "prompt": "Was zeigt der Fall über statistische Stabilität?",
        "options": [
          "Sie allein garantiert keine Einhaltung der Spezifikation.",
          "Sie garantiert automatisch alle Kundenanforderungen.",
          "Sie schließt jede Schwankung aus."
        ],
        "answers": [
          "Sie allein garantiert keine Einhaltung der Spezifikation."
        ],
        "feedback": "Ein stabiler Prozess kann ungünstige Lage oder Streuung besitzen.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine Werkstatt betrachtet eine statistisch stabile Bearbeitungsdauer. Die Prozesswerte schwanken um eine Mittellinie, während der Kunde unabhängig davon eine maximale Bearbeitungsdauer verlangt.",
    "evidence": [
      "Mittellinie 10 Minuten; obere statistische Eingriffsgrenze 14 Minuten.",
      "Kundenspezifikation: höchstens 11 Minuten; ein beobachteter Wert beträgt 12 Minuten."
    ]
  },
  {
    "id": "test-depth14-process-signals",
    "subject": 221,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Eingriffs- und Spezifikationsgrenzen trennen und Prozessfähigkeit nicht mit Stabilität verwechseln",
    "objectives": [
      "Eingriffs- und Spezifikationsgrenzen trennen",
      "Prozessfähigkeit nicht mit Stabilität verwechseln"
    ],
    "questions": [
      {
        "id": "test-depth14-process-signals-1",
        "type": "choice",
        "prompt": "Welche Reihenfolge ist bei einer Regelkarte wesentlich?",
        "options": [
          "Die alphabetische Reihenfolge der Produktnamen.",
          "Eine Sortierung aller Werte von groß nach klein.",
          "Die tatsächliche zeitliche Messreihenfolge."
        ],
        "answers": [
          "Die tatsächliche zeitliche Messreihenfolge."
        ],
        "feedback": "Zeitliche Muster gehen durch Umsortierung verloren.",
        "points": 1
      },
      {
        "id": "test-depth14-process-signals-2",
        "type": "choice",
        "prompt": "Was folgt im PDCA-Zyklus nach der Durchführung eines geplanten Verbesserungsversuchs?",
        "options": [
          "Die Maßnahme unabhängig vom Ergebnis unbegrenzt wiederholen.",
          "Ergebnisse prüfen und mit dem Ziel vergleichen.",
          "Sämtliche Daten verwerfen."
        ],
        "answers": [
          "Ergebnisse prüfen und mit dem Ziel vergleichen."
        ],
        "feedback": "Check wertet die beobachteten Ergebnisse aus; Act leitet Konsequenzen ab.",
        "points": 1
      },
      {
        "id": "test-depth14-process-signals-3",
        "type": "choice",
        "prompt": "Welchen Zweck erfüllt ein Pareto-Diagramm von Fehlerkategorien?",
        "options": [
          "Häufige Fehlerkategorien und kumulierte Anteile sichtbar machen.",
          "Für jede Kategorie eine Ursache garantieren.",
          "Alle Kategorien mit gleicher Häufigkeit darstellen."
        ],
        "answers": [
          "Häufige Fehlerkategorien und kumulierte Anteile sichtbar machen."
        ],
        "feedback": "Die Darstellung unterstützt Priorisierung, ersetzt jedoch keine Ursachenanalyse.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-depth14-language-evidence",
    "subject": 222,
    "kind": "case",
    "version": 1,
    "title": "Die differenzierte Sprachdiagnostik",
    "objectives": [
      "Reliabilität und Validität unterscheiden",
      "Bewertungskriterien gezielt verbessern"
    ],
    "questions": [
      {
        "id": "case-depth14-language-evidence-1",
        "type": "choice",
        "prompt": "Welche Schlussfolgerung ist aus der konsistenten Worterkennung allein vertretbar?",
        "options": [
          "Sie beweist sämtliche Sprachkompetenzen vollständig.",
          "Sie schließt weitere Lernziele aus.",
          "Sie stützt die Zuverlässigkeit dieser Messung, nicht automatisch jede Aussage zur Sprechfähigkeit."
        ],
        "answers": [
          "Sie stützt die Zuverlässigkeit dieser Messung, nicht automatisch jede Aussage zur Sprechfähigkeit."
        ],
        "feedback": "Reliabilität einer Messung belegt nicht automatisch die Validität weiterreichender Interpretationen.",
        "points": 1
      },
      {
        "id": "case-depth14-language-evidence-2",
        "type": "choice",
        "prompt": "Welche Maßnahme adressiert die Abweichung zwischen den mündlichen Bewertungen unmittelbar?",
        "options": [
          "Die Bewertungen ohne Prüfung zufällig verändern.",
          "Gemeinsame Kriterien und kalibrierte Beispielbewertungen.",
          "Die Gesprächsaufgaben vollständig durch Worterkennung ersetzen."
        ],
        "answers": [
          "Gemeinsame Kriterien und kalibrierte Beispielbewertungen."
        ],
        "feedback": "Nachvollziehbare Kriterien und Kalibrierung können Übereinstimmung verbessern.",
        "points": 1
      }
    ],
    "status": "draft",
    "context": "Eine fiktive Sprachschule vergleicht Ergebnisse eines schriftlichen Worterkennungstests mit zwei mündlichen Gesprächsaufgaben. Beide Verfahren sollen ihrem jeweiligen Zweck entsprechend interpretiert werden.",
    "evidence": [
      "Der Worterkennungstest liefert unter vergleichbaren Bedingungen konsistente Ergebnisse.",
      "Die mündlichen Bewertungen unterscheiden sich deutlich zwischen zwei Beurteilenden."
    ]
  },
  {
    "id": "test-depth14-language-evidence",
    "subject": 222,
    "kind": "knowledge",
    "version": 1,
    "title": "Wissenstest: Reliabilität und Validität unterscheiden und Bewertungskriterien gezielt verbessern",
    "objectives": [
      "Reliabilität und Validität unterscheiden",
      "Bewertungskriterien gezielt verbessern"
    ],
    "questions": [
      {
        "id": "test-depth14-language-evidence-1",
        "type": "choice",
        "prompt": "Was beschreibt Validität in der pädagogischen Diagnostik?",
        "options": [
          "Die begründete Interpretation und Verwendung eines Testergebnisses.",
          "Die Zahl der Fragen unabhängig vom Lernziel.",
          "Die unveränderliche Gesamtfähigkeit einer Person."
        ],
        "answers": [
          "Die begründete Interpretation und Verwendung eines Testergebnisses."
        ],
        "feedback": "Validität bezieht sich auf beabsichtigte Aussagen und deren Evidenz.",
        "points": 1
      },
      {
        "id": "test-depth14-language-evidence-2",
        "type": "choice",
        "prompt": "Welche Funktion hat eine formative Lernstandsdiagnostik?",
        "options": [
          "Immer eine endgültige Abschlussnote festlegen.",
          "Lerngelegenheiten nach dem Test grundsätzlich ausschließen.",
          "Nächste Lernschritte anhand von Rückmeldung unterstützen."
        ],
        "answers": [
          "Nächste Lernschritte anhand von Rückmeldung unterstützen."
        ],
        "feedback": "Formative Verfahren dienen der weiteren Lernentwicklung.",
        "points": 1
      },
      {
        "id": "test-depth14-language-evidence-3",
        "type": "choice",
        "prompt": "Was unterscheidet kriterienorientierte von normorientierter Bewertung?",
        "options": [
          "Kriterienorientierung verzichtet grundsätzlich auf Lernziele.",
          "Erstere vergleicht mit definierten Kriterien, letztere mit einer Bezugsgruppe.",
          "Beide vergleichen ausschließlich mit Zufallswerten."
        ],
        "answers": [
          "Erstere vergleicht mit definierten Kriterien, letztere mit einer Bezugsgruppe."
        ],
        "feedback": "Der Bezugsmaßstab bestimmt die Art der Interpretation.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-phonetic-voice",
    "subject": 105,
    "kind": "case",
    "version": 1,
    "title": "Das Phonetik-Transkript",
    "context": "Ein fiktives Transkript vergleicht die deutschen Lautpaare [s] und [z] sowie [f] und [v]. In beiden Paaren bleibt der Artikulationsort gleich, die Stimmlippenschwingung unterscheidet sich.",
    "evidence": [
      "[s] und [z]: alveolar",
      "[f] und [v]: labiodental",
      "[z] und [v]: stimmhaft"
    ],
    "objectives": [
      "Stimmhaftigkeit von Artikulationsort und -art trennen."
    ],
    "questions": [
      {
        "id": "case-spec20-phonetic-voice-1",
        "type": "choice",
        "prompt": "Welcher Unterschied erklärt im Modell den Gegensatz [f]–[v]?",
        "options": [
          "Stimmhaftigkeit",
          "Silbenzahl",
          "Vokalhöhe"
        ],
        "answers": [
          "Stimmhaftigkeit"
        ],
        "feedback": "[v] ist stimmhaft, [f] stimmlos; beide sind labiodentale Frikative.",
        "points": 1
      },
      {
        "id": "case-spec20-phonetic-voice-2",
        "type": "choice",
        "prompt": "Welcher Laut gehört zur stimmhaften Gruppe?",
        "options": [
          "[s]",
          "[f]",
          "[z]"
        ],
        "answers": [
          "[z]"
        ],
        "feedback": "[z] wird mit Stimmlippenschwingung artikuliert.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-phonetic-voice",
    "subject": 105,
    "kind": "knowledge",
    "version": 1,
    "title": "Phonetik: Lautbeschreibung",
    "objectives": [
      "Artikulationsmerkmale und Silbenstruktur unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-phonetic-voice-1",
        "type": "choice",
        "prompt": "Welches Merkmal beschreibt bei einem Vokal die Lage der Zunge von vorne nach hinten?",
        "options": [
          "Zungenvorder- bzw. -hinterlage",
          "Stimmhaftigkeitswechsel",
          "Silbenkoda"
        ],
        "answers": [
          "Zungenvorder- bzw. -hinterlage"
        ],
        "feedback": "Die horizontale Zungenposition gehört zur Vokalbeschreibung.",
        "points": 1
      },
      {
        "id": "test-spec20-phonetic-voice-2",
        "type": "choice",
        "prompt": "Welcher Bestandteil bildet typischerweise den Kern der Silbe?",
        "options": [
          "Ein Satzzeichen",
          "Ein Vokal oder silbischer Konsonant",
          "Jeder Anlautkonsonant"
        ],
        "answers": [
          "Ein Vokal oder silbischer Konsonant"
        ],
        "feedback": "Der Silbenkern trägt die Silbigkeit.",
        "points": 1
      },
      {
        "id": "test-spec20-phonetic-voice-3",
        "type": "choice",
        "prompt": "Wie nennt man kontextabhängige phonetische Varianten desselben Phonems?",
        "options": [
          "Synonyme",
          "Morpheme",
          "Allophone"
        ],
        "answers": [
          "Allophone"
        ],
        "feedback": "Allophone sind Realisierungsvarianten eines Phonems.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-ocean-density",
    "subject": 108,
    "kind": "case",
    "version": 1,
    "title": "Das Schichtprofil im Modellmeer",
    "context": "Ein Modellprofil zeigt oben 1023 kg/m³ und unten 1027 kg/m³. Beide Zahlen beschreiben Dichten in einem idealisierten statischen Wasserkörper. Wind und Strömung werden zunächst ignoriert.",
    "evidence": [
      "Obere Schicht: 1023 kg/m³",
      "Untere Schicht: 1027 kg/m³",
      "Keine erzwungene Durchmischung im Modell"
    ],
    "objectives": [
      "Dichteschichtung und Auftrieb qualitativ interpretieren."
    ],
    "questions": [
      {
        "id": "case-spec20-ocean-density-1",
        "type": "number",
        "prompt": "Wie groß ist die Dichtedifferenz in kg/m³?",
        "answers": [
          "4"
        ],
        "feedback": "1027 − 1023 = 4 kg/m³.",
        "points": 1
      },
      {
        "id": "case-spec20-ocean-density-2",
        "type": "choice",
        "prompt": "Welche Aussage beschreibt dieses Dichteprofil am besten?",
        "options": [
          "Dichteres Wasser liegt unten; die Schichtung ist statisch stabil.",
          "Das obere Wasser ist dichter.",
          "Dichte spielt bei Schichtung keine Rolle."
        ],
        "answers": [
          "Dichteres Wasser liegt unten; die Schichtung ist statisch stabil."
        ],
        "feedback": "Die dichtere Schicht liegt unter der leichteren.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-ocean-density",
    "subject": 108,
    "kind": "knowledge",
    "version": 1,
    "title": "Ozeanografie: Wasserbewegung und Schichtung",
    "objectives": [
      "Dichte, Auftrieb und Wellenbewegung unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-ocean-density-1",
        "type": "choice",
        "prompt": "Was kann die Dichte von Meerwasser beeinflussen?",
        "options": [
          "Nur die Farbe des Meeres",
          "Temperatur und Salzgehalt",
          "Ausschließlich die Windrichtung"
        ],
        "answers": [
          "Temperatur und Salzgehalt"
        ],
        "feedback": "Die Dichte hängt unter anderem von Temperatur, Salzgehalt und Druck ab.",
        "points": 1
      },
      {
        "id": "test-spec20-ocean-density-2",
        "type": "choice",
        "prompt": "Was bezeichnet küstennaher Auftrieb im Ozean?",
        "options": [
          "Aufstieg von tieferem Wasser in oberflächennahe Bereiche",
          "Eine permanente Umkehr der Erdrotation",
          "Ausschließlich die Verdunstung von Oberflächenwasser"
        ],
        "answers": [
          "Aufstieg von tieferem Wasser in oberflächennahe Bereiche"
        ],
        "feedback": "Auftrieb kann kühleres und nährstoffreiches Tiefenwasser nach oben bringen.",
        "points": 1
      },
      {
        "id": "test-spec20-ocean-density-3",
        "type": "choice",
        "prompt": "Was beschreibt eine idealisierte Welle im tiefen Wasser bei kleinen Amplituden?",
        "options": [
          "Alle Teilchen wandern mit Wellengeschwindigkeit unbegrenzt vorwärts.",
          "Die Teilchen führen näherungsweise orbitale Bewegungen aus.",
          "Die Wasseroberfläche ist überall unbewegt."
        ],
        "answers": [
          "Die Teilchen führen näherungsweise orbitale Bewegungen aus."
        ],
        "feedback": "Im linearen Tiefenwassermodell bewegen sich Wasserteilchen näherungsweise auf Kreisbahnen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-ecology-energy",
    "subject": 109,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Nahrungskette",
    "context": "Ein vereinfachtes Ökosystemmodell nimmt an, dass Produzenten 800 Energieeinheiten bereitstellen und im Mittel 10 % auf die jeweils nächste trophische Ebene übertragen werden. Der Prozentsatz ist eine Annahme, kein Naturgesetz.",
    "evidence": [
      "Produzenten: 800 Einheiten",
      "Übertragungsanteil im Modell: 10 %",
      "Zwei Übergänge bis zum Sekundärkonsumenten"
    ],
    "objectives": [
      "Energieübertragung und Grenzen eines vereinfachten trophischen Modells erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-ecology-energy-1",
        "type": "number",
        "prompt": "Wie viele Energieeinheiten erreichen im Modell die Primärkonsumenten?",
        "answers": [
          "80"
        ],
        "feedback": "800 · 0,1 = 80.",
        "points": 1
      },
      {
        "id": "case-spec20-ecology-energy-2",
        "type": "number",
        "prompt": "Wie viele Einheiten erreichen bei erneut 10 % Übertragung die Sekundärkonsumenten?",
        "answers": [
          "8"
        ],
        "feedback": "80 · 0,1 = 8.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-ecology-energy",
    "subject": 109,
    "kind": "knowledge",
    "version": 1,
    "title": "Ökologie: Nische und Populationswachstum",
    "objectives": [
      "Habitat, Nische und Tragfähigkeit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-ecology-energy-1",
        "type": "choice",
        "prompt": "Was beschreibt die ökologische Nische einer Art?",
        "options": [
          "Nur ihren Fundort",
          "Die Gesamtheit ihrer relevanten Umweltansprüche und Wechselwirkungen",
          "Nur ihre Körpergröße"
        ],
        "answers": [
          "Die Gesamtheit ihrer relevanten Umweltansprüche und Wechselwirkungen"
        ],
        "feedback": "Eine Nische beschreibt Bedingungen, Ressourcen und Beziehungen, nicht bloß den Ort.",
        "points": 1
      },
      {
        "id": "test-spec20-ecology-energy-2",
        "type": "choice",
        "prompt": "Was bedeutet Tragfähigkeit in einem einfachen Populationsmodell?",
        "options": [
          "Maximal langfristig tragbare Populationsgröße unter den Modellbedingungen",
          "Geschwindigkeit jedes einzelnen Tiers",
          "Die maximale Masse eines Organismus"
        ],
        "answers": [
          "Maximal langfristig tragbare Populationsgröße unter den Modellbedingungen"
        ],
        "feedback": "Die Tragfähigkeit hängt von Ressourcen und Bedingungen ab.",
        "points": 1
      },
      {
        "id": "test-spec20-ecology-energy-3",
        "type": "choice",
        "prompt": "Was bedeutet Sukzession in einer Pflanzengemeinschaft?",
        "options": [
          "Vollständige Unveränderlichkeit",
          "Eine zwingend gleichförmige Entwicklung aller Arten",
          "Zeitliche Veränderung der Artengemeinschaft"
        ],
        "answers": [
          "Zeitliche Veränderung der Artengemeinschaft"
        ],
        "feedback": "Sukzession beschreibt Veränderungen der Gemeinschaft im Zeitverlauf.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-materials-composite",
    "subject": 110,
    "kind": "case",
    "version": 1,
    "title": "Der Materialvergleich im Modelllabor",
    "context": "Ein Konstruktionsmodell verlangt geringe Masse und hohe Steifigkeit entlang einer Hauptbelastungsrichtung. Zur Auswahl stehen ein homogenes Material und ein Faserverbund aus Fasern und Matrix. Reale Bauteilfreigaben sind nicht Teil des Szenarios.",
    "evidence": [
      "Fasern bilden die Verstärkung",
      "Matrix verbindet und schützt die Fasern",
      "Eigenschaften können richtungsabhängig sein"
    ],
    "objectives": [
      "Matrix, Verstärkung und Anisotropie erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-materials-composite-1",
        "type": "choice",
        "prompt": "Welche Komponente verbindet im Faserverbund die Fasern?",
        "options": [
          "Matrix",
          "Korngrenze",
          "Luftspalt"
        ],
        "answers": [
          "Matrix"
        ],
        "feedback": "Die Matrix umgibt die Fasern und überträgt Lasten zwischen ihnen.",
        "points": 1
      },
      {
        "id": "case-spec20-materials-composite-2",
        "type": "choice",
        "prompt": "Warum ist die Belastungsrichtung für einen Faserverbund wichtig?",
        "options": [
          "Fasern haben in jeder Richtung zwingend dieselbe Wirkung.",
          "Die wirksamen Eigenschaften können von der Faserausrichtung abhängen.",
          "Die Richtung ändert stets die chemische Elementzahl."
        ],
        "answers": [
          "Die wirksamen Eigenschaften können von der Faserausrichtung abhängen."
        ],
        "feedback": "Faserverstärkung kann richtungsabhängige mechanische Eigenschaften erzeugen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-materials-composite",
    "subject": 110,
    "kind": "knowledge",
    "version": 1,
    "title": "Werkstoffe: mechanische Eigenschaften",
    "objectives": [
      "Kornstruktur, Duktilität und Zähigkeit auseinanderhalten."
    ],
    "questions": [
      {
        "id": "test-spec20-materials-composite-1",
        "type": "choice",
        "prompt": "Was ist eine Korngrenze?",
        "options": [
          "Grenze zwischen unterschiedlich orientierten Kristallkörnern",
          "Immer ein makroskopischer Riss",
          "Ein ausschließlich flüssiger Bereich"
        ],
        "answers": [
          "Grenze zwischen unterschiedlich orientierten Kristallkörnern"
        ],
        "feedback": "Korngrenzen trennen Kristallbereiche verschiedener Orientierung.",
        "points": 1
      },
      {
        "id": "test-spec20-materials-composite-2",
        "type": "choice",
        "prompt": "Was beschreibt Duktilität?",
        "options": [
          "Elektrische Leitfähigkeit",
          "Fähigkeit zu plastischer Verformung vor dem Bruch",
          "Ausschließlich die Dichte"
        ],
        "answers": [
          "Fähigkeit zu plastischer Verformung vor dem Bruch"
        ],
        "feedback": "Duktile Werkstoffe können sich vor dem Bruch plastisch verformen.",
        "points": 1
      },
      {
        "id": "test-spec20-materials-composite-3",
        "type": "choice",
        "prompt": "Was gehört zur Bedeutung der Zähigkeit?",
        "options": [
          "Nur der Schmelzpunkt",
          "Nur der Elastizitätsmodul",
          "Aufnahme von Verformungsenergie bis zum Bruch"
        ],
        "answers": [
          "Aufnahme von Verformungsenergie bis zum Bruch"
        ],
        "feedback": "Zähigkeit verbindet Widerstand gegen Bruch mit Energieaufnahme.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-urban-access",
    "subject": 111,
    "kind": "case",
    "version": 1,
    "title": "Ein fiktives Stadtquartier",
    "context": "Ein Quartier mit 2400 Bewohnern umfasst 0,6 km². Ein Entwurf sieht nahe gelegene Einkaufsmöglichkeiten, eine Schule und Wohnungen vor. Ein alternatives Modell trennt sämtliche Nutzungen räumlich.",
    "evidence": [
      "2400 Bewohner",
      "Fläche: 0,6 km²",
      "Gemischte Nutzung als Planungsvariante"
    ],
    "objectives": [
      "Einwohnerdichte berechnen und Nutzungsmischung beurteilen."
    ],
    "questions": [
      {
        "id": "case-spec20-urban-access-1",
        "type": "number",
        "prompt": "Wie viele Bewohner pro km² hat das Modellquartier?",
        "answers": [
          "4000"
        ],
        "feedback": "2400 / 0,6 = 4000.",
        "points": 1
      },
      {
        "id": "case-spec20-urban-access-2",
        "type": "choice",
        "prompt": "Was ist ein mögliches, nicht garantiertes Ziel gemischter Nutzungen?",
        "options": [
          "Längere Wege für alle Bewohner erzwingen",
          "Alltagsziele näher zusammenbringen",
          "Jede städtische Belastung ausschließen"
        ],
        "answers": [
          "Alltagsziele näher zusammenbringen"
        ],
        "feedback": "Nutzungsmischung kann Wege verkürzen, hat aber auch Zielkonflikte.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-urban-access",
    "subject": 111,
    "kind": "knowledge",
    "version": 1,
    "title": "Stadtplanung: Dichte und Erreichbarkeit",
    "objectives": [
      "Flächenkennzahlen, Mobilität und Zugang unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-urban-access-1",
        "type": "choice",
        "prompt": "Was beschreibt Erreichbarkeit im planerischen Sinn?",
        "options": [
          "Nur die Höchstgeschwindigkeit eines Autos",
          "Wie gut relevante Ziele unter bestimmten Bedingungen erreichbar sind",
          "Nur die Anzahl geparkter Fahrzeuge"
        ],
        "answers": [
          "Wie gut relevante Ziele unter bestimmten Bedingungen erreichbar sind"
        ],
        "feedback": "Erreichbarkeit berücksichtigt Ziele, Zeit, Verkehrsmittel und Zugangsbedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-urban-access-2",
        "type": "choice",
        "prompt": "Welche Größe wird für die Einwohnerdichte benötigt?",
        "options": [
          "Einwohnerzahl und Bezugsfläche",
          "Nur Gebäudehöhe",
          "Nur Straßenlänge"
        ],
        "answers": [
          "Einwohnerzahl und Bezugsfläche"
        ],
        "feedback": "Einwohner pro Fläche ist die Definition.",
        "points": 1
      },
      {
        "id": "test-spec20-urban-access-3",
        "type": "choice",
        "prompt": "Warum muss ein Planungsentwurf mehrere Kriterien berücksichtigen?",
        "options": [
          "Es gibt stets genau ein konfliktfreies Ziel.",
          "Alle Bewohner haben identische Bedürfnisse.",
          "Verkehr, Wohnraum, Umwelt und soziale Ziele können in Konflikt stehen."
        ],
        "answers": [
          "Verkehr, Wohnraum, Umwelt und soziale Ziele können in Konflikt stehen."
        ],
        "feedback": "Planung wägt unterschiedliche Ziele und Auswirkungen ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-numeric-bisection",
    "subject": 117,
    "kind": "case",
    "version": 1,
    "title": "Die Nullstelle im Modellintervall",
    "context": "Ein Rechenprogramm sucht die positive Nullstelle von f(x)=x²−2. Das Startintervall ist [1;2]. Die Funktion ist dort stetig; die Randwerte haben entgegengesetzte Vorzeichen.",
    "evidence": [
      "f(1) = −1",
      "f(2) = 2",
      "f(1,5) = 0,25"
    ],
    "objectives": [
      "Bisektionsschritt durchführen und Intervallgarantie verstehen."
    ],
    "questions": [
      {
        "id": "case-spec20-numeric-bisection-1",
        "type": "choice",
        "prompt": "Welche Hälfte behält das Bisektionsverfahren nach dem ersten Schritt?",
        "options": [
          "[1,5; 2]",
          "[1; 1,5]",
          "[2; 3]"
        ],
        "answers": [
          "[1; 1,5]"
        ],
        "feedback": "Zwischen 1 und 1,5 wechseln die Funktionswerte das Vorzeichen.",
        "points": 1
      },
      {
        "id": "case-spec20-numeric-bisection-2",
        "type": "number",
        "prompt": "Wie breit ist das neue Intervall?",
        "answers": [
          "0.5"
        ],
        "feedback": "1,5 − 1 = 0,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-numeric-bisection",
    "subject": 117,
    "kind": "knowledge",
    "version": 1,
    "title": "Numerik: Näherungsfehler und Verfahren",
    "objectives": [
      "Fehlermaße und Voraussetzungen numerischer Verfahren erkennen."
    ],
    "questions": [
      {
        "id": "test-spec20-numeric-bisection-1",
        "type": "number",
        "prompt": "Wie groß ist der absolute Fehler bei Referenzwert 10 und Näherung 9,7?",
        "answers": [
          "0.3"
        ],
        "feedback": "Der Betrag der Differenz ist 0,3.",
        "points": 1
      },
      {
        "id": "test-spec20-numeric-bisection-2",
        "type": "number",
        "prompt": "Wie lautet der relative Fehler bezogen auf den Referenzwert 10 bei absolutem Fehler 0,3?",
        "answers": [
          "0.03"
        ],
        "feedback": "0,3/10 = 0,03, also 3 %.",
        "points": 1
      },
      {
        "id": "test-spec20-numeric-bisection-3",
        "type": "choice",
        "prompt": "Welche zusätzliche Größe nutzt das Newton-Verfahren typischerweise?",
        "options": [
          "Die Ableitung der Funktion",
          "Nur die Beschriftung der Achsen",
          "Immer den exakten Zielwert"
        ],
        "answers": [
          "Die Ableitung der Funktion"
        ],
        "feedback": "Der Newton-Schritt nutzt die lokale Tangentensteigung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-hydrology-budget",
    "subject": 119,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Wasserbilanz",
    "context": "Für ein fiktives Einzugsgebiet sind alle Größen als äquivalente Wasserhöhe in Millimetern angegeben. Niederschlag 900, Verdunstung 500, Abfluss 350. Weitere Zu- oder Abflüsse werden im Modell vernachlässigt.",
    "evidence": [
      "P = 900 mm",
      "ET = 500 mm",
      "Q = 350 mm"
    ],
    "objectives": [
      "Speicheränderung aus einer vereinfachten Wasserbilanz berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-hydrology-budget-1",
        "type": "number",
        "prompt": "Wie groß ist die Speicheränderung in mm?",
        "answers": [
          "50"
        ],
        "feedback": "ΔS = P − ET − Q = 50.",
        "points": 1
      },
      {
        "id": "case-spec20-hydrology-budget-2",
        "type": "choice",
        "prompt": "Wie ist das Vorzeichen der Speicheränderung zu deuten?",
        "options": [
          "Das Modell weist einen Speicherzuwachs aus.",
          "Der Speicher nimmt zwingend ab.",
          "Es existiert keine Wasserbilanz."
        ],
        "answers": [
          "Das Modell weist einen Speicherzuwachs aus."
        ],
        "feedback": "Bei positivem ΔS nimmt der gespeicherte Wasservorrat im Modell zu.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-hydrology-budget",
    "subject": 119,
    "kind": "knowledge",
    "version": 1,
    "title": "Hydrologie: Abfluss und Wahrscheinlichkeiten",
    "objectives": [
      "Abflussganglinie, Abflussbeiwert und jährliche Überschreitungswahrscheinlichkeit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-hydrology-budget-1",
        "type": "choice",
        "prompt": "Was beschreibt eine Abflussganglinie?",
        "options": [
          "Die Zeitreihe des Abflusses an einem Messquerschnitt",
          "Nur die Form eines Berges",
          "Eine Liste von Bodenfarben"
        ],
        "answers": [
          "Die Zeitreihe des Abflusses an einem Messquerschnitt"
        ],
        "feedback": "Eine Ganglinie stellt Abflusswerte über die Zeit dar.",
        "points": 1
      },
      {
        "id": "test-spec20-hydrology-budget-2",
        "type": "choice",
        "prompt": "Was bedeutet ein vereinfachter Abflussbeiwert von 0,4?",
        "options": [
          "40 % des berücksichtigten Niederschlagsvolumens werden im Modell zu Abfluss.",
          "Die Hälfte jeder Wolke verschwindet.",
          "Das Modell enthält keinen Niederschlag."
        ],
        "answers": [
          "40 % des berücksichtigten Niederschlagsvolumens werden im Modell zu Abfluss."
        ],
        "feedback": "Der dimensionslose Beiwert bezieht das Abflussvolumen auf das Niederschlagsvolumen.",
        "points": 1
      },
      {
        "id": "test-spec20-hydrology-budget-3",
        "type": "choice",
        "prompt": "Welche Aussage ist bei 1 % jährlicher Überschreitungswahrscheinlichkeit unter konstanten Bedingungen korrekt?",
        "options": [
          "Das Ereignis tritt exakt alle 100 Jahre ein.",
          "Jedes Jahr hat modellhaft eine Wahrscheinlichkeit von 1 %; es gibt keinen festen Turnus.",
          "Nach einem Ereignis ist es für 99 Jahre ausgeschlossen."
        ],
        "answers": [
          "Jedes Jahr hat modellhaft eine Wahrscheinlichkeit von 1 %; es gibt keinen festen Turnus."
        ],
        "feedback": "Eine statistische Wiederkehrzeit ist kein periodischer Termin.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-hci-focus",
    "subject": 120,
    "kind": "case",
    "version": 1,
    "title": "Der Bedienbarkeitstest eines Formulars",
    "context": "Ein fiktives Lernformular speichert beim Klick. Die Rückmeldung erscheint erst unsichtbar in einem Statusfeld. Ein Tastaturnutzer kann den nächsten Button nicht erkennen, weil der Fokusindikator fehlt.",
    "evidence": [
      "Klick löst Speichervorgang aus",
      "Keine sichtbare Bestätigung",
      "Kein erkennbarer Tastaturfokus"
    ],
    "objectives": [
      "Rückmeldung und sichtbaren Fokus als unterschiedliche Anforderungen erklären."
    ],
    "questions": [
      {
        "id": "case-spec20-hci-focus-1",
        "type": "choice",
        "prompt": "Welche Verbesserung adressiert die Unsicherheit nach dem Speichern?",
        "options": [
          "Sichtbare und assistiv zugängliche Statusmeldung",
          "Alle Beschriftungen entfernen",
          "Jeden Button zufällig umsortieren"
        ],
        "answers": [
          "Sichtbare und assistiv zugängliche Statusmeldung"
        ],
        "feedback": "Rückmeldung macht die Wirkung einer Aktion nachvollziehbar.",
        "points": 1
      },
      {
        "id": "case-spec20-hci-focus-2",
        "type": "choice",
        "prompt": "Welche Verbesserung unterstützt die Tastaturbedienung unmittelbar?",
        "options": [
          "Den Fokus verstecken",
          "Einen deutlich sichtbaren Fokusindikator bereitstellen",
          "Die Enter-Taste grundsätzlich blockieren"
        ],
        "answers": [
          "Einen deutlich sichtbaren Fokusindikator bereitstellen"
        ],
        "feedback": "Der sichtbare Fokus zeigt, welches Element als Nächstes aktiviert wird.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-hci-focus",
    "subject": 120,
    "kind": "knowledge",
    "version": 1,
    "title": "HCI: Bedienkonzepte",
    "objectives": [
      "Mentales Modell, Signifier und Fehlertoleranz unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-hci-focus-1",
        "type": "choice",
        "prompt": "Was ist ein mentales Modell einer Benutzeroberfläche?",
        "options": [
          "Die Erwartung des Nutzers, wie das System funktioniert",
          "Nur der Quellcode des Systems",
          "Ein zwingend identisches Verständnis aller Nutzer"
        ],
        "answers": [
          "Die Erwartung des Nutzers, wie das System funktioniert"
        ],
        "feedback": "Mentale Modelle können sich vom tatsächlichen Systemverhalten unterscheiden.",
        "points": 1
      },
      {
        "id": "test-spec20-hci-focus-2",
        "type": "choice",
        "prompt": "Was ist ein Signifier in der Interaktionsgestaltung?",
        "options": [
          "Ein Hinweis, der eine mögliche Handlung erkennbar macht",
          "Eine zufällig versteckte Funktion",
          "Nur der Prozessor eines Geräts"
        ],
        "answers": [
          "Ein Hinweis, der eine mögliche Handlung erkennbar macht"
        ],
        "feedback": "Sichtbare Merkmale können Handlungsmöglichkeiten vermitteln.",
        "points": 1
      },
      {
        "id": "test-spec20-hci-focus-3",
        "type": "choice",
        "prompt": "Warum ist Rückgängig eine sinnvolle Fehlertoleranzfunktion?",
        "options": [
          "Sie beweist die Fehlerfreiheit aller Aktionen.",
          "Sie macht bestimmte Handlungen reversibel.",
          "Sie verhindert grundsätzlich jede falsche Entscheidung."
        ],
        "answers": [
          "Sie macht bestimmte Handlungen reversibel."
        ],
        "feedback": "Reversible Aktionen verringern die Konsequenzen korrigierbarer Fehlhandlungen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-archaeology-strata",
    "subject": 121,
    "kind": "case",
    "version": 1,
    "title": "Das fiktive Ausgrabungsprofil",
    "context": "Ein dokumentiertes, ungestörtes Profil zeigt drei übereinanderliegende Ablagerungen A unten, B in der Mitte und C oben. Ein späterer Schnitt D durchtrennt A und B und ist mit eigenem Material verfüllt.",
    "evidence": [
      "A liegt unter B",
      "B liegt unter C",
      "D schneidet A und B"
    ],
    "objectives": [
      "Relative Chronologie aus Überlagerung und Schnittbeziehung ableiten."
    ],
    "questions": [
      {
        "id": "case-spec20-archaeology-strata-1",
        "type": "choice",
        "prompt": "Welche Ablagerung ist nach dem Modell der ungestörten Überlagerung die älteste?",
        "options": [
          "C",
          "A",
          "B"
        ],
        "answers": [
          "A"
        ],
        "feedback": "In der ungestörten Folge liegt die älteste Ablagerung unten.",
        "points": 1
      },
      {
        "id": "case-spec20-archaeology-strata-2",
        "type": "choice",
        "prompt": "Was folgt aus der Schnittbeziehung für D?",
        "options": [
          "D ist jünger als die von ihm geschnittenen Schichten A und B.",
          "D muss älter als A sein.",
          "D liefert automatisch ein exaktes Kalenderdatum."
        ],
        "answers": [
          "D ist jünger als die von ihm geschnittenen Schichten A und B."
        ],
        "feedback": "Ein Schnitt ist jünger als die Strukturen, die er durchtrennt.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-archaeology-strata",
    "subject": 121,
    "kind": "knowledge",
    "version": 1,
    "title": "Archäologie: Kontext und Ordnung",
    "objectives": [
      "Fundkontext, relative Datierung und Seriation unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-archaeology-strata-1",
        "type": "choice",
        "prompt": "Warum wird die genaue Fundlage dokumentiert?",
        "options": [
          "Weil sie Beziehungen zu Schichten und anderen Funden erschließt",
          "Weil sie jedes Material automatisch datiert",
          "Weil sie den historischen Kontext überflüssig macht"
        ],
        "answers": [
          "Weil sie Beziehungen zu Schichten und anderen Funden erschließt"
        ],
        "feedback": "Der Fundkontext trägt zur Interpretation bei.",
        "points": 1
      },
      {
        "id": "test-spec20-archaeology-strata-2",
        "type": "choice",
        "prompt": "Was ist relative Chronologie?",
        "options": [
          "Die genaue Uhrzeit der Herstellung jedes Objekts",
          "Eine begründete Reihenfolge älterer und jüngerer Befunde",
          "Eine alphabetische Sortierung von Objektnamen"
        ],
        "answers": [
          "Eine begründete Reihenfolge älterer und jüngerer Befunde"
        ],
        "feedback": "Relative Datierung ordnet Befunde zeitlich, ohne zwingend ein Kalenderdatum zu liefern.",
        "points": 1
      },
      {
        "id": "test-spec20-archaeology-strata-3",
        "type": "choice",
        "prompt": "Was kann archäologische Seriation nutzen?",
        "options": [
          "Veränderungen in der Häufigkeit von Artefakttypen",
          "Nur das Gewicht eines einzelnen Steins",
          "Eine zufällige Reihenfolge ohne Vergleich"
        ],
        "answers": [
          "Veränderungen in der Häufigkeit von Artefakttypen"
        ],
        "feedback": "Seriation nutzt systematische Muster zur relativen Anordnung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-logistics-flow",
    "subject": 122,
    "kind": "case",
    "version": 1,
    "title": "Die Modell-Buchausgabe",
    "context": "Ein stabil betriebenes Ausleihsystem verarbeitet im Mittel 12 Bücher je Stunde. Im Prozess befinden sich durchschnittlich 18 Bücher, vom Eingang bis zur Bereitstellung. Das Modell nimmt langfristig stabile Flüsse an.",
    "evidence": [
      "Durchsatz 12 Bücher/Stunde",
      "Mittlerer Bestand im Prozess 18 Bücher",
      "Stationäre Modellbedingungen"
    ],
    "objectives": [
      "Little-Gesetz zur mittleren Durchlaufzeit anwenden."
    ],
    "questions": [
      {
        "id": "case-spec20-logistics-flow-1",
        "type": "number",
        "prompt": "Wie groß ist die mittlere Durchlaufzeit in Stunden?",
        "answers": [
          "1.5"
        ],
        "feedback": "W = L/λ = 18/12 = 1,5 h.",
        "points": 1
      },
      {
        "id": "case-spec20-logistics-flow-2",
        "type": "choice",
        "prompt": "Welche Aussage folgt bei unverändertem Durchsatz und doppelt so großem mittlerem Bestand?",
        "options": [
          "Die mittlere Durchlaufzeit halbiert sich.",
          "Sie verdoppelt sich unter denselben stabilen Bedingungen.",
          "Sie ist definitionsgemäß null."
        ],
        "answers": [
          "Sie verdoppelt sich unter denselben stabilen Bedingungen."
        ],
        "feedback": "W = L/λ; bei festem λ wächst W proportional zu L.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-logistics-flow",
    "subject": 122,
    "kind": "knowledge",
    "version": 1,
    "title": "Logistik: Bestands- und Zeitgrößen",
    "objectives": [
      "Wiederbeschaffungszeit, Meldebestand und Durchsatz unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-logistics-flow-1",
        "type": "choice",
        "prompt": "Was ist die Wiederbeschaffungszeit?",
        "options": [
          "Zeitraum vom Bestellauslösen bis zur Verfügbarkeit",
          "Anzahl aller Artikel im Katalog",
          "Immer die Lagerdauer des ältesten Artikels"
        ],
        "answers": [
          "Zeitraum vom Bestellauslösen bis zur Verfügbarkeit"
        ],
        "feedback": "Die Wiederbeschaffungszeit beschreibt die Wartezeit bis zur Nachlieferung.",
        "points": 1
      },
      {
        "id": "test-spec20-logistics-flow-2",
        "type": "number",
        "prompt": "Wie hoch ist der vereinfachte Meldebestand bei 5 Stück Tagesbedarf, 4 Tagen Lieferzeit und 3 Stück Sicherheitsbestand?",
        "answers": [
          "23"
        ],
        "feedback": "5 · 4 + 3 = 23 Stück.",
        "points": 1
      },
      {
        "id": "test-spec20-logistics-flow-3",
        "type": "choice",
        "prompt": "Welche Einheit passt zu einem Durchsatz?",
        "options": [
          "Stück pro Stunde",
          "Stunde pro Stückfläche",
          "Nur Quadratmeter"
        ],
        "answers": [
          "Stück pro Stunde"
        ],
        "feedback": "Durchsatz gibt eine Menge pro Zeit an.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-information-search",
    "subject": 124,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Katalogsuche",
    "context": "Ein Referenzkorpus enthält 25 relevante Dokumente. Die Suche liefert 20 Treffer, von denen 15 tatsächlich relevant sind. Relevanz wurde vor der Auswertung definiert.",
    "evidence": [
      "25 relevante Dokumente insgesamt",
      "20 gefundene Dokumente",
      "15 relevante Treffer"
    ],
    "objectives": [
      "Precision und Recall aus einer Trefferliste berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-information-search-1",
        "type": "number",
        "prompt": "Wie hoch ist die Precision in Prozent?",
        "answers": [
          "75"
        ],
        "feedback": "15/20 · 100 = 75.",
        "points": 1
      },
      {
        "id": "case-spec20-information-search-2",
        "type": "number",
        "prompt": "Wie hoch ist der Recall in Prozent?",
        "answers": [
          "60"
        ],
        "feedback": "15/25 · 100 = 60.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-information-search",
    "subject": 124,
    "kind": "knowledge",
    "version": 1,
    "title": "Informationswissenschaft: Suche und Metadaten",
    "objectives": [
      "Boolesche Operatoren, kontrolliertes Vokabular und invertierte Indizes unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-information-search-1",
        "type": "choice",
        "prompt": "Was bewirkt A AND B bei einer booleschen Suche?",
        "options": [
          "Nur Dokumente, die beide Bedingungen erfüllen",
          "Alle Dokumente, die keine Bedingung erfüllen",
          "Immer sämtliche Dokumente"
        ],
        "answers": [
          "Nur Dokumente, die beide Bedingungen erfüllen"
        ],
        "feedback": "AND bildet die Schnittmenge der Treffer.",
        "points": 1
      },
      {
        "id": "test-spec20-information-search-2",
        "type": "choice",
        "prompt": "Wozu dient ein kontrolliertes Vokabular?",
        "options": [
          "Zur zufälligen Erzeugung neuer Begriffe",
          "Zur konsistenten Erschließung mit definierten Benennungen",
          "Zum Löschen aller Metadaten"
        ],
        "answers": [
          "Zur konsistenten Erschließung mit definierten Benennungen"
        ],
        "feedback": "Definierte Benennungen erleichtern eine einheitliche Erschließung.",
        "points": 1
      },
      {
        "id": "test-spec20-information-search-3",
        "type": "choice",
        "prompt": "Was enthält ein invertierter Index typischerweise?",
        "options": [
          "Eine Zuordnung von Suchbegriffen zu Dokumentlisten",
          "Nur die Darstellung eines Buchcovers",
          "Ausschließlich die Benutzerpasswörter"
        ],
        "answers": [
          "Eine Zuordnung von Suchbegriffen zu Dokumentlisten"
        ],
        "feedback": "Der Index ordnet Terme den Dokumenten zu, in denen sie vorkommen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-trig-circle",
    "subject": 125,
    "kind": "case",
    "version": 1,
    "title": "Die Drehung im Einheitskreis",
    "context": "Ein Punkt P bewegt sich auf einem Einheitskreis. Der Winkel wird von der positiven x-Achse gegen den Uhrzeigersinn gemessen. In diesem Modell beträgt der Winkel 90 Grad.",
    "evidence": [
      "Radius r = 1",
      "Winkel 90°",
      "P = (cos α, sin α)"
    ],
    "objectives": [
      "Sinus und Kosinus als Koordinaten interpretieren."
    ],
    "questions": [
      {
        "id": "case-spec20-trig-circle-1",
        "type": "number",
        "prompt": "Welche x-Koordinate hat der Punkt bei 90°?",
        "answers": [
          "0"
        ],
        "feedback": "cos(90°) = 0.",
        "points": 1
      },
      {
        "id": "case-spec20-trig-circle-2",
        "type": "number",
        "prompt": "Welche y-Koordinate hat der Punkt bei 90°?",
        "answers": [
          "1"
        ],
        "feedback": "sin(90°) = 1.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-trig-circle",
    "subject": 125,
    "kind": "knowledge",
    "version": 1,
    "title": "Trigonometrie: Bogenmaß und Dreiecke",
    "objectives": [
      "Winkelumrechnung, Quadranten und Kosinussatz anwenden."
    ],
    "questions": [
      {
        "id": "test-spec20-trig-circle-1",
        "type": "number",
        "prompt": "Wie viele Grad entsprechen π/3 Radiant?",
        "answers": [
          "60"
        ],
        "feedback": "π Radiant entsprechen 180°, also π/3 = 60°.",
        "points": 1
      },
      {
        "id": "test-spec20-trig-circle-2",
        "type": "choice",
        "prompt": "Welches Vorzeichen hat cos(120°)?",
        "options": [
          "Positiv",
          "Negativ",
          "Exakt null"
        ],
        "answers": [
          "Negativ"
        ],
        "feedback": "120° liegt im zweiten Quadranten, in dem x bzw. Kosinus negativ ist.",
        "points": 1
      },
      {
        "id": "test-spec20-trig-circle-3",
        "type": "choice",
        "prompt": "Welche Formel ist der Kosinussatz für c gegenüber γ?",
        "options": [
          "c² = a²+b²−2ab cos γ",
          "c = a+b+γ",
          "c² = a²−b²+2ab sin γ"
        ],
        "answers": [
          "c² = a²+b²−2ab cos γ"
        ],
        "feedback": "Der Kosinussatz verallgemeinert den Satz des Pythagoras.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-metrology-offset",
    "subject": 128,
    "kind": "case",
    "version": 1,
    "title": "Die Kalibrierung eines Modellinstruments",
    "context": "Ein fiktives Messinstrument zeigt für einen Referenzwert 0 stets 0,4 an und für den Referenzwert 10 stets 10,4. Die Skalensteigung ist im Modell genau eins; alle Zahlen haben dieselbe Einheit.",
    "evidence": [
      "Referenz 0 → Anzeige 0,4",
      "Referenz 10 → Anzeige 10,4",
      "Ein konstanter Nullpunktversatz"
    ],
    "objectives": [
      "Systematischen Offset erkennen und eine Modellanzeige korrigieren."
    ],
    "questions": [
      {
        "id": "case-spec20-metrology-offset-1",
        "type": "number",
        "prompt": "Wie groß ist der konstante positive Anzeigeversatz?",
        "answers": [
          "0.4"
        ],
        "feedback": "Beide Anzeigen liegen um 0,4 über den Referenzwerten.",
        "points": 1
      },
      {
        "id": "case-spec20-metrology-offset-2",
        "type": "number",
        "prompt": "Welcher korrigierte Wert gehört zur Modellanzeige 7,9?",
        "answers": [
          "7.5"
        ],
        "feedback": "7,9 − 0,4 = 7,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-metrology-offset",
    "subject": 128,
    "kind": "knowledge",
    "version": 1,
    "title": "Messtechnik: Wiederholbarkeit und Unsicherheit",
    "objectives": [
      "Streuung, systematische Abweichung und Messunsicherheit unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-metrology-offset-1",
        "type": "choice",
        "prompt": "Was beschreibt gute Wiederholbarkeit?",
        "options": [
          "Geringe Streuung bei wiederholten Messungen unter gleichen Bedingungen",
          "Automatisch exakt richtige Messwerte",
          "Eine grundsätzlich fehlende Messunsicherheit"
        ],
        "answers": [
          "Geringe Streuung bei wiederholten Messungen unter gleichen Bedingungen"
        ],
        "feedback": "Wiederholbarkeit betrifft die Präzision unter definierten Bedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-metrology-offset-2",
        "type": "choice",
        "prompt": "Was kann eine systematische Abweichung verursachen?",
        "options": [
          "Einen reproduzierbaren Offset",
          "Immer exakt symmetrische zufällige Schwankungen",
          "Das völlige Fehlen eines Messsignals in jedem Fall"
        ],
        "answers": [
          "Einen reproduzierbaren Offset"
        ],
        "feedback": "Systematische Effekte verschieben Messwerte unter bestimmten Bedingungen.",
        "points": 1
      },
      {
        "id": "test-spec20-metrology-offset-3",
        "type": "choice",
        "prompt": "Warum ist bei einer berechneten Messgröße die Unsicherheitsfortpflanzung relevant?",
        "options": [
          "Sie berücksichtigt den Einfluss unsicherer Eingangsgrößen auf das Resultat.",
          "Sie ersetzt alle Einheiten durch Prozent.",
          "Sie garantiert eine fehlerfreie Messung."
        ],
        "answers": [
          "Sie berücksichtigt den Einfluss unsicherer Eingangsgrößen auf das Resultat."
        ],
        "feedback": "Die resultierende Unsicherheit hängt von Eingangsun­sicherheiten und Modellabhängigkeiten ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-acoustic-beats",
    "subject": 129,
    "kind": "case",
    "version": 1,
    "title": "Zwei Töne im virtuellen Klanglabor",
    "context": "Ein digitales Modell überlagert zwei Sinustöne mit 440 Hz und 444 Hz bei ähnlicher Amplitude. Es betrachtet die resultierende Schwebung; es wird kein realer Schallpegel vorgegeben.",
    "evidence": [
      "f₁ = 440 Hz",
      "f₂ = 444 Hz",
      "Ähnliche Amplituden"
    ],
    "objectives": [
      "Schwebungsfrequenz bestimmen und von Tonfrequenz trennen."
    ],
    "questions": [
      {
        "id": "case-spec20-acoustic-beats-1",
        "type": "number",
        "prompt": "Wie groß ist die Schwebungsfrequenz in Hz?",
        "answers": [
          "4"
        ],
        "feedback": "Der Betrag der Frequenzdifferenz ist 4 Hz.",
        "points": 1
      },
      {
        "id": "case-spec20-acoustic-beats-2",
        "type": "choice",
        "prompt": "Was wird bei der Schwebung periodisch verändert?",
        "options": [
          "Die Amplitudenhülle der Überlagerung",
          "Die Lichtgeschwindigkeit",
          "Die Dauer einer Sekunde"
        ],
        "answers": [
          "Die Amplitudenhülle der Überlagerung"
        ],
        "feedback": "Die wechselnde konstruktive und destruktive Überlagerung verändert die Hüllkurve.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-acoustic-beats",
    "subject": 129,
    "kind": "knowledge",
    "version": 1,
    "title": "Akustik: Wellen und Resonanz",
    "objectives": [
      "Frequenz, Wellenlänge und Moden unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-acoustic-beats-1",
        "type": "number",
        "prompt": "Wie lang ist eine Schallwelle bei 340 m/s und 170 Hz im Modell?",
        "answers": [
          "2"
        ],
        "feedback": "λ = v/f = 340/170 = 2 m.",
        "points": 1
      },
      {
        "id": "test-spec20-acoustic-beats-2",
        "type": "choice",
        "prompt": "Was bezeichnet einen Knoten einer idealen stehenden Welle?",
        "options": [
          "Einen Ort ohne Schwingungsauslenkung",
          "Immer den lautesten Ort",
          "Die Frequenz eines Signals"
        ],
        "answers": [
          "Einen Ort ohne Schwingungsauslenkung"
        ],
        "feedback": "Am Knoten ist die Auslenkungsamplitude null.",
        "points": 1
      },
      {
        "id": "test-spec20-acoustic-beats-3",
        "type": "choice",
        "prompt": "Welche Beobachtung erklärt der Dopplereffekt?",
        "options": [
          "Frequenzverschiebung durch relative Bewegung entlang der Ausbreitungsrichtung",
          "Veränderung des Materials durch bloßes Hören",
          "Eine Verdopplung aller Frequenzen unabhängig von Bewegung"
        ],
        "answers": [
          "Frequenzverschiebung durch relative Bewegung entlang der Ausbreitungsrichtung"
        ],
        "feedback": "Relative Bewegung kann die wahrgenommene Frequenz verändern.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-optical-lens",
    "subject": 130,
    "kind": "case",
    "version": 1,
    "title": "Das virtuelle Linsenbild",
    "context": "Ein ideales dünnes Sammellinsenmodell verwendet f=10 cm und Gegenstandsweite g=30 cm. Die positive Bildweite b folgt aus 1/f = 1/g + 1/b. Die Näherung gilt für kleine Strahlenwinkel.",
    "evidence": [
      "f = 10 cm",
      "g = 30 cm",
      "1/f = 1/g + 1/b"
    ],
    "objectives": [
      "Bildweite und Abbildungsmaßstab aus dem Linsenmodell bestimmen."
    ],
    "questions": [
      {
        "id": "case-spec20-optical-lens-1",
        "type": "number",
        "prompt": "Wie groß ist die Bildweite b in cm?",
        "answers": [
          "15"
        ],
        "feedback": "1/b = 1/10−1/30 = 1/15.",
        "points": 1
      },
      {
        "id": "case-spec20-optical-lens-2",
        "type": "number",
        "prompt": "Wie groß ist der Betrag des Abbildungsmaßstabs b/g?",
        "answers": [
          "0.5"
        ],
        "feedback": "15/30 = 0,5.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-optical-lens",
    "subject": 130,
    "kind": "knowledge",
    "version": 1,
    "title": "Optische Physik: Linsen und Brechung",
    "objectives": [
      "Bildorientierung und Bedingungen der Totalreflexion unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-optical-lens-1",
        "type": "choice",
        "prompt": "Welche Orientierung hat das reelle Bild einer idealen Sammellinse bei g > f?",
        "options": [
          "Umgekehrt",
          "Immer aufrecht",
          "Definitionsgemäß nicht darstellbar"
        ],
        "answers": [
          "Umgekehrt"
        ],
        "feedback": "Das reelle Bild ist im einfachen dünnen Linsenmodell umgekehrt.",
        "points": 1
      },
      {
        "id": "test-spec20-optical-lens-2",
        "type": "choice",
        "prompt": "Was ist eine notwendige Bedingung für Totalreflexion?",
        "options": [
          "Übergang vom optisch dichteren zum optisch dünneren Medium und hinreichend großer Einfallswinkel",
          "Jeder Übergang von Luft in Glas",
          "Einfallswinkel exakt null"
        ],
        "answers": [
          "Übergang vom optisch dichteren zum optisch dünneren Medium und hinreichend großer Einfallswinkel"
        ],
        "feedback": "Totalreflexion kann oberhalb des Grenzwinkels vom höheren zum niedrigeren Brechungsindex auftreten.",
        "points": 1
      },
      {
        "id": "test-spec20-optical-lens-3",
        "type": "choice",
        "prompt": "Welche Größe beschreibt der Brechungsindex n=c/v?",
        "options": [
          "Verhältnis von Vakuumlichtgeschwindigkeit zur Phasengeschwindigkeit im Medium",
          "Die Farbe jedes Körpers ohne Licht",
          "Nur die Linsengröße"
        ],
        "answers": [
          "Verhältnis von Vakuumlichtgeschwindigkeit zur Phasengeschwindigkeit im Medium"
        ],
        "feedback": "Der Brechungsindex hängt mit der Lichtausbreitung im Medium zusammen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-thermo-balance",
    "subject": 131,
    "kind": "case",
    "version": 1,
    "title": "Das virtuelle Energiekonto",
    "context": "Ein Modell eines geschlossenen Systems verwendet ΔU=Q−W, wobei Q die zugeführte Wärme und W die vom System verrichtete Arbeit bezeichnet. Das System nimmt 120 J Wärme auf und verrichtet 45 J Arbeit.",
    "evidence": [
      "Q = +120 J",
      "W = +45 J",
      "Vorzeichenkonvention: ΔU = Q − W"
    ],
    "objectives": [
      "Ersten Hauptsatz mit ausdrücklich definierter Vorzeichenkonvention anwenden."
    ],
    "questions": [
      {
        "id": "case-spec20-thermo-balance-1",
        "type": "number",
        "prompt": "Wie groß ist die Änderung der inneren Energie in Joule?",
        "answers": [
          "75"
        ],
        "feedback": "120−45 = 75 J.",
        "points": 1
      },
      {
        "id": "case-spec20-thermo-balance-2",
        "type": "choice",
        "prompt": "Welche Aussage gilt für die innere Energie im Modell?",
        "options": [
          "Sie steigt um 75 J.",
          "Sie fällt um 120 J.",
          "Sie ist stets unabhängig von Energieübertragungen."
        ],
        "answers": [
          "Sie steigt um 75 J."
        ],
        "feedback": "Ein positiver Bilanzwert kennzeichnet eine Zunahme.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-thermo-balance",
    "subject": 131,
    "kind": "knowledge",
    "version": 1,
    "title": "Thermodynamik: Zustandsgrößen",
    "objectives": [
      "Isotherme Änderung, Wärme und innere Energie trennen."
    ],
    "questions": [
      {
        "id": "test-spec20-thermo-balance-1",
        "type": "choice",
        "prompt": "Welche Zustandsgröße bleibt bei einer isothermen Änderung konstant?",
        "options": [
          "Temperatur",
          "Immer der Druck",
          "Immer das Volumen"
        ],
        "answers": [
          "Temperatur"
        ],
        "feedback": "Isotherm bedeutet konstante Temperatur.",
        "points": 1
      },
      {
        "id": "test-spec20-thermo-balance-2",
        "type": "choice",
        "prompt": "Wie ändert sich bei einem idealen Gas mit konstanter Temperatur die innere Energie?",
        "options": [
          "Sie ändert sich im idealen Modell nicht.",
          "Sie verdoppelt sich zwingend.",
          "Sie ist immer negativ."
        ],
        "answers": [
          "Sie ändert sich im idealen Modell nicht."
        ],
        "feedback": "Beim idealen Gas hängt die innere Energie nur von der Temperatur ab.",
        "points": 1
      },
      {
        "id": "test-spec20-thermo-balance-3",
        "type": "choice",
        "prompt": "Warum muss die Vorzeichenkonvention für Arbeit angegeben werden?",
        "options": [
          "Verschiedene Konventionen zählen Systemarbeit mit unterschiedlichem Vorzeichen.",
          "Joule haben in jeder Formel eine andere Dimension.",
          "Die Energieerhaltung hängt von der Sprache ab."
        ],
        "answers": [
          "Verschiedene Konventionen zählen Systemarbeit mit unterschiedlichem Vorzeichen."
        ],
        "feedback": "Die physikalische Bilanz bleibt gleich, aber die Definition von W entscheidet über das Vorzeichen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-demography-balance",
    "subject": 138,
    "kind": "case",
    "version": 1,
    "title": "Die fiktive Gemeindebilanz",
    "context": "Eine Gemeinde startet ein Jahr mit 20.000 Einwohnern. Im Jahresverlauf werden 160 Geburten, 200 Sterbefälle, 350 Zuzüge und 270 Fortzüge registriert. Weitere Bestandskorrekturen werden nicht betrachtet.",
    "evidence": [
      "Geburten 160, Sterbefälle 200",
      "Zuzüge 350, Fortzüge 270",
      "Anfangsbestand 20.000"
    ],
    "objectives": [
      "Natürliche und räumliche Bevölkerungsbewegung bilanzieren."
    ],
    "questions": [
      {
        "id": "case-spec20-demography-balance-1",
        "type": "number",
        "prompt": "Wie hoch ist der Wanderungssaldo?",
        "answers": [
          "80"
        ],
        "feedback": "350−270 = 80.",
        "points": 1
      },
      {
        "id": "case-spec20-demography-balance-2",
        "type": "number",
        "prompt": "Wie groß ist der Bevölkerungsbestand am Jahresende?",
        "answers": [
          "20040"
        ],
        "feedback": "20.000+160−200+350−270 = 20.040.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-demography-balance",
    "subject": 138,
    "kind": "knowledge",
    "version": 1,
    "title": "Demografie: Struktur und Vergleich",
    "objectives": [
      "Bevölkerungsbestand, Quotienten und Standardisierung verstehen."
    ],
    "questions": [
      {
        "id": "test-spec20-demography-balance-1",
        "type": "choice",
        "prompt": "Was ist die natürliche Bevölkerungsbilanz?",
        "options": [
          "Geburten minus Sterbefälle",
          "Zuzüge plus Fortzüge",
          "Fläche geteilt durch Einkommen"
        ],
        "answers": [
          "Geburten minus Sterbefälle"
        ],
        "feedback": "Die natürliche Bewegung umfasst Geburten und Sterbefälle.",
        "points": 1
      },
      {
        "id": "test-spec20-demography-balance-2",
        "type": "number",
        "prompt": "Wie viele ältere Personen pro 100 Personen im Bezugsalter ergeben 3000 ältere und 6000 Personen im Bezugsalter?",
        "answers": [
          "50"
        ],
        "feedback": "3000/6000 · 100 = 50.",
        "points": 1
      },
      {
        "id": "test-spec20-demography-balance-3",
        "type": "choice",
        "prompt": "Wozu dient Altersstandardisierung beim Vergleich von Raten?",
        "options": [
          "Zur Verringerung des Einflusses unterschiedlicher Altersstrukturen auf den Vergleich",
          "Zum automatischen Ausgleich sämtlicher gesellschaftlicher Unterschiede",
          "Zum vollständigen Löschen der Altersdaten"
        ],
        "answers": [
          "Zur Verringerung des Einflusses unterschiedlicher Altersstrukturen auf den Vergleich"
        ],
        "feedback": "Standardisierung verwendet gemeinsame Altersgewichte; andere Einflussfaktoren bleiben bestehen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-graphics-alpha",
    "subject": 141,
    "kind": "case",
    "version": 1,
    "title": "Zwei digitale Farbschichten",
    "context": "In einem vereinfachten linearen Farbmodell liegt eine rote Vordergrundschicht mit Wert 1 über einem Hintergrund mit Wert 0. Die Deckkraft α beträgt 0,25. Für den Kanal gilt C = α·V+(1−α)·H.",
    "evidence": [
      "Vordergrund V = 1",
      "Hintergrund H = 0",
      "Deckkraft α = 0,25"
    ],
    "objectives": [
      "Alpha-Komposition in einem explizit linearen Modell berechnen."
    ],
    "questions": [
      {
        "id": "case-spec20-graphics-alpha-1",
        "type": "number",
        "prompt": "Welcher Kanalwert entsteht im Modell?",
        "answers": [
          "0.25"
        ],
        "feedback": "0,25·1+0,75·0 = 0,25.",
        "points": 1
      },
      {
        "id": "case-spec20-graphics-alpha-2",
        "type": "number",
        "prompt": "Welcher Wert entstünde bei vollständiger Deckkraft α=1?",
        "answers": [
          "1"
        ],
        "feedback": "Dann trägt nur der Vordergrund zum Ergebnis bei.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-graphics-alpha",
    "subject": 141,
    "kind": "knowledge",
    "version": 1,
    "title": "Computergraphik: Pixel und Farbräume",
    "objectives": [
      "Raster, Vektoren und lineares Licht unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-graphics-alpha-1",
        "type": "choice",
        "prompt": "Woraus besteht ein Rasterbild?",
        "options": [
          "Aus einem Gitter diskreter Bildpunkte",
          "Ausschließlich aus mathematischen Kurven ohne Abtastung",
          "Nur aus Schriftmetadaten"
        ],
        "answers": [
          "Aus einem Gitter diskreter Bildpunkte"
        ],
        "feedback": "Rasterdaten speichern Werte pro Pixel.",
        "points": 1
      },
      {
        "id": "test-spec20-graphics-alpha-2",
        "type": "choice",
        "prompt": "Warum wird Antialiasing eingesetzt?",
        "options": [
          "Zur Verringerung sichtbarer Abtastartefakte an Kanten",
          "Zur absichtlichen Zerstörung aller Bilddetails",
          "Um jede Grafik unabhängig von Auflösung exakt zu machen"
        ],
        "answers": [
          "Zur Verringerung sichtbarer Abtastartefakte an Kanten"
        ],
        "feedback": "Antialiasing nähert die Pixelabdeckung an und reduziert Treppenartefakte.",
        "points": 1
      },
      {
        "id": "test-spec20-graphics-alpha-3",
        "type": "choice",
        "prompt": "Warum können sRGB-Kanalwerte nicht allgemein direkt als lineare Lichtwerte behandelt werden?",
        "options": [
          "sRGB verwendet eine nichtlineare Übertragungsfunktion.",
          "sRGB besteht nur aus Vektordaten.",
          "sRGB besitzt niemals Farbkanäle."
        ],
        "answers": [
          "sRGB verwendet eine nichtlineare Übertragungsfunktion."
        ],
        "feedback": "Die kodierten Werte müssen für lineare Lichtrechnung entsprechend umgerechnet werden.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-type-layout",
    "subject": 163,
    "kind": "case",
    "version": 1,
    "title": "Die Ausstellungstafel",
    "context": "Eine fiktive Ausstellungstafel enthält Titel, Zwischentitel und Fließtext. Alle Texte haben zunächst dieselbe Größe und Gewichtung. Der Entwurf soll Besuchern erlauben, zuerst Thema und dann Details zu erkennen.",
    "evidence": [
      "Titel, Zwischenüberschriften, Fließtext",
      "Derzeit identische visuelle Gewichtung",
      "Leser sollen Informationen schnell erfassen"
    ],
    "objectives": [
      "Typografische Hierarchie und Leseführung anhand eines Entwurfs verbessern."
    ],
    "questions": [
      {
        "id": "case-spec20-type-layout-1",
        "type": "choice",
        "prompt": "Welche Änderung unterstützt die gewünschte Hierarchie?",
        "options": [
          "Titel deutlich hervorheben und Zwischenüberschriften konsistent gestalten",
          "Alle Abstände entfernen",
          "Fließtext und Titel in zufällige Reihenfolge bringen"
        ],
        "answers": [
          "Titel deutlich hervorheben und Zwischenüberschriften konsistent gestalten"
        ],
        "feedback": "Unterschiedliche, konsistente visuelle Gewichtung schafft Orientierung.",
        "points": 1
      },
      {
        "id": "case-spec20-type-layout-2",
        "type": "choice",
        "prompt": "Was ist bei der Beurteilung einer geeigneten Zeilenlänge zu berücksichtigen?",
        "options": [
          "Nur der Name der Schrift",
          "Schriftgröße, Medium, Layout und Zielgruppe",
          "Ausschließlich die Zahl der Farben"
        ],
        "answers": [
          "Schriftgröße, Medium, Layout und Zielgruppe"
        ],
        "feedback": "Lesefluss hängt vom Zusammenspiel der typografischen Bedingungen ab.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-type-layout",
    "subject": 163,
    "kind": "knowledge",
    "version": 1,
    "title": "Typografie: Abstand und Lesefluss",
    "objectives": [
      "Kerning, Laufweite und Zeilenabstand unterscheiden."
    ],
    "questions": [
      {
        "id": "test-spec20-type-layout-1",
        "type": "choice",
        "prompt": "Was bezeichnet Kerning?",
        "options": [
          "Anpassung des Abstands bestimmter Buchstabenpaare",
          "Die Anzahl der Seiten",
          "Einheitliche Veränderung aller Zeilenhöhen"
        ],
        "answers": [
          "Anpassung des Abstands bestimmter Buchstabenpaare"
        ],
        "feedback": "Kerning korrigiert optische Abstände einzelner Zeichenpaare.",
        "points": 1
      },
      {
        "id": "test-spec20-type-layout-2",
        "type": "choice",
        "prompt": "Was bezeichnet Laufweite im typografischen Kontext?",
        "options": [
          "Allgemeine Zeichenabstandseinstellung eines Textbereichs",
          "Ausschließlich den Abstand zwischen Absätzen",
          "Nur die Höhe der Großbuchstaben"
        ],
        "answers": [
          "Allgemeine Zeichenabstandseinstellung eines Textbereichs"
        ],
        "feedback": "Die Laufweite verändert den allgemeinen Abstand zwischen Zeichen.",
        "points": 1
      },
      {
        "id": "test-spec20-type-layout-3",
        "type": "choice",
        "prompt": "Welcher Begriff betrifft den vertikalen Abstand aufeinanderfolgender Textzeilen?",
        "options": [
          "Beschnitt",
          "Zeilenabstand",
          "Kerning"
        ],
        "answers": [
          "Zeilenabstand"
        ],
        "feedback": "Zeilenabstand beschreibt die vertikale Anordnung der Zeilen.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-spec20-translation-context",
    "subject": 165,
    "kind": "case",
    "version": 1,
    "title": "Die mehrdeutige Reiseinformation",
    "context": "Ein fiktiver englischer Text lautet: “The bank is closed on Sundays. The path along the river bank stays open.” Derselbe englische Ausdruck bank erscheint mit zwei verschiedenen Kontexten.",
    "evidence": [
      "bank is closed on Sundays",
      "path along the river bank",
      "Zwei unterschiedliche Referenten"
    ],
    "objectives": [
      "Lexikalische Mehrdeutigkeit anhand des Satzkontexts auflösen."
    ],
    "questions": [
      {
        "id": "case-spec20-translation-context-1",
        "type": "choice",
        "prompt": "Wie ist bank im ersten Satz in diesem Kontext am plausibelsten zu übersetzen?",
        "options": [
          "Bank als Finanzinstitution",
          "Flussufer",
          "Sitzbank im Fluss"
        ],
        "answers": [
          "Bank als Finanzinstitution"
        ],
        "feedback": "Öffnungszeiten am Sonntag sprechen hier für eine Institution.",
        "points": 1
      },
      {
        "id": "case-spec20-translation-context-2",
        "type": "choice",
        "prompt": "Wie ist river bank im zweiten Satz zu übersetzen?",
        "options": [
          "Geldinstitut",
          "Flussufer",
          "Schreibtisch"
        ],
        "answers": [
          "Flussufer"
        ],
        "feedback": "River bank bezeichnet das Ufer eines Flusses.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-spec20-translation-context",
    "subject": 165,
    "kind": "knowledge",
    "version": 1,
    "title": "Übersetzungswissenschaft: Funktion und Terminologie",
    "objectives": [
      "Kontext, Zieltextfunktion und Terminologiekonsistenz erklären."
    ],
    "questions": [
      {
        "id": "test-spec20-translation-context-1",
        "type": "choice",
        "prompt": "Was berücksichtigt eine funktionale Übersetzungsentscheidung besonders?",
        "options": [
          "Zweck, Adressaten und Verwendung des Zieltexts",
          "Nur die Buchstabenanzahl des Ausgangswortes",
          "Ausschließlich die Schriftfarbe"
        ],
        "answers": [
          "Zweck, Adressaten und Verwendung des Zieltexts"
        ],
        "feedback": "Die Übersetzungsfunktion kann beeinflussen, welche Formulierung angemessen ist.",
        "points": 1
      },
      {
        "id": "test-spec20-translation-context-2",
        "type": "choice",
        "prompt": "Wozu dient eine Terminologiedatenbank?",
        "options": [
          "Zur konsistenten Verwaltung fachlicher Begriffe und ihrer Benennungen",
          "Zum zufälligen Ersetzen jedes Wortes",
          "Zum Überspringen jeder fachlichen Prüfung"
        ],
        "answers": [
          "Zur konsistenten Verwaltung fachlicher Begriffe und ihrer Benennungen"
        ],
        "feedback": "Terminologiedatenbanken dokumentieren Begriffe, Benennungen und Kontextinformationen.",
        "points": 1
      },
      {
        "id": "test-spec20-translation-context-3",
        "type": "choice",
        "prompt": "Warum kann eine Wort-für-Wort-Übertragung fehlerhaft sein?",
        "options": [
          "Wortbedeutungen und grammatische Strukturen hängen vom Kontext und der Zielsprache ab.",
          "Alle Wörter sind in allen Sprachen eindeutig.",
          "Übersetzungen benötigen niemals Satzkontext."
        ],
        "answers": [
          "Wortbedeutungen und grammatische Strukturen hängen vom Kontext und der Zielsprache ab."
        ],
        "feedback": "Mehrdeutigkeit und unterschiedliche Sprachstrukturen erfordern Kontextentscheidungen.",
        "points": 1
      }
    ],
    "status": "draft"
  }
];
if(typeof module!=='undefined')module.exports=NOVA_ASSESSMENTS;
