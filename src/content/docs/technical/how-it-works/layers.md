---
title: Layers and overrides
description: Local state, override reports, package imports, the rules.py calls and how an update treats an edited rule file.
sidebar:
  order: 2
---

This page adds the mechanics behind [Layers and overrides](/agentic-coding-template-docs/concepts/layers/): where local state lives, what the reports say and which calls show the loaded rules.

## Local state

The hooks' compiled-module cache lives in `.act-local/pyc/`, throwaway material in `.act-local/tmp/`. `init` and `update` also keep JetBrains and VS Code from indexing `.act-local/`.

The generated board is `docs/ai/board.md` (gitignored) in the default `board: docs` mode and lives in `.act-local/` only in `local` mode.

## Overrides that no longer match

`act-doctor` reports an override whose counterpart under `.act/` has been renamed or removed, with the most similar name under `.act/`. Rule overrides, roles and your own skills are left out of that report.

A local skill with the name of a template skill is a finding too, until you keep it with `python .act/scripts/doctor.py --accept skill:<name>` (`own-rules-review`). `update.py` shows the line in the report of its doctor run.

## Package imports

A package's import lines sit in marked blocks of `docs/ai/local/rules.md`. `python .act/scripts/rules.py --imports` shows the resulting load order.

## Listing and checking rules

The import lines of `docs/ai/local/rules.md` resolve relative to `docs/ai/local/`, hence `@../../../.act/rules/shared/00-core.md`.

| Call | Shows |
| :--- | :--- |
| `python .act/scripts/rules.py --list --area core` | every rule with its state, overrides as `[~]` and own rules as `[+]`; without `--area core` it lists the coding sets |
| `python .act/scripts/rules.py --validate` | text it could not read |
| `python .act/scripts/rules.py --worker` | what a worker gets |
| `python .act/scripts/rules.py --imports` | what the main session loads, with each file's size in characters and a total split into the template's share and the project's |
| `python .act/scripts/rules.py --add-missing` | what cannot be entered safely into an edited `docs/ai/local/rules.md` |

Path-bound rules of Claude Code under `.claude/rules/**/*.md` show up in `--list` with their `paths:` patterns. `--validate` warns about a pattern that matches no project file and a file without `paths:`.

`rules.py --validate` and the doctor also report rule files not yet imported and rules the template no longer has.

## Calls for coding rule sets

`update.py --plan` previews the sets and groups an update would enter. `python .act/scripts/rules.py --add-new-coding` enters them later.

A large set is loaded as a path-bound copy (`.claude/rules/act-<set>.md`) instead of an import, so it does not appear among the `@` imports of `--imports`; that lists the copies in a separate block, "path-bound, loaded only when a matching file is read, not at the start". `python .act/scripts/rules.py --sync-copies` writes the copies; see [Coding rule sets](/agentic-coding-template-docs/technical/files-and-formats/own-skills-and-rules/#coding-rule-sets).

## Special cases

- **A rule moved to another file:** `rules.py` reports a moved rule that lands in a file your project shadows with its own copy under `docs/ai/local/rules/` lacking that rule; the rule would not load.
- **An ID listed twice in one block:** only the last line counts; `rules.py` reports it, and `--validate` flags it too.
- **A skill or agent created by hand in `docs/ai/local/`:** it gets its tool copies at the next session start (default `session-start-refresh: block`) or update.
