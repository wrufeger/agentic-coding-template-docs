---
title: Own rules, skills and roles
description: The rule file, overrides, skill copies, role bridges and the settings export and import behind the project's own additions.
sidebar:
  order: 2
---

This page adds the mechanics behind [Own rules, skills and roles](/agentic-coding-template-docs/guides/own-skills-and-rules/): how the rule file is read and kept up to date, where an override is looked up, how skill copies and role bridges are written, and the options of the settings export and import.

## The rule file

Imports in `docs/ai/local/rules.md` resolve relative to `docs/ai/local/`, hence the `../../../`. The file used to be `docs/ai/rules.md`; `act-update` moves it, rewrites its import lines and points `CLAUDE.md`, `AGENTS.md` and `.gitattributes` at the new place. If both files exist it moves nothing, and the session start says `docs/ai/rules.md` is still at its old place.

- **A switched-off rule:** the file is still loaded whole, but an unchecked rule counts as off.
  - If a template update moves a rule to another rule file, `act-update` moves its checkbox line along in an edited `docs/ai/local/rules.md`, mark and reason unchanged, so a rule you switched off stays off.
  - If you do not import the new file, the move is only reported.
  - `rules.py` also reports a moved rule whose new file you shadow with your own copy under `docs/ai/local/rules/` that lacks it (the rule does not load), and an ID listed twice in one block (only the last line counts).
- **New template rules:** `act-update` and the session start also enter rules the template added into an edited `docs/ai/local/rules.md`, as a checkbox line per rule, and a new rule file as an import block at the end of its section.
  - Your own text, unchecked boxes and imports you removed stay as they are.
  - A removed line does not come back (`.act-lock.json` records what was offered); its rule still counts as on, so remove the cross to switch it off.
  - What cannot be entered safely is named by `python .act/scripts/rules.py --add-missing`.
