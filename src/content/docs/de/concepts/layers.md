---
title: Schichten und Overrides
description: Wie Template-Schicht und Projekt-Schicht zusammenpassen und wie du eine Regel änderst, ohne sie beim Update zu verlieren.
sidebar:
  order: 1
sourceHash: dea0b8484f40d6ea5ba2c646c5445d52d7670658d5aa49762d23ba8c32f68026
---

Das Template hält seine eigenen Dateien getrennt von deinen. Diese Seite zeigt die zwei Schichten, wie du eine Regel änderst, ohne sie beim Update zu verlieren, und wie du Regeln an- und ausschaltest.

## Zwei Schichten

| Schicht | Inhalt | Geändert von |
| :--- | :--- | :--- |
| `.act/` | Regeln, Coding-Regelsätze, Arbeitsmethoden, Formate, Skills, Agent-Rollen, Hooks, Scripts, Tier-Tabelle | Ein Update ersetzt sie als Ganzes. Du bearbeitest sie nie. |
| `docs/` | `ai/` (Config, Board, Inbox, Aufgaben, Journal und unter `local/` deine Regeln) und `project/` (deine Dokumentation) | Dir und dem Assistenten. Ein Update überschreibt deine Inhalte nie; es frischt unbearbeitete erzeugte Dateien auf, legt Befunde in der Inbox ab und führt Migrationen aus. |

