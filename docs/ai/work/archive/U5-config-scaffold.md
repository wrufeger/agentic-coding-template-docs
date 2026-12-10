---
id: U5
kind: todo
for: all
by: assistant
status: done
created: 2026-12-10T01:16:06
archived: 2026-12-10
---

# Add missing settings to docs/ai/config.md

The scaffold `.act/skeleton/config.md` has settings that `docs/ai/config.md` lacks (the value that applies now in brackets):

- ## Status line (whole section): `status-activity` [applies now: on]
- ## Checks: `inline-substitution` [applies now: block]

## Open

The assistant adds them in `language-docs`: rows into the matching section, a missing section with its heading and explanation translated, marks (`<!-- act:... -->`) unchanged. It shows the diff and archives this todo. Where only a mark is missing, the mark goes on the line after the existing heading and nothing else is added. A row with no difference is entered at once. A row marked with `scaffold:` is entered with the value that applies now, so nothing changes silently, and all of them go into one bundled inbox question that lists each key with the choices: keep the value that applies now (recommended) · take the scaffold's value.
