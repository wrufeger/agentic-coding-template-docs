---
title: Configuration in detail
description: How docs/ai/config.md is read and edited, environment overrides, and the mechanics behind the groups.
sidebar:
  order: 4
---

This page adds the mechanics behind [How configuration works](/agentic-coding-template-docs/concepts/configuration/): how the file is read and edited, and what lies behind the groups. Every key with its allowed values is in the [configuration reference](/agentic-coding-template-docs/reference/configuration/). The checks have [a page of their own](/agentic-coding-template-docs/technical/safety-and-isolation/checks/).

## How the file is read

- `docs/ai/config.md` is a set of Markdown tables, one section per topic.
- `init` fills in the values from what it asked or detected.
- Nothing needs a rebuild: the session-start hook reads the file and reports what changed since the last sync.
- An update keeps your values.
- A setting the template's scaffold has and your file lacks: `update.py --plan` names it, `act-update` has the assistant add it, and `act-doctor --inbox` files one task for the assistant with the default values (check `config-scaffold`). Where a key is missing, the value that applies meanwhile is named; a check is never changed silently.

## Environment

`config.md` describes the project and is versioned. Secrets and per-machine or per-run deviations belong in the environment (for example `AGENTIC_FEEDBACK_URL` or `ACT_FORGE_API_URL`). The environment overrides the file for that run and never the other way round. The session start names every active environment override, names only, never values.

## Changing the file by hand

- In Claude Code the `UserPromptSubmit` hook answers `/act-config` without a model turn. Elsewhere run `python .act/scripts/config.py [<key> [<value>]]`.
- A write goes into that one table cell. Nothing is committed and the rest of the file stays byte for byte.
- The Roles table is shown but edited by hand.
- By hand, edit the values in the tables, not the key names or the marks (`<!-- act:... -->`): those are what the mechanism reads.
- `act-doctor` checks the value of every key with a fixed list or format and reports an invalid one as `config-value`.
- If the project changes in a way `config.md` describes, the assistant updates it in the same step.

## Groups in detail

### Project

