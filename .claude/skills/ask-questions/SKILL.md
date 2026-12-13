---
name: ask-questions
description: Surfaces every open decision about the current work and resolves them in one interactive batch, with concrete options, the cost of each and a recommendation. Use when asked "any questions?", before a plan is finalized, or when the work is about to assume something nobody confirmed.
---

# Ask questions

Bring **everything still undecided** to the surface and resolve it in one pass, instead of discovering it task by task.

> **Ask decisions, not data.** If the answer can be measured by opening the code, the database or a log, it is not
> a question: it is a pending measurement. Measure it and use the result.

## 1. Collect what is really open

The current task's unconfirmed assumptions, the "not covered by this plan" section of active plans, pending items on
boards, and every "we assume X" written somewhere. Drop everything measurable.

## 2. Filter: only what changes the work

A question is asked only if two different answers produce different work.

| Ask | Decide and tell |
|---|---|
| Scope: what is in and what is out | A variable name, a file location |
| A cost the owner has to accept | Ordering of two independent tasks |
| Something that reverses an earlier decision | A reversible implementation detail |
| A product choice (what the customer sees or pays) | What the repository conventions already settle |
| Anything irreversible or touching third-party data | |

## 3. Ask interactively

- Use the interactive question tool, never a paragraph of questions.
- **Recommended option first**, labelled "(Recommended)".
- 2 to 4 real options. **Each option states what it costs**, especially the bad part.
- If an option contradicts something already decided, say so in the option.
- At most 4 questions per batch; decide the rest with explicit defaults and say which.

## 4. After the answer

Record each answer where the decision lives (the plan's decision log) with its reason, so nobody reopens it. If it
reverses something earlier, find the guard that protected the old behaviour and change it on purpose.
