---
title: Work entries
description: Folders, header fields, status flow, archive, compacting and id assignment behind the entries under docs/ai/.
sidebar:
  order: 1
---

This page adds the mechanics behind [Work entries](/agentic-coding-template-docs/concepts/work-entries/): the files and their header fields, the status flow, how the archive and compacting work, and when an entry gets its id.

## Folders

| Folder | Holds | Written by |
| :--- | :--- | :--- |
| `docs/ai/inbox/` | everything waiting on a person | you and the assistant |
| `docs/ai/work/tasks/` | open tasks, including work a tool files for the assistant (`config-scaffold`, `translate-scaffold`) | the assistant |
| `docs/ai/work/backlog/` | ideas and change requests not yet built | the assistant |
| `docs/ai/work/ledger/` | the journal, one entry per step | the assistant |
| `docs/ai/work/archive/` | finished entries the project keeps | the assistant |
| `docs/ai/whiteboard-<identity>.md` | one whiteboard per person | you |
| `docs/ai/recurring.md` | recurring tasks with interval and next due date (`act-doctor` 14 days, `act-audit-docs` 30 days, `act-security` 90 days) | `recurring.py`, the skills |

Workers (sub-agents) never write to `docs/ai/`; only the main assistant does (see [Roles](/agentic-coding-template-docs/concepts/roles/)).

The project documentation under `docs/project/` is ordered by `R-docs-order`: a `README.md` with one line per file and subfolder in every folder of five or more entries, and one topic per file.

A file the template reads by its path (`testing.md`, `architecture.md`, `coding_rules.md` …) stays the entry file when it grows past about 300 lines, with its parts in the folder of the same name beside it; `testing.md` holds no run log. A concept file is archived once it is decided or built, with the same `entries.py archive <path>` as any entry.

## Header fields

Each file opens with YAML frontmatter between two `---` lines, so Markdown editors and forges show the fields as metadata. Tasks, backlog items, journal entries and the archive use the same frontmatter. Entries in the older plain header form are still read, and `act-update` rewrites existing ones once.

| Field | Meaning |
| :--- | :--- |
| `id` | the short id (`Q12`, `U3`, `T7`, `B5`); journal entries have none |
| `kind` | inbox only: `question`, `todo`, `report` or `note`; an entry without a `kind` counts as `todo` |
| `for` | whom the entry is addressed to: `all` or a person's workspace identity; on a task, `all` or no field means shared |
| `status` | `open`, `answered` or `done` |
| `created` | the creation time |
| `started`, `finished` | on a task: the first working-state line or `entries.py start T7` writes `started:`; archiving writes `finished: <timestamp>` below it (else below `created:`) |
| `by` | `by: assistant` only on an older todo that a tool filed for the assistant itself: the board and the session start list it as the assistant's own work, not under "Waiting for you". Such work is a task now (`config-scaffold`, `translate-scaffold`, and a reply the assistant waits for); `act-update` offers to move an old one into a task |
| `triage` | `triage: open` marks a quick capture the assistant still has to sort |
| `decision` | `decision: open` on a backlog item, with `inbox-decisions: at-start` |

Journal files are named `YYYY-MM-DD-<slug>.md`. A `done` entry is archived, whatever its kind; archiving sets `status: done` on an inbox entry.

## Entry kinds and status flow

| `kind` | Id | What it is | Status flow |
| :--- | :--- | :--- | :--- |
| `question` | `Q12` | a decision or question for you; you answer below its `**Answer:**` label | `open` → `answered` → `done` |
| `todo` | `U3` | a step only a person can take, filed once it is actionable | `open` → `done` |
| `report` | none | a tool's read-only report, only where a person asked for one, for example the adoption report; `doctor --inbox` writes its findings to the journal and incidents go out as feedback | `open` → `done` (read) |
| `note` | none | your own note; the assistant replies below it | `open` → `answered` → `done` |

A reply the assistant has promised, or a counter-check it expects from another session, goes into the state of the open task it belongs to (`entries.py state <id> --wait`), else into a new task, never into a `todo`, which is for a person; so the promise outlives the session. `act-commit` asks "anyone waiting?" before it reports.

The assistant creates entries with `python .act/scripts/entries.py new <kind> <title>`; the [scripts reference](/agentic-coding-template-docs/reference/scripts/#entriespy) lists every option.

## Question format

A question is one file per question. Its heading is the question itself, ending in a question mark. Below it comes a hint of at most three sentences and no list; background and reasons stay in the backlog entry or concept it names.

Then 2-5 options as lines `- **a)** …` (not a numbered list), one or two lines each with the effort, and a blank line before, between and after them. A recommended option always comes first, as a), and is marked `(Recommended)` right after the letter (`(Empfehlung)` with `language-docs: de`), not in bold, its reason closing the line in one sentence.

Decisions that belong together may stand as numbered parts in one file (`**1. PART**`, options below it, starting again at a) in every part); the answer then reads `Q<n> 1a 2b`. A question without sensible options stays free text.