`.act-local/` bleibt auf deinem Rechner: lokaler Zustand und Caches sowie Wegwerfmaterial in `.act-local/tmp/`. Die Prüfung `act-local-tidy` beim Sitzungsstart räumt altes Wegwerfmaterial daraus weg (siehe [Die Prüfungen im Detail](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#act-local-tidy)). In Claude Code blockiert ein Hook Schreibzugriffe nach `.act/`. Wo die Caches und das Board liegen: [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#lokaler-zustand).

## Das Projekt gewinnt

Ein Override ist eine eigene Fassung, die die des Templates ersetzt. Eine projektspezifische Fassung von allem unter `.act/` kommt nach `docs/ai/local/<gleicher Pfad>`. Derselbe relative Pfad wird dort vor `.act/` gesucht. So überdeckt eine Regeldatei, ein Skill-Ordner (`docs/ai/local/skills/<name>/`) oder ein Agent (`docs/ai/local/agents/<name>.md`) den des Templates.

- `docs/ai/local/` gehört dir: Der Assistent schreibt dort nur auf deine ausdrückliche Anweisung.
- Die Datei `docs/ai/local/rules.md` ist die Ausnahme von der Pfadregel: Sie ist deine Regeldatei (siehe unten), nie eine Überschreibung einer Datei unter `.act/`.
- Ein Skill oder Agent, den du mit `act-load-settings` hinzufügst, landet ebenfalls in `docs/ai/local/`.
- Arbeitsmethoden gehen denselben Weg (`docs/ai/local/methods/<name>.md`).
- Die Formate für Commit-Nachricht, Changelog, Release Notes und README sind die eine Ausnahme: Eine Datei `docs/project/formats/<name>.md` ersetzt die gleichnamige Datei des Templates vollständig (`act-export-settings --with-formats` trägt sie in ein anderes Projekt, `act-load-settings` schreibt sie zurück). Siehe [Konfiguration im Detail](/agentic-coding-template-docs/de/technical/how-it-works/configuration/#formats).

Ein Override, dessen Gegenstück unter `.act/` das Template umbenannt oder entfernt hat, wirkt stillschweigend nicht mehr. `act-doctor` meldet eine solche Datei (nicht bei Regel-Overrides, Rollen und eigenen Skills).

Ein lokaler Skill mit dem Namen eines Template-Skills ist ebenfalls ein Befund, bis du ihn behältst. Wie die Meldungen und der Weg zum Behalten des Skills funktionieren: [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#overrides-die-nicht-mehr-passen).

## Packages

Ein Package bringt Regeln, Coding-Sätze, Skills, Rollen, Topics, Scripts und Prüfmodule in ein Projekt, ohne `.act/` zu ändern (siehe [Skill `act-packages`](/agentic-coding-template-docs/de/reference/skills/#act-packages)). Seine Regeln laden in dieser Reihenfolge:

1. die Dateien aus `pre-template/` des Packages,
2. `.act/`,
3. die Dateien aus `post-template/` des Packages,
4. `docs/ai/local/`.

Ein Package wirkt ab der nächsten Sitzung. Hast du das Frontmatter der Rollenkopie eines Packages geändert (außer `model` und `effort`), behält ein Package-Update deine Kopie und nennt sie im Plan. `exclude` in `docs/ai/config.md` nimmt auch eine Rolle, die ein Package mitbringt. Wo seine Import-Zeilen stehen und wie du die sich ergebende Reihenfolge siehst: [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#package-imports).

## Regeln an- und ausschalten

`docs/ai/local/rules.md` importiert die Regeldateien und listet jede Regel mit einem Kontrollkästchen. Eine angekreuzte Regel gilt; eine nicht angekreuzte ist aus, obwohl ihr Text geladen wird. Streiche eine Import-Zeile, um einen ganzen Bereich abzuschalten. Ein großer Coding-Regelsatz in `docs/project/coding_rules.md` wird nicht importiert, sondern als pfadgebundene Kopie in `.claude/rules/act-<set>.md` gehalten und nur geladen, wenn eine passende Datei gelesen wird; du änderst ihn in `coding_rules.md` oder `docs/ai/local/coding/<set>.md`, nie in der Kopie.

Eine Regeldatei, die über `exclude` in `docs/ai/config.md` ausgeschlossen ist ([Scope](/agentic-coding-template-docs/de/reference/configuration/#scope)), behält ihre Zeile, aber der Sitzungsstart macht den Import zu einem bloßen Pfad, sodass Claude Code sie nicht mehr lädt.

Dein eigener Text kommt in die Abschnitte am Ende der Datei:

- `## Overrides`: ``- replaces `R-id`: <dein Wortlaut>``. Die Zeile ersetzt den ganzen Text dieser Regel, angekreuzt oder nicht.
- `## Own rules`: ``- `R-your-id`: text`` oder ein bloßer Aufzählungspunkt, zusätzlich zu den Regeln des Templates. Halte sie kurz: `act-doctor` warnt, wenn die eigenen Regeln von `docs/ai/local/rules.md` und `docs/project/coding_rules.md` zusammen die Prüfung `own-rules-budget` überschreiten (Standard 6000 Zeichen). Dateien, die sie mit `@` einbinden, zählen mit, so tief wie Claude Code sie lädt.

Die Aufrufe, die jede Regel mit ihrem Zustand auflisten, und was `--validate` meldet, stehen in der [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#regeln-auflisten-und-prüfen).

## Was die Hauptsitzung und was ein Worker lädt

Die Hauptsitzung lädt `CLAUDE.md`, das `docs/ai/local/rules.md` importiert und darüber die geteilten Regeln, die Coding-Regeln und die Orchestrator-Regeln. Ein Worker lädt `CLAUDE.md` nicht; ein `SubagentStart`-Hook gibt ihm denselben Text ohne die Orchestrator-Regeln (siehe [Rollen](/agentic-coding-template-docs/de/concepts/roles/)).

- Die drei Git-Regeln `R-safe-no-secret-diff`, `R-safe-git-reset` und `R-safe-git-discard` stehen am Ende der Orchestrator-Regeln, weil nur die Hauptsitzung committet oder den Arbeitsbaum ändert. Worker laden sie nicht.
- Eine Regel, die das Projekt abgeschaltet hat (abgewählt oder ihr Import entfernt), bleibt auch für einen Worker aus.
- Die Regeln, die ein Hook mechanisch prüft, stehen in der Regeldatei gekürzt: Verbot oder Pflicht und der Name der Prüfung bleiben. Was die Prüfung erkennt, ihre Grenzen, ihr Schalter und ihre Syntax stehen in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#checks).

Hast du `docs/ai/local/rules.md` bearbeitet, behandelt ein Update sie so:

- Es verschiebt die Kästchenzeilen dieser drei Git-Regeln mit, Kreuz und Begründung unverändert, sodass eine ausgeschaltete Regel ausgeschaltet bleibt.
- Update und Sitzungsstart tragen außerdem Regeln, die das Template seither ergänzt hat (etwa `R-docs-order`), ein: eine Kästchenzeile je neue Regel und eine neue Regeldatei als Import-Block am Ende ihres Abschnitts.
- Dein eigener Text, nicht angekreuzte Kästchen und entfernte Imports bleiben unberührt, und eine Schicht, aus der du nichts importierst, bleibt unverändert.
- `.act-lock.json` hält fest, was angeboten wurde, eine entfernte Zeile oder ein entfernter Import kommt also nicht zurück.

Was sich nicht sicher eintragen lässt und wie du siehst, was ein Worker oder die Hauptsitzung lädt: [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#regeln-auflisten-und-prüfen).

## Coding-Regelsätze

`docs/project/coding_rules.md` funktioniert genauso für Coding-Regeln. Jede Zeile `- [x] use: @../../.act/coding/<set>.md` (angekreuzt) oder `- [ ] use: .act/coding/<set>.md` (nicht angekreuzt) schaltet einen Satz an oder aus, mit seinen Gruppen (`CR-<set>-<group>`) darunter, jede einzeln ankreuzbar. Dieselben Abschnitte für Overrides und eigene Regeln gelten auch hier.

- `init` belegt die Kästchen anhand des erkannten Stacks vor, und `stack` in `docs/ai/config.md` ist die Stelle, an der du das korrigierst.
- Sätze gibt es unter anderem für Python, TypeScript, Vue, Nuxt, Tailwind, PHP, Java, Go, Rust, Kotlin, C, C++, PowerShell, Docker, CI, CSS, JavaScript und React.
- Bringt ein Update einen neuen Satz, erscheint er nicht angekreuzt in der Datei; eine neue Gruppe eines angekreuzten Satzes erscheint angekreuzt. Vorhandene Zeilen, Kästchen und eigene Regeln bleiben, wie sie sind.
- Solange `docs/project/coding_rules.md` nicht committete Änderungen hat, trägt das Update nichts ein (sie wären sonst in den Update-Commit geraten). Es sagt das in Schritt 6 und in den Schlussnotizen und nennt den Befehl für nach dem Commit.
- Die Arbeitsmethoden, die über `methods` eingeschaltet werden, stehen ebenfalls als importierte Sätze in dieser Datei.

Die Aufrufe, die neue Sätze vorab zeigen und eintragen: [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/#aufrufe-für-coding-regelsätze).

## Einstellungen

`docs/ai/config.md` steuert Arbeitsablauf, Prüfungen, Rollen und Sprachen. Die Tabelle `## Roles` darin überschreibt Tier, Reasoning, Modell (Claude Code) oder Copilot-Modelle einer einzelnen Rolle. Siehe die [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/), die [Regelreferenz](/agentic-coding-template-docs/de/reference/rules/) und die [Referenz der Coding-Regeln](/agentic-coding-template-docs/de/reference/coding-rules/).

## Warum die Trennung

Ein Update kann `.act/` ohne Merge ersetzen, weil das Projekt es nie bearbeitet hat. Deine Entscheidungen liegen in Dateien, die dem Update nicht gehören. Findet ein Update trotzdem eine Handänderung in `.act/`, entscheidest du: `rescue` verschiebt sie nach `docs/ai/local/`, `discard` verwirft sie, `abort` bricht das Update ab.

## Siehe auch

- [Rollen und Worker](/agentic-coding-template-docs/de/concepts/roles/): was ein Worker lädt
- [Eigene Regeln, Skills und Rollen](/agentic-coding-template-docs/de/guides/own-skills-and-rules/): eigene ergänzen
- [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/): ein Package in ein Projekt holen
- [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/): jeder Schlüssel von `docs/ai/config.md`
- [Technik](/agentic-coding-template-docs/de/technical/how-it-works/layers/): die Aufrufe, die Meldungen und die Sonderfälle hinter dieser Seite
