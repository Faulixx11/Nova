# NOVA – Consolidated assessment catalogue

This merge preserves all 116 already published records unchanged and incorporates distinct authored drafts from pinned revisions of #64, #66 and #67. The new inventory has 98 case studies, 98 standalone tests, 87 covered subjects and 490 independent questions. Identical content records are counted once even if a concurrent branch changed their identifiers. Exact normalized question and title checks passed in the integration script. Unpublished colliding IDs have been namespaced rather than overwritten; see mapping below. Independent editorial review and semantic deduplication are still required; none of these records counts towards atlas tasks or mastery. The existing target of 222 each remains unchanged.

## Source commits
- PR #64: 7c25d4989ee723b323dd7075b9c6ffb427cc654f; 32 records added after deduplication
- PR #66: afb2143628f0fb0bbf74ff8d451922ba95cdf5c7; 48 records added after deduplication
- PR #67: ae940204507eecef1fb6f4d8a8e3cb4f8f6320c0; 0 records added after deduplication

## Unpublished ID mapping
- #64: `case-en-library` → `case-en-library-p64` (including question IDs)
- #64: `test-en-library` → `test-en-library-p64` (including question IDs)
- #64: `case-it-station` → `case-it-station-p64` (including question IDs)
- #64: `test-it-station` → `test-it-station-p64` (including question IDs)
- #64: `case-de-argument` → `case-de-argument-p64` (including question IDs)
- #64: `test-de-argument` → `test-de-argument-p64` (including question IDs)
- #64: `case-latin-message` → `case-latin-message-p64` (including question IDs)
- #64: `test-latin-message` → `test-latin-message-p64` (including question IDs)
- #66: `case-ja-classroom` → `case-ja-classroom-p66` (including question IDs)
- #66: `test-ja-classroom` → `test-ja-classroom-p66` (including question IDs)
