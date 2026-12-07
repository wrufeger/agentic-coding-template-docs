---
id: U4
kind: todo
for: all
status: done
created: 2026-12-07T07:47:48
archived: 2026-12-07
---

# Add missing settings to docs/ai/config.md

The scaffold `.act/skeleton/config.md` has settings that `docs/ai/config.md` lacks (default values in brackets):

- ## Docs audit: `docs-audit-exclude` [none]

## Open

The assistant adds them in `language-docs`: rows into the matching section, a missing section with its heading and explanation translated, marks (`<!-- act:... -->`) unchanged. It shows the diff and archives this todo. Where only a mark is missing, the mark goes on the line after the existing heading and nothing else is added.
