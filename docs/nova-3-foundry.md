# NOVA 3.0 · Themenlabor

Öffne unter **Wissen** eine Lektion und wähle **Themenlabor öffnen**. Der Einstieg steht auch in der geführten Lektion und der Lernübersicht. Die erste Erweiterung nutzt geprüfte Referenzen auf vorhandene ATLAS-Inhalte. Die Generatoren erzeugen Übungsvarianten für unterstützte Themen. Andere Themen erhalten verfügbare Erklärungen, fachliche Verbindungen und vorhandene Aufgaben.

## Architektur und Grenzen

- **FOUNDRY** komponiert Pakete aus konkreten Lernbausteinen, Querverweisen und Aufgaben. Die erste Auswahl übernimmt das Kernprinzip vor Beispielen und typischen Fehlern. Das Lernprofil bestimmt die anfängliche Schwierigkeit. Die Mengenoption begrenzt Aufgaben pro Paket. Erneute Erweiterungen bevorzugen bisher unverwendete Prompts. Der normalisierte Aufgabentext erkennt Wiederholungen und die Aufgabenfamilie begrenzt mehrfachen Kompetenzerwerb.
- **INFINITY** bleibt für die vorhandenen Generatoren zuständig. Für Prozentrechnung, Statistik und Energiefluss im Ökosystem kommen je drei fachlich verschiedene Aufgabenwege hinzu. Die Paket-ID enthält Themenversion, Seed, Schwierigkeit und Umfang. Ein Seed und dieselbe Folge bereits belegter Aufgaben liefern dieselben Varianten.
- **ACTIVE und EXPERIENCE** nutzen die vorhandene Aufgabenansicht mit Feedback und normaler Lernhistorie. Zwei kleine Modelle erlauben Vorhersage, Variation und Einsicht in das Resultat. Pakete wählen nach Budget Übungsfragen und bevorzugen Aufgaben ohne richtigen Versuch. Für passende Lernknoten stehen Verweise auf REALITY, FORGE, DEBUGGER und fällige MEMORY-Wiederholungen bereit. Die virtuelle Lernpartnerfrage nutzt eine konkrete DEBUGGER-Fehlvorstellung mit Selbstkontrolle.
- **VAULT** speichert pro Thema in IndexedDB. Generieren und Importieren reservieren die maßgebliche Datenbanktransaktion vor dem Lesen. Inhalte bleiben auch bei Undo und im Papierkorb intern referenzierbar. Der Änderungsverlauf speichert Paketmetadaten und versteckte Einträge. ATLAS und das persönliche NOVA-Profil bleiben getrennte Speicher. Gruppenexporte enthalten Pakete, Status, Namen und versteckte Einträge. Der bestehende Profil-Export sichert Lernfortschritt.
- **SENTINEL** prüft Schema, Wissensversion, erlaubte Referenzen, Paketidentität, Seed, Regeln und Dubletten. Importierte Texte werden nicht als HTML oder JavaScript ausgeführt. Die Prüfschritte sind regelbasiert. Die unabhängige fachliche Begutachtung bleibt ein eigener Schritt.

Die sechs Pilotbereiche sind Mathematik, Statistik, Wirtschaft, Französisch, Geschichte und Ökologie. Der Umfang hängt vom Themenbestand ab. Geschichte zeigt vorhandene fachliche Inhalte und Aufgaben. Die neuen parametrischen Aufgabenwege liegen bei Prozentrechnung, Statistik und Energiefluss.

## Prüfung und Fortsetzung

```sh
python scripts/build.py
node scripts/test-foundry.cjs
node scripts/browser-smoke.cjs
```

Browserprüfungen decken parallele Erstgenerierung, Speicher-Rollback, Abbruch, Export, doppelten Import und Offline-Neuladen ab.

Der nächste Schritt ist die Erweiterung von Paketen um echte, versionierte Inhaltsvarianten und die Abnahme fachübergreifender Erlebnisabläufe. Dazu zuerst einen vorhandenen REALITY-Fall und eine FORGE-Aufgabe mit expliziten fachlichen Übergängen verbinden. Danach Varianten, Bewertungsgrenzen und Rückkehr in derselben Browserreise prüfen. Noch offen bleiben der vollständige Katalog aus 50 eigenständigen Mechaniken, die langfristigen Inhaltsziele, semantische Ähnlichkeit, Worker, endgültiges Löschen sowie formatübergreifende Migrationen und fachliche Abnahmen.
