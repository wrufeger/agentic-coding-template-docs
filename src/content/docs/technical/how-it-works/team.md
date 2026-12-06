---
title: Working as a team in detail
description: "Id assignment, workspace identity, the defaults of for: and the merge attributes behind team mode."
sidebar:
  order: 7
---

This page adds the mechanics behind [Working as a team](/agentic-coding-template-docs/guides/team/): how ids are handed out, how the identity comes about, whom an entry is addressed to by default and what the merge attributes do. The `mode` key is in the [configuration reference](/agentic-coding-template-docs/reference/configuration/); the id rules are also in [Work entries](/agentic-coding-template-docs/technical/files-and-formats/work-entries/#solo-and-team-mode).

## Id assignment

`python .act/scripts/entries.py assign` hands out the missing ids (see the [script reference](/agentic-coding-template-docs/reference/scripts/#entriespy-assign)).

- On a feature branch it changes nothing and says so.
- The `act-commit` skill runs it when closing out a task.
- It renames each file and reports `<old> -> <new>`.
- You stage both paths, the old one as a deletion, so a clone that already has the old file does not keep it lying around.

## Identity

The session start creates `.act-local/identity.json` when it is missing or has no `identity` (a fresh clone, a second machine). It takes the short name from `git config user.name` and says so in one `[act] identity` line.

Without a usable git name it asks you to set one with `python .act/scripts/board.py --identity <name>`. The same call changes an existing identity: the whiteboard of the former identity is renamed unless the new name is taken, and board files of the former identity stay.

## Defaults of for:

`for:` is `all` or a workspace identity (see [header fields](/agentic-coding-template-docs/technical/files-and-formats/work-entries/#header-fields)). The default depends on the entry kind:

| Entry | Default |
| :--- | :--- |
| Task | the current identity, unless you pass `--for` |
| Todo, report, note | `all` |
| Quick-captured `todo:` or `note:` (a chat message with that prefix) | its writer |

## Generated files in a merge

`CLAUDE.md`, `AGENTS.md` and `docs/ai/local/rules.md` are marked `merge=ours` in `.gitattributes`, and `docs/ai/board-*.md` too.

If no merge driver is registered (`git config merge.ours.driver true`), git merges normally. The session start re-derives an unchanged bridge, and the next commit rewrites a board file, so a stale one never survives.

## Entry files

Every entry is one file with YAML frontmatter. The journal and every new entry carry a `created:` timestamp, so two branches filing the same title never produce a silent merge of identical files.
