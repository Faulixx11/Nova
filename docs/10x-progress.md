# NOVA 10X – Foundation 01

The immutable baseline is commit `8af2caa0ad01c92746071344371228b0e88ea745`; see [its CI audit](https://github.com/Faulixx11/Nova/actions/runs/46471578773) and `10x-baseline.json`. The previous 2× goals remain historical. This milestone does not claim that content has already been multiplied.

## Implemented in this change
- Shared browser/CLI 10× goals, derived from actual counts; existing 205 subjects retained. Numeric completion is not editorial review or semantic deduplication.
- Refreshed dashboard, 5–60-minute selection, prominent recommendation and adaptive plan, luminous theme in light and dark, explicit reduced-motion support.
- Indexed subject/category/node lookups (stable arrays, no data/schema changes). Startup still eagerly loads the atlas; lazy loading remains open.
- Five authored Learning Adventures with 20 decisions, specific explanations and an explicit concluding assessment: French, ecology, geography, business/math and history/source criticism. Optional; no XP, no mastery claim, no changes to learning history. These are separately authored draft content, not counted as atlas nodes or tasks. In-memory adventure position resets when reloaded; persistent adventure resume remains open.
- Updated metric, scenario-structure and browser regression fixtures. CI results must be checked before merging.

## Remaining work
- Freeze additional category definitions and derive their initial counts at the pinned baseline, not at a moving current commit. Script `node scripts/audit-10x.cjs` requires the baseline commit in local history. Zero-count categories need an explicit nonzero development target rather than 10×0.
- Every existing domain: genuine expansion of breadth and depth, qualified source review, semantic deduplication, reference validation, all required additional learning formats and accessible flashcards.
- Lazy content loading and virtualization at target scale; expanded adaptive feedback, additional adventures, optional milestones, mobile/browser and offline regression; verified deployment.
- No complete 10× release until all numeric and qualitative requirements are fulfilled.

## Batch 02 — 39 previously single-node subjects and dedicated flashcards
- 39 individually written learning nodes / new main topics across all formerly one-node subjects, 156 exercises, 234 study sections, 39 self-checks, 78 authored flashcards. All added to existing courses and topic trees; the 222-domain catalog is retained.
- Real flashcard frontend (home and review page), subject filter, session length, explicit reveal and self-assessment, persistent schedule based on the existing FSRS-6 equations, separate from automatically graded exercises and XP. Incorrect self-assessment becomes due in ten minutes. Existing profiles remain valid.
- Dedicated flashcard baseline was zero, so a separate positive target of 42,880 (two cards per 21,440 target nodes) is explicitly adopted. Exact normalized question/answer pairs count once.
- CI now runs the supplemental audit against the pinned historical commit and current tree, rather than redefining targets. Structural counts and draft content are not independent review.
- Tests cover queue, scheduling, retention settings, backup validation, deduplication, desktop/mobile browser flow and persistence. Results must be verified before merge.
- Outstanding: independently verify the new text and previous corpus; reach the 10X numerical goals and all formats; further scalability, broader content batches and pedagogical quality. No completion claimed.

Concurrent main integration: seven overlapping draft concepts were replaced with different follow-up lessons (logistic growth, uncertainty propagation, heat capacities, Reynolds number, capacity factor, shadow prices and annuity present values). All previously merged IDs and the editorial importer remain unchanged. The batch still adds 39 new topics and 78 cards.

Second concurrent integration: four overlapping topics (NDVI, pure Nash equilibrium, stationary Markov distributions, authority data) were replaced with atmospheric correction, mixed strategies, hitting time, and controlled subject indexing. Verified supplemental counts are now fixed in the baseline manifest; the supplemental audit rejects baseline drift. Knowledge-test and interaction counts remain structural proxies, not proof of the complete requirements.


## Adventure expansion 09
Four independently authored decision scenarios (museum provenance, statistical reasoning, project dependencies, deductive logic), 16 new decisions with option-specific explanations. The catalogue now has 9 adventures. A separate local saved run per scenario preserves selected feedback, completed decisions and result review across reloads, with optional backward-compatible backup validation, no XP or mastery changes, and no new navigation. Unit and mobile browser fixtures added; full CI required. Scenario content is draft, no independent review. Goals unchanged.

## Batch VOCAB 10 – structured vocabulary and reachable learning
- 12 new practical city-orientation lessons for Portuguese, Dutch, Swedish, Polish, Danish, Norwegian (Bokmål), Finnish, Romanian, Hungarian, Esperanto, Indonesian and Turkish: 360 independently authored language/headword/meaning entries, 48 exercises, 60 teaching sections, 24 self-checks.
- Vocabulary is a dedicated metadata schema on actual FSRS cards, not an arbitrary label on generic recall questions. A deck filter distinguishes vocabulary and knowledge cards. Each entry is counted once by normalized language, headword and meaning; a card and a vocabulary entry may describe the same item and must not be added together.
- Existing flashcard reviews, other learning progress and course IDs are unchanged. The new vocabulary goal is the previously specified 3,300 entries (not an invented historical 10× baseline). The audit and live analytics use the same count.
- New content remains draft. Translations, dialect variants and grammar require independent dictionary/native-speaker review. No such review is claimed. Historical replay against the pinned batch base, validation and mobile browser flow are required before merge.


## Static visualizations 10
Six authored, distinct educational diagrams in existing course nodes (critical path, open interval, lake stratification, GIS raster/vector, insect regions, cyclic group). Accessible SVG, text alternatives, pedagogical purpose and caption, available in guided and book views, no new menu or network dependency. Dedicated audit excludes interactive-model counts and validates course reachability, exact duplicate SVGs and safe markup. Fixed target 400 retained; historical baseline remains null (not newly asserted zero). New source files included in offline build. Drafts; independent editorial review and broader diagram coverage remain open. CI required.

## Maximization batch 10 — adventure content and planner scaling
Five original four-stage adventures (GIS, acoustics, software testing, public programme evaluation and proportional reasoning) add 20 distinct decision prompts with option-specific explanations. All are fictional educational scenarios and remain drafts; no independent source review claimed. Existing adventure IDs and saved runs remain intact. The activity planner now selects its best candidate with a stable linear scan instead of repeatedly sorting the entire candidate pool, preserving ranking and tie behavior. CI compares the actual old and new implementations on synthetic target-size data (21,440 nodes, 85,760 tasks) across eight modes. Synthetic fixtures never count as teaching material. Full browser and CI results pending; no goal changed.
