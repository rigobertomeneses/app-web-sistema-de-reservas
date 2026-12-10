---
name: progress-report
description: Reports how active plans are going - what is done, which phases or tasks remain and the percentage, overall and per phase - with own pending items and items waiting on the owner listed separately. Read-only. Use when asked "how far along are we?", "what is left?", "what percentage?".
---

# Progress report

Answer fast **what is done, what is left and in what percentage**. Numbers are approximate: they give an idea, they
are not an audit. **Read-only**: this skill never edits the plan.

## Steps

1. Find the plans worked on in this session (or the most recently modified `04-progress.md` under the plans folder).
2. Count from the tables, now: phases done / total, checklist items `[x]` / total per phase.
3. Report:

```
Plan <name> — ≈ 62 %  ████████████░░░░░░░░  Done 31/50
F0 Base        100 %  ████████████████████
F1 Workflow     80 %  ████████████████░░░░  (missing: release notes)
F2 API          10 %  ██░░░░░░░░░░░░░░░░░░
```

4. Then two short lists: **own pending items** and **waiting on the owner** (approvals, credentials, decisions).
5. One line with the resume point as the plan states it.

Never round a phase to 100 % while it has an unchecked item.
