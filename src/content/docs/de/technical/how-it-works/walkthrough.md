---
title: Von der Idee zum Commit im Detail
description: Die Dateien, Script-Aufrufe, der Auftrag und die Commit-Schritte hinter jedem Schritt des Durchlaufs.
sidebar:
  order: 1
sourceHash: 010907a1faff2c369725622ca8dbde5677005a5ff0ce7e5e6ba6dbd55b6402d7
---

Diese Seite ergänzt die Mechanik hinter [Von der Idee zum Commit](/agentic-coding-template-docs/de/concepts/walkthrough/): was jeder Schritt mit den Dateien macht, welche Scripts laufen und was der Auftrag und der Commit enthalten. Namen, Kennungen und Daten sind dieselben erfundenen wie dort. Welcher Hook und welche Prüfung bei jeder Stufe auslöst, steht auf [Von der Chat-Eingabe zum Code](/agentic-coding-template-docs/de/technical/how-it-works/lifecycle/).

## 1. Die Idee: das Whiteboard

Ein Hook legt eine Nachricht, die mit `idea:`, `todo:` oder `note:` beginnt, ohne Modell-Durchlauf ab. Aus `idea:` wird ein neuer Abschnitt am Ende deines eigenen Whiteboards `docs/ai/whiteboard-alex.md`, wortgetreu. Der nächste Sitzungsstart bemerkt ihn und lässt ihn bearbeiten. Mehr zum Whiteboard: [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/concepts/work-entries/#whiteboard).

## 2. Das Konzept

Wegen `R-work-idea-first` lässt der Assistent den Skill `act-idea` laufen. Ein `explorer` prüft, was es schon gibt, und das Konzept landet in `docs/project/concepts/round-countdown.md` mit Optionen, Empfehlung, möglichen Fehlerbildern und dem Weg zurück.

## 3. Die Fragendatei

Eine Datei je Frage, `docs/ai/inbox/Q9-...md`, mit diesem Kopf über dem Text, den die Hauptseite zeigt:

```markdown
---
id: Q9
kind: question
for: all
status: open
created: 2026-03-12T09:41:07
---
```

Die Dateiformate stehen in [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/).

## 4. Die Antwort verbuchen

Der Assistent liest die Fragendatei vor dem Verbuchen noch einmal. Er hält die Entscheidung in `docs/project/decisions.md` fest, setzt die Frage auf `answered`, dann auf `done`, und nimmt die Zusatzbedingung in die Aufgabe mit.

## 5. Die Aufgabe ablegen

Der Assistent legt mit `entries.py new ...` ab: Die Idee wandert wortgetreu in den Backlog-Eintrag `B21`, verknüpft mit der Konzeptseite, und die Aufgabe `T14` bekommt Ziel, Prüfkriterien und eine Größe. Wann immer er arbeitet, hält er seinen Stand mit `entries.py state T14 ...` fest.

## 6. Der Auftrag und das Ergebnis

Der Auftrag an den `builder` trägt ein Tier, ein Cap, einen Write Scope und, weil der Worker Tests ausführt, das Verzeichnis, in dem sie laufen:

```text
Task T14, entry B21: show the remaining time of a round on phone and dashboard.
Tier: standard · Estimate: ~20 min · ~300k tkn fresh · ~6M tkn cache · Cap: 40
Write scope: app/static/**, app/rounds.py, tests/test_rounds.py
Tests: tests/test_rounds.py
```

Das Ergebnis des Workers hat höchstens 40 Zeilen, jede Annahme ist markiert. Auftrag und Ergebnis stehen hier im englischen Original, so wie die Werkzeuge sie schreiben. Die Mechanik von Caps, Write Scope und Prüfungen: [Rollen und Worker](/agentic-coding-template-docs/de/technical/how-it-works/roles/).

## 7. Die Commit-Schritte

Die wichtigsten Schritte von `act-commit`, in der Reihenfolge des Skills:

- prüft den Beleg und lässt Lint, Typecheck und den Testbefehl des Projekts einmal auf dem abgenommenen Stand laufen (Builder und Reviewer haben nur die Tests ihrer `Tests:`-Zeile ausgeführt; eine volle oder End-to-End-Suite, ein optionaler vierter `commands`-Eintrag, wartet auf den Push),
- archiviert die fertige Aufgabe und die Frage: Sie wandern ins Archiv unter `docs/ai/work/archive/`, nichts verlässt `docs/`, bevor es in seiner Monatsdatei steht, und ihre IDs bleiben reserviert,
- ergänzt oder schärft den Journal-Eintrag,
- vergleicht den Index mit den Pfaden dieses Commits und hält bei allem an, was außerhalb davon gestagt ist,
- committet per Pfadangabe (nie `git add -A`, und mit `-- <pfade>`, beide Seiten eines Umbenennens); mit der Standardeinstellung für das Changelog kommt im selben Commit eine Zeile unter `[Unreleased]` in `CHANGELOG.md` dazu, und die Kopfzeile des Abschnitts samt Highlights bleibt aktuell.

Die Commit-Nachricht folgt `commit-format`; der Standard `auto` übernimmt den Stil des Repos.
