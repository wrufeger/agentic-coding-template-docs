---
title: Neues Projekt
description: init.py von Hand ausführen, seine Optionen, die zehn Schritte von init und die Sonderfälle.
sidebar:
  order: 1
sourceHash: 7aaf920933e7cb1fecc0df9f06ee9831ce1d931e9cc93c2354fbdcdfcb204468
---

Diese Seite ergänzt die Script-Aufrufe, die Optionen und die internen Schritte hinter [Neues Projekt](/agentic-coding-template-docs/de/getting-started/new-project/); für den Alltag beginne dort.

## Einrichtung von Hand: `init.py`

Die Einrichtung braucht keine KI. In einem Terminal fragt `init.py` nach Name, Owner, Stack, Lint- und
Testbefehlen, Werkzeugen und Sprachen:

```sh title="Konsole"
# zeigen, was passieren würde, nichts ändern
python .act/scripts/init.py --plan
# diesen Klon zum Projekt machen
python .act/scripts/init.py
# stattdessen einen neuen, leeren Ordner einrichten
python .act/scripts/init.py --target ../my-project
# keine Fragen: Standardwerte, offene Punkte in die Inbox
python .act/scripts/init.py --non-interactive
```

Nützliche Optionen:

| Option | Wirkung |
| :--- | :--- |
| `--language-docs <code>` | Sprache von `docs/`, Standard `en`. |
| `--language-chat <code\|auto>` | Sprache, in der der Assistent spricht. |
| `--update-channel <release\|latest>` | Was `act-update` verfolgt, siehe [Update](/agentic-coding-template-docs/de/getting-started/update/#update-channel). `init` fragt, wenn du es weglässt. |
| `--methods <Namen\|none>` | Arbeitsmethoden, die an sein sollen. `init` fragt, wenn du es weglässt. |
| `--carry <Liste>` | Mit `--target`, aus einem Projekt gestartet: was von dort mitkommt (`skills`, `rules`, `exceptions`, `overrides`, `topics`, `agents`). Standard alles. |
| `--no-commit` | Überlässt den ersten Commit dir. |

Alle Optionen stehen in der [Scripts-Referenz](/agentic-coding-template-docs/de/reference/scripts/).

## Was `/act-setup` zu `init.py` beiträgt

Der Assistent führt die Befehle selbst aus und hat kein Terminal, in dem er dir Fragen stellen könnte. Also
übernimmt `init.py` die Standardwerte und schreibt jeden offenen Punkt in die Inbox. Vor dem Lauf fragt der
Assistent einmal nach einer Arbeitsmethode und gibt die Antwort als `--methods` weiter.

Mit `copilot` in `tools` zeigt `act-setup` außerdem eine kurze Tabelle Rolle und Modell, gelesen aus
`.github/agents/`. Gleiche sie in Copilot mit `/model` ab und trage eine Abweichung in die Spalte `Copilot` von
`docs/ai/config.md` § Roles ein (fehlt die Spalte im Tabellenkopf, ergänze sie). Führe dann aus:

```sh title="Konsole"
# die späteren Schritte aus dem .act/ auf der Platte abschließen
python .act/scripts/update.py --catch-up --yes
```

## Was init tut

Zehn feste Schritte, jeder ausgegeben als `[n/10]`:

1. Sammelt die Einstellungen:
   - Name, Owner, Sprachen, Stack, Befehle, Werkzeuge, Modus, Feedback;
   - den Update-Channel (`release` oder `latest`, geschrieben nach `docs/ai/config.md` § Update);
   - Arbeitsmethoden (`methods`, Standard `none`);
   - das Scope-Profil (`profile` in § [Scope](/agentic-coding-template-docs/de/reference/configuration/#scope)): `full` für ein Web-Projekt, sonst `standard`, aus dem Stack bestimmt; `--scope` setzt es.

   Es weist darauf hin, wenn der Klon schon über dem neuesten Release liegt.
2. Klärt Git: im Klon entfernt es `origin`, wenn es auf das Template-Repository zeigt, und baut `main` neu auf; mit `--target` führt es bei Bedarf `git init` aus.
3. Prüft deine Git-Identität.
4. Schreibt deine Workspace-Identität (auch wenn `.act-local/identity.json` existiert, aber `identity` fehlt) und den lokalen Import-Ordner `.act-local/import/`.
5. Dünnt die Brücken auf die gewählten Werkzeuge aus.
6. Schreibt das Gerüst:
   - `docs/ai/` (`config.md`, `README.md`, dein Whiteboard `whiteboard-<identity>.md`, Inbox, Arbeitsordner);
   - `docs/ai/local/rules.md` (deine Regeldatei) und `docs/ai/local/resources.md`;
   - `docs/project/coding_rules.md`, `docs/project/glossary.md` und `docs/project/README.md` (der Index der Projektdoku, eine Zeile je Datei);
   - `docs/README.md`, die Brückendateien und die Skill-Kopien;
   - die pfadgebundenen Kopien großer Coding-Regelsätze (`.claude/rules/act-<set>.md`, mit `copilot` in `tools` auch `.github/instructions/act-<set>.instructions.md`), geschrieben nach allem, was `docs/project/coding_rules.md` bearbeitet; `python .act/scripts/rules.py --sync-copies` schreibt sie später erneut;
   - die Hook-Einträge in `.claude/settings.json`, mit `"enableArtifact": false`, außer bei `artifacts: on`, und `PYTHON_BASIC_REPL=1` unter `env`, damit unter Windows ein leeres Heredoc in einem Bash-Aufruf unter Python 3.13 und neuer nicht hängt.

   Skill-Kopien und Rollen-Brücken, die `profile` oder `exclude` in § [Scope](/agentic-coding-template-docs/de/reference/configuration/#scope) auslassen, werden nicht geschrieben.
7. Hängt Blöcke des Templates an `.gitattributes` und `.gitignore` an und hält `.act-local/` aus den Indizes der IDEs heraus (`excludeFolder` in `.idea/*.iml`, `files.watcherExclude` in `.vscode/settings.json`, wo `.vscode/` existiert).
8. Nur im Klon: legt die eigenen Dateien des Templates still: README, `CHANGELOG.md` und die Community-Dateien unter `.github/` (Beitragshinweise, Sicherheit, Verhaltenskodex, Barrierefreiheit, Vorlagen für Issues und Pull Requests). Die neue README folgt dem Layout `readme-format` aus [Formats](/agentic-coding-template-docs/de/reference/configuration/#formats), standardmäßig `standard`. Es fragt, ob die LICENSE des Templates bleibt.

   Im Klon wie mit `--target` legt es dann das eigene `CHANGELOG.md` des Projekts mit einem leeren Abschnitt `## [Unreleased]` an, außer `changelog` in § Formats steht auf `release-notes-only` oder `off` oder das Projekt führt schon ein Changelog unter anderem Namen. Mit `--target` schreibt es außerdem die `README.md` des Gerüsts, wenn das Wurzelverzeichnis keine hat (gleich welcher Name oder welche Schreibweise).
9. Schreibt `.act-lock.json` (die festgehaltene Quelle und Version des Templates) und `.act/MANIFEST.json`.
10. Macht den ersten Commit. Er nimmt nur die Pfade mit, die dieser Lauf geschrieben hat; anderes, das im Ziel schon gestaged ist, bleibt gestaged und wird in der Ausgabe genannt.

`init.py` überschreibt nie eine Datei, die das Projekt schon hat: eine vorhandene `CHANGELOG.md` oder `README.md` bleibt.

Nach `init.py` passt `act-setup` unter Claude Code `context-hint` an das Modell an: `python .act/scripts/context_size.py --suggest-hint` gibt `min(250000, 80 % des Kontextfensters)` aus, sobald die Statuszeile das Fenster dieser Sitzung erfasst hat, und der Skill setzt den Wert mit `python .act/scripts/config.py context-hint <value>`.

Ohne erfasstes Fenster bleibt der Standard `250000`, und der Sitzungsstart nennt einen besseren Wert, sobald ein Fenster bekannt ist.

## Sonderfälle

- **Ziel im Projekt:** mit `--target` muss der Ordner außerhalb des Projekts liegen, von dem aus gestartet wird (nicht das Projekt selbst, nicht ein Ordner darin, auch nicht über Symlink oder Junction). `init.py` verweigert das und legt nichts an.
- **Bestehendes Projekt:** `init.py --target <dir>` ergänzt `.act/` und alles, was fehlt, hängt seine eigenen Blöcke an `.gitignore` und `.gitattributes` an und führt seine Hook-Einträge in `.claude/settings.json` zusammen.
  Jede andere Datei bleibt, wie sie ist, auch eine vorhandene `CLAUDE.md`, der dann noch der Import der Regeln fehlt.
- **Bestehendes Projekt, eigene Dateien:** Was aus der eigenen Doku und den KI-Dateien des Projekts wird, ist eine Einzelfallentscheidung je Datei und braucht einen Assistenten: [Bestehendes Projekt](/agentic-coding-template-docs/de/getting-started/existing-project/).
- **Mitnehmen aus einem Projekt:** aus einem Projekt gestartet, nimmt `--carry` dessen eigene Skills, Regeln, Ausnahmen, Overrides, Topics und Agents mit. Danach schlägt der Assistent `act-update` im neuen Projekt vor, denn es hat das `.act/` des Projekts bekommen, aus dem es kam.
- **Packages und Template-Quelle beim Mitnehmen:** die Packages des Quellprojekts kommen als ruhende Ordner (und Zips) mit. Die Template-Quelle stammt nur dann aus der Lock-Datei jenes Projekts, wenn sie eine Remote-Adresse ist; sonst gilt die veröffentlichte Template-Adresse.
- **Ignorierte Pfade:** ein Pfad, den die `.gitignore` des Ziels ignoriert (eine Allowlist wie `*`, `!docs/`), bleibt aus dem ersten Commit heraus, der ihn nennt. Eine ignorierte `CHANGELOG.md` wird nicht angelegt.
- **Aus einem Template-Checkout gestartet:** `--target` warnt vor nicht committeten Änderungen unter dessen `.act/`.
- **`language-docs` außer Englisch:** das Gerüst bleibt auf Englisch. `act-setup` übersetzt es im selben Lauf; nach einem einfachen `init.py` bittet eine Inbox-Notiz den Assistenten, es einmal zu übersetzen. Gängige englische Fachbegriffe (Skill, Inbox, Hook, Branch …) bleiben stehen, vor allem in Überschriften.
- **Keine Eingabe auf eine Frage:** sie nimmt ihren angezeigten Standardwert.
