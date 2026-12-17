---
title: Existing project
description: The script calls, steps, baseline check and special cases behind act-adopt.
sidebar:
  order: 2
---

This page adds the script arguments, the internal steps, the baseline check and the special cases behind
[Existing project](/agentic-coding-template-docs/getting-started/existing-project/); start there for the common path.

## The script calls

The assistant drives the scripts; you only need them to read along or to run a step yourself. Every writing script of
the flow has `--plan` (checks and shows, changes nothing) and `--help` (the actions per class, what each mode does,
what it refuses). The assistant follows that output rather than a fixed list.

## Which case

`<dir>` must lie outside the project you run it from: not the project itself, not a folder inside it, also not through a
symlink or junction. `init.py` and `adopt.py` refuse that and create nothing. A folder that does not exist or holds
only `.git` starts a new project (`init.py --target <dir>`), a folder with other content is an adoption.

## Carrying over

From a project, the assistant asks once per category, default yes (suggested yes for `agents` too). The answers become
`--carry` of `init.py --target` (new project) or `adopt.py --apply` (adoption):

| Category | Carries |
| :--- | :--- |
| `skills` | Your own skills (`docs/ai/local/skills/`). |
| `rules` | Your `## Own rules`. |
| `exceptions` | Rule groups and rule sets you switched off, with their reason. |
| `overrides` | `replaces` lines and the other files under `docs/ai/local/`. |
| `topics` | Own topic rules and overrides of template topics (`docs/ai/local/rules/topics/`). |
| `agents` | Your own roles (`docs/ai/local/agents/`) and your own lines in the role bridges. |
| `packages` | The project's packages, as resting folders (and zips). |

All yes leaves `--carry` out, all no is `--carry none` (`--no-local` does the same); `--carry` without `--target` is
refused. Only committed content travels, never `.env*`, symlinks or untracked files. What the new project cannot take
(a rule group or set it does not list) goes to its inbox. From the template checkout there is nothing to carry.

## The steps

