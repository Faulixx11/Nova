# NOVA: konservative Inhaltsprüfung

`node scripts/audit.cjs --subjects` berichtet Rohbestand und Qualitätsindikatoren.
`node scripts/audit.cjs --require-targets` prüft die Mindestziele anhand eindeutiger normalisierter Aufgabensignaturen und Hauptthemenbezeichnungen pro Fach, nicht allein anhand der Datensätze.

- `stats.tasks` und `stats.mainTopics`: gespeicherte Datensätze; `quality.countedTasks` und `quality.countedTopics`: konservativer exakter Bestand.
- Aufgabenidentität berücksichtigt Typ, normalisierte Frage, Antwortoptionen, Lösungen und strukturierte Felder; IDs, Aufgabenfamilien und Reihenfolge ungeordneter Optionen erhöhen die Zahl nicht.
- Identische Aufgaben mit unterschiedlichen Antwortschlüsseln sind fachlich zu prüfen. Inhaltlich ähnliche Formulierungen, Synonyme und fachübergreifende Dubletten erfordern redaktionelle Prüfung.
- Tiefenstatistik, fehlende Lernziele, Beispiele, Fehlerhinweise, Methoden, Aufgabenfeedback und Quellenstatus dienen der Priorisierung. Wortzahl ist kein Qualitätsnachweis.
- Die Quelle als URL und ein gespeicherter Prüfstatus belegen keine unabhängige fachliche Freigabe.
- Bestehende Aufgaben, Lernfortschritte und IDs bleiben erhalten; der Audit löscht nichts.

Tests: `node scripts/test-metrics.cjs` einschließlich veränderter Antwortreihenfolgen, unterschiedlicher korrekter Lösungen und wiederholter Themenlabels. CI muss vor Veröffentlichung erfolgreich sein.

## Einheitliche Live-Metriken
Browser und Node verwenden dieselbe Funktion `Engine.auditMetrics`. Die Analyseansicht zeigt die exakt bereinigten Aufgaben- und Themenzahlen, Quellenhinweise, Tiefenindikatoren sowie nach rechnerischer Abdeckung geordnete Fachbestände. Die Funktion ist lokal und wird in der Oberfläche pro geladenem Atlas zwischengespeichert. Browser-Smoke-Test vergleicht die angezeigten Werte mit dem Audit und prüft die Detailnavigation.
