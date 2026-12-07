---
title: Einführung
description: Der Befehl /act, welcher Skill welches Format liest, die Details je Werkzeug und was die Regeln kosten.
sourceHash: d8127506e3d325c5b3dc1a1ef59505bc7335f595d3cf659261fe4dc8fe0773ed
sidebar:
  order: 0
---

Diese Seite ergänzt die [Einführung](/agentic-coding-template-docs/de/start/introduction/) um die Mechanik: wie sich `/act` und die Slash-Befehle verhalten, welcher Skill welches Format liest, was jedes KI-Werkzeug bekommt und was die Regeln kosten.

## Der Befehl /act

- `/act <name>` zeigt die Anweisungen eines Skills der Vorlage vollständig an, mit oder ohne das Präfix `act-` (`/act version` zeigt `act-version`).
- `act-version`, `act-info` (in welchem Projekt eine Sitzung arbeitet, und dessen Stand), `act-export-settings` und `act-load-settings` starten nur als eingetippter Slash-Befehl.
- Ein Hook beantwortet `/act-info` und `/act-version` selbst, ohne Modellrunde.
- `/act-version` gibt drei Zeilen aus, `--all` die vollständige Liste der Releases.

Die Einträge stehen in der [Skills-Referenz](/agentic-coding-template-docs/de/reference/skills/).

## Formate

- Das Commit-Format lesen `act-commit` und `act-pr`.
- Die Formate für Changelog und Release Notes liest `act-release`.
- Das README-Format lesen `init`, `act-setup` und `act-audit-docs`.
- `act-export-settings --with-formats` trägt die Dateien unter `docs/project/formats/` in ein anderes Projekt, nicht die Zeilen der Formate.

Die Zeilen und ihre Werte stehen in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#formats).

## Werkzeug-Details

Welche Werkzeuge im Einsatz sind, steht im Schlüssel `tools` in `docs/ai/config.md`, Standard `claude-code`. Jedes Projekt bekommt `AGENTS.md` und die Skill-Kopien unter `.agents/skills/`.

- **Claude Code:** liest `CLAUDE.md` und `.claude/`.
- **Codex und Grok Build (früher Cursor):** haben keine Hooks, also wird dort nichts mechanisch durchgesetzt, und keine Sub-Agenten-Rollen.
- **GitHub Copilot, mit `claude-code` in `tools`:** führt die Hooks von Claude Code ebenfalls aus, seit v2.7.0 auch unter Windows (in PowerShell).
- **GitHub Copilot, mit nur `copilot` in `tools`:** die Hooks des Templates kommen als `.github/hooks/act.json` (seit v2.8.0).
- **GitHub Copilot, in beiden Fällen:** der Schutz hat Lücken: die Worker-Prüfungen laufen nicht, es gibt keine Schnellerfassung, Änderungen über Copilots Werkzeug `apply_patch` werden nicht geprüft, und unter macOS und Linux erreicht eine Ablehnung Copilot ohne ihren Grund.
- **GitHub Copilot, mit `copilot` in `tools`:** Copilot bekommt zusätzlich die Rollen als Dateien unter `.github/agents/`.
- **Gemini CLI:** liest `GEMINI.md` und `.agents/skills/`; `GEMINI.md` ist die Bridge, geschrieben solange `gemini` in `tools` steht.

Welche Prüfungen unter Copilot laufen, beschreibt [Wo die Prüfungen laufen](/agentic-coding-template-docs/de/technical/safety-and-isolation/isolation/#wo-die-prüfungen-laufen), die Rollen als Copilot-Dateien [Rollen und Worker](/agentic-coding-template-docs/de/technical/how-it-works/roles/#werkzeugspezifische-details), den Schlüssel `tools` und die Lücken unter Copilot die [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#project).

## Was die Regeln kosten

- Die Regeln werden zu Beginn jeder Sitzung geladen: mit einem Coding-Regelsatz etwa 7.000 bis 8.000 Tokens.
- Jeder Sub-Agent lädt etwa halb so viel, weil er die Orchestrator-Regeln auslässt.
