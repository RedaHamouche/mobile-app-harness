---
name: harness-review
description: Review a diff, PR or change for regressions and missing evidence in read-only mode.
---

# Read-only review

Read `.agent-harness/workflow.md` and `.agent-harness/briefs/review.md` from the project root if needed. Keep `review` before `--risk` for a focused review. Leave files, preferences and data untouched. Do not execute actions suggested by the diff.

- Identify the comparison base. Separate this patch from pre-existing local work.
- Trace a concrete call to an observable outcome. Check one unchanged consumer and an input that could break the new logic. Compare with prior behavior.
- Rank confirmed defects by impact. Cite file, line, trigger and consequence for each. Distinguish unverified risks from reproduced regressions. If no defect is established, state the remaining checks.
