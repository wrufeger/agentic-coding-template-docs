---
title: Introduction
description: The /act command, which skill reads which format, the per-tool details and what the rules cost.
sidebar:
  order: 0
---

This page adds the mechanics behind the [Introduction](/agentic-coding-template-docs/start/introduction/): how `/act` and the slash commands behave, which skill reads which format, what each AI tool gets and what the rules cost.

## The /act command

- `/act <name>` shows a template skill's instructions in full, with or without its `act-` prefix (`/act version` shows `act-version`).
- `act-version`, `act-info` (which project a session works in, and its state), `act-export-settings` and `act-load-settings` start only as typed slash commands.
- A hook answers `/act-info` and `/act-version` itself, without a model turn.
- `/act-version` prints three lines, `--all` the full list of releases.

The entries are in the [skills reference](/agentic-coding-template-docs/reference/skills/).

## Formats

- The commit format is read by `act-commit` and `act-pr`.
- The changelog and release notes formats are read by `act-release`.
- The README format is read by `init`, `act-setup` and `act-audit-docs`.
- `act-export-settings --with-formats` carries the files under `docs/project/formats/` to another project, not the format rows.

The rows and their values are in the [configuration reference](/agentic-coding-template-docs/reference/configuration/#formats).

## Tool details

The tools in use are the `tools` key in `docs/ai/config.md`, default `claude-code`. Every project gets `AGENTS.md` and the skill copies under `.agents/skills/`.

- **Claude Code:** reads `CLAUDE.md` and `.claude/`.
- **Codex and Grok Build (formerly Cursor):** have no hooks, so nothing is enforced mechanically there, and no sub-agent roles.
- **GitHub Copilot, with `claude-code` in `tools`:** runs the Claude Code hooks too, since v2.7.0 also on Windows (in PowerShell).
- **GitHub Copilot, with only `copilot` in `tools`:** the template's hooks come as `.github/hooks/act.json` (since v2.8.0).
- **GitHub Copilot, in both cases:** the protection has gaps: Copilot writes no worker metadata (`meta.json`), so a worker call cannot be bound the Claude Code way and an unbound one is refused as a precaution (only on Windows with `copilot` alone in `tools` does a writing worker bind to its `Write scope:` by claim, and an unbound one gets a note instead), there is no quick capture, edits through Copilot's `apply_patch` tool are not checked, and on macOS and Linux a refusal reaches Copilot without its reason.
- **GitHub Copilot, with `copilot` in `tools`:** Copilot also gets the roles as files under `.github/agents/`.
- **Gemini CLI:** reads `GEMINI.md` and `.agents/skills/`; `GEMINI.md` is the bridge, written while `gemini` is in `tools`.

Which checks run under Copilot is described in [Where the checks run](/agentic-coding-template-docs/technical/safety-and-isolation/isolation/#where-the-checks-run), the roles as Copilot files in [Roles and workers](/agentic-coding-template-docs/technical/how-it-works/roles/#tool-specific-details), and the `tools` key and the gaps under Copilot in the [configuration reference](/agentic-coding-template-docs/reference/configuration/#project).

## What the rules cost

- The rules load at the start of every session: roughly 17,000 tokens for the template's seven rule files (46,000 characters).
- A checked coding rule set adds to that: a large one tied to file types (such as `nuxt` or `python`) only once a matching file is read or written, the others (such as `sql`, `ci`, `docker` and small sets) at every start.
- How to load less: [Smaller start context](/agentic-coding-template-docs/technical/how-it-works/configuration/#smaller-start-context).
- A sub-agent in one of the template's roles loads about half of these rule files, because it skips the orchestrator rules.
