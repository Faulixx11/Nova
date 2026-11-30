# NOVA 10X – Editorial queue

Run from a complete clone containing the immutable baseline commit:

```sh
node scripts/editorial-queue.cjs --self-test
node scripts/editorial-queue.cjs > editorial-report.json
```

The report combines actual shared audit metrics with a per-subject editorial backlog. It detects missing baseline IDs, unchanged baseline subjects, distinct titles, short teaching text, missing source URLs, missing task feedback and pending review. Prioritize the lowest coverage subjects and their highest-priority nodes. Ten times the baseline distinct title count (or ten titles for post-baseline domains) is an indicative planning heuristic, not a new binding target or proof of curriculum coverage. The immutable 10X baseline and all learning data remain unchanged.

The report is generated from the actual atlas; never substitute historical progress snapshots. The --require-targets flag additionally fails on unmet numerical targets. Neither this tool nor passing fixtures certify factual correctness, semantic uniqueness, accessibility or release readiness.

Verification in this development package: six pure JavaScript fixture assertions passed in the connector. Full Node execution against the actual repository, CI and browser testing remain pending. No new learning content, sources or independent review are claimed. Next: run the complete report on main, use the lowest-coverage subjects to author new original modules, and review short/source-deficient existing nodes.
