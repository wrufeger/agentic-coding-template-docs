---
title: New project
description: Run init.py by hand, its options, the ten steps of init and the special cases.
sidebar:
  order: 1
---

This page adds the script calls, the options and the internal steps behind [New project](/agentic-coding-template-docs/getting-started/new-project/); start there for everyday use.

## Setup by hand: `init.py`

The setup needs no AI. In a terminal, `init.py` asks for name, owner, stack, lint and test commands, tools, and
languages:

```sh title="Console"
# show what would happen, change nothing
python .act/scripts/init.py --plan
# turn this clone into the project
python .act/scripts/init.py
# set up a new, empty folder instead
python .act/scripts/init.py --target ../my-project
# no questions: defaults, open points to the inbox
python .act/scripts/init.py --non-interactive
```

Useful options:

| Option | Effect |
| :--- | :--- |
| `--language-docs <code>` | Language of `docs/`, default `en`. |
| `--language-chat <code\|auto>` | Language the assistant talks in. |
| `--update-channel <release\|latest>` | What `act-update` follows, see [Update](/agentic-coding-template-docs/getting-started/update/#update-channel). `init` asks if you leave it out. |
| `--methods <names\|none>` | Working methods to switch on. `init` asks if you leave it out. |
| `--carry <list>` | With `--target`, run from a project: what to take over from it (`skills`, `rules`, `exceptions`, `overrides`, `topics`, `agents`). Default all. |
| `--no-commit` | Leaves the first commit to you. |

All options are in the [scripts reference](/agentic-coding-template-docs/reference/scripts/).

## What `/act-setup` adds to `init.py`

The assistant runs the commands itself and has no terminal to ask you questions in. So `init.py` takes its defaults and
writes every open point to the inbox. Before the run, the assistant asks once about a working method and passes the
answer as `--methods`.

With `copilot` in `tools`, `act-setup` also shows a short table of role and model, read from `.github/agents/`.
Compare it with `/model` in Copilot and put a difference into the `Copilot` column of `docs/ai/config.md` § Roles
(add the column to the table head if it is missing). Then run:

```sh title="Console"
# finish the later steps from the .act/ on disk
python .act/scripts/update.py --catch-up --yes
```

## What init does

Ten fixed steps, each printed as `[n/10]`:

1. Collects the settings:
   - name, owner, languages, stack, commands, tools, mode, feedback;
   - the update channel (`release` or `latest`, written to `docs/ai/config.md` § Update);
   - working methods (`methods`, default `none`);
   - the scope profile (`profile` in § [Scope](/agentic-coding-template-docs/reference/configuration/#scope)): `full` for a web project, else `standard`, decided from the stack; `--scope` sets it.

   It notes when the clone is already past the newest release.
2. Resolves Git: in place it removes `origin` if it points at the template repository, and rebuilds `main`; with `--target` it runs `git init` if needed.
3. Checks your Git identity.
4. Writes your workspace identity (also when `.act-local/identity.json` exists but lacks `identity`) and the local import folder `.act-local/import/`.
5. Thins the bridges down to the tools you chose.
6. Writes the skeleton:
   - `docs/ai/` (`config.md`, `README.md`, your whiteboard `whiteboard-<identity>.md`, inbox, work folders);
   - `docs/ai/local/rules.md` (your rule file) and `docs/ai/local/resources.md`;
   - `docs/project/coding_rules.md`, `docs/project/glossary.md` and `docs/project/README.md` (the index of the project docs, one line per file);
   - `docs/README.md`, the bridge files and the skill copies;
   - the path-bound copies of large coding rule sets (`.claude/rules/act-<set>.md`, with `copilot` in `tools` also `.github/instructions/act-<set>.instructions.md`), written after everything that edits `docs/project/coding_rules.md`; `python .act/scripts/rules.py --sync-copies` writes them again later;
   - the hook entries in `.claude/settings.json`, with `"enableArtifact": false` unless `artifacts: on`, and `PYTHON_BASIC_REPL=1` under `env`, so that on Windows an empty heredoc in a Bash call cannot hang on Python 3.13 and later.

   Skill copies and role bridges that `profile` or `exclude` in § [Scope](/agentic-coding-template-docs/reference/configuration/#scope) leave out are not written.
7. Appends template blocks to `.gitattributes` and `.gitignore`, and keeps `.act-local/` out of IDE indexes (`excludeFolder` in `.idea/*.iml`, `files.watcherExclude` in `.vscode/settings.json` where `.vscode/` exists).
8. In place only: retires the template's own README, `CHANGELOG.md`, and community files under `.github/` (contributing, security, code of conduct, accessibility, issue and pull request templates). The new README follows the `readme-format` layout of [Formats](/agentic-coding-template-docs/reference/configuration/#formats), `standard` by default. It asks whether to keep the template's LICENSE.

   In place and with `--target` alike it then creates the project's own `CHANGELOG.md` with an empty `## [Unreleased]` section, unless `changelog` in § Formats is `release-notes-only` or `off` or the project already keeps a changelog under another name. With `--target` it also writes the scaffold `README.md` when the root has none (any name or case).
9. Writes `.act-lock.json` (the recorded template source and version) and `.act/MANIFEST.json`.
10. Makes the first commit. It takes only the paths this run wrote; anything else already staged in the target stays staged and is named in the output.

`init.py` never overwrites a file the project already has: an existing `CHANGELOG.md` or `README.md` stays.

After `init.py`, `act-setup` fits `context-hint` to the model under Claude Code: `python .act/scripts/context_size.py --suggest-hint` prints `min(250000, 80 % of the context window)` once the status line has recorded this session's window, and the skill sets it with `python .act/scripts/config.py context-hint <value>`.

Without a recorded window the default `250000` stays, and the session start names a better value once a window is known.

## Special cases

- **Target inside the project:** with `--target` the folder must lie outside the project you run it from (not the project itself, not a folder inside it, also not through a symlink or junction). `init.py` refuses and creates nothing.
- **Existing project:** `init.py --target <dir>` adds `.act/` and whatever is missing, appends its own blocks to `.gitignore` and `.gitattributes`, and merges its hook entries into `.claude/settings.json`.
  Every other file stays as it is, including an existing `CLAUDE.md`, which then still lacks the import of the rules.
- **Existing project, its own files:** What becomes of the project's own docs and AI files is a judgment per file, which takes an assistant: [Existing project](/agentic-coding-template-docs/getting-started/existing-project/).
- **Carrying from a project:** run from a project, `--carry` takes over its own skills, rules, exceptions, overrides, topics and agents. The assistant then suggests `act-update` in the new project, since it got the `.act/` of the project it came from.
- **Packages and template source when carrying:** the packages of the source project come along as resting folders (and zips). The template source comes from the lock of that project only if it is a remote address; otherwise the published template address is used.
- **Ignored paths:** a path the target's `.gitignore` ignores (an allowlist such as `*`, `!docs/`) stays out of the first commit, which names it. An ignored `CHANGELOG.md` is not created.
- **Run from a template checkout:** `--target` warns about uncommitted changes under that checkout's `.act/`.
- **`language-docs` other than English:** the scaffold stays in English. `act-setup` translates it in the same run; after a plain `init.py` an inbox note asks the assistant to do it once. Common English technical terms (Skill, Inbox, Hook, Branch …) stay, above all in headings.
- **No input to a question:** it takes its shown default.
