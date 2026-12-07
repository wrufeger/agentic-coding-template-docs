---
id: U3
kind: todo
for: all
status: done
created: 2026-12-07T02:53:21
archived: 2026-12-07
---

# Add missing settings to docs/ai/config.md

The scaffold `.act/skeleton/config.md` has settings that `docs/ai/config.md` lacks (default values in brackets):

- ## Project: `run` [(not set)]
- ## Scope (whole section): `profile` [no fixed default: the value that applies while the key is missing (see the scaffold's explanation)]; `exclude` [none]; `methods` [no fixed default: the value that applies while the key is missing (see the scaffold's explanation)]
- ## Inbox: `quick-capture` [on]; `inbox-stale` [14]
- ## Chat shortcuts: the mark `<!-- act:chat-shortcuts -->` is missing; if the section exists under any heading, English or translated, only the mark is missing
- ## Session length (whole section): `context-hint` [180000]; `task-wait-hours` [12]; `board-at-start` [on]; `session-name` [project]; `artifacts` [off]
- ## Formats (whole section): `commit-format` [auto]; `changelog` [file]; `changelog-format` [keep-a-changelog]; `release-notes-format` [standard]; `readme-format` [standard]
- ## Checks: `worker-scope-overlap` [block]; `git-discard` [block]; `git-metadata-guard` [block]; `protected-watch` [block]; `secret-read` [block]; `outside-root` [block]; `outside-root-allow` [none]; `secret-read-allow` [none]; `act-local-tidy` [block]; `act-local-keep` [none]; `model-switch` [warn]; `worker-run-watch` [warn]; `throwaway-place` [warn]; `commit-hashes` [warn]; `commit-hashes-repos` [none]; `cd-git` [block]; `docs-order` [warn]; `changelog-length` [warn]; `own-rules-budget` [6000]; `own-rules-review` [warn]
- ## Update: `advisory-check` [on]
- ## Archive (whole section): `archive-compact` [30d 300]

## Open

The assistant adds them in `language-docs`: rows into the matching section, a missing section with its heading and explanation translated, marks (`<!-- act:... -->`) unchanged. It shows the diff and archives this todo. Where only a mark is missing, the mark goes on the line after the existing heading and nothing else is added.
