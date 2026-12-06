---
title: Im Team arbeiten im Detail
description: "Id-Vergabe, Workspace-Identität, die Standardwerte von for: und die Merge-Attribute hinter dem Team-Modus."
sourceHash: 90582efc57927828f8662ffa29a47d8ad3ef393d384224c8f8be452e54c7b757
sidebar:
  order: 7
---

Diese Seite ergänzt die Mechanik hinter [Im Team arbeiten](/agentic-coding-template-docs/de/guides/team/): wie Ids vergeben werden, wie die Identität entsteht, an wen ein Eintrag standardmäßig gerichtet ist und was die Merge-Attribute bewirken. Der Schlüssel `mode` steht in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/); die Id-Regeln stehen auch in [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/#solo--und-team-modus).

## Id-Vergabe

`python .act/scripts/entries.py assign` vergibt die fehlenden Ids (siehe die [Script-Referenz](/agentic-coding-template-docs/de/reference/scripts/#entriespy-assign)).

- Auf einem Feature-Branch ändert es nichts und sagt das.
- Der Skill `act-commit` führt es beim Abschluss einer Aufgabe aus.
- Es benennt jede Datei um und meldet `<old> -> <new>`.
- Du merkst beide Pfade vor, den alten als Löschung, damit ein Klon, der die alte Datei schon hat, sie nicht herumliegen lässt.

## Identität

Der Sitzungsstart legt `.act-local/identity.json` an, wenn sie fehlt oder keine `identity` enthält (frischer Klon, zweiter Rechner). Er nimmt den Kurznamen aus `git config user.name` und sagt das in einer `[act] identity`-Zeile.

Ohne brauchbaren git-Namen bittet er dich, einen mit `python .act/scripts/board.py --identity <name>` zu setzen. Derselbe Aufruf ändert eine vorhandene Identität: Das Whiteboard der früheren Identität wird umbenannt, sofern der neue Name frei ist; Board-Dateien der früheren Identität bleiben.

## Standardwerte von for:

`for:` ist `all` oder eine Workspace-Identität (siehe [Kopffelder](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/#kopffelder)). Der Standardwert hängt von der Eintragsart ab:

| Eintrag | Standard |
| :--- | :--- |
| Aufgabe | die aktuelle Identität, sofern du nicht `--for` übergibst |
| Todo, Bericht, Notiz | `all` |
| Per Quick Capture abgelegtes `todo:` oder `note:` (Chat-Nachricht mit diesem Präfix) | der Schreibende |

## Erzeugte Dateien beim Merge

`CLAUDE.md`, `AGENTS.md` und `docs/ai/local/rules.md` sind in `.gitattributes` mit `merge=ours` markiert, ebenso `docs/ai/board-*.md`.

Ist kein Merge-Treiber registriert (`git config merge.ours.driver true`), mergt Git normal. Der Sitzungsstart leitet eine unveränderte Brücke neu ab, und der nächste Commit schreibt eine Board-Datei neu, sodass eine veraltete nie überlebt.

## Eintragsdateien

Jeder Eintrag ist eine Datei mit YAML-Frontmatter. Das Journal und jeder neue Eintrag tragen einen Zeitstempel `created:`, sodass zwei Branches, die denselben Titel anlegen, nie einen stillen Merge identischer Dateien erzeugen.
