---
title: Schichten und Overrides
description: Lokaler Zustand, Override-Meldungen, Package-Imports, die Aufrufe von rules.py und wie ein Update eine bearbeitete Regeldatei behandelt.
sidebar:
  order: 2
sourceHash: ce6da96a6708f742703b47c59329f614761251a1f258a4ccc29f9a308f8362a9
---

Diese Seite ergänzt die Mechanik hinter [Schichten und Overrides](/agentic-coding-template-docs/de/concepts/layers/): wo lokaler Zustand liegt, was die Meldungen sagen und welche Aufrufe die geladenen Regeln zeigen.

## Lokaler Zustand

Der Cache der kompilierten Hook-Module liegt in `.act-local/pyc/`, Wegwerfmaterial in `.act-local/tmp/`. `init` und `update` halten außerdem JetBrains und VS Code davon ab, `.act-local/` zu indizieren.

Das erzeugte Board ist `docs/ai/board.md` (per gitignore ausgeschlossen) im Standardmodus `board: docs` und liegt nur im Modus `local` in `.act-local/`.

## Overrides, die nicht mehr passen

`act-doctor` meldet einen Override, dessen Gegenstück unter `.act/` das Template umbenannt oder entfernt hat, mit dem ähnlichsten Namen unter `.act/`. Regel-Overrides, Rollen und eigene Skills bleiben aus dieser Meldung außen vor.

Ein lokaler Skill mit dem Namen eines Template-Skills ist ebenfalls ein Befund, bis du ihn mit `python .act/scripts/doctor.py --accept skill:<name>` behältst (`own-rules-review`). `update.py` zeigt die Zeile im Bericht seines Doctor-Laufs.

## Package-Imports

Die Import-Zeilen eines Packages stehen in markierten Blöcken von `docs/ai/local/rules.md`. `python .act/scripts/rules.py --imports` zeigt die sich ergebende Ladereihenfolge.

## Regeln auflisten und prüfen

Die Import-Zeilen von `docs/ai/local/rules.md` werden relativ zu `docs/ai/local/` aufgelöst, daher `@../../../.act/rules/shared/00-core.md`.

| Aufruf | Zeigt |
| :--- | :--- |
| `python .act/scripts/rules.py --list --area core` | jede Regel mit ihrem Zustand, Overrides als `[~]` und eigene Regeln als `[+]`; ohne `--area core` listet es die Coding-Sätze |
| `python .act/scripts/rules.py --validate` | Text, den es nicht lesen konnte |
| `python .act/scripts/rules.py --worker` | was ein Worker bekommt |
| `python .act/scripts/rules.py --imports` | was die Hauptsitzung lädt, mit der Größe jeder Datei in Zeichen und einer Summe, geteilt in den Anteil des Templates und den des Projekts |
| `python .act/scripts/rules.py --add-missing` | was sich nicht sicher in eine bearbeitete `docs/ai/local/rules.md` eintragen lässt |

Pfadgebundene Regeln von Claude Code unter `.claude/rules/**/*.md` erscheinen in `--list` mit ihren `paths:`-Mustern. `--validate` warnt vor einem Muster, das auf keine Projektdatei passt, und vor einer Datei ohne `paths:`.

`rules.py --validate` sowie der Doctor melden außerdem Regeldateien, die noch nicht importiert sind, und Regeln, die das Template nicht mehr hat.

## Aufrufe für Coding-Regelsätze

`update.py --plan` zeigt vorab, welche Sätze und Gruppen ein Update eintragen würde. `python .act/scripts/rules.py --add-new-coding` trägt sie später ein.

Ein großer Coding-Regelsatz wird als pfadgebundene Kopie (`.claude/rules/act-<set>.md`) statt als Import geladen und erscheint deshalb nicht unter den `@`-Imports von `--imports`; `--imports` führt die Kopien in einem eigenen Block auf („path-bound, loaded only when a matching file is read, not at the start“). `python .act/scripts/rules.py --sync-copies` schreibt die Kopien; siehe [Coding-Regelsätze](/agentic-coding-template-docs/de/technical/files-and-formats/own-skills-and-rules/#coding-regelsätze).

## Sonderfälle

- **Eine Regel ist in eine andere Datei gewandert:** `rules.py` meldet eine verschobene Regel, die in einer Datei landet, die dein Projekt mit einer eigenen Kopie unter `docs/ai/local/rules/` überdeckt und in der die Regel fehlt; die Regel würde nicht geladen.
- **Eine ID steht in einem Block doppelt:** Nur die letzte Zeile zählt; `rules.py` meldet es, und `--validate` markiert es ebenfalls.
- **Ein von Hand in `docs/ai/local/` angelegter Skill oder Agent:** Er bekommt seine Werkzeugkopien beim nächsten Sitzungsstart (Standard `session-start-refresh: block`) oder Update.
