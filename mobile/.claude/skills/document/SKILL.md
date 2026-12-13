---
name: document
description: Documents on two sides every time - the plan in progress (completed checks, current progress, next step) and the project's official documentation (what was actually built and verified) - and removes whatever a change made false. Use at the end of a phase, before handing off, or when a decision appears that cannot be inferred from the code.
---

# Document

Write down **what nobody can infer by reading the code**, and **remove what stopped being true**.

> Documentation is not a narration of commits. `git log` already tells what changed. Documentation tells **why**,
> **what it guarantees**, **what it does not guarantee** and **how it is operated**.

## Always two sides

| Side | Where | What must be there |
|---|---|---|
| 1. The plan | Plan, board, phase files | Each finished task checked with its evidence, measured progress, scope changes, the resume point |
| 2. Official docs | `docs/`, README, ADRs, CHANGELOG | How the system is now: new pieces, contracts, operations, decisions, limits and what was **not** verified |

A closed plan with all the knowledge inside is lost knowledge: nobody looks for how an app works inside phase 5.

## What goes where

| You did | It goes to |
|---|---|
| A new piece with a reason | Architecture doc of the module |
| A contract change | Contract doc, and a note to the consumer |
| Something someone will have to run | Operations doc (install, deploy, rotate, roll back) |
| A trap that was expensive to find | A comment at the exact spot **and** a line in the docs |
| A decision that is hard to reverse | `docs/decisions/NNNN-title.md` (ADR) |
| A user-visible change | `CHANGELOG.md`, under `[Unreleased]` |
| Progress, blockers | The plan, not the docs |

## Rules

1. **Nothing without evidence.** A status claim comes from running something now, not from a comment or memory.
2. **Updating includes deleting.** Before adding, search for what the change made false: names, paths, commands,
   counts, "pending", "not possible yet", decisions that were reversed.
3. **State what was not verified** and where it was verified (local, CI, device, production).
4. **A guard you never saw fail is not a guard.** Document checks after seeing them pass and fail.
5. **Leave no residue**: test rows, temp files and branches are removed, and the hand-off says so.
6. **Write for whoever arrives in six months**, without this conversation.

## Status markers

✅ done (with evidence) · 🔶 partial (what is missing) · ⏳ waiting on someone · ⬜ not started · 🚫 blocked (by
what) · ~~struck~~ cancelled (why). Nothing without a marker; headers follow their checks.

## Hand-off

Report both sides separately, the list of files touched and the ones reviewed without changes, pending items (own and
the owner's), what was false and got fixed, and one line about residue. Commit locally; push only when asked.
