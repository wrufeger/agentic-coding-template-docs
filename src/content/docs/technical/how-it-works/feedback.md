---
title: Sending feedback
description: The mechanics of feedback - modes, the local mode, cadence and scope, the calls of feedback.py, the local copy and the local incident log.
sidebar:
  order: 6
---

This page adds the mechanics behind [Sending feedback](/agentic-coding-template-docs/guides/feedback/): what each mode does, what the cadence and the scope collect, which calls send, and what stays on your machine.

## Modes

Three keys in the Feedback section of `docs/ai/config.md` control feedback: `feedback`, `feedback-cadence` and `feedback-scope`. The mode is the value of `feedback`:

| `feedback` | Behavior |
| :--- | :--- |
| `off` | nothing is sent on its own |
| `confirm` | the assistant shows you the payload and asks |
| `automatic` | the payload is sent without asking |
| `manual` | entries are collected but never sent on their own; only the `act-feedback` skill sends |
| `local` | nothing is ever sent to the template author; findings become backlog entries in your project |

`python .act/scripts/feedback.py --enable [--mode off|confirm|automatic|manual|local]` sets the mode; `--enable` without `--mode` means `automatic`, which sends without asking; `--disable` turns it off.

## Mode `local`

With `feedback: local` the project never sends anything: `feedback.py --send` (also with `--force`), `--direct` and `--add` refuse and point to the backlog, `--plan` shows nothing, and reminders never fall due.

What would otherwise go out becomes a backlog entry in your project (`entries.py new backlog`): a bug in the template itself, a sentence you write after `feedback:` (in your words, unchanged) and the recurring findings the feedback rule names (an impractical rule or format, a missing workflow, a needed workaround), which the assistant files without asking.

`/act-config feedback local` sets it too. The sections below apply to the other modes.

## Cadence and scope

`feedback-cadence` is an upper limit, never an obligation: `manual`, `immediate`, `hourly`, `daily`, `weekly` (the usual value) or `adaptive`, which learns from how often reminders are acted on or postponed. With nothing to report, nothing is sent, however short the cadence.

With `immediate`, `feedback.py --add` sends each entry when it is added (consent and mode still apply; `--help` says so), so `--send` with an empty outbox sends nothing and says so; `--send --force` sends anyway.

`feedback-scope` says what the assistant may collect **on its own**:

| Scope | Collects |
| :--- | :--- |
| `a` | metrics |
| `b` | rule and structure changes |
| `c` | tool usage: how many agents, skills and scripts exist, and how often each of the template's own skills and scripts was used since the last sending (a skill started by typing its slash command counts too). Your own skills and scripts appear only as one `own` count per kind, never by name. A send also counts the recorded reasons for reworked or escalated worker results per template role and tier since the last send; a role or tier of your own goes only as `own` / `other`, never by name. A send also counts how often the safety checks refused a call, per check and role and per check and class, as growth since the last send (at most 60 keys per group, `refusals` and `refusal_classes`; a role of your own goes only as `own`). No MCP server names are sent. |

The metrics of scope `a` count only the project's files (`git ls-files`), so a vendor, IDE or media folder that git ignores adds nothing; outside a git checkout, a directory or link that cannot be read is skipped. A finding written by hand always goes into the outbox, whatever the scope.

## The two calls

- **A sentence after the trigger** is sent with `feedback.py --direct "<text>"`. A reply address named in the same request is added as `--contact <address>`. The text goes unchanged, even with `feedback: off`, but never with `local`.
- **The trigger alone** (the skill `act-feedback`) previews the batch with `feedback.py --plan` and sends it under your mode and cadence.

## The local copy

- Every send writes a full copy of its payload to `.act-local/feedback/sent/` (gitignored, never leaves your checkout). Pending entries and bookkeeping live next to it in `.act-local/feedback/`.
- Worker measurements (`usage.py --estimates`) stay in `.act-local/usage.json` and are never part of a payload; only the reason counts and the check refusal counts of scope `c` go along, as counts without names of your own.
- The project's journal gets one entry per day, `<date>-feedback-sent.md`, with one line per send: the time, the kind of send (batch or direct message) and, for a batch, the number of entries and each entry's kind and title. The text of an entry and of a direct message is never recorded.

## The local incident log

Real faults (a protected file that was put back, a check that crashed, a hook that hit its [time limit](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#hook-time-limit) (kind `hook-timeout`), a model switch, a `warn` hit that let a write, a delete or a secret-file read through) are logged on your machine in `.act-local/incidents.jsonl`. At session start they are handed on as feedback entries of kind `incident`, not as an inbox report: one entry per kind of incident (kind, source, role, message and a count). They go into the outbox and out like any other feedback; with `feedback: local` each becomes a backlog entry, with `feedback: off` nothing is delivered. A name a project chose itself (a package's check module, its own role or tier) goes out as `other`. A failed restore of a protected file also files a todo for you, in every mode.

Only identifiers are logged, never a command or a path. `ACT_INCIDENT_LOG=off` in the environment pauses it for one run. `ACT_INCIDENT_ORIGIN=<mark>` adds an `origin` field to the log lines, so a test runner can tell its own probes' lines from your session's.

Refusals of the safety checks are counted silently, per check and role (in `.act-local/usage.json`), and go out with feedback of scope `c`. `doctor.py --inbox` files no question about them; it closes a still-open, unanswered question of the earlier kind with a note. Where the counts are not sent, the doctor report names them in one line.

`doctor.py --inbox` still asks in two cases, counted silently and with numbers only: a role gets the same rework reason 3 times in 7 days, or auto mode blocks calls 3 times in 7 days.

## Special cases

- **Mode not chosen:** new projects start with `confirm` whenever nobody chooses: a run without a terminal (as `act-setup` and `act-adopt` run it), an empty answer or three invalid ones.
- **Key missing:** a `config.md` without the `feedback` key counts as `off`.