- `language-chat` is the language the assistant talks to you in (`auto` follows your messages). `language-docs` is the language of everything it writes under `docs/`. `.act/` stays English either way.
- `commands` holds lint, typecheck and test, optionally a fourth for the full or E2E suite, run before a push. A command set to `(not set)` skips the matching check before a commit.
- `run` is the command that starts the application; `(not set)` means none is recorded.
- `mode` (`solo` or `team`) is explained in [Work entries](/agentic-coding-template-docs/technical/files-and-formats/work-entries/#solo-and-team-mode).

### Scope and methods

- `profile` is `minimal`, `standard` or `full`. A missing key counts as `full`. `init` writes `full` for a web project and `standard` for any other, `--scope` decides otherwise, and `update` never changes it.
- `standard` leaves out the web and design skills (the teaching skills are the package `teach`). `minimal` keeps only the core skills and roles; `act-packages` is one of them.
- `exclude` (`none` or a comma-separated list) names single skills, roles, rule files such as `orchestrator/30-cost.md`, or topics on top. A role a package brings and a role's `-high` variant (also of a template role alone) can be named too: its copy is removed and not made again, and an edited copy is kept and named in the plan.
- The session start removes the copies of what is left out and switches the import line of an excluded rule file in `docs/ai/local/rules.md` to a bare path, so Claude Code stops loading it. It says so in one line; a change takes effect from the next session.
- `shared/10-safety.md` cannot be excluded, and the checks stay on either way. To undo it, set `profile` to `full` and `exclude` to `none`.
- `methods` is `none` by default, or a comma-separated list of `test-first`, `spec-first` and `simple-changes`. A method is a rule set for how the assistant works, from `.act/methods/` or your own in `docs/ai/local/methods/`.
- The session start, `act-update` and `python .act/scripts/rules.py --sync-methods` write each named method into `docs/project/coding_rules.md` as an imported set. The orchestrator and every worker load it, and a single group can be unchecked there.
- `init` asks once. `act-doctor` reports a name without a file or a section that no longer matches the row.
- The skill and role lists are in the [configuration reference](/agentic-coding-template-docs/reference/configuration/#scope).

### Inbox

- `inbox-decisions`: with `immediate` an open decision goes into the inbox as soon as it is booked; with `at-start` a backlog entry may keep it until work on it starts.
- `quick-capture` (`on` or `off`, default `on`) lets the `UserPromptSubmit` hook file a chat message that begins with `todo:`, `note:` or `idea:` without a model turn, see [Work entries](/agentic-coding-template-docs/technical/files-and-formats/work-entries/#quick-capture).
- `inbox-stale` is a number of days, `off` or `0`; default `14`. `act-doctor` names an open inbox entry that points at a task, backlog item or question that is already archived or done, and an open report older than that, each with a hint on what to do. It never refuses.

### Session length

- `context-hint` (a token count, default 250000, or `off`) is the context size at which the assistant suggests `/clear` or a new session at the next task boundary. The hint comes in the prompt that crosses the limit, not one prompt later. Before it says "now `/clear`", the assistant checks the handover itself (`handover.py`). After `/clear` a bare "continue" picks up from the board.
- The limit never rises above 80 % of the model's context window (Claude Code and Copilot): the status line shows `ctx 125k/250k(1M)` with the larger window in brackets, and the session start names a smaller value to set. A project still on the old default 180000 is moved to 250000 by a migration; any other value stays.
- From `context-hint` on no worker starts for a new topic: a new request is only booked, running work is committed, then `/clear`. When the main session still starts a worker at or past the limit, a note names the size, the limit and this rule; it never blocks, and a worker for the running task is fine. A higher limit needs your explicit number ([`R-work-handover`](/agentic-coding-template-docs/reference/rules/#r-work-handover)).
- `session-name` (`project`, `auto` or any other text, default `project`) sets the Claude Code session title at start, resume and fork, and with the first message of a session that has no title yet, such as after `/clear`. `project` uses the project's `name` (else the folder name); `auto` leaves it to the tool; other text becomes the title.
  - A title set with `/rename` or `claude -n` is never overwritten.
  - Remote Control and other sessions do not see a title set by `session-name` (Claude Code 2.1.354). For those, start the session with `claude -n` and the title.
- `task-wait-hours` (default 12) is how long a started task may stay quiet before it counts as waiting.
- `board-at-start` (`on` or `off`, default `on`) adds an excerpt of the board to the session start.
- `artifacts` (`on` or `off`, default `off`): `off` keeps Claude Code from loading the `Artifact` tool, about 13,700 tokens saved per session start.

### Dependencies and docs audit

- `dependency-check` and `docs-audit-due` control the reminders to run `act-deps` and `act-audit-docs`.
- New projects get `dependency-check: regularly`: the session start notes once that no `act-deps` run is on record yet, then again whenever the last one is older than 30 days. `once` instead files a single inbox entry after `init`; values already set stay.
- Separately, `docs/ai/recurring.md` lists recurring tasks with an interval and a next due date; the session start names a due one once a day. Manage it with `python .act/scripts/recurring.py list|done|add`; the skills `act-doctor`, `act-audit-docs` and `act-security` record their run there.

### Update

- `update-channel` (`release` or `latest`, default `release`): `release` brings only the newest stable release tag of the template source, `latest` the tip of its default branch. `init` asks for the value; `act-doctor` reports an invalid one.
- The session start announces a new release (on `latest`: a newer tip). `/act-version` shows three lines: installed, newest in the channel, whether an update is available. `/act-version --all` shows the full list (`update.py --versions`) with the releases and what an update would take.
- The announcement is not a one-off. The daily check records it, the session start repeats it at every start, the board lists it under Status, and Claude Code's status line names `/act-update` among what is new until the update is installed.
- `--versions`, `--plan` and an update run refresh the note or clear it when the project is up to date. `update-check` switches the note off.
- `advisory-check` (`on` or `off`, default `on`) lets the same daily check ask the template source for warnings about template versions with a known serious problem. Those that match your installed version show at session start.
- A `critical` advisory also shows in the status line (`⚠ A<n>`), right below the board title, and once as an inbox todo. A todo that was done and deleted is looked up in the git history, read only and within a few seconds, so another workstation does not file it a second time.
- An advisory stops when an update brings a version outside the affected range, when the files it names no longer hold the faulty text, or when you acknowledge it: say "warning acknowledged", or run `python .act/scripts/advisory.py --ack A<n>`.
- `advisory-check: off` asks and shows nothing; `update-check: off` stops the lookup too. `advisory.py --status` shows the state.
- More in [Update channel](/agentic-coding-template-docs/getting-started/update/#update-channel).

### Packages

- `packages-unverified` (`block`, `scan` or `allow`, default `block`) decides what `packages.py` does with a package that has no valid signature of the template author. A signature that does not match is always refused.
- `packages-sources` lists where `packages.py fetch <id>` looks: an `https://` address or a folder with an `index.json`.
- `packages-update` (`ask` or `off`, default `ask`) lets `act-update` offer every installed package with a newer version, see [Update](/agentic-coding-template-docs/getting-started/update/).
- `packages.py add`, `remove`, `install` and `update` stop before writing while a worker runs, so `.act/` is never new while settings and bridges are old. `update.py` does the same.
- A package can bring its own settings, asked at install. The teaching skills `act-teach` and `act-slides` are the package [`teach`](/agentic-coding-template-docs/packages/teach/); its setting `teach-lessons` (`local` or `docs`) is set with `python .act/scripts/packages.py settings teach teach-lessons=docs`.

### Archive

- `archive-compact` (`<n>d <n>` or `off`, default `30d 300`) says when the session start notes that `act-compact` is due: the oldest entry in the archive or journal folder is older than that many days, or the folder holds more than that many files.
- `act-compact` only merges, word for word. A finished entry is always moved to the archive, and nothing leaves `docs/` before it stands in its monthly file. See [Work entries](/agentic-coding-template-docs/technical/files-and-formats/work-entries/#archive).
- The former keys `archive-shorten` and `done-entries` are gone: a value left in a project is passed over, the update removes a leftover `done-entries` row, and `entries.py purge` only prints a notice.

### Formats

- `commit-format` (`auto`, `conventional`, `plain`), `changelog-format` (`keep-a-changelog`, `at-release`), `release-notes-format` (`standard`, `changelog-copy`) and `readme-format` (`standard`, `with-toc`, `minimal`) each pick a preset from `.act/formats/`.
- A file `docs/project/formats/<name>.md` (`commit.md`, `changelog.md`, `release-notes.md`, `project-readme.md`) replaces the template's format for that subject completely and wins over the row.
- `changelog` (`file`, `release-notes-only`, `off`; default `file`) decides whether the project keeps a `CHANGELOG.md` in its root. `init` creates it with an empty `## [Unreleased]`, `act-update` offers it once to an older project, and neither writes over an existing file or adds a second one next to a changelog under another name.
- With the default format `act-commit` adds a line under `[Unreleased]` for every commit with a visible effect and keeps the section's one-sentence head line current; `at-release` leaves that to `act-release`.
- An existing `config.md` has no Formats section until you add it by hand from `.act/skeleton/config.md`. See the [configuration reference](/agentic-coding-template-docs/reference/configuration/#formats).

### Other groups

- **Board:** `board` chooses where the generated board goes (`docs`, `shared`, `local`); `board-others` toggles the section for tasks assigned to other people. The board shows the template version, channel and newer tags under `## Status`, and has a `## Feedback` and a `## Configuration` section; paths, addresses and commands appear there only as "set". The shared board leaves out packages not installed and the About text.
- **Status line:** `status-activity` (`on` or `off`, default `on`) starts the line with `RUN`, `WAIT n (agent 1, shell 1)` or `IDLE`. The hooks of the session record it per session; where the state is unknown the line shows no status rather than a wrong `IDLE`. It needs a recent Claude Code.
- **Git hosting:** `target-branch`, `forge` and `forge-host` tell the pull-request skill where to go. github.com and gitlab.com receive the token without being named; a self-hosted host only after you have named it.
- **Logging:** `logging` and `log-level` write every agent action to `ai.log` at the project root, not versioned.
- **Feedback:** new projects start with `feedback: confirm`, so nothing is sent without your yes. `feedback: local` makes the project never send anything: `feedback.py --send`, `--direct` and `--add` refuse, reminders never fall due, and a template bug, a hand-written `feedback: <text>` or a recurring finding becomes a backlog entry in the project. See [Sending feedback](/agentic-coding-template-docs/guides/feedback/).
- **Tips:** `tips` (`never`, `occasionally`, `regularly`) controls how often the session start shows a tip. Your own reminders in `docs/ai/local/reminders.md` are not affected.
- **Chat shortcuts:** a row `chat:<abbreviation>` with the text it stands for as value (the default row is `chat:...` = "continue (evaluate questions, tasks and whiteboard)", the same in every language; change, add or delete rows freely; `act-update` adds it once where it is missing). The session start names them once, and a message that is only an abbreviation, in any letter case, means its text. The prompt hook recognises them too and hands the text on with the message (`[act] chat shortcut: <abbreviation> = <text>`), also when the message comes before the session start line, after `/clear` or after compaction; Copilot has no prompt event and keeps the start line.
- **Roles:** per-role and per-skill overrides of tier and reasoning, and of the Copilot models, see [Tiers and reasoning](/agentic-coding-template-docs/concepts/reasoning/).
- **Output depth:** `output-depth` (`verbose`, `normal`, `sparse`) controls how much the assistant writes in chat, not what your tool displays.

## Smaller start context

Every session starts with the rules, the lists of skills, roles and tools, and the hints of your MCP servers, before you type anything. In Claude Code, `/context` shows each part with its size.

- **The template's part:** `profile` leaves out skills and roles, `exclude` also single rule files by name, `artifacts: off` leaves out the `Artifact` tool, and a coding rule set you uncheck in `docs/project/coding_rules.md` is not loaded.
- **Claude Code's part:** the switches below. They belong to Claude Code, not to `config.md`.

| What loads | Switch | Where |
| :--- | :--- | :--- |
| Skills of your claude.ai account | `"syncClaudeAiSkills": false` | `.claude/settings.local.json` or `~/.claude/settings.json`, not the project's `.claude/settings.json` |
| The `Workflow` tool | `"disableWorkflows": true` | `.claude/settings.json` |
| One MCP server or claude.ai connector | `/mcp`, then "Disable" | applies to this project only |
| All claude.ai connectors | `"disableClaudeAiConnectors": true` | any settings file |

In the project that maintains the template, switching off the account skills, the `Workflow` tool and three connectors saved about 5,600 tokens per start (72,300 to 66,700). Switch off only what the project does not use; the effect shows in the next session.

## Special cases

- **Remote helper as update source:** the daily check's `git ls-remote` allows only the `file`, `git`, `http`, `https` and `ssh` protocols. A source behind another remote helper (such as `ext::`) gets no note at session start; `act-update` itself is unchanged.
- **Source without release tags:** it is followed at its tip, with a note.
- **Older config.md:** a file has no Formats section until you add it by hand from `.act/skeleton/config.md`.
