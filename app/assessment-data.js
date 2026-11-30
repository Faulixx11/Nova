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
    "id": "case-fr-station",
    "subject": 1,
    "kind": "case",
    "version": 1,
    "title": "Am französischen Bahnhof",
    "context": "Eine Reisende liest: « Le train part à neuf heures. Le billet coûte douze euros. La gare est près de la mairie. » Sie möchte Abfahrtszeit, Preis und Weg verstehen.",
    "evidence": [
      "Le train part à neuf heures.",
      "Le billet coûte douze euros.",
      "La gare est près de la mairie."
    ],
    "objectives": [
      "Zeit- und Preisangaben in einem kurzen französischen Text erschließen."
    ],
    "questions": [
      {
        "id": "case-fr-station-1",
        "type": "choice",
        "prompt": "Wann fährt der Zug laut Aushang ab?",
        "options": [
          "Um 9 Uhr",
          "Um 12 Uhr",
          "Um 19 Uhr"
        ],
        "answers": [
          "Um 9 Uhr"
        ],
        "feedback": "Neuf heures bezeichnet neun Uhr.",
        "points": 1
      },
      {
        "id": "case-fr-station-2",
        "type": "choice",
        "prompt": "Wie viel kostet laut Aushang das Ticket?",
        "options": [
          "9 Euro",
          "12 Euro",
          "20 Euro"
        ],
        "answers": [
          "12 Euro"
        ],
        "feedback": "Douze bedeutet zwölf.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-fr-station",
    "subject": 1,
    "kind": "knowledge",
    "version": 1,
    "title": "Französisch: Artikel, Verben und Zeitangaben",
    "objectives": [
      "Bestimmte Artikel, Präsens und Verneinung unterscheiden."
    ],
    "questions": [
      {
        "id": "test-fr-station-1",
        "type": "choice",
        "prompt": "Welcher bestimmte Artikel gehört zu « gare »?",
        "options": [
          "le",
          "la",
          "les"
        ],
        "answers": [
          "la"
        ],
        "feedback": "Gare ist feminin; im Singular steht la.",
        "points": 1
      },
      {
        "id": "test-fr-station-2",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Nous ___ à la gare » im Präsens von aller?",
        "options": [
          "vais",
          "allez",
          "allons"
        ],
        "answers": [
          "allons"
        ],
        "feedback": "Aller ist unregelmäßig: nous allons.",
        "points": 1
      },
      {
        "id": "test-fr-station-3",
        "type": "choice",
        "prompt": "Welche Aussage verneint « Je comprends » im geschriebenen Standardfranzösisch?",
        "options": [
          "Je ne comprends pas.",
          "Je pas comprends.",
          "Je ne comprends."
        ],
        "answers": [
          "Je ne comprends pas."
        ],
        "feedback": "Die vollständige Standardverneinung umschließt das konjugierte Verb: ne ... pas.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-en-library",
    "subject": 2,
    "kind": "case",
    "version": 1,
    "title": "Eine Nachricht aus der englischen Bibliothek",
    "context": "Eine Bibliothek verschickt folgende Nachricht: “We open at ten on Saturdays. You can borrow the book for two weeks. Please return it by 14 June.” Ein Leser plant den Besuch.",
    "evidence": [
      "We open at ten on Saturdays.",
      "You can borrow the book for two weeks.",
      "Please return it by 14 June."
    ],
    "objectives": [
      "Öffnungszeiten, Leihdauer und Frist aus einer Mitteilung ableiten."
    ],
    "questions": [
      {
        "id": "case-en-library-1",
        "type": "choice",
        "prompt": "An welchem Wochentag gilt die genannte Öffnungszeit?",
        "options": [
          "Sunday",
          "Saturday",
          "Monday"
        ],
        "answers": [
          "Saturday"
        ],
        "feedback": "On Saturdays bezeichnet den Samstag als wiederkehrenden Termin.",
        "points": 1
      },
      {
        "id": "case-en-library-2",
        "type": "choice",
        "prompt": "Welche Handlung verlangt die Bibliothek spätestens am 14. Juni?",
        "options": [
          "Das Buch bestellen",
          "Das Buch kaufen",
          "Das Buch zurückgeben"
        ],
        "answers": [
          "Das Buch zurückgeben"
        ],
        "feedback": "Return bedeutet hier zurückgeben.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-en-library",
    "subject": 2,
    "kind": "knowledge",
    "version": 1,
    "title": "Englisch: Zeitbezug und Modalverben",
    "objectives": [
      "Simple present, past simple und Modalverben in kurzen Aussagen erkennen."
    ],
    "questions": [
      {
        "id": "test-en-library-1",
        "type": "choice",
        "prompt": "Welche Form passt in “She ___ to school every Monday”?",
        "options": [
          "walk",
          "walks",
          "walking"
        ],
        "answers": [
          "walks"
        ],
        "feedback": "In der dritten Person Singular des simple present erhält das Vollverb meist -s.",
        "points": 1
      },
      {
        "id": "test-en-library-2",
        "type": "choice",
        "prompt": "Welcher Satz bezeichnet eindeutig einen abgeschlossenen Besuch gestern?",
        "options": [
          "I visit the museum every week.",
          "I will visit the museum.",
          "I visited the museum yesterday."
        ],
        "answers": [
          "I visited the museum yesterday."
        ],
        "feedback": "Visited und yesterday markieren hier die abgeschlossene Vergangenheit.",
        "points": 1
      },
      {
        "id": "test-en-library-3",
        "type": "choice",
        "prompt": "Welche Form folgt im Satz “You must ___ your ticket” auf must?",
        "options": [
          "show",
          "shows",
          "showed"
        ],
        "answers": [
          "show"
        ],
        "feedback": "Nach must steht die Grundform ohne to.",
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
    "title": "Spanische Nachricht vom Wochenmarkt",
    "context": "Auf einem fiktiven Markt liest ein Besucher: « El mercado abre a las ocho. Las manzanas cuestan dos euros por kilo. La panadería está al lado del mercado. »",
    "evidence": [
      "El mercado abre a las ocho.",
      "Las manzanas cuestan dos euros por kilo.",
      "La panadería está al lado del mercado."
    ],
    "objectives": [
      "Uhrzeit und räumliche Beziehungen aus spanischen Sätzen entnehmen."
    ],
    "questions": [
      {
        "id": "case-es-market-1",
        "type": "choice",
        "prompt": "Wann öffnet der Markt nach der Nachricht?",
        "options": [
          "Um 8 Uhr",
          "Um 2 Uhr",
          "Um 10 Uhr"
        ],
        "answers": [
          "Um 8 Uhr"
        ],
        "feedback": "A las ocho bedeutet um acht Uhr.",
        "points": 1
      },
      {
        "id": "case-es-market-2",
        "type": "choice",
        "prompt": "Wo liegt die Bäckerei?",
        "options": [
          "Gegenüber dem Rathaus",
          "Neben dem Markt",
          "Im Marktzentrum"
        ],
        "answers": [
          "Neben dem Markt"
        ],
        "feedback": "Al lado de bedeutet neben.",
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
    "title": "Spanisch: Kongruenz und Präsens",
    "objectives": [
      "Artikel, Adjektivkongruenz und häufige Präsensformen anwenden."
    ],
    "questions": [
      {
        "id": "test-es-market-1",
        "type": "choice",
        "prompt": "Welche Wortgruppe bedeutet « die roten Äpfel »?",
        "options": [
          "el manzana roja",
          "las manzanas rojas",
          "los manzanas rojos"
        ],
        "answers": [
          "las manzanas rojas"
        ],
        "feedback": "Manzanas ist feminin und plural; Artikel und Adjektiv stimmen überein.",
        "points": 1
      },
      {
        "id": "test-es-market-2",
        "type": "choice",
        "prompt": "Welche Form von vivir ergänzt « Yo ___ en Madrid »?",
        "options": [
          "vives",
          "vivimos",
          "vivo"
        ],
        "answers": [
          "vivo"
        ],
        "feedback": "Die erste Person Singular lautet vivo.",
        "points": 1
      },
      {
        "id": "test-es-market-3",
        "type": "choice",
        "prompt": "Welches Verb ergänzt « La estación ___ cerca »?",
        "options": [
          "está",
          "son",
          "eres"
        ],
        "answers": [
          "está"
        ],
        "feedback": "Estar wird für die Lage eines Ortes verwendet.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-it-museum",
    "subject": 4,
    "kind": "case",
    "version": 1,
    "title": "Eine italienische Museumsinformation",
    "context": "Eine Besucherin liest: « Il museo è chiuso il lunedì. Il biglietto costa cinque euro. La visita guidata inizia alle undici. » Sie plant den Besuch an einem anderen Tag.",
    "evidence": [
      "Il museo è chiuso il lunedì.",
      "Il biglietto costa cinque euro.",
      "La visita guidata inizia alle undici."
    ],
    "objectives": [
      "Öffnungszeiten und Besuchsbedingungen auf Italienisch verstehen."
    ],
    "questions": [
      {
        "id": "case-it-museum-1",
        "type": "choice",
        "prompt": "An welchem Tag ist das Museum geschlossen?",
        "options": [
          "Montag",
          "Freitag",
          "Sonntag"
        ],
        "answers": [
          "Montag"
        ],
        "feedback": "Il lunedì bezeichnet den Montag.",
        "points": 1
      },
      {
        "id": "case-it-museum-2",
        "type": "choice",
        "prompt": "Wann beginnt die Führung?",
        "options": [
          "Um 5 Uhr",
          "Um 11 Uhr",
          "Um 12 Uhr"
        ],
        "answers": [
          "Um 11 Uhr"
        ],
        "feedback": "Alle undici bedeutet um elf Uhr.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-it-museum",
    "subject": 4,
    "kind": "knowledge",
    "version": 1,
    "title": "Italienisch: Artikel und Präsens",
    "objectives": [
      "Einfache Artikelwahl, essere und avere unterscheiden."
    ],
    "questions": [
      {
        "id": "test-it-museum-1",
        "type": "choice",
        "prompt": "Welcher bestimmte Artikel ergänzt « ___ libro »?",
        "options": [
          "la",
          "le",
          "il"
        ],
        "answers": [
          "il"
        ],
        "feedback": "Libro ist maskulin; vor l steht hier il.",
        "points": 1
      },
      {
        "id": "test-it-museum-2",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Noi ___ studenti » von essere?",
        "options": [
          "siamo",
          "sono",
          "siete"
        ],
        "answers": [
          "siamo"
        ],
        "feedback": "Noi siamo ist die erste Person Plural.",
        "points": 1
      },
      {
        "id": "test-it-museum-3",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Io ___ un biglietto » von avere?",
        "options": [
          "hai",
          "ho",
          "ha"
        ],
        "answers": [
          "ho"
        ],
        "feedback": "Io ho bedeutet ich habe.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-de-edit",
    "subject": 5,
    "kind": "case",
    "version": 1,
    "title": "Eine sachliche Textredaktion",
    "context": "Eine Redaktion erhält den Entwurf: « Weil die Bibliothek renoviert wird, bleibt sie bis Freitag geschlossen. Die Rückgabe ist am Samstag wieder möglich. » Die Redaktion muss Satzstruktur und Inhalt prüfen.",
    "evidence": [
      "Kausalsatz mit weil",
      "Hauptsatz mit bleibt",
      "Rückgabe ab Samstag"
    ],
    "objectives": [
      "Nebensatzstruktur und textgestützte Schlussfolgerungen erkennen."
    ],
    "questions": [
      {
        "id": "case-de-edit-1",
        "type": "choice",
        "prompt": "Welche Aussage nennt den Grund der Schließung?",
        "options": [
          "Die Bibliothek wird renoviert.",
          "Freitag ist ein Feiertag.",
          "Es fehlen Bücher."
        ],
        "answers": [
          "Die Bibliothek wird renoviert."
        ],
        "feedback": "Weil leitet die im Text genannte Begründung ein.",
        "points": 1
      },
      {
        "id": "case-de-edit-2",
        "type": "choice",
        "prompt": "Welcher Satz gibt die Information zur Rückgabe korrekt wieder?",
        "options": [
          "Rückgabe ist bis Freitag möglich.",
          "Rückgabe ist am Samstag wieder möglich.",
          "Rückgabe ist dauerhaft unmöglich."
        ],
        "answers": [
          "Rückgabe ist am Samstag wieder möglich."
        ],
        "feedback": "Der zweite Satz nennt Samstag als Zeitpunkt der Wiederaufnahme.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-de-edit",
    "subject": 5,
    "kind": "knowledge",
    "version": 1,
    "title": "Deutsch: Syntax und Textlogik",
    "objectives": [
      "Subjekt, Nebensatzstellung und argumentative Verknüpfungen erkennen."
    ],
    "questions": [
      {
        "id": "test-de-edit-1",
        "type": "choice",
        "prompt": "Was ist das Subjekt in « Den Bericht liest die Schülerin »?",
        "options": [
          "Den Bericht",
          "liest",
          "die Schülerin"
        ],
        "answers": [
          "die Schülerin"
        ],
        "feedback": "Die Schülerin steht im Nominativ und stimmt mit dem Prädikat überein.",
        "points": 1
      },
      {
        "id": "test-de-edit-2",
        "type": "choice",
        "prompt": "Welche Variante hat im Standarddeutschen korrekte Verbendstellung?",
        "options": [
          "obwohl es regnet",
          "obwohl regnet es",
          "obwohl es regnen"
        ],
        "answers": [
          "obwohl es regnet"
        ],
        "feedback": "Die unterordnende Konjunktion obwohl leitet einen Nebensatz mit finitem Verb am Ende ein.",
        "points": 1
      },
      {
        "id": "test-de-edit-3",
        "type": "choice",
        "prompt": "Welches Bindewort drückt einen Gegensatz aus?",
        "options": [
          "deshalb",
          "jedoch",
          "zudem"
        ],
        "answers": [
          "jedoch"
        ],
        "feedback": "Jedoch kennzeichnet eine Gegenüberstellung.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "case-la-garden",
    "subject": 6,
    "kind": "case",
    "version": 1,
    "title": "Eine lateinische Miniatur",
    "context": "Ein kurzer selbst verfasster Übungstext lautet: « Puella in horto librum legit. Amicus puellae ad hortum venit. Puella librum amico dat. » Die Namen der Figuren bleiben offen.",
    "evidence": [
      "Puella in horto librum legit.",
      "Amicus puellae ad hortum venit.",
      "Puella librum amico dat."
    ],
    "objectives": [
      "Kasusfunktionen und einfache Handlungsfolge aus dem Text erschließen."
    ],
    "questions": [
      {
        "id": "case-la-garden-1",
        "type": "choice",
        "prompt": "Was liest das Mädchen im ersten Satz?",
        "options": [
          "Einen Brief",
          "Ein Buch",
          "Eine Inschrift"
        ],
        "answers": [
          "Ein Buch"
        ],
        "feedback": "Librum ist Akkusativ Singular von liber, Buch.",
        "points": 1
      },
      {
        "id": "case-la-garden-2",
        "type": "choice",
        "prompt": "Wem gibt das Mädchen im dritten Satz das Buch?",
        "options": [
          "Dem Freund",
          "Dem Gärtner",
          "Der Lehrerin"
        ],
        "answers": [
          "Dem Freund"
        ],
        "feedback": "Amico ist hier Dativ Singular und bezeichnet den Empfänger.",
        "points": 1
      }
    ],
    "status": "draft"
  },
  {
    "id": "test-la-garden",
    "subject": 6,
    "kind": "knowledge",
    "version": 1,
    "title": "Latein: Kasus und Präsens",
    "objectives": [
      "Nominativ, Akkusativ und Verbkongruenz in Grundformen unterscheiden."
    ],
    "questions": [
      {
        "id": "test-la-garden-1",
        "type": "choice",
        "prompt": "Welche Form von puella ist Nominativ Singular?",
        "options": [
          "puellam",
          "puellarum",
          "puella"
        ],
        "answers": [
          "puella"
        ],
        "feedback": "Puella ist die Nominativform der a-Deklination im Singular.",
        "points": 1
      },
      {
        "id": "test-la-garden-2",
        "type": "choice",
        "prompt": "Welche Form von servus ist Akkusativ Singular?",
        "options": [
          "servum",
          "servi",
          "servus"
        ],
        "answers": [
          "servum"
        ],
        "feedback": "Die Endung -um ist hier Akkusativ Singular.",
        "points": 1
      },
      {
        "id": "test-la-garden-3",
        "type": "choice",
        "prompt": "Welche Form ergänzt « Nos libros ___ » von legere?",
        "options": [
          "legit",
          "legimus",
          "legunt"
        ],
        "answers": [
          "legimus"
        ],
        "feedback": "Nos verlangt die erste Person Plural: legimus.",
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
    "id": "case-ja-classroom",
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
        "id": "case-ja-classroom-1",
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
        "id": "case-ja-classroom-2",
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
    "id": "test-ja-classroom",
    "subject": 8,
    "kind": "knowledge",
    "version": 1,
    "title": "Japanisch: Partikeln und Höflichkeitsformen",
    "objectives": [
      "Thematische Partikel, Zielmarkierung und einfache Höflichkeitsform erkennen."
    ],
    "questions": [
      {
        "id": "test-ja-classroom-1",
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
        "id": "test-ja-classroom-2",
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
        "id": "test-ja-classroom-3",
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
  }
];
if(typeof module!=='undefined')module.exports=NOVA_ASSESSMENTS;