1. **Sight.** `adopt_scan.py --target <dir>` classifies every documentation and AI-tool source (`ai-config`,
   `ai-machinery`, `work`, `log`, `project-doc`, `predecessor`, `unknown`), writes a scan, and changes nothing. It
   also names a leftover git remote that points at the template repository (a previous template's update script added it); the assistant removes it only with your yes.
2. **Propose the table.** One row per source with an action: `keep`, `adopt`, `legacy` or `delete`.
3. **You approve once.** An `adopt` row of class `project-doc`, `ai-machinery`, `predecessor` or `unknown` needs a
   target; `--apply` refuses rows without one unless you say yes.
4. **Apply.** `adopt.py --apply` creates the branch `act-adopt`, moves `legacy` rows into the archive and runs
   `init.py`. `--language-docs` sets the docs language, `--update-channel release|latest` the
   [update channel](/agentic-coding-template-docs/getting-started/update/#update-channel) (default `release`, passed on
   to `init.py`). Rows without a target need `--confirm-no-targets`, only with your yes.
5. **Settings.** `adopt_config.py` carries values from an old `AI-CONFIG.md` into `docs/ai/config.md`.

   With `copilot` in `tools` the assistant shows a table of role and model, read from `.github/agents/`; compare it with `/model` in
   Copilot, put a difference into the `Copilot` column of `docs/ai/config.md` § Roles (add the column to the table
   head if it is missing). Then run `python .act/scripts/update.py --catch-up --yes`.
6. **Fill the content.** Open tasks, backlog items and questions become entries; rule text becomes overrides, own
   rules or inbox questions. An existing guideline file is sorted by where each part belongs and proposed part by
   part, never taken whole into "Own rules"; own rules stay one-liners. Text is cut from the old files, never
   retyped.

   Rule prose that is proposed becomes one inbox question per proposal, naming the target and the author
   and quoting the old text.
7. **Finish.** `adopt.py --finish` bridges adopted files, removes what was meant to go, runs `doctor.py` and writes an
   adoption report into the inbox.
8. **Commit.** By pathspec on the branch `act-adopt`, in six groups: the legacy moves, the template layer, one commit
   per adopted target, what `--finish` did, the references and docs index, and the baseline findings. Before the
   first commit every changed path falls under exactly one group. You review and merge the branch.

`adopt.py --abort` takes the adoption back, but only before `--finish` has run; `--abort --plan` shows what it would do or
why it refuses, and `--abort --force` first saves changed files to `.act-local/adopt/aborted/`. A commit on `act-adopt`
other than `init.py`'s makes it refuse even then: take those commits off first.

## Baseline check before the first commit

Between steps 7 and 8 the assistant runs `adopt_baseline.py --target <dir>` once. The existing code has never been
through the template's commit checks, so without it the first commit would be held for patterns that were there long
before, and a secret in the code would only show up then. The run is read-only and prints three things:

- the secret-file patterns missing from `.gitignore` (`.env` variants, private keys, keystores),
- the findings of the secret scan and of the dangerous-pattern scan over the existing tree (file, line and rule, never
  a value),
- the backlog entries it would create.

On your yes it runs again with `--write-gitignore --book`: that appends the patterns to `.gitignore` and books one
backlog entry per file for a secret and one per rule for a dangerous pattern, nothing twice. The `.gitignore` goes
into the template-layer commit, the entries into a commit of their own.

A booked dangerous-pattern finding then passes the first commit without a hold (the key `file|rule` stays in force with
no expiry, until removed from `.act-local/danger-scan-hints/baseline.json`). A secret keeps holding every attempt
until the value is removed and rotated, the line carries `act:allow-secret`, or it is listed in
`docs/ai/local/secret-accepted.md`. Booking does not silence it. See
[`adopt_baseline.py`](/agentic-coding-template-docs/reference/scripts/#adopt_baselinepy).

## What moves, what stays

| Action | Result |
| :--- | :--- |
| `legacy` | The file moves byte-identical to `docs/ai/work/archive/legacy/<old path>`. Its open items become entries. `legacy` is the proposal for journals and logs; `keep` is allowed too. |
| `adopt` | The content goes into a template place: an entry, a proposal, `docs/ai/config.md`, `docs/project/`, or `docs/ai/local/`. |
| `keep` | The file stays untouched. This is the default for project docs, a foreign root `README.md`, and local files such as `CLAUDE.local.md`, `.mcp.json`, `.claude/settings.json`, `.claude/rules/*.md` and a `.junie/guidelines.md` that only points at AGENTS.md or CLAUDE.md. |
| `delete` | Advised for a previous template's own tooling that holds nothing of yours; adopt also allows it for AI config, work files and confirmed project docs. It happens on the branch, so nothing is lost. |

Old entries' ids are not reused: the reserved ids are kept in the versioned `docs/ai/work/reserved-ids.json`.

## Without the full adoption

If you decline the rebuild, stop after the sight and run:

```sh title="Console"
# add .act/ and whatever is missing, overwrite nothing
python .act/scripts/init.py --target <dir>
```

It never overwrites a file, adds `.act/` and whatever is missing, and leaves an existing `CLAUDE.md` as it is, which
then still lacks the import of the rules.

It writes the scaffold `README.md` only when the root has none
(`adopt.py --apply` does the same). Run from a project, it takes over that project's own skills, rules, exceptions,
overrides, topics and agents unless `--carry` names fewer.

## Special cases

- **Template hooks in the project you work in:** the `outside-root` check refuses access to a target folder outside it.
  Start the first scan yourself with the `!` prefix: `! python .act/scripts/adopt_scan.py --target <dir>`. The scan
  leaves a marker that opens the target for 24 hours or until `--abort`, also past `--finish`. See
  [`R-safe-outside-root`](/agentic-coding-template-docs/reference/rules/#r-safe-outside-root).
- **Long titles:** a title over 80 characters is shortened by `adopt_entries.py` to its first sentence, else to a cut
  at a word boundary with "…"; the full old text opens the entry's body. Other wording is never changed.
- **Workspace identity:** in solo mode it follows the adopted owner; in team mode you only get a note.
- **`.claude/settings.json`:** `init.py` merges its hook entries into it and leaves your own entries in place. Unless
  `artifacts: on` is set, it also adds `"enableArtifact": false`. It also sets `PYTHON_BASIC_REPL=1` under `env` (a
  value you set yourself is kept).
- **Docs language other than English:** `act-adopt` translates the scaffold in the same run, following the task `T<n>-translate-scaffold.md` (a task, not an inbox todo), and archives the task.
- **Feedback:** `feedback` defaults to `confirm`; `local` (nothing is ever sent) is set with `/act-config feedback local`.
