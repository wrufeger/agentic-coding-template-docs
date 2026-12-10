---
title: From idea to commit in detail
description: The files, script calls, assignment and commit steps behind each step of the walkthrough.
sidebar:
  order: 1
---

This page adds the mechanics behind [From idea to commit](/agentic-coding-template-docs/concepts/walkthrough/): what each step does to the files, which scripts run and what the assignment and the commit hold. Names, ids and dates are the same invented ones as there. Which hook and check fires at each stage is on [From a chat message to code](/agentic-coding-template-docs/technical/how-it-works/lifecycle/).

## 1. The idea: the whiteboard

A hook files a message that begins with `idea:`, `todo:` or `note:` without a model turn. An `idea:` becomes a new section at the end of your own whiteboard, `docs/ai/whiteboard-alex.md`, word for word. The next session start notices it and has it processed. More on the whiteboard: [Work entries](/agentic-coding-template-docs/concepts/work-entries/#whiteboard).

## 2. The concept

Because of `R-work-idea-first` the assistant runs the `act-idea` skill. An `explorer` checks what exists, and the concept goes into `docs/project/concepts/round-countdown.md` with options, a recommendation, how it could fail and the way back.

## 3. The question file

One file per question, `docs/ai/inbox/Q9-...md`, with this header above the text shown on the main page:

```markdown
---
id: Q9
kind: question
for: all
status: open
created: 2026-03-12T09:41:07
---
```

The file formats are in [Work entries](/agentic-coding-template-docs/technical/files-and-formats/work-entries/).

## 4. Booking the answer

The assistant reads the question file again before booking. It records the decision in `docs/project/decisions.md`, marks the question `answered`, then `done`, and takes the extra condition along into the task.

## 5. Filing the task

The assistant files with `entries.py new ...`: the idea moves word for word into the backlog item `B21`, linked to the concept page, and the task `T14` gets a goal, check criteria and a size. Whenever it works, it records its state with `entries.py state T14 ...`.

## 6. The assignment and the result

The assignment to the `builder` carries a model tier, a cap on tool calls, a write scope and, because the worker runs tests, the tree they run in:

```text
Task T14, entry B21: show the remaining time of a round on phone and dashboard.
Tier: standard · Estimate: ~20 min · ~300k tkn fresh · ~6M tkn cache · Cap: 40
Write scope: app/static/**, app/rounds.py, tests/test_rounds.py
Tests: tests/test_rounds.py
```

The worker's result is at most 40 lines, with every assumption marked. The mechanics of caps, write scope and checks: [Roles and workers](/agentic-coding-template-docs/technical/how-it-works/roles/).

## 7. The commit steps

The main steps of `act-commit`, in the skill's own order:

- checks the evidence, and runs the project's lint, typecheck and test command once on the accepted state (builder and reviewer ran only the tests their `Tests:` line named; a full or end-to-end suite, an optional fourth `commands` entry, waits for the push),
- archives the finished task and question: they move into the archive under `docs/ai/work/archive/`, nothing leaves `docs/` before it stands in its monthly file, and their ids stay reserved,
- adds or tightens the journal entry,
- compares the index with this commit's paths and stops on anything staged outside them,
- commits by pathspec (never `git add -A`, and with `-- <paths>`, both sides of a rename); with the default changelog setting the same commit adds a line under `[Unreleased]` in `CHANGELOG.md` and keeps the section's head line and its highlights current.

The commit message follows `commit-format`; the default `auto` keeps the repo's own style.