`entries.py new question` ends the file with an empty `**Answer:**` label (`**Antwort:**` with `language-docs: de`); the answer goes below it.  Before booking one, the assistant reads the file again so it never lands under a second label.

A question filed under a given `--id` (or `--formerly`) gets the label too. A text that already starts a line with an answer label, in English or German, or a question filed with `--status answered`, gets no second one.

A note gets a reply in one appended block of at most three lines of text, never inside your own words. Your words are never edited or deleted, only commented on underneath.

## Quick capture

A chat message that begins with `todo:`, `note:` or `idea:` (any letter case) is filed by the `UserPromptSubmit` hook without a model turn, when [`quick-capture`](/agentic-coding-template-docs/reference/configuration/#inbox) is on (the default).

- `todo:` and `note:` become inbox entries marked `triage: open`.
- `idea:` becomes a new section at the end of your whiteboard.
- The assistant processes each `triage: open` entry right after the answered ones: it decides whom a todo is for or turns it into a backlog item, or replies below a note.
- Where the hook does not run, the assistant files the message itself (`R-human-capture`), with `entries.py new todo|note --triage`, which writes the same `triage: open` line.

## Writing and updating entries

The assistant writes entries right after the step that produced them ([`R-work-record-now`](/agentic-coding-template-docs/reference/rules/#r-work-record-now)). When an answer is booked, a commit made or a task finished, it also brings the open entries that step touches up to date in the same step: corrected, or archived once covered.

An addition to an open entry is worked into the section it changes and replaces the assistant's own outdated text, never an addendum below.

The order is the information: `## History` with one line per event and, last after `---`, `## Open` (headings in `language-docs`).

`## Open` holds a question's options and the answer label as the last line, the missing parts of a task or backlog item, or a todo's step for you. A todo holds only steps still open: a partly done todo is cut to the rest, and the ways already tried stand in one "Checked:" line.

A point handed from one entry to another is written into the receiving entry first, with its origin, and only then does the giver note the hand-over.

## Archive

Nothing leaves `docs/` before it stands in its monthly file: a finished entry is never deleted, only archived and later folded by `act-compact`.

The former key `done-entries` and the command `entries.py purge` are gone (a leftover row is ignored and the update removes it; a `purge` call prints a notice), and a project that had `done-entries: delete` archives like every other.

Finished tasks, backlog items, processed inbox entries, and decided or built concept files move to `docs/ai/work/archive/` under their old name. The assistant does this when it closes out an accepted task (`act-commit`). One entry goes with `entries.py archive <id|file>`, and links to a concept follow it.

- Images and other files the entry links beside itself (a pasted `img.png`) move along; generic or already taken names get the entry id in front (`Q12-img.png`), and links are rewritten.
- A file that another Markdown file under `docs/` still links is copied instead of moved.
- Everything is planned before the first write, so a failure leaves nothing half-done.
- `doctor` reports files under `docs/ai/inbox/` and files directly in `docs/ai/` (the images of the whiteboards) that no Markdown file links (kind `orphan-file`), for example a picture left behind after archiving by hand.
- `doctor` also notes an open task or backlog item whose `## Open` section names an entry that is already finished (`entry-waits-done`), and a backlog item with `decision: open` that names no open question (`decision-no-question`).

### Compacting

A thousand single files in one folder are unreadable in an IDE. When `archive-compact` in `docs/ai/config.md` § Archive says so, the session start notes that compaction is due and gives the number of entries to merge.

The `act-compact` skill runs at the next task boundary (in team mode only on the default branch); no worker takes part.

The note counts entries the way `entries.py compact` dates them (by the day Git archived them), so it never counts entries that `compact` would leave alone.

`entries.py compact` merges archived and journal entries older than a week into one file per kind and month (`Q-2026-09.md`, `ledger-2026-09.md` ..., concept files into `other-2026-09.md`) with one anchored section per entry, each word for word.

- Links are rewritten to the anchors, and the file head names the commit that still holds the full text.
- `--plan` previews; a second run changes nothing; it refuses while a file to merge is uncommitted.
- For every month with a Q, T, B or U section it also writes the overview `archive/YYYY-MM.md`: one line per entry with a link to its section, its title and its status. An existing overview, also a hand-written one, only gets the lines of entries it does not list yet.
- Nothing is shortened. The full text of every entry stays in git.

`compact_check.py` compares every section with the original in git: ids, hashes, versions, dates, paths, numbers and every line you wrote, marked or not, must survive; a line may also stand as the link `compact` rewrote it to.

After a plain merge it reports nothing; a problem points to a hand edit or a bug. A section deleted by hand is reported, and `--restore` puts a section back in full length.

## Whiteboard

Every person has their own file `docs/ai/whiteboard-<identity>.md`, where `<identity>` is the short name in `.act-local/identity.json`. It replaces the ideas file `docs/ai/concept/ideas-<identity>.md`; the folders `docs/ai/concept/` and `docs/ai/proposals/` are retired. Concept pages live under `docs/project/concepts/`, and an open rule proposal becomes an inbox question.

The session start creates `.act-local/identity.json` from `git config user.name` when it is missing or has no `identity` (a fresh clone, a second machine). `python .act/scripts/board.py --identity <name>` sets or changes the name.

- Each entry is its own `## <kind>: <title>` section, so two people never edit the same file. The kind is `Idea:` (also the default without a kind), `Bug:`, `Note:`, `Reminder <YYYY-MM-DD>:` or `Reminder after <event>:`.
- An entry still being written is left alone until you say you are done.
- A processed entry moves, word for word, into the backlog item, task or concept it became, and leaves the file in the same step.
- `python .act/scripts/whiteboard.py --check` hints when a file has `###` headings but no `## ` entry (they count as one block).
- The reply to `idea:` names the kind read from the heading and what follows, for example that the session start will not report a note.

## Board and status line

The board is rewritten at session start and after git commands that change the checked-out state. Under Status it lists a template update that waits to be installed (`Template update available: 2.4.0`). A `critical` advisory for the installed template version stands right below the title (see [Advisories](/agentic-coding-template-docs/getting-started/update/#advisories)).

Where the board goes depends on the `board` key:

| `board` | Written to |
| :--- | :--- |
| `docs` (default) | `docs/ai/board.md`, gitignored |
| `shared` | additionally a versioned `docs/ai/board-<identity>.md`, written at commit time |
| `local` | under `.act-local/` |

When a list is cut, the board and the session-start excerpt say so: `- … +N more (docs/ai/inbox/)` below a cut group or the answered list, and the excerpt's `+N more` counts every open entry not shown. A second generated file, `.act-local/inbox-<identity>.md`, collects the full text of every open entry addressed to you.

The status line shows one line with only what is new, for example `act · RUN · new: 1 question, 2 todos, /act-update · ctx 220k/250k`:

- the leading status, from the session's hooks (background tasks at `Stop` and the worker register): `RUN` while the assistant works, `WAIT n (agent 1, shell 1)` while it waits for background work or a running worker, `IDLE` when nothing this session started is known to run; where the state is unknown there is no status (`status-activity`, default `on`);
- every open question for you until it is answered, an open todo during its first 24 hours, and `/act-update` while a template update waits;
- the context size with the `context-hint` limit (`ctx 127k` without a limit; a larger model window follows in brackets, `ctx 125k/250k(1M)`);
- a `critical` advisory for the installed version right after `act` and the status field, as `⚠ A<n>`;
- tasks, reports, notes and older todos stay on the board.

A started task counts as waiting, and the board marks it "(waiting)", when its last state line was written with `entries.py state <id> --wait`, is older than `task-wait-hours`, or an open todo or question names it. The keys are in the [configuration reference](/agentic-coding-template-docs/reference/configuration/#status-line).

The current working state itself lives in the gitignored `.act-local/state/`, not in the task file; `entries.py state` also appends the line, dated, to the task's `## History` (`## Verlauf`), creating the section when it is missing.

## Throwaway material

Probes, throwaway projects, clones and scratch files are made only when the work needs them, and only under `.act-local/tmp/<task-id>-<slug>/` (`.act-local/tmp/<YYYYMMDD>-<slug>/` for work with no task, such as a skill run or a doctor report): never in the system temp directory and never directly under `.act-local/` (`R-work-throwaway`).

- Whoever makes them removes them after use; a worker says so in its result. A read-only worker (`Write scope: none`) removes nothing: it names the folder, and the main session removes it after acceptance.
- `.act-local/tmp/` is open to every worker whatever its `Write scope:`.
- A probe never sets an access right its owner could not take back alone, and takes back every right it set.
- When the assistant commits a task, `act-commit` removes that task's folders (`act_local_tidy.py --task <id>`). A single folder goes with `--folder <task-id>-<slug>` or `--folder <YYYYMMDD>-<slug>`.
- What is left is cleared at session start by `act-local-tidy` after 7 days, unless the name starts with an open task's id or `act-local-keep` lists it (see the [configuration reference](/agentic-coding-template-docs/reference/configuration/#checks)).

## Solo and team mode

The `mode` key (`solo` or `team`) changes one thing: when an entry gets its short id.

- **`solo`**: the assistant assigns the id immediately.
- **`team`**: only whoever files the entry on the default branch assigns it (`entries.py assign`), so two people can never hand out the same number. Until then the file name is what you cite, for example `T-<identity>-<YYYYMMDD-HHMM>-<slug>.md`.

File names, locations and formats are the same either way, so you can switch at any time; ids already given stay. See [Working as a team](/agentic-coding-template-docs/guides/team/).

## Special cases

- **Older plain headers:** an entry in the older plain header form is still read; `act-update` rewrites it once.
- **Old inbox README:** an update does not replace an existing project's inbox README, so it may still show the older question form.
- **Copilot:** where the quick-capture hook does not run, the assistant files `todo:` and `note:` messages itself.
