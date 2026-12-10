---
title: Isolation
description: Three levels of isolation as a recommendation - standard, isolated, local - with the switch per tool, the limits of each and what the template's checks add.
sidebar:
  order: 5
---

This page is a recommendation, not a mechanism. The template builds no sandbox and adds no file to your project for this. It points to the switches the tools themselves offer.

Those tools change often, so every statement below carries the date it was checked (**checked 2026-11-06**) and a link to the vendor's page instead of a copied list. Read the source before you rely on a setting.

## Limits first

- **The template's checks are guard rails against mistakes, not a sandbox.** They catch a careless read or write; they do not hold back an agent, or text injected into its prompt, that is set on getting around them.
- **The checks refuse only what the command shows.** Examples are in the [special cases](/agentic-coding-template-docs/technical/safety-and-isolation/isolation/#special-cases) of the technical page.
- **Claude Code's sandbox covers shell commands only.** Per [Anthropic's sandboxing page](https://code.claude.com/docs/en/sandboxing), Read, Edit, Write, WebFetch and WebSearch are governed by permission rules alone: a `denyRead` entry does not stop the Read tool, and `allowedDomains` does not limit WebFetch.
- **Other things run outside the sandbox too:** command hooks, local MCP servers, LSP servers, the status line and `apiKeyHelper`. Isolating the whole process takes the sandbox runtime, a container or a VM ([overview](https://code.claude.com/docs/en/sandbox-environments)).
- **The sandbox is off by default,** and by default shell commands can read most of the machine, `~/.ssh` and `~/.aws/credentials` included, unless you deny it.
- **A sandbox that cannot start does not stop Claude Code:** if the platform or its dependencies are missing, it runs unsandboxed without stopping, unless `sandbox.failIfUnavailable` is `true`.
- **Native Windows:** Claude Code has no sandbox there and runs commands unsandboxed. Anthropic names a container, a VM, or the Bash sandbox inside WSL2. Of the tools below, only Claude Code and Grok Build (formerly Cursor) lack a native Windows sandbox; Grok Build runs its Linux sandbox inside WSL2.
- **Local models:** Anthropic documents `ANTHROPIC_BASE_URL` for gateways but does not support routing Claude Code to non-Claude models through any gateway ([source](https://code.claude.com/docs/en/llm-gateway)). A fully local level therefore needs another tool. Which tools run local models was **not verified**.
- **Isolation does not change what is sent to the model,** and any network target you allow can still receive what the agent has read.

## Three levels

| Level | Model | Network | Where it runs |
| :--- | :--- | :--- | :--- |
| Standard | cloud | open | your developer machine |
| Isolated | cloud | only to allowed targets | sandbox, container or VM |
| Local | local | none | a machine with no internet |

### Standard

The default: the tool's normal permission prompts, plus the template's checks below. Switching on the tool's own sandbox for shell commands is a cheap first step. Only the Claude Code sandbox is enforced by Claude Code itself; a committed dev container is a convention, not an enforcement boundary ([source](https://code.claude.com/docs/en/sandbox-environments)).

### Isolated

Cloud model, network limited to targets you name. The switch per tool, all checked 2026-11-06:

| Tool | Switch | Source |
| :--- | :--- | :--- |
| Claude Code | `/sandbox` or `sandbox.enabled`, domains in `sandbox.network.allowedDomains` (shell commands only, WebFetch and MCP are not limited); a command can retry unsandboxed via `dangerouslyDisableSandbox`, closed with `sandbox.allowUnsandboxedCommands: false`; for the whole process the reference dev container with its firewall script, the sandbox runtime (beta research preview), a container or a VM. Always run `--dangerously-skip-permissions` sessions inside a container, a VM or the sandbox runtime. | [sandboxing](https://code.claude.com/docs/en/sandboxing), [environments](https://code.claude.com/docs/en/sandbox-environments), [dev container](https://code.claude.com/docs/en/devcontainer) |
| OpenAI Codex CLI | `sandbox_mode` (`read-only`, `workspace-write`, `danger-full-access`); network is off by default and is enabled in the sandbox settings; domain rules are a beta profile. Whether MCP servers run sandboxed: not verified. | [security](https://learn.chatgpt.com/docs/agent-approvals-security), [sandboxing](https://learn.chatgpt.com/docs/sandboxing) |
| Gemini CLI | opt-in: `--sandbox`, `GEMINI_SANDBOX` or `tools.sandbox`; backends include Seatbelt, Docker, Podman, gVisor and Windows native. Whether the sandbox is on by default with `--yolo`: not verified, read the configuration page. | [sandbox](https://geminicli.com/docs/cli/sandbox/), [configuration](https://github.com/google-gemini/gemini-cli/blob/main/docs/reference/configuration.md) |
| GitHub Copilot | cloud agent: a firewall, on by default, with a custom allowlist in the repository settings; it covers the agent's Bash tool, not MCP servers or setup steps. CLI: local sandbox, off by default (`/sandbox enable`); outbound internet is on by default there. A domain allowlist for the CLI: not verified. | [firewall](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-firewall), [local sandboxing](https://docs.github.com/en/copilot/how-tos/cloud-and-local-sandboxes/using-local-sandboxing) |
| Grok Build (formerly Cursor) | sandbox for terminal commands, network denied by default and set in `sandbox.json`. Whether file edits and MCP are sandboxed: not verified. The default Auto-review mode is, in Cursor's words, not a security boundary. | [run modes](https://cursor.com/docs/agent/security/run-modes), [sandbox](https://cursor.com/docs/reference/sandbox) |

A dev container is only as tight as its settings. Anthropic warns that with `--dangerously-skip-permissions` the reference container does not stop a malicious project from exfiltrating what is inside it, including the credentials in `~/.claude`; use it for trusted repositories only and do not mount `~/.ssh` or cloud credentials. Workspace edits reach the host through the bind mount.

### Local

No internet, local model. Claude Code is not an option here (see the limits). The pages above were not checked for local-model support, so this level is **not verified** for every tool; check the tool's own documentation for a local provider, and cut the machine off from the network yourself, for instance with a firewall or a network-less container.

## What the template's checks add

The checks work inside the session, in Claude Code. GitHub Copilot runs the same hooks in some setups, without the worker checks; the other tools have none. The [conditions](/agentic-coding-template-docs/technical/safety-and-isolation/isolation/#where-the-checks-run) are on the technical page.

- **Secrets, places, git config:** they refuse a read of a secret file, a read or write outside the project and its allowed places, and a write to git hooks and repository config.
- **Workers:** a worker's write outside its assignment is refused (`.act-local/tmp/` is open to every worker). `worker-git-write` also refuses a worker's git commands that change the tree, history, refs or configuration, and everything that works with a remote.
- **After the fact:** `protected-watch` compares the protected files (git hooks, Claude settings, agents, skills, rules, Copilot instruction files and the like) with a snapshot from session start after every tool call. A worker's change is put back, the orchestrator's is only reported.
- **Scripts of workers:** `worker-run-watch` (`warn` by default, `off` skips it) reports when a worker's script or inline code committed, moved a ref or wrote outside every running worker's `Write scope:`. Neither check prevents anything, since both report after the call.

The complete list of refused git commands is in [Checks](/agentic-coding-template-docs/reference/configuration/#checks). The checks are guard rails against mistakes; none of them replaces a level's isolation. Their limits are in [The checks in detail](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#ignore-files-and-what-the-checks-are-not) and the rules they belong to.

## Related

- [How configuration works](/agentic-coding-template-docs/concepts/configuration/): how checks and their values work in general
- [The security check](/agentic-coding-template-docs/guides/security-check/): the check before a commit
- [Technical details](/agentic-coding-template-docs/technical/safety-and-isolation/isolation/): where the checks run, what each one refuses, special cases
- [The checks in detail](/agentic-coding-template-docs/technical/safety-and-isolation/checks/): the checks one by one and what they are not
- [Introduction](/agentic-coding-template-docs/start/introduction/): which tools get hooks
