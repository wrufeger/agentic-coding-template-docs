---
title: Bestehendes Projekt
description: Die Script-Aufrufe, Schritte, Baseline-Prüfung und Sonderfälle hinter act-adopt.
sidebar:
  order: 2
sourceHash: b134f023ad5387bb32b03a7b65325b5c4ef7829ca2aef5c52ca130cedff0671b
---

Diese Seite ergänzt die Script-Argumente, die internen Schritte, die Baseline-Prüfung und die Sonderfälle hinter
[Bestehendes Projekt](/agentic-coding-template-docs/de/getting-started/existing-project/); für den gewöhnlichen Weg
beginne dort.

## Die Script-Aufrufe

Der Assistent führt die Scripts aus; du brauchst sie nur zum Mitlesen oder um einen Schritt selbst zu starten. Jedes
schreibende Script des Ablaufs hat `--plan` (prüft und zeigt, ändert nichts) und `--help` (die Aktionen je Klasse, was
jeder Modus tut, was es verweigert). Der Assistent folgt dieser Ausgabe statt einer festen Liste.

## Welcher Fall

`<dir>` muss außerhalb des Projekts liegen, aus dem du startest: nicht das Projekt selbst, kein Ordner darin, auch nicht
über einen Symlink oder eine Junction. `init.py` und `adopt.py` lehnen das ab und legen nichts an.

Ein Ordner, den es
nicht gibt oder der nur `.git` enthält, startet ein neues Projekt (`init.py --target <dir>`), ein Ordner mit anderem
Inhalt ist eine Übernahme.

## Mitnehmen

Aus einem Projekt heraus fragt der Assistent einmal je Kategorie, Standard ja (auch für `agents` vorgeschlagen).

Die Antworten werden zu `--carry` von `init.py --target` (neues Projekt) oder `adopt.py --apply` (Übernahme):

| Kategorie | Nimmt mit |
| :--- | :--- |
| `skills` | Eigene Skills (`docs/ai/local/skills/`). |
| `rules` | Die eigenen Regeln (`## Own rules`). |
| `exceptions` | Abgeschaltete Regelgruppen und Regelsätze, mit ihrem Grund. |
| `overrides` | `replaces`-Zeilen und die übrigen Dateien unter `docs/ai/local/`. |
| `topics` | Eigene Topic-Regeln und Overrides von Template-Topics (`docs/ai/local/rules/topics/`). |
| `agents` | Eigene Rollen (`docs/ai/local/agents/`) und eigene Zeilen in den Rollen-Bridges. |
| `packages` | Die Packages des Projekts, als ruhende Ordner (und Zips). |

Alles ja lässt `--carry` weg, alles nein ist `--carry none` (`--no-local` tut dasselbe); `--carry` ohne `--target`
wird abgelehnt. Nur committeter Inhalt reist mit, nie `.env*`, Symlinks oder unversionierte Dateien. Was das neue
Projekt nicht aufnehmen kann (eine Regelgruppe oder ein Regelsatz, den es nicht kennt), landet in seiner Inbox. Aus dem
Template-Checkout gibt es nichts mitzunehmen.

## Die Schritte

1. **Sichtung.** `adopt_scan.py --target <dir>` ordnet jede Dokumentations- und KI-Werkzeug-Quelle einer Klasse zu
   (`ai-config`, `ai-machinery`, `work`, `log`, `project-doc`, `predecessor`, `unknown`), schreibt einen Scan und
   ändert nichts. Es nennt auch einen übrig gebliebenen Git-Remote, der auf das Template-Repository zeigt (das Update-Script eines früheren Templates hat ihn angelegt); der
   Assistent entfernt ihn nur mit deinem Ja.
2. **Tabelle vorschlagen.** Eine Zeile pro Quelle mit einer Aktion: `keep`, `adopt`, `legacy` oder `delete`.
3. **Du gibst einmal frei.** Eine `adopt`-Zeile der Klasse `project-doc`, `ai-machinery`, `predecessor` oder `unknown`
   braucht ein Ziel; `--apply` lehnt Zeilen ohne Ziel ab, außer du sagst ja.
