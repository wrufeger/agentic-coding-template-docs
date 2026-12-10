---
title: Isolation in detail
description: Where the template's checks run, what each of them refuses or reports around isolation, and where they stop.
sidebar:
  order: 3
---

This page adds the mechanics behind [Isolation](/agentic-coding-template-docs/guides/isolation/): where the checks run and what `secret-read`, `outside-root`, `git-metadata-guard`, the worker's write scope, `template-write-guard`, `protected-watch`, `worker-git-write` and `worker-run-watch` refuse or report.

## Where the checks run

- `secret-read`, `outside-root`, `git-metadata-guard` and the worker's write scope work inside the session, in Claude Code.
- GitHub Copilot runs the same hooks and worker checks too, but writes no worker metadata (`meta.json`): a worker call cannot be bound the Claude Code way and an unbound one is refused as a precaution; only on Windows with `copilot` alone in `tools` does a writing worker bind to its `Write scope:` by claim, and an unbound one gets a note instead. This holds in a project with `claude-code` in `tools` (on Windows since v2.7.0), and since v2.8.0 also, through `.github/hooks/act.json`, in one with `copilot` and without `claude-code`.
- The other tools have no hooks; Gemini CLI reads the rules and skills only as instructions, so nothing is checked or refused there. See the [introduction](/agentic-coding-template-docs/start/introduction/).

## What the checks refuse

- `secret-read` refuses a read of a secret file.
- `outside-root` refuses a read or write outside the project and its allowed places.
- `git-metadata-guard` refuses a write to git hooks and repository config.
- The write scope refuses a worker's write outside its assignment (`.act-local/tmp/` is open to every worker).
- A refusal by a database, service or account (a login or permission the work needs) is no check: under [`R-safe-access-refused`](/agentic-coding-template-docs/reference/rules/#r-safe-access-refused) the assistant reports it at once with code and message and does not retry with other values, hosts or encodings.
- A refusal ends with "nothing of the call ran". For a worker it also names the way out: name the git step, or the file and the change, in its result, and the orchestrator carries it out.

## Write scope of workers

- A `Write scope:` or `Tests:` entry that names an existing folder needs `*` or a trailing `/` (write `docs/`). A worker start is refused when its scope entry cannot be written.
- Brackets in a path are literal (`server/api/[id]/**` names the folder `[id]`). An entry written with the escapes `[[]` or `[]]` matches nothing; when its plain form names an existing path, the worker and the orchestrator get one hint with the literal form, and no verdict changes.
- `python .act/scripts/worker_scopes.py` lists the entries of workers not yet ended. `--free <id>` frees one only when the session's transcript proves that its worker ended.
- When a session ends (`SessionEnd`, not after `/clear`), its entries end with it, so its workers no longer block a start in the next session ([`worker-scope-overlap`](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#worker-scope-overlap)).

## Places and secrets

- `outside-root` and `secret-read` also check the paths that the IDE server's known read tools take.
- A place outside the project is allowed only as an `outside-root-allow` entry. An absolute entry outside the project and home (a browser or SDK folder) is read-only, and a `file:` entry is ignored ([`outside-root`](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#outside-root)).
- A file that looks like a secret but may be read goes into `secret-read-allow`, a row only you write; a package cannot set it ([`secret-read-allow`](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#secret-read-allow)).
- `template-write-guard` also refuses writes to `.act-local/packages/` and moving, renaming or removing `.act-local` as a whole. A plain copy into it passes this guard.

## After the fact

- `protected-watch` compares, after every tool call, the files that `R-safe-git-metadata` protects with a snapshot from session start, whichever way they changed, a script file included.
- These are git hooks, the keys of `.git/config` that start code, Claude settings, agents, skills, commands and rules (of the project), Copilot role and instruction files under `.github/`, `.mcp.json`, `.envrc`, dev container and editor tasks.
- A change a worker made is put back and kept under `.act-local/protected-watch/kept/`; one the orchestrator made is only reported. It prevents nothing, since it reports after the call ([Checks](/agentic-coding-template-docs/reference/configuration/#checks)).
- `worker-run-watch` (`warn` by default, `off` skips it) reports after a script, a program or inline code (`python -c`, `node -e`, a program from standard input) that a worker ran, when it committed, moved a ref or wrote outside every running worker's `Write scope:`.
- It never refuses or undoes anything, and the worker names such a change in its result.
- Both are described under [protected-watch](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#protected-watch) and [worker-run-watch](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#worker-run-watch) in the checks page.

## Git of workers

- `worker-git-write` refuses a worker's git commands that change the tree, history, refs or configuration: `commit`, `reset`, `update-ref`, a writing `symbolic-ref`, tag changes, `config` writes and the like.
- It also refuses the writing forms of `gc`, `notes`, `remote`, `reflog`, `worktree`, `submodule` and `lfs`, the object and pack commands (`receive-pack`, `index-pack`, `unpack-objects`) and everything that works with a remote (`fetch`, `clone`). The complete list is in [Checks](/agentic-coding-template-docs/reference/configuration/#checks).
- The git checks also see git behind `wsl`, `$(…)` and in PowerShell forms (`. git reset`, `cmd /c git`).
- A worker's git probe runs only in a repository of its own under the throwaway folder.

## Special cases

- **What the command shows:** the checks refuse only what the command shows. Inline code whose write target its text does not show passes, a shown `.act/` path is still refused, and a read of a path that does not exist passes `outside-root`.
- **No sandbox:** the checks are guard rails against mistakes; none of them replaces a level's isolation. Their limits are in [The checks in detail](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#ignore-files-and-what-the-checks-are-not) and the rules they belong to.
