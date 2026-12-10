---
id: U6
kind: todo
for: all
by: assistant
status: done
created: 2026-12-10T01:16:07
archived: 2026-12-10
---

# Bring the translation of docs/ai/inbox/README.md up to date

The template changed its scaffold file `.act/skeleton/inbox/README.md`. `docs/ai/inbox/README.md` of this project still carries `<!-- act:default -->` but differs from the template file it came from, so the update left it as it is. The change of the scaffold:

```diff
--- .act/skeleton/inbox/README.md (installed)
+++ .act/skeleton/inbox/README.md (new)
@@ -18,4 +18,8 @@
 waits for the human.
 
+A todo with `by: assistant` is work a tool filed for the assistant to do itself (such as `config-scaffold`
+or `translate-scaffold`): the board and the session start list it as the assistant's own work, not under "Waiting
+for you", until it is archived.
+
 Which kind a tool writes follows what it asks of the reader, not who wrote it: nothing but reading
 is asked -> `report`; some action is needed (configure, decide, pick up a hint) -> `todo`.
@@ -30,4 +34,5 @@
 kind: todo          # question | todo | report | note; omitted = todo
 for: all            # or a workspace identity - who it is addressed to
+by: assistant       # only on a todo a tool filed for the assistant to do itself (e.g. config-scaffold, translate-scaffold)
 status: open        # open -> answered -> done
 triage: open        # only on an entry captured from a chat prefix (todo:/note:); the assistant removes it once it has dealt with the entry
```

## Open

- The assistant is to bring the translation up to date: it carries the change over into `docs/ai/inbox/README.md` in the language of the file, leaves the marks (`<!-- act:... -->`) as they are, shows the diff and archives this todo.
