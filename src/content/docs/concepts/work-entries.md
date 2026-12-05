---
title: Work entries
description: What lives in docs/ai/ - inbox, tasks, backlog, journal, archive, whiteboard, the board and the status line.
sidebar:
  order: 3
---

`docs/ai/` is the shared working memory of you and the assistant. Everything in it is a plain file, one file per entry, versioned with the project. Overviews such as the board are generated from these files and never maintained by hand.

| Folder | Holds | Written by |
| :--- | :--- | :--- |
| `docs/ai/inbox/` | everything waiting on a person | you and the assistant |
| `docs/ai/work/tasks/` | open tasks | the assistant |
| `docs/ai/work/backlog/` | ideas and change requests not yet built | the assistant |
| `docs/ai/work/ledger/` | the journal, one entry per step | the assistant |
| `docs/ai/work/archive/` | finished entries the project keeps (see Archive) | the assistant |
| `docs/ai/whiteboard-<identity>.md` | one whiteboard per person | you |

Workers (sub-agents) never write to `docs/ai/`; only the main assistant does (see [Roles](/agentic-coding-template-docs/concepts/roles/)). The project documentation under `docs/project/` is ordered by `R-docs-order`: a `README.md` with one line per file and subfolder in every folder of five or more entries, one topic per file, and a concept file is archived once it is decided or built: `entries.py archive <path>` moves it to `docs/ai/work/archive/`, `act-compact` folds it into its monthly file, and only then is it gone (see [Configuration](/agentic-coding-template-docs/concepts/configuration/)).

## Inbox

The inbox is the one place where something waits for you. Each file opens with YAML frontmatter between two `---` lines (`id`, `kind`, `for`, `status`, `created`), so Markdown editors and forges show the fields as metadata, and has one of four kinds. Tasks, backlog items, journal entries and the archive use the same frontmatter; entries in the older plain header form are still read, and `act-update` rewrites existing ones once:

| `kind` | Id | What it is | Status flow |
| :--- | :--- | :--- | :--- |
| `question` | `Q12` | a decision or question for you; you answer below its `**Answer:**` label | `open` → `answered` → `done` |
| `todo` | `U3` | a step only a person can take, filed once it is actionable | `open` → `done` |
| `report` | none | a tool's read-only report, for example from `doctor` or an adoption | `open` → `done` (read) |
| `note` | none | your own note; the assistant replies below it | `open` → `answered` → `done` |

An entry without a `kind` counts as `todo`. The `for:` field says whom an entry is addressed to: `all` or a person's workspace identity. A `done` entry is archived, whatever its kind (see Archive). A reply the assistant has promised, or a counter-check it expects from another session, is filed as a `todo` with `for:` naming whom or what it waits for (or `all`), so the promise outlives the session; `act-commit` asks "anyone waiting?" before it reports.

A chat message that begins with `todo:`, `note:` or `idea:` (any letter case) is a quick capture: with `quick-capture` on (the default), the `UserPromptSubmit` hook files it without a model turn, so it costs no tokens and does not interrupt a running task. `todo:` and `note:` become inbox entries marked `triage: open`; `idea:` becomes a new section at the end of your whiteboard (below). The assistant processes each `triage: open` entry right after the answered ones: it decides whom a todo is for or turns it into a backlog item, or replies below a note. Where the hook does not run, the assistant files the message itself (rule `R-human-capture`), with `entries.py new todo|note --triage`, which writes the same `triage: open` line.

A question is one file per question. Its heading is the question itself, ending in a question mark. Below it comes a hint of at most three sentences and no list; background and reasons stay in the backlog entry or concept it names. Then 2-5 options as lines `- **a)** …` (not a numbered list), one or two lines each with the effort, and a blank line before, between and after them. A recommended option always comes first, as a), and is marked `(Recommended)` right after the letter (`(Empfehlung)` with `language-docs: de`), not in bold, its reason closing the line in one sentence. Decisions that belong together may stand as numbered parts in one file (`**1. PART**`, options below it); the answer then reads `Q<n> 1a 2b`. A question without sensible options stays free text. An existing project's inbox README is not replaced by an update, so it may still show the older form. `entries.py new question` ends it with an empty `**Answer:**` label (`**Antwort:**` with `language-docs: de`); the answer goes below that label, and before booking one the assistant reads the file again so it never lands under a second label. A question filed under a given `--id` (or `--formerly`) gets the label too; a text that already starts a line with an answer label, in English or German, or a question filed with `--status answered`, gets no second one.

The assistant creates entries with `python .act/scripts/entries.py new <kind> <title>`; the [scripts reference](/agentic-coding-template-docs/reference/scripts/) lists every option.

