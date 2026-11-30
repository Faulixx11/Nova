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