4. **Anwenden.** `adopt.py --apply` legt den Branch `act-adopt` an, verschiebt `legacy`-Zeilen ins Archiv und führt
   `init.py` aus. `--language-docs` stellt die Doku-Sprache ein, `--update-channel release|latest` den
   [Update-Channel](/agentic-coding-template-docs/de/getting-started/update/#update-channel) (Standard `release`, an
   `init.py` weitergegeben). Zeilen ohne Ziel brauchen `--confirm-no-targets`, nur mit deinem Ja.
5. **Einstellungen.** `adopt_config.py` überträgt Werte aus einer alten `AI-CONFIG.md` nach `docs/ai/config.md`.

   Mit `copilot` in `tools` zeigt der Assistent eine Tabelle Rolle und Modell, gelesen aus `.github/agents/`; gleiche sie in
   Copilot mit `/model` ab, trage eine Abweichung in die Spalte `Copilot` von `docs/ai/config.md` § Roles ein (fehlt die
   Spalte im Tabellenkopf, ergänze sie). Führe dann `python .act/scripts/update.py --catch-up --yes` aus.
6. **Inhalte füllen.** Offene Aufgaben, Backlog-Punkte und Fragen werden zu Einträgen; Regeltext wird zu Overrides,
   eigenen Regeln oder Inbox-Fragen. Eine vorhandene Richtliniendatei wird danach sortiert, wohin jeder Teil gehört, und
   Teil für Teil vorgeschlagen, nie ganz in „Own rules“ übernommen; eigene Regeln bleiben Einzeiler. Text wird aus den
   alten Dateien ausgeschnitten, nie neu getippt.

   Vorgeschlagener Regeltext wird zu einer Inbox-Frage je Vorschlag, die
   Ziel und Autor nennt und den alten Text zitiert.
7. **Abschluss.** `adopt.py --finish` brückt übernommene Dateien, entfernt, was weg sollte, führt `doctor.py` aus und
   schreibt einen Übernahmebericht in die Inbox.
8. **Commit.** Per Pathspec auf dem Branch `act-adopt`, in sechs Gruppen: die Legacy-Verschiebungen, die
   Template-Schicht, ein Commit je übernommenem Ziel, was `--finish` getan hat, die Verweise und der Doku-Index sowie
   die Baseline-Funde. Vor dem ersten Commit fällt jeder geänderte Pfad unter genau eine Gruppe. Du prüfst den Branch
   und führst ihn zusammen.

`adopt.py --abort` nimmt die Übernahme zurück, aber nur, bevor `--finish` gelaufen ist; `--abort --plan` zeigt, was es
täte oder warum es verweigert, und `--abort --force` sichert geänderte Dateien zuerst nach `.act-local/adopt/aborted/`.
Ein anderer Commit auf `act-adopt` als der von `init.py` lässt es auch dann verweigern: diese Commits zuerst von
`act-adopt` entfernen.

## Baseline-Prüfung vor dem ersten Commit

Zwischen Schritt 7 und 8 führt der Assistent einmal `adopt_baseline.py --target <dir>` aus. Der vorhandene Code ist nie
durch die Commit-Prüfungen des Templates gelaufen; ohne diesen Lauf würde der erste Commit wegen Mustern angehalten, die
schon lange da sind, und ein Geheimnis im Code fiele erst dann auf. Der Lauf liest nur und gibt drei Dinge aus:

- die Muster für Geheimnis-Dateien, die in `.gitignore` fehlen (`.env`-Varianten, private Schlüssel, Keystores),
- die Funde des Secret-Scans und des Scans auf gefährliche Muster über den vorhandenen Baum (Datei, Zeile und Regel,
  nie ein Wert),
- die Backlog-Einträge, die er anlegen würde.

Mit deinem Ja läuft er erneut mit `--write-gitignore --book`: das hängt die Muster an `.gitignore` an und bucht je Datei
einen Backlog-Eintrag für ein Geheimnis und je Regel einen für ein gefährliches Muster, nichts doppelt. Die
`.gitignore` kommt in den Commit der Template-Schicht, die Einträge in einen eigenen Commit.