Notes get a reply in one appended block of at most three lines of text, never inside your own words. Your words are never edited or deleted, only commented on underneath.

## Tasks, backlog, journal

- **Tasks** (`T7`): one file per open task with the goal and the check criteria. The first working-state line (`entries.py state T7 <text>`) or `entries.py start T7` writes `started:` into the frontmatter; the board then marks the task as running (or waiting, see below). The current working state itself lives in the gitignored `.act-local/state/`, not in the task file. The `for:` field says whose task it is; `all` or no field means shared.
- **Backlog** (`B5`): an idea or change request that is not built yet. It becomes a task when work on it starts. With `inbox-decisions: at-start` an entry may carry `decision: open` until work begins (see [Configuration](/agentic-coding-template-docs/concepts/configuration/)).
- **Journal**: one file per step, named `YYYY-MM-DD-<slug>.md`. Journal entries never get a short id. Old ones are later folded into monthly collection files (see Archive).

The assistant writes these entries right after the step that produced them ([`R-work-record-now`](/agentic-coding-template-docs/reference/rules/#r-work-record-now)). When an answer is booked, a commit made or a task finished, it also brings the open entries that step touches (a report, question, todo or backlog item that names it or rests on it) up to date in the same step: corrected, or archived once covered. An addition to an open entry is worked into the section it changes and replaces the assistant's own outdated text, never an addendum below; the order is the information, `## History` with one line per event and, last after `---`, `## Open` (headings in `language-docs`) with a question's options and the answer label as the last line, the missing parts of a task or backlog item, or a todo's step for you. A point handed from one entry to another is written into the receiving entry first, with its origin, and only then does the giver note the hand-over.

## Archive

Nothing leaves `docs/` before it stands in its monthly file: a finished entry is never deleted, only archived and later folded by `act-compact`. The former key `done-entries` and the command `entries.py purge` are gone (a leftover row is ignored and the update removes it; a `purge` call prints a notice), and a project that had `done-entries: delete` archives like every other. Finished tasks, backlog items, processed inbox entries, and decided or built concept files move to `docs/ai/work/archive/` under their old name, so the history stays readable and the overviews stay generated. The assistant does this when it closes out an accepted task (`act-commit`); a task, backlog item, inbox entry or concept file goes in one step with `entries.py archive <id|file>` (links to a concept follow it), an inbox entry gets `status: done` and a task `finished: <timestamp>`, below `started:` (else below `created:`). Images and other files the entry links beside itself (a pasted `img.png`) move along, generic or already taken names get the entry id in front (`Q12-img.png`), and links are rewritten. A file that another Markdown file under `docs/` still links is copied instead of moved. Everything is planned before the first write, so a failure leaves nothing half-done. `doctor` reports files under `docs/ai/inbox/` and files directly in `docs/ai/` (the images of the whiteboards) that no Markdown file links (kind `orphan-file`), for example a picture left behind after archiving by hand.

### Compacting

A thousand single files in one folder are unreadable in an IDE. When `archive-compact` in `docs/ai/config.md` § Archive says so, the session start notes that compaction is due and gives the number of entries to merge, and the `act-compact` skill runs at the next task boundary (in team mode only on the default branch). No worker takes part. The note counts entries the way `entries.py compact` dates them (by the day Git archived them), so it never counts entries that `compact` would leave alone. `entries.py compact` merges archived and journal entries older than a week into one file per kind and month (`Q-2026-09.md`, `ledger-2026-09.md` ..., concept files into `other-2026-09.md`) with one anchored section per entry, each word for word. Links are rewritten to the anchors, the file head names the commit that still holds the full text, `--plan` previews, and a second run changes nothing. It refuses while a file to merge is uncommitted. For every month with a Q, T, B or U section it also writes the overview `archive/YYYY-MM.md` itself: one line per entry with a link to its section, its title and its status. An existing overview, also a hand-written one, only gets the lines of entries it does not list yet. Nothing is shortened. `compact_check.py` compares every section with the original in git: ids, hashes, versions, dates, paths, numbers and every line you wrote, marked or not, must survive; a line may also stand as the link `compact` rewrote it to. After a plain merge it reports nothing; a problem points to a hand edit or a bug. A section deleted by hand is reported, and `--restore` puts a section back in full length. Your words stay untouched here as everywhere. The full text of every entry stays in git.

## Whiteboard

Every person has their own file `docs/ai/whiteboard-<identity>.md`, where `<identity>` is the short name in `.act-local/identity.json`. It replaces the ideas file `docs/ai/concept/ideas-<identity>.md`; the folders `docs/ai/concept/` and `docs/ai/proposals/` are retired: concept pages live under `docs/project/concepts/`, and an open rule proposal becomes an inbox question. The session start creates `.act-local/identity.json` from `git config user.name` when it is missing or has no `identity` (a fresh clone, a second machine); `python .act/scripts/board.py --identity <name>` sets or changes the name. You write each entry as its own `## <kind>: <title>` section, so two people never edit the same file; the kind is `Idea:` (also the default without a kind), `Bug:`, `Note:`, `Reminder <YYYY-MM-DD>:` or `Reminder after <event>:`. The next session start notices what is new or changed, or a reminder that is due, and has it processed once you say you are done writing; an entry still being written is left alone:

- The assistant answers below the entry, only where something needs you, in at most three lines and at most three blocks per entry.
- A heading with "Draft" gets only a short first reaction. Remove the word and the entry is analysed completely.
- A decision only you can make becomes an inbox question; so does a proposal for a rule, a setting or a checklist.
- A note is never processed or moved. A reminder on a date is named from that day on until it is processed; one on an event is named at every session start, to check whether the event has come.
- A processed entry moves, word for word, into the backlog item, task or concept it became, and leaves the file in the same step. `python .act/scripts/whiteboard.py --check` hints when a file has `###` headings but no `## ` entry (they count as one block). The reply to `idea:` names the kind read from the heading (`Note:`, `Bug:`, `Reminder <date>:` …) and what follows, for example that the session start will not report a note.

## Board and status line

The **board** is a generated snapshot: branch, recent journal entries, what is waiting for you, open tasks, open decisions in the backlog and the backlog itself. Under Status it also lists a template update that waits to be installed (`Template update available: 2.4.0`). A `critical` advisory for the installed template version stands right below the title (see [Advisories](/agentic-coding-template-docs/getting-started/update/#advisories)). It is rewritten at session start and after git commands that change the checked-out state. Where it goes depends on the `board` key: `docs` (default, `docs/ai/board.md`, gitignored), `shared` (additionally a versioned `docs/ai/board-<identity>.md`, written at commit time) or `local` (under `.act-local/`). When a list is cut, the board and the session-start excerpt say so: `- … +N more (docs/ai/inbox/)` below a cut group or the answered list, and the excerpt's `+N more` counts every open entry not shown. A second generated file, `.act-local/inbox-<identity>.md`, collects the full text of every open entry addressed to you, so one file is enough to read.

The **status line** of Claude Code shows one line under the chat with only what is new, for example `act · new: 1 question, 2 todos, /act-update · ctx 220k/180k`: every open question for you until it is answered, an open todo during its first 24 hours, `/act-update` while a template update waits to be installed, and the context size with the `context-hint` limit (`ctx 127k` without a limit); tasks, reports, notes and older todos stay on the board. A `critical` advisory for the installed version comes first, right after `act`, as `⚠ A<n>`. A started task counts as waiting, and the board marks it "(waiting)", when its last state line was written with `entries.py state <id> --wait`, is older than `task-wait-hours`, or an open todo or question names it (see [Configuration](/agentic-coding-template-docs/concepts/configuration/)). To turn it off for good, set your own `statusLine` command in `.claude/settings.json`; the template never replaces an entry it did not generate.

## Throwaway material

Probes, throwaway projects, clones and scratch files are made only when the work needs them, and only under `.act-local/tmp/<task-id>-<slug>/` (`.act-local/tmp/<YYYYMMDD>-<slug>/` for work with no task, such as a skill run or a doctor report): never in the system temp directory and never directly under `.act-local/` (`R-work-throwaway`). Whoever makes them removes them after use; a worker says so in its result, and `.act-local/tmp/` is open to every worker whatever its `Write scope:`. A probe never sets an access right its owner could not take back alone, and takes back every right it set. When the assistant commits a task, `act-commit` removes that task's folders (`act_local_tidy.py --task <id>`). What is left is cleared at session start by `act-local-tidy` after 7 days, unless the name starts with an open task's id or `act-local-keep` lists it, see [Configuration](/agentic-coding-template-docs/concepts/configuration/).

## Solo and team mode

The `mode` key (`solo` or `team`) changes one thing: when an entry gets its short id.

- **`solo`**: the assistant assigns the id immediately.
- **`team`**: only whoever files the entry on the default branch assigns it (`entries.py assign`), so two people can never hand out the same number. Until then the file name is what you cite, for example `T-<identity>-<YYYYMMDD-HHMM>-<slug>.md`.

File names, locations and formats are the same either way, so you can switch at any time; ids already given stay. See [Working as a team](/agentic-coding-template-docs/guides/team/).