- **Trimming the template:** the keys `profile` (`minimal`, `standard` or `full`, the default) and `exclude` in the Scope section of `docs/ai/config.md` leave out template skills, roles, rule files (not `shared/10-safety.md`) and topics.
  - The session start removes the copies, switches the import line of an excluded rule file to a bare path in `docs/ai/local/rules.md` and names the cut in one line.
  - `exclude` also takes a role that a package brings and a role's `-high` variant (also of a template role alone): the copy is removed and not made again; an edited copy is kept and named.
  - It takes effect from the next session, and the checks stay on. See [Scope](/agentic-coding-template-docs/reference/configuration/#scope).
- **Replacing a rule's wording:** under `## Overrides`, a bullet of the form ``- replaces `R-...`: <your version>`` names the rule and your version (lines starting with `<!--` are skipped). A `replaces` line wins over the template text whether the rule is checked or not.
- **Own rules:** under `## Own rules`, one item per rule that has no counterpart in the template.
  - An own rule keeps its id when written as ``- `R-x` — text``, in bold (``**`R-x`:** text``, with a title too) or as ``**`R-x`** — text``.
  - `rules.py --validate` notes a start that looks like an id but is not read as one. `rules.py --list` shows an own rule as `[+] <id> — <first sentence>`, cut at about 100 characters.
  - An indented list directly below an own rule (or a `replaces` line) belongs to it and is read as part of its text.
  - Keep each own rule to one line: incident, evidence and identifiers belong in the project docs, which are not loaded in every session.
  - The "Own rules" section of the `coding_rules.md` scaffold has a table of where each kind of rule belongs (an own rule, a path-bound rule file under `.claude/rules/`, a rule set of its own, the project docs, or nowhere).
  - `act-doctor` warns when the "Own rules" sections of `docs/ai/local/rules.md` and `docs/project/coding_rules.md` and the files they import with `@` (nested ones too, as deep as Claude Code loads them, each once; not those under `.act/` or outside the project) together pass `own-rules-budget` (default 6000 characters, `off` or `0` switches it off) and names up to five lines that read like history; it never blocks. See [Checks](/agentic-coding-template-docs/reference/configuration/#checks).

### What a worker gets

The orchestrator rule files imported in the section "Orchestrator only" of `docs/ai/local/rules.md` (`.act/rules/orchestrator/`, or their overrides under `docs/ai/local/rules/orchestrator/`) do not reach workers; other text in that section does.

The template's roles load no `CLAUDE.md`. A hook hands them the shared rules, the coding rules, your own rules from `docs/ai/local/rules.md`, `CLAUDE.local.md` and `~/.claude/CLAUDE.md` instead, without `.act/rules/orchestrator/`. A rule meant for workers therefore belongs in the shared or coding sections or under `## Own rules`. `python .act/scripts/rules.py --worker` shows what a worker gets.

### What is loaded

Keep the marks (`<!-- act:overrides -->`, `<!-- act:own-rules -->`) where they are; the mechanism finds the sections through them. `python .act/scripts/rules.py --imports` shows what is actually loaded. Each file ends with its size in characters (a CRLF line end counts as one), and a last line gives the total, split into the template's share under `.act/` and the project's.

## Coding rule sets

Coding rule sets work the same way in `docs/project/coding_rules.md`.

- A set line takes an optional reason after the path (`- [ ] use: <path> — <reason>`), like a group line, to record why a set is off.
- **Import or copy:** a large set with a `paths:` header (2,000 characters or more) is not imported with `@` but written as a path-bound copy `.claude/rules/act-<set>.md` (with Copilot also `.github/instructions/act-<set>.instructions.md`), without its unchecked groups; it loads only when a file matching the `paths:` patterns is read or written. This holds only when `tools` names no tool other than Claude Code and Copilot. `(copy)` or `(import)` after the path forces the mode, e.g. `- [x] use: .act/coding/bash.md (copy)`.
  - `python .act/scripts/rules.py --sync-copies` writes, renews or removes the copies; the session start, `init` and `update` do it too. It exits 1 if a copy was left as it is (changed by hand, a foreign file of that name, an unsafe place) or `docs/project/coding_rules.md` cannot be read.
  - Change a copy in `docs/project/coding_rules.md` or `docs/ai/local/coding/<set>.md`, never in the copy. `act-doctor` (`coding-copies`) reports a copy that is missing, outdated, changed by hand or no longer called for.
- A set of your own, or a local override of a template set, goes to `docs/ai/local/coding/<set>.md` and is switched on in `docs/project/coding_rules.md` too (only the local file is loaded, instead of the template one).
- `act-update` lists new template sets and groups in `docs/project/coding_rules.md`: a new set unchecked, a new group of a checked set checked; your lines, boxes and reasons stay. `update.py --plan` previews exactly that list, writing nothing.
- While `docs/project/coding_rules.md` has changes that are not committed, the update enters nothing (they would go into the update commit) and says so with the command to run after your commit: `python .act/scripts/rules.py --add-new-coding`.
- `rules.py --list` and `--validate` also show Claude Code's path-bound rules under `.claude/rules/` with their `paths:` patterns, warn about a pattern that matches no file, and note a file without `paths:` (it loads at every start). Such a rule loads only once a matching file is read or written, and `act-adopt` offers to keep these files as they are.

## Overrides under docs/ai/local/

`docs/ai/local/<path>` is looked up before `.act/<path>`. To change a template skill file, copy it to `docs/ai/local/skills/<name>/<file>` and edit the copy; the project copy is then generated from your override. A file directly in `docs/ai/local/` (such as `rules.md`) is your own and never an override of a file under `.act/`; the one exception is `tips.md`.

If the template renames or removes a file you override, the override silently has no effect; `act-doctor` reports such a file with the most similar name under `.act/`.

Rule overrides, roles and your own skills are left out of that report, and so is an own script or coding set unless one name is the start of the other or differs only in its extension.

A file `docs/project/formats/<name>.md` (`commit.md`, `changelog.md`, `release-notes.md`, `project-readme.md`) replaces the template's format for that subject completely.

Optional working methods (`test-first`, `spec-first`, `simple-changes`) are rule sets switched on by the `methods` row in the Scope section of `docs/ai/config.md`. They are written into `docs/project/coding_rules.md` as imports, so the orchestrator and every worker load them, and a group can be unchecked there like in any rule set.

The folder also holds optional files of your own, for example `reminders.md` (one "remind me" line per row, with an optional cadence) and `security-accepted.md`.

## Own skills

Your own skill sits at `docs/ai/local/skills/<name>/SKILL.md`; its tool copies (`.claude/skills/<name>/`, and `.agents/skills/<name>/` only when codex, copilot, gemini or cursor (alias `grok`) is configured) are written by `act-load-settings` on import.

- A hand-placed skill gets them at the next session start (with `session-start-refresh` at its default `block`) or `update.py` run, or by `python .act/scripts/unit_copies.py`.
- A copy follows its source: an unedited copy is refreshed at the session start when the source changes, and `act-doctor` flags a copy you edited by hand, which is kept. One you deleted stays deleted.
- A skill name that the template already ships is an override of that skill; `act-doctor` reports it until you keep it with `python .act/scripts/doctor.py --accept skill:<name>` or delete it (`own-rules-review`).
- `python .act/scripts/skills.py --check` lints the `description`, and `doctor` reports a missing or overlong one in your own skills. `doctor` also checks the frontmatter of your own skills and roles: valid YAML, a `name` equal to the folder or file name, no unknown or invalid fields.

## Own roles

A new role is its own bridge source: `docs/ai/local/agents/<name>.md` is the file itself with frontmatter (`name`, `description`, tier/reasoning, `tools`) and its rules in the body.

The tool-specific file under `.claude/agents/` is created by init and update; an own role also gets it at session start under the default `session-start-refresh`. Once such a file exists, its text is yours: updates only refresh its `model` and `effort` lines.

Tier and reasoning (of a skill: `reasoning` in its frontmatter, overridable by a row with the skill's name) can also be set in the Roles table of `docs/ai/config.md`.

The template's roles carry `omitClaudeMd: true`; an own role without the field loads `CLAUDE.md` as before, including the orchestrator rules, so add the field if you want it to get only the worker rules (see [Update](/agentic-coding-template-docs/getting-started/update/)).

An addition to a template role goes into the body of its bridge `.claude/agents/<role>.md`, which no update replaces. A `<role>-high.md` that the role's row or the template no longer calls for is removed with a backup, so put its addition back into the base bridge or into the variant once it exists again.

A file `docs/ai/local/agents/<role>.md` with the name of a template role (or of its `-high` variant) is not an override: it is skipped, no bridge is made from it and nothing reads it.

## Taking it to another project

`act-export-settings` options:

- `--all` also lists the unchanged rules.
- `--with-scripts`, `--with-checklists`, `--with-agents`, `--with-skills` add the files from `docs/ai/local/`; any of them produces a `.zip` instead of a `.md`.
- `--with-topics` adds the topic rules under `docs/ai/local/rules/topics/`: a topic of your own as `[+] <name>.md`, an override of a template topic as `[~] <name>.md` with a fingerprint of the template topic it overrides. Whole files, so it also produces a `.zip`.
- `--with-formats` adds your format files from `docs/project/formats/` (only the four names above), so it produces a `.zip`; `act-load-settings` writes them back there.
- `--strict` aborts instead of substituting a placeholder; use it when the file leaves your own hands.
- `--out PATH` chooses the location; the default is `.act-local/export/`. `--profile` writes to your personal profile instead. A path outside the project is refused by the `outside-root` check: keep the default folder, add the path to `outside-root-allow` ([Checks](/agentic-coding-template-docs/reference/configuration/#checks)), or set `ACT_OUTSIDE_ROOT=warn` for one run.

The script scans every value for credentials, mail addresses, IP addresses, local paths and internal hosts and replaces a hit with a visible `<setup:KIND>` placeholder. It reports the finding count.

`python .act/scripts/settings_load.py plan` shows what the import would do and writes nothing; with no file named, it takes everything in `.act-local/import/`. A file outside the project is refused by `outside-root`: put it into `.act-local/import/`, allow its folder in `outside-root-allow`, or set `ACT_OUTSIDE_ROOT=warn` for one run. `apply` then writes what is clear.

## Special cases

- **A skill or role shares a name with a template one, or asks for risky frontmatter (hooks, MCP servers, permission modes):** `act-load-settings` reports it and never writes it.
- **Own topic rules and topic overrides:** they go to `docs/ai/local/rules/topics/<name>.md`. A topic already there with different content is reported as changed and left alone; an override whose template topic no longer exists is reported as dead and not written; one whose template topic changed since the export is reported as changed-since-export, to review by hand.
- **No terminal for the question `Write <file>?`:** when a settings file gets no input, it is not written.