Ein gebuchter Fund eines gefährlichen Musters geht dann beim ersten Commit ohne Halt durch (der Schlüssel `Datei|Regel`
gilt ohne Ablauf, bis er aus `.act-local/danger-scan-hints/baseline.json` entfernt wird). Ein Geheimnis hält bei jedem
Versuch, bis der Wert entfernt und rotiert ist, die Zeile `act:allow-secret` trägt oder in
`docs/ai/local/secret-accepted.md` steht. Das Buchen schaltet es nicht stumm. Siehe
[`adopt_baseline.py`](/agentic-coding-template-docs/de/reference/scripts/#adopt_baselinepy).

## Was wandert, was bleibt

| Aktion | Ergebnis |
| :--- | :--- |
| `legacy` | Die Datei wandert byte-identisch nach `docs/ai/work/archive/legacy/<alter Pfad>`. Ihre offenen Punkte werden zu Einträgen. `legacy` ist der Vorschlag für Journale und Logs; `keep` ist ebenfalls erlaubt. |
| `adopt` | Der Inhalt kommt an einen Platz des Templates: ein Eintrag, ein Vorschlag, `docs/ai/config.md`, `docs/project/` oder `docs/ai/local/`. |
| `keep` | Die Datei bleibt unangetastet. Das ist der Standard für Projektdoku, eine fremde `README.md` im Wurzelverzeichnis und lokale Dateien wie `CLAUDE.local.md`, `.mcp.json`, `.claude/settings.json`, `.claude/rules/*.md` und eine `.junie/guidelines.md`, die nur auf AGENTS.md oder CLAUDE.md verweist. |
| `delete` | Empfohlen für das eigene Tooling eines früheren Templates, das nichts von dir enthält; adopt erlaubt es auch für KI-Konfiguration, Arbeitsdateien und bestätigte Projektdoku. Es geschieht auf dem Branch, also geht nichts verloren. |

Die Ids alter Einträge werden nicht wiederverwendet: die reservierten Ids stehen in der versionierten Datei
`docs/ai/work/reserved-ids.json`.

## Ohne die vollständige Übernahme

Lehnst du den Umbau ab, brich nach der Sichtung ab und führe aus:

```sh title="Konsole"
# .act/ und alles Fehlende ergänzen, nichts überschreiben
python .act/scripts/init.py --target <dir>
```

Es überschreibt nie eine Datei, ergänzt `.act/` und alles, was fehlt, und lässt eine bestehende `CLAUDE.md`
unverändert, der dann noch der Import der Regeln fehlt. Es schreibt die `README.md` des Gerüsts nur, wenn das
Wurzelverzeichnis keine hat (`adopt.py --apply` ebenso). Aus einem Projekt gestartet, übernimmt es dessen eigene Skills,
Regeln, Ausnahmen, Overrides, Topics und Agents, sofern `--carry` nicht weniger nennt.

## Sonderfälle

- **Hooks des Templates im Projekt, in dem du arbeitest:** die Prüfung `outside-root` verweigert den Zugriff auf einen
  Zielordner außerhalb. Starte den ersten Scan selbst mit dem Präfix `!`:
  `! python .act/scripts/adopt_scan.py --target <dir>`. Der Scan legt eine Marke an, die das Ziel für 24 Stunden oder
  bis `--abort` öffnet, auch über `--finish` hinaus. Siehe
  [`R-safe-outside-root`](/agentic-coding-template-docs/de/reference/rules/#r-safe-outside-root).
- **Lange Titel:** ein Titel über 80 Zeichen wird von `adopt_entries.py` auf seinen ersten Satz gekürzt, sonst auf einen
  Schnitt an einer Wortgrenze mit „…“; der volle alte Text steht am Anfang des Eintrags. Sonst wird nie etwas
  umformuliert.
- **Arbeitsplatz-Identität:** im Solo-Modus folgt sie dem übernommenen Besitzer; im Team-Modus bekommst du nur einen
  Hinweis.
- **`.claude/settings.json`:** `init.py` führt seine Hook-Einträge dort zusammen und lässt deine eigenen Einträge
  stehen. Ohne `artifacts: on` trägt er zusätzlich `"enableArtifact": false` ein. Außerdem setzt er `PYTHON_BASIC_REPL=1` unter
  `env` (ein selbst gesetzter Wert bleibt).
- **Doku-Sprache außer Englisch:** `act-adopt` übersetzt das Gerüst im selben Lauf, nach dem Task `T<n>-translate-scaffold.md` (ein Task, kein Inbox-Todo), und archiviert den Task.
- **Feedback:** `feedback` steht standardmäßig auf `confirm`; `local` (es wird nie etwas gesendet) setzt
  `/act-config feedback local`.
