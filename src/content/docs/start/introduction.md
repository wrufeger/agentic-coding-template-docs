---
title: Introduction
description: What the template is, who it is for, and how it works in one picture.
sidebar:
  order: 1
---

The agentic coding template, short *act*, is a set of files you put into a project so that your AI coding
assistant works to a fixed, inspectable method. It contains rules, skills, sub-agent roles, hooks, and
scripts. It works in a new project and in one that already exists.

## What it gives you

- **A division of labor.** You set goals and decide. The main assistant, the orchestrator, plans, reviews, and
  commits. It hands bounded assignments to specialized workers. See [Roles](/agentic-coding-template-docs/concepts/roles/).
- **A process with evidence.** An idea gets a concept with options before it is built. A result counts as done
  only with a test run, a commit, or an outside call as proof.
- **State in the repository.** Tasks, backlog, questions, inbox, and journal sit in `docs/ai/`, so every
  session can continue from the board. A chat message that begins with `todo:`, `note:` or `idea:` is filed by a hook
  without a model turn, and `/act-config` shows and sets the settings in `docs/ai/config.md` the same way.
- **Recurring work as skills.** A skill is a plain `SKILL.md` that any assistant can follow, for example
  `act-bug`, `act-commit`, `act-release`. Type `/act` to list them, or `/act <name>` to see a template skill's
  instructions in full. See the [skills reference](/agentic-coding-template-docs/reference/skills/).
- **Text in your format.** The commit message, the changelog, the release notes and the README follow a format you
  can pick or replace per project, and optional working methods such as test-first add rules for how the assistant
  works. See [Formats](/agentic-coding-template-docs/reference/configuration/#formats) and
  [Scope](/agentic-coding-template-docs/reference/configuration/#scope).

## Who it is for

Teams and solo developers whose project lives longer than one session: work is handed over between sessions or
people, existing code gets changed, or a mistake such as a leaked secret would be expensive.

## What it is not

- **Not a framework or a library.** Nothing from it ends up in your build or at runtime.
- **Not free of cost.** The rules load at the start of every session, which costs tokens, and the assistant does
  more per task: tests as evidence, a review, a journal entry. For a one-off script or a throwaway prototype that
  costs more than it saves. The figures are in the [technical details](/agentic-coding-template-docs/technical/how-it-works/introduction/#what-the-rules-cost).
- **Not a guarantee in every tool.** Hooks that enforce the rules mechanically run in Claude Code, and in GitHub
  Copilot with gaps (see below).

## How it works in one picture

A project has two layers that never mix.

| Layer | Where | Who owns it |
| :--- | :--- | :--- |
| Template | `.act/` | The template. Replaced as a whole by an update, never edited in the project. |
| Project | `docs/ai/` (working state), `docs/project/` (your documentation) | You. An update never overwrites your content. |

Around them sit the small files each tool reads (`CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/skills/`) and
`.act-local/`, which stays on your machine. A project version of a template file goes to
`docs/ai/local/<same path>` and wins. Details: [Layers and overrides](/agentic-coding-template-docs/concepts/layers/).

## Supported AI tools

| Tool | Reads | What it gets |
| :--- | :--- | :--- |
| Claude Code | `CLAUDE.md`, `.claude/` | Everything: rules by import, skills by name, sub-agent roles with a model and effort tier, hooks, a status line, the board at session start. |
| Codex, GitHub Copilot, Grok Build (formerly Cursor) | `AGENTS.md`, `.agents/skills/`; Copilot also `.github/agents/` | Rules and skills as instructions. Codex and Grok Build have no hooks, so nothing is enforced mechanically there. GitHub Copilot runs the hooks when `claude-code` or `copilot` is in `tools`, with gaps. |
| Gemini CLI | `GEMINI.md`, `.agents/skills/` | Rules and skills as instructions. Gemini CLI has no hooks, so nothing is enforced mechanically there. |
| Any other assistant | none | Tell it to read `docs/ai/local/rules.md`. Every skill is a plain `SKILL.md`. |

The tools in use are the `tools` key in `docs/ai/config.md`; Grok Build keeps the key `cursor`, and `grok` or `grok-build` are accepted as aliases. Which tool needs which setting is in the
[technical details](/agentic-coding-template-docs/technical/how-it-works/introduction/#tool-details).

## Requirements

Python 3.9 or newer, standard library only, for the setup, the scripts, and the hooks, and Git 2.25 or newer.

## Related

- `/act`: lists the skills, or shows one in full.
- `/act-info`: which project, branch and template version this session works in, and what is open.
- `/act-version`: the installed template version and the newest one.
- [Start a new project](/agentic-coding-template-docs/getting-started/new-project/)
- [Adopt an existing project](/agentic-coding-template-docs/getting-started/existing-project/)
- [Technical details: how the template works underneath](/agentic-coding-template-docs/technical/how-it-works/introduction/)
