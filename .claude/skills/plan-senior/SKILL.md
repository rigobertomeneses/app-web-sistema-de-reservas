---
name: plan-senior
description: Turns a technical request into a traceable, resumable plan BEFORE touching code - frozen request, plan index, diagnosis, progress board, validation matrix and one file per phase with checklist, footprint, gates and rollback. Use when asked to "plan this", "analyze first", "don't implement yet", for irreversible changes or anything touching money, data or customers, or work that will span several sessions.
---

# Plan Senior

Keeps three things apart that usually get mixed up and destroy traceability:

```
what was asked  ≠  what was analyzed and proposed  ≠  what was implemented and verified
```

**Writing the plan is neither approving nor implementing it.** Planning and implementing happen in different turns.

## 0. Load the project overlay first

Read, in order of authority: organization instructions, `.claude/plan-senior.local.md`, the root and nested
`CLAUDE.md`, `.claude/skills/`, and previous plans. Take from them the real environments and which ones are
read-only, the lint/type/test commands, **commands that look read-only and are not** (a test suite that recreates
the local database, a start script that runs migrations), irreversible integrations and where plans live.

If there is no overlay, say so in the plan and do not invent database names, commands or environments.

## 1. Pick the ceremony level by risk, not size

| Level | When | Files |
|---|---|---|
| Light | Small, reversible, one component | `00` + `01` with the checklist inside |
| Standard | Crosses components, local data, API contracts | `00`–`05` + `phases/` |
| Critical | Money, remote databases, irreversible integrations, secrets or PII, customer-facing output | Everything, plus the review the overlay requires |

A Critical plan with empty sections is worse than an honest Light one. Every section must change a phase, a test,
a risk or a decision.

## 2. Files

```
plans/YYYY-MM-DD-<topic>/
├── 00-original-request.md   FROZEN: the request, verbatim
├── 01-plan.md               index: file map, objective, scope, decisions, requirements, footprint, gates,
│                            risks, rollback, estimate
├── 02-diagnosis.md          measured findings
├── 03-reuse.md              which existing piece solves each need (optional)
├── 04-progress.md           board, dated log, owner's pending items, RESUME POINT
├── 05-validation.md         what is measured per phase; what needs an explicit OK
└── phases/F0-<topic>.md …   status, footprint, checklist, "done when", links
```

Each fact lives in one file. Stable IDs (`RQ-*`, `D-*`) cross-reference files. Templates in `templates/`.

Plan states: `DRAFT → APPROVED → IN PROGRESS → DONE`, plus `BLOCKED` and `CANCELLED`. Never mark `APPROVED`
without a later message from the owner, and never mark `DONE` because it is "almost there".

## 3. Rules

1. **Planning is read-only.** Read code, `git status/log/diff`, `SELECT` queries, open the app. Do not edit, migrate,
   commit, deploy or run test suites: if a test run is really needed, it becomes phase 0 of the plan.
2. **Record every accidental mutation**, even if restored: what changed, how it was noticed, how it was restored.
3. **No invented state.** Evidence is a command plus its output in this session. Label facts, interpretations and
   hypotheses.
4. **A diagnosis needs a decisive test** that rules out the second most likely cause before phases are proposed.
5. **Scope is not authorization.** Implementing, touching the local database, reading or writing a remote database,
   running an external integration, committing, pushing and deploying are separate gates.
6. **Estimates as ranges** (best / likely / worst), prioritized by business impact.
7. **The smallest change that solves the problem.** Follow the existing pattern of the closest module, no drive-by
   refactors, no new dependencies without a decision, additive before destructive. Each phase declares its footprint:
   what it touches, which pattern it follows and what it explicitly does not touch.
8. **Ask decisions, not data.** Open decisions go to the owner in one batch with a recommendation each
   (see `ask-questions`). Whatever can be measured is measured.

## 4. Validation cadence

Lint and type checks of touched files run during development. Test suites, browser E2E and mobile E2E run when the
owner asks or the project overlay requires them; by default the plan writes them, schedules **one run at the end**,
and records anything not run as `NOT RUN`, never green. Measuring what the plan claims (a request, a query, a screen)
always happens.

## 5. Stop conditions

Ambiguity about which environment or database an action hits · an exposed secret · an external write whose effect
cannot be predicted or undone · a regression in a flow that used to work · database, API and UI disagreeing ·
artifacts in the diff that should not be versioned.

## 6. Rollback is not "revert the commit"

Write what stops first, what state is restored, which data is kept, what is never deleted, how recovery is verified.
Reverting code does not revert effects: an email already went out, an invoice was already issued.

## 7. Hand-off

End the planning turn with the plan path, the findings that change the decision, **"Plan created; implementation not
started"**, and a single approval message the owner can paste.
