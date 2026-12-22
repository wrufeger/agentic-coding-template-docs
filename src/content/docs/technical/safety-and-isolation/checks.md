---
title: The checks in detail
description: How the checks behave, what each of the more involved ones does, ignore files, and why the checks are no sandbox.
sidebar:
  order: 1
---

This page adds the mechanics behind the checks of [How configuration works](/agentic-coding-template-docs/concepts/configuration/#checks-block-warn-off): time limits, the more involved checks one by one, and what the checks are not. The full table of checks with their defaults is in the [configuration reference](/agentic-coding-template-docs/reference/configuration/#checks).

## How a check behaves

- Each row of the checks table names a guard that runs before the action it describes, for example a commit, a write under `.act/`, or a worker leaving its write scope.
- A check marked "never refuses" treats `block` as `warn`.
- `security-check` is different: it takes `off`, `local`, `deps` or `full`, see [The security check](/agentic-coding-template-docs/guides/security-check/).
- A spent time limit or a crash is never a pass. A check that can refuse refuses the call when it runs out of time or breaks (in `warn` mode it notes) and names the row that switches it off (`<row>: off`); run the command again.
- A check that never refuses says "incomplete" instead of staying silent.

## Secrets

### secret-scan

- `secret-scan` holds a commit whose staged diff contains a key or token pattern.
- While a merge conflict is not staged yet, the resolved file is compared with `HEAD`; a file `HEAD` does not have is read whole. The commit check of `security-check` reads such a file the same way.
- A line that carries an `act:allow-secret` comment is exempt.
- For a file that cannot hold comments (JSON), list the line in `docs/ai/local/secret-accepted.md` as `- <path> <hash>: <reason>`. The hold message prints the finished entry: path and a line hash, never the value.
- A changed line, the same line in another file, or a missing or unreadable list is held again.
- The target of a redirection after `git add` or `git commit` (`git add a 2> b`, `2>/dev/null`) is not read as a pathspec.
- The message file of a commit is scanned like a new file: `git commit -F <file>`, `--file=<file>`, and the file a `<` redirection feeds to `git commit -F -`. A `-F` inside a short-option cluster (`-aF <file>`) counts too, and an accept entry matches a message file inside the repository by its path from the repository top.
- A commit whose folder or message file lies on another computer (a UNC network path) is refused with a message of its own, since reading it could stall the hook. Commit from a local folder.
- The override hashes that `doctor --accept` writes into `.act-lock.json` at the project root are not held. Each has a rule ID as key, exactly 64 lowercase hex digits as value, and nothing else on the line.

### secret-read-allow

`secret-read-allow` (`none` by default) lists files `secret-read` may let through although they look like secrets: relative to the project root, starting with `~`, or absolute, with a `*` only inside the last part of the path. Every other secret file stays refused. Only you write this row; a package cannot set it.

## Watching what changed

### protected-watch

- `protected-watch` (`block` by default; `warn` or `off`) watches the files that [`R-safe-git-metadata`](/agentic-coding-template-docs/reference/rules/#r-safe-git-metadata) protects: git hooks and the config keys that start code, Claude settings, agents, skills, commands and rules (`.claude/rules/` of the project), Copilot role and instruction files under `.github/agents/` and `.github/instructions/`, `.mcp.json`, `.envrc`, `.devcontainer/**`, `.vscode/tasks.json`.
- After every tool call it compares them with a snapshot from the session start. So it also sees a change made by a script file or inline code that the static check `git-metadata-guard` cannot read.
- At `block`, a change made in a worker's call is put back at once, and the changed version is kept under `.act-local/protected-watch/kept/`. A change by the orchestrator is only reported, with the command that puts the previous version back.
- At `warn`, every change is only reported. Claude Code's own "always allow" entries in `settings.local.json` are left alone and only reported.
- It reports after the call and prevents nothing.

### git-metadata-guard

- `git-metadata-guard` refuses a write to git hooks and repository config before it runs ([`R-safe-git-metadata`](/agentic-coding-template-docs/reference/rules/#r-safe-git-metadata)).
- A worker also never writes Claude settings, agents, skills, commands or rules under `.claude/` (project or home) or the files under `.github/agents/` and `.github/instructions/`; the check refuses these like git hooks, the path-bound `act-*.md` rule files included.
- A path built with a substitution or a variable is judged by the protected names written in it, also with doubled separators or `./` between them (`$(echo .claude/./rules)/a.md`). An 8.3 short name (`CLAUDE~1`) counts as the name it stands for.
- A glob of three or more segments is judged by the protected names its segments can match; a segment that matches none stays as written. A glob that could reach a protected place but has too many expansions to check, or is not checked in time, is refused.
- A read of a protected file passes (`Select-String`, `Get-Content`, `cat`, `grep` and the like), also behind `$var =` or in a script block. The refusal of a write names `git config --get` for reading a key.
- The body of a quoted heredoc that a Bash call only stores (`cat > note.md <<'EOF'`, `tee`, `git commit -F -`), with nothing after the end word, is not read as git calls, even if a line of it looks like a git config key.

### model-switch

- `model-switch` (`warn` by default, `off` skips it; it never refuses) tells you when a worker or the session itself continues on another model. That typically happens after the safety filter refused a request, which Claude Code does not announce in a sub-agent.
- At `SubagentStop` and `Stop` the orchestrator is told with its next tool call, naming the role and the models, and tells you in chat.
- The hook itself shows you nothing, because Claude Code records the message of these events without displaying it.

### worker-run-watch

- `worker-run-watch` (`warn` by default, `off` skips it; it never refuses) reports when a script, a program, Python or Node inline code (`-c`, `-e`) or a program from standard input that a worker started committed, moved a ref or wrote a file outside the `Write scope:` of every running worker.
- The worker is told, and the orchestrator too, with the worker's id and, for a new commit, the way back ([`R-role-worker`](/agentic-coding-template-docs/reference/rules/#r-role-worker)).
- The sibling check `worker-git-write` also refuses a worker's `git update-ref` and a writing `git symbolic-ref`, `git tag` or `git config`.
- An uncertain finding is only counted in the incident log (as `uncertain findings`); it stays there and is not handed on as feedback. A certain finding is reported as above.

### Incident log

- Only real faults are noted in `.act-local/incidents.jsonl`: a restore by `protected-watch` or its failure, a crashed or slow check, a `warn` that let a call on a secret file through, an escalation and a model switch. It holds time, kind, source, role and a short message, never a command or a path. A refusal is not logged; it is counted.
- The next session start hands the new lines on as feedback, no inbox report: equal lines become one entry of kind `incident` in the outbox, only when the privacy check lets them through. With `feedback: local` each one is a backlog entry instead; with `feedback: off` nothing is delivered.
- A name a project chose itself (a package's check module, its own role or tier) goes out as `other`. A failed restore (`restore-failed`) also files one todo for you, in every mode.
- Delivered lines are kept 30 days. `ACT_INCIDENT_LOG=off` in the environment writes and delivers nothing for one run.

### Hook time limit

- Every Bash hook command has a time limit, so a hanging Python can no longer lock a session. It starts Python once, with `.act/hooks/start.py`, and has 9 seconds for it (14 at session start), one second less in a shell other than bash.
- The limit works only where `/usr/bin/timeout` exists and the shell can read the clock (bash 5, or another shell with `date`); otherwise the command has no limit. It covers hook commands only, not other script calls.
- The hook commands run in every POSIX shell. Claude Code starts them with `sh` on Linux and macOS, and on Debian and Ubuntu that is dash. An error of the shell while a hook command runs never blocks a session. In version 2.9.1 it did; see [the way out](/agentic-coding-template-docs/getting-started/update/#session-locked-after-the-update-to-291).
- GitHub Copilot on Windows runs a PowerShell form of the commands. It starts Python once as well, but has no time limit of its own: Copilot lets a call through when its own limit runs out.
- The first interpreter the shell finds is started: on Windows `py -3`, then `python3`, then `python`; elsewhere `python3`, `python`, `py -3`. One that does not start (older than Python 3.9, not runnable) is skipped for the next.
- A search probe of at most 3 seconds per candidate runs before the start only for the Store placeholder under `WindowsApps`, in a bash before 4, and for ten minutes after a hang or a start that failed for another reason than a too old Python.
- When time runs out, the call goes through with a plain message to you instead of blocking the session. That step was then not checked, which is why the event is recorded and reported.
- The event is recorded in `.act-local/hook-timeouts.jsonl` (time, hook event, stage, interpreter; never a command or a path). The next session start or prompt names it once in an `[act] hook-timeout:` line and files it in the incident log as kind `hook-timeout`, which goes out as feedback like any other incident. The assistant tells you in plain words and starts `act-bug`.
- One kind of call is refused instead of let through (Windows): it names a path on another computer (`//host/share`, `\\host\share`, `file://host/share`), and a check still waits on that path as the hook time runs out. The refusal names the check and the path.
- This computer's own names do not count for that, and a path put together at run time is not seen.
- A Python that ran after another one had hung or failed is tried first for ten minutes. Shortly before the limit, `dispatch.py` writes the stacks of all its threads to `.act-local/hook-stacks.log`; the file stays on your machine.

### worker-scope-overlap

- `worker-scope-overlap` refuses a worker start whose `Write scope:` or `Tests:` overlaps that of a worker still running. Every start is recorded in a register under `.act-local/worker-scopes/`, and the entry is freed when the worker ends.
- `SessionEnd` with a reason other than `clear` ends the entries of that session, so its workers stop blocking a start in a new session before the 15-minute rule applies. `/clear` ends nothing.
- A start with neither a `Write scope:` nor a `Tests:` line counts as `Write scope: none` for `web-fetch`, `claude-code-guide` and a plain project agent that lists only reading tools. Any doubt keeps the verdict "everything".
- When the orchestrator's own write or test run touches a running worker's `Tests:` tree, it only gets a note, never a refusal. `python .act/scripts/worker_scopes.py` lists the entries; `--free <id>` frees one whose worker has demonstrably ended.

## Places

### outside-root

- `outside-root` keeps reads and writes inside the project root and its allowed places, for the assistant and its workers alike. It starts at `block` in new projects; a project without the row runs it as `warn`.
- Exceptions go into `outside-root-allow`: paths relative to the project root, starting with `~` or absolute, each optionally followed by ` (read)`.
- An absolute entry outside the project and your home folder, such as a browser's program folder (`D:/Program Files/Browser`), is read-only like ` (read)`.
  - The assistant may read and start programs below it, and the writes the check recognises are refused. An absolute entry with a glob character, outside the project and your home folder, stays writable unless ` (read)` follows it.
- A `file:` entry is ignored, and a `file:` URL in a command is read as the path it names.
- The check does not read the script of `sed -ne` or `--expression=`, a pattern literal in `python -c` or `node -e`, or a pattern word in an unquoted heredoc as a path; `//host/share` literals and file APIs stay checked.
  - A script file stays a path: `sed -f<file>` or `--file=<file>`. After a script written onto its `-e` (`sed -ep`, `-nep`), the next word is a file again.
  - The body of a heredoc that `eval "$(cat <<EOF …)"` or `source <(…)` runs is read as commands; more than 500 such lines are refused.
  - `eval` or `source` next to a `/` (`docs/eval/x.md`) is a path segment and does not make a heredoc body count as run.
  - The words of a literal `for` loop are no paths when its variable is used only directly behind a written-out `<scheme>://<host>` or `<scheme>://<host>/<path>` (http, https, ftp, ftps, ws, wss) and the loop has no heredoc, command substitution, `eval` or nested loop. When a refusal hits a loop whose variable is used only inside URL words (behind a written-out address, or behind a variable the same command assigns a `<scheme>://` value), the message names the way out: write whole URLs as the loop words, or write the address out before the variable.
  - `rg --pre <program>` counts as starting that program.
- A word that starts with an environment variable is judged by its value in the shell's own form: Bash `$NAME`, PowerShell `$env:NAME`, `%NAME%` in `cmd /c`. A PowerShell `$path` passes.
- The rule is [`R-safe-outside-root`](/agentic-coding-template-docs/reference/rules/#r-safe-outside-root).

### throwaway-place

`throwaway-place` (`warn` by default, `off` silences it; it never refuses) notes, in the main session, a command or file write that puts throwaway output in the system temp directory or directly under `.act-local/`. It names `.act-local/tmp/<task-id>-<slug>/` or `.act-local/tmp/<YYYYMMDD>-<slug>/` instead ([`R-work-throwaway`](/agentic-coding-template-docs/reference/rules/#r-work-throwaway)). A file a worker writes directly at the top of `.act-local/tmp/` gets the same note; a subfolder there stays silent for a worker.

### act-local-tidy

- `act-local-tidy` keeps `.act-local/` small. At session start, at most once a day and in a background process, it removes:
  - `tmp/` entries and unknown entries directly under `.act-local/` (none that a template script creates) that are older than 7 days and whose name does not start with an open task's id,
  - all but the newest 5 backups of `update`,
  - compiled-module files under `.act-local/pyc/` that belong to another Python version than the running one and are older than 7 days.
- An unknown entry stays whatever its age when it is an env file (`.env`, `.env.<x>`, `<x>.env`) or holds one, or when a document in the project root or below `docs/` names `.act-local/<name>`. Documents in `docs/ai/work/` and `docs/ai/inbox/` do not count.
- The next session start reports count, size and kinds. It names the first five unknown entries and the entries that could not be removed.
- The first run in a project only reports what it would remove; removal starts on a later day, after a session start has shown that report.
- `warn` only reports, `off` skips it. `act-local-keep` lists patterns relative to `.act-local/` (for example `exports, tmp/long-*`) that are never removed, or `none`.
- `python .act/scripts/act_local_tidy.py` shows the plan without removing anything. The rule behind it is [`R-work-throwaway`](/agentic-coding-template-docs/reference/rules/#r-work-throwaway).

## Commits and git

- **`cd-git`** (`block` by default; `warn` or `off`; runs only when `tools` holds `claude-code`) refuses a Bash call that chains `cd` or `pushd` with `git`, because Claude Code asks you for approval each time for that combination. It names `git -C <folder> <command>` in a call of its own instead. `warn` names the way and lets the call pass.
  - In `block` mode under Claude Code, a call that is exactly `cd <folder> && git <arguments>` is not refused. It runs as `git -C <folder> <arguments>` once all other checks pass that form, and the model is told in one line. Any other chain is refused as before.
- **`inline-substitution`** (`block` by default; `warn` names the way and lets the call pass, `off` skips it) refuses a Bash call whose `python -c` or `node -e` code holds a backtick or `$(` outside single quotes, since the shell runs it before the program starts. It applies to the main session and to workers, and names the way out: write the code to a file and pass its path.
  - `\$(`, `$((1+2))`, `$name` and anything in single quotes pass; PowerShell is not looked at.
- **`commit-hashes`** (`warn` by default, `off` skips it; it never refuses) notes a commit hash in backticks that no repository knows, in a commit message or in a line added to a staged journal file. A template commit recorded in `.act-lock.json` counts as known, so the base-commit change an update journals gives no note.
- **`commit-hashes-repos`** lists further repositories to look in (`none`, or comma-separated paths such as `../agentic-coding-template`), for a journal that names commits of another repository ([`R-work-evidence`](/agentic-coding-template-docs/reference/rules/#r-work-evidence)).

## Checks of the doctor

These run in `act-doctor` and never refuse; the second part of `own-rules-review` runs in `act-update`.

- **`docs-order`** (`warn` by default) checks that the project docs stay findable under [`R-docs-order`](/agentic-coding-template-docs/reference/rules/#r-docs-order): every folder under `docs/project/` with five or more entries has a `README.md` with one line per file and subfolder.
  - The doctor reports a missing or stale index line, a dead link and a concept that has already been decided.
  - It also notes a `docs/project/` file of 300 lines or more (split it into a folder with a `README.md`) and a `docs/README.md` index line that points below a subfolder (it belongs in that folder's `README.md`).
  - `move_doc.py` moves a document and pulls links and the index line along.
- **`changelog-length`** (`warn` by default, `off` skips it) names an entry under `[Unreleased]` in `CHANGELOG.md` that is longer than 250 characters, with its first words.
- **`own-rules-budget`** (default 6000 characters, `off` or `0` skips it) keeps your own rules short. The doctor warns when the "Own rules" sections of `docs/ai/local/rules.md` and `docs/project/coding_rules.md` together exceed it, files they import with `@` included (nested ones too, as deep as Claude Code loads them, each once; not those under `.act/` or outside the project).
  - It names the size and up to five lines that read like history (a date, an entry identifier, "formerly … since …").
  - It hints to send what of them would help every project as feedback (`act-feedback`).
  - The "Own rules" section of the `coding_rules.md` scaffold has a table of where each kind of rule belongs.
- **`own-rules-review`** (`warn` by default, `off` skips it) has two parts.
  - The doctor names a local skill that overrides a template skill of the same name until you keep it with `python .act/scripts/doctor.py --accept skill:<name>`. A kept one shows as stale when the template skill changes.
  - After an update, `act-update` sets the new and changed rules and skills against your own rules, overrides and skills in one inbox question: drop, keep or adapt. Nothing is deleted.
- **`entry-waits-done`** and **`decision-no-question`** are notes of the doctor on work entries: an open task or backlog item whose `## Open` section names a finished entry, and a header `decision: open` without a named open question.
- **`--inbox`:** findings without a decision are no inbox report; the doctor writes them as one journal entry, only when the set changed since its last run. A tier proposal carries the role's numbers in the question. Settings the scaffold has and `docs/ai/config.md` lacks become one task for the assistant.
- **Auto-mode blocks:** with `--inbox` the doctor also asks when auto mode blocks calls 3 times within 7 days (counted per day, role and tool name, numbers only). The options are to allow the call, to change the procedure, or to do nothing; it asks at most once in 7 days.
- **`memory-dead-ref`** and **`memory-size`** are notes on the tool's own memory (`~/.claude/projects/<project folder>/memory/`), under [`R-work-memory`](/agentic-coding-template-docs/reference/rules/#r-work-memory): that memory holds only facts about you and your machine, and what holds for every clone becomes an own rule or a learning.
  - `memory-dead-ref` names an entry that cites a file, script or rule the project no longer has; `memory-size` names a memory of more than 50 entries.
  - The doctor reads the folder only when `outside-root-allow` covers `~/.claude/projects`, skips it silently otherwise, and never writes there.

## Ignore files and what the checks are not

- There is no `.claudeignore`: Claude Code skips such a file without a word.
- Its Glob and Grep tools already leave out what `.gitignore` excludes, `node_modules` and build folders included, so the template adds no ignore file of its own.
- `permissions.deny` with `Read(...)` rules reaches Claude Code's own file tools, but a shell command only where its sandbox is switched on.
- A targeted, bounded look into a library's source (`grep -n … | head`) stays allowed. It is often how a bug in a dependency is found ([`R-work-bounded-output`](/agentic-coding-template-docs/reference/rules/#r-work-bounded-output)).
- Secret files are refused by `secret-read`, in shell commands too, within the limits its rule names ([`R-safe-no-secret-read`](/agentic-coding-template-docs/reference/rules/#r-safe-no-secret-read)).
- The checks are guard rails against mistakes, not a sandbox. Neither an ignore file nor a deny rule on its own keeps an agent, or text injected into its prompt, from reading a file through the shell.
- That takes isolation outside the agent, such as a container or the tool's own sandbox. Which switches the tools offer for that, and where they stop, is in the [Isolation guide](/agentic-coding-template-docs/guides/isolation/).

## Special cases

- **Check without a row:** `outside-root` runs as `warn` in a project whose `config.md` has no row for it; add the row to get `block`.
- **Time-out:** a check that can refuse refuses the call when it runs out of time (in `warn` mode it notes); run the command again, or lower the row with a reason.
