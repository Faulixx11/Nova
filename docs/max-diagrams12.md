# NOVA: visual expansion 12

Ten newly authored static educational diagrams linked to existing course nodes; meaningful captions and accessible text alternatives. No external assets or changes to mastery, saved progress, or existing content. All remain editorial drafts pending independent review. Browser smoke now exercises every static diagram on mobile and checks its text alternative; existing tests are retained. The immutable targets are unchanged. Existing main corpus untouched. New adventure work is deliberately excluded because PR #55 covers that area.

- Rote und nahinfrarote Reflexion (s139-10x08-ndvi)
- Kontrollpunkte und Endtangenten (s144-10x08-cubic-bezier)
- Stationäre Flüsse zwischen zwei Zuständen (s180-10x08-stationary-distribution)
- Artenzahl und Fläche im Potenzmodell (s185-10x08-species-area)
- Zwei reife RNAs aus einem Vorläufer (s187-10x08-alternative-splicing)
- Teilen und sortiert zusammenführen (s193-10x08-merge-sort)
- Drei Nebenklassen in Z modulo 6 (s207-10x09-cosets)
- Zwei Bit werden zu einem Bit (s178-10x09-conditional-entropy)
- Regelkarte mit zeitlicher Variation (s221-10x09-process-variation)
- Gleitender Mittelwert und kurzer Impuls (s140-10x02-filters)

Full audit, build and browser CI required before merge.

Integration update: PR #57 was merged concurrently; its RNA splicing diagram is retained rather than duplicated. This branch adds nine distinct diagrams on top of the existing 16. The combined count is 25. Previous isolated test suite passed; combined suite required before merge.

Reconciled with e7d400b5078d304fabbf458e5bae0b959bdf1e46: preserved the new assessment system and all atlas content, merged the nine distinct diagrams and retained the full mobile diagram test. Prior combined diagram CI succeeded; new combined CI required.
