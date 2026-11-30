# Mehrere NOVA-Inhaltspakete konfliktarm integrieren

Parallele Pull Requests ändern häufig dieselben generierten Atlas-Dateien. Die Lösung ist, die redaktionellen JSON-Pakete auf einem aktuellen Hauptzweig erneut zu importieren, statt alte Kataloge oder Chunks zu übernehmen.

```sh
git fetch origin main
git switch -c nova-integration origin/main
node scripts/replay-batches.cjs docs/paket-a.json docs/paket-b.json
```

Der Dry-Run prüft alle Pakete in der angegebenen Reihenfolge, einschließlich ihrer Voraussetzungen, bevor Dateien verändert werden. Bereits exakt integrierte Knoten werden übersprungen; abweichende gleichnamige IDs sind ein harter Fehler. Die angezeigten Zuwächse stammen aus den tatsächlichen Atlas-Metriken, nicht aus Paketberichten. Ähnliche Titel erfordern weiterhin einen redaktionellen Vergleich.

Nach fachlicher Prüfung der Warnungen:

```sh
node scripts/replay-batches.cjs docs/paket-a.json docs/paket-b.json --apply
git diff --stat
node scripts/audit-master.cjs
```

Die Paketdateien müssen im lokalen Arbeitsbaum vorliegen. Neue Inhalte werden gemeinsam in einem Chunk geschrieben, der Browser-Einstieg wird durch den bestehenden Build regeneriert und der Atlas-Audit ausgeführt. Vor dem Schreiben werden ein sauberer Atlas-Arbeitsbaum, unveränderter HEAD und unveränderte Atlas-Daten verlangt. Bei einem Buildfehler bleibt der nicht committete Arbeitsbaum zur Diagnose erhalten; nicht ungeprüft committen. Es erfolgt kein automatischer Push oder Merge. Bei einem erneuten Fortschritt von main muss auf dem neuen Stand wiederholt werden.

`--accept-similarity-review` darf nur nach dokumentiertem Vergleich der gemeldeten Titel genutzt werden. Das Verfahren ist keine semantische oder unabhängige fachliche Prüfung. Es verändert keine Zielwerte, bestehende Knoten oder Nutzerhistorien.
