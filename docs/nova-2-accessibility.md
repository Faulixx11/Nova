# NOVA 2.0 – Barrierefreiheit

Der Chromium-Test prüft die Hauptnavigation und ausgewählte Abläufe in GENESIS, DEBUGGER, FORGE, REALITY und ECHO. Die mobile Sitzung nutzt einen Touch-Viewport mit 320 CSS-Pixeln. Die Desktop-Sitzung prüft die Darstellungsoptionen.

| Bereich | Prüfnachweis |
| --- | --- |
| Navigation | Sechs eindeutig benannte Schaltflächen, genau eine mit `aria-current="page"` und mindestens 44 × 44 CSS-Pixel große mobile Navigationsziele. |
| Tastatur | Sichtbarer Fokus am Sprunglink, Überspringen der Navigation bei erhaltener Lernroute, Fokuswechsel zu neuen Seitenüberschriften, Ergebnisfokus in GENESIS, ATLAS, DEBUGGER und FORGE sowie Rückkehr zum Suchknopf nach Escape. |
| Bedienelemente | Namen und Rollen der GENESIS- und DEBUGGER-Felder, FORGE-Beziehungseditor als Gruppe, REALITY-Modellzustand und Rückmeldung als Regionen sowie beschriftetes Reflexionsfeld. |
| Sichtbare Ergebnisse | DEBUGGER-Rückmeldung als Status, FORGE zeigt das Konstruktionsergebnis und REALITY fokussiert die nächste Entscheidung sowie die Auswertung. |
| Mobile Darstellung | Die geprüften Ansichten der fünf Systeme passen in die Viewportbreite. GENESIS, FORGE und REALITY lassen sich per Touch öffnen. |
| Darstellungsoptionen | Reduzierte Bewegung wird aus der Betriebssystemeinstellung übernommen. Die NOVA-Einstellung bleibt nach Neuladen erhalten. Der geprüfte Text von Primäraktion und Hauptnavigation erreicht in beiden Farbschemata ein Kontrastverhältnis von mindestens 4,5:1. |

Das Modul `scripts/browser-accessibility.cjs` verwendet dieselbe Playwright- und Server-Einrichtung wie `scripts/browser-smoke.cjs`. Führe für beide Prüfungen `python scripts/build.py` und anschließend `node scripts/browser-smoke.cjs` aus.

Die Tests lesen unter anderem Chromiums Accessibility Tree. Eine Prüfung der tatsächlichen Ansagen mit NVDA, VoiceOver und TalkBack ist weiterhin offen. Auch die Kontrastmessung deckt nur die ausgewählten Bedienelemente ab.
