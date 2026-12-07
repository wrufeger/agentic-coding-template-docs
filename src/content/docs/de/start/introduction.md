---
title: Einführung
description: Was das Template ist, für wen es gedacht ist und wie es aufgebaut ist.
sidebar:
  order: 1
sourceHash: 4577ea4d4e4e499e32cb6b0f9a2c77d7e93b1cc3271c492799c25a5c79abe39b
---

Das Agentic-Coding-Template, kurz *act*, ist ein Satz von Dateien, den du in ein Projekt legst, damit dein
KI-Coding-Assistent nach einer festen, nachprüfbaren Methode arbeitet. Es enthält Regeln, Skills, Rollen für
Sub-Agenten, Hooks und Scripts. Es funktioniert in einem neuen und in einem bereits bestehenden Projekt.

## Was es dir bringt

- **Eine Arbeitsteilung.** Du setzt Ziele und entscheidest. Der Hauptassistent, der Orchestrator, plant, prüft
  und committet. Er gibt abgegrenzte Aufträge an spezialisierte Worker. Siehe [Rollen](/agentic-coding-template-docs/de/concepts/roles/).
- **Ein Vorgehen mit Belegen.** Eine Idee bekommt ein Konzept mit Optionen, bevor sie gebaut wird. Ein Ergebnis
  gilt nur als fertig, wenn ein Testlauf, ein Commit oder ein Aufruf nach außen es belegt.
- **Der Stand im Repository.** Aufgaben, Backlog, Fragen, Inbox und Journal liegen in `docs/ai/`, sodass jede
  Sitzung am Board weitermachen kann. Eine Chat-Nachricht, die mit `todo:`, `note:` oder `idea:` beginnt, legt ein Hook
  ohne Modell-Durchlauf ab, und `/act-config` zeigt und setzt die Einstellungen in `docs/ai/config.md` auf dieselbe Weise.
- **Wiederkehrende Arbeit als Skills.** Ein Skill ist eine schlichte `SKILL.md`, der jeder Assistent folgen kann,
  zum Beispiel `act-bug`, `act-commit`, `act-release`. Tippe `/act`, um sie aufzulisten, oder `/act <name>`, um die
  Anweisungen eines Skills der Vorlage vollständig zu sehen. Siehe die [Skills-Referenz](/agentic-coding-template-docs/de/reference/skills/).
- **Text in deinem Format.** Die Commit-Nachricht, das Changelog, die Release Notes und die README folgen einem Format,
  das sich je Projekt wählen oder ersetzen lässt, und optionale Arbeitsmethoden wie Test-first
  fügen Regeln dafür hinzu, wie der Assistent arbeitet. Siehe [Formats](/agentic-coding-template-docs/de/reference/configuration/#formats) und
  [Scope](/agentic-coding-template-docs/de/reference/configuration/#scope).

## Für wen es gedacht ist

Für Teams und einzelne Entwickler, deren Projekt länger lebt als eine Sitzung: Arbeit wird zwischen Sitzungen
oder Personen übergeben, bestehender Code wird geändert, oder ein Fehler wie ein offengelegtes Geheimnis wäre
teuer.

## Was es nicht ist

- **Kein Framework und keine Bibliothek.** Nichts davon landet in deinem Build oder zur Laufzeit.
- **Nicht kostenlos.** Die Regeln werden zu Beginn jeder Sitzung geladen, das kostet Tokens, und der Assistent
  macht pro Aufgabe mehr: Tests als Beleg, ein Review, einen Journaleintrag. Für ein einmaliges Script oder einen
  Wegwerf-Prototyp kostet das mehr, als es bringt. Die Zahlen stehen in der [Technik](/agentic-coding-template-docs/de/technical/how-it-works/introduction/#was-die-regeln-kosten).
- **Keine Garantie in jedem Werkzeug.** Hooks, die die Regeln mechanisch durchsetzen, laufen in Claude Code und, mit
  Lücken, in GitHub Copilot (siehe unten).

## Der Aufbau im Überblick

Ein Projekt hat zwei Schichten, die sich nie vermischen.

| Schicht | Wo | Wem sie gehört |
| :--- | :--- | :--- |
| Template | `.act/` | Dem Template. Wird bei einem Update als Ganzes ersetzt, nie im Projekt bearbeitet. |
| Projekt | `docs/ai/` (Arbeitsstand), `docs/project/` (deine Dokumentation) | Dir. Ein Update überschreibt deine Inhalte nie. |

Drumherum liegen die kleinen Dateien, die jedes Werkzeug liest (`CLAUDE.md`, `AGENTS.md`, `.claude/`,
`.agents/skills/`), und `.act-local/`, das auf deinem Rechner bleibt. Eine Projektfassung einer Datei des
Templates kommt nach `docs/ai/local/<gleicher Pfad>` und gewinnt. Details: [Schichten und Overrides](/agentic-coding-template-docs/de/concepts/layers/).

## Unterstützte KI-Werkzeuge

| Werkzeug | Liest | Was es bekommt |
| :--- | :--- | :--- |
| Claude Code | `CLAUDE.md`, `.claude/` | Alles: Regeln per Import, Skills per Name, Sub-Agenten-Rollen mit Modell- und Effort-Stufe, Hooks, eine Statuszeile, das Board beim Sitzungsstart. |
| Codex, GitHub Copilot, Grok Build (früher Cursor) | `AGENTS.md`, `.agents/skills/`; Copilot auch `.github/agents/` | Regeln und Skills als Anweisungen. Codex und Grok Build haben keine Hooks, also wird dort nichts mechanisch durchgesetzt. GitHub Copilot führt die Hooks aus, wenn `claude-code` oder `copilot` in `tools` steht, mit Lücken. |
| Gemini CLI | `GEMINI.md`, `.agents/skills/` | Regeln und Skills als Anweisungen. Gemini CLI hat keine Hooks, also wird dort nichts mechanisch durchgesetzt. |
| Jeder andere Assistent | keine | Sag ihm, er soll `docs/ai/local/rules.md` lesen. Jeder Skill ist eine schlichte `SKILL.md`. |

Welche Werkzeuge im Einsatz sind, steht im Schlüssel `tools` in `docs/ai/config.md`; Grok Build behält den Schlüssel `cursor`, `grok` und `grok-build` werden als Aliase akzeptiert. Welches Werkzeug welche
Einstellung braucht, steht in der [Technik](/agentic-coding-template-docs/de/technical/how-it-works/introduction/#werkzeug-details).

## Voraussetzungen

Python 3.9 oder neuer, nur Standardbibliothek, für die Einrichtung, die Scripts und die Hooks, dazu Git 2.25
oder neuer.

## Siehe auch

- `/act`: listet die Skills auf oder zeigt einen vollständig.
- `/act-info`: in welchem Projekt, Branch und mit welcher Template-Version diese Sitzung arbeitet, und was offen ist.
- `/act-version`: die installierte Template-Version und die neueste.
- [Ein neues Projekt starten](/agentic-coding-template-docs/de/getting-started/new-project/)
- [Ein bestehendes Projekt übernehmen](/agentic-coding-template-docs/de/getting-started/existing-project/)
- [Technik: wie das Template darunter funktioniert](/agentic-coding-template-docs/de/technical/how-it-works/introduction/)
