---
title: Tiers und Reasoning
description: Modelle je Werkzeug, die erzeugten -high-Dateien, das Auffrischen der Rollendateien, der Standard-Cap und wie aus Ergebnissen Tier-Vorschläge werden.
sidebar:
  order: 5
sourceHash: 7c5ebbee71cd670e8d04ec63233700acb9d73515b6a780d27c8ed04de3c0dd7d
---

Diese Seite ergänzt die Mechanik hinter [Tiers und Reasoning](/agentic-coding-template-docs/de/concepts/reasoning/): auf welche Modelle die Tiers abgebildet werden, welche Dateien erzeugt werden und wie Ergebnisse gezählt werden. Was jeder Tier und jede Stufe bedeutet und die Overrides stehen auf jener Seite; die Caps je Tier stehen auch unter [Rollen und Worker im Unterbau](/agentic-coding-template-docs/de/technical/how-it-works/roles/#caps).

## Modelle je Werkzeug

Für Claude Code ordnet `.act/tiers.json` `light` Haiku zu, `standard` Sonnet, `elevated` und `high` Opus (`high` mit einer Stufe mehr Reasoning) und `expert` dem Spitzenmodell.

Für Copilot gibt die Tabelle `copilot` in derselben Datei jedem Tier eine geordnete Modellliste, und das erste Modell, das dein Abo anbietet, gewinnt:

| Tier | Modelle, in dieser Reihenfolge |
| :--- | :--- |
| `light` | claude-haiku-5.5, dann claude-haiku-4.5 |
| `standard` | claude-sonnet-5.5 |
| `elevated`, `high` | claude-opus-5.5, dann claude-sonnet-5.5 (`high` wieder mit einer Stufe mehr Reasoning) |
| `expert` | claude-fable-5.2, dann claude-opus-5.5 |

- Das Reasoning kommt ins Feld `reasoning-effort`.
- Andere Werkzeuge haben noch keine Zuordnung; bei ihnen behalten die erzeugten Dateien das Modell, das sie schon haben.

## Die -high-Variantendateien

Neben `.claude/agents/<role>.md` (mit Copilot auch `.github/agents/<role>.agent.md`) erzeugt das Template für `builder` und `reviewer` `.claude/agents/<role>-high.md` (`.github/agents/<role>-high.agent.md`).

- Ein Update entfernt früher erzeugte Varianten von Rollen, die jetzt keine haben.
- `exclude` in `docs/ai/config.md` kann eine `-high`-Variante nennen (auch nur einer Template-Rolle): Ihre Kopie wird entfernt und nicht neu angelegt; eine bearbeitete Kopie bleibt und wird im Plan genannt.
- Ein Auftrag, der eine entfernte Variante nannte, nennt die Rolle selbst oder `builder-high` bzw. `reviewer-high`.

## Erzeugte Rollendateien auffrischen

- Die erzeugten Dateien werden beim Sitzungsstart und bei jedem Update aufgefrischt.
- Angefasst werden nur ihre Zeilen `model` und `effort` (bei Copilot `model`, `models` und `reasoning-effort`), nie deine eigenen Ergänzungen im Text der Rolle.
- Nach einer Änderung der Spalte `Copilot` der Tabelle Roles führst du `python .act/scripts/update.py --catch-up --yes` aus.

## Reasoning eines Skills

Das `reasoning: <level>` eines Skills wird in der Claude-Code-Kopie unter `.claude/skills/` zur Zeile `effort:`; die Spiegelung unter `.agents/skills/` bleibt unverändert.

## Standard-Cap ohne Zeile `Cap:`

Es gilt der Standard des Tiers. Das Tier ist das, das eine Zeile `Tier:` nennt, sonst das der Rolle:

- `quick-check`: `light`
- `reviewer`: `elevated`
- `expert-solver`: `expert`
- jede andere Rolle: `standard`
- eine `-high`-Variante: wie ihre Basisrolle

Ein für die Rolle in der Tabelle Roles von `docs/ai/config.md` gesetztes Tier ersetzt diesen Rollenstandard. Der Hinweis beim Cap und die Abweisung ab dem 1,5-fachen Cap stehen unter [Rollen und Worker im Unterbau](/agentic-coding-template-docs/de/technical/how-it-works/roles/#caps).

## Ergebnisse und Tier-Vorschläge

Der Assistent vermerkt nach jedem Ergebnis angenommen, nachgearbeitet oder eskaliert; eine Nacharbeit oder Eskalation trägt einen Grund.

| Grund | Bedeutung | Zählt im Fenster |
| :--- | :--- | :--- |
| `assignment` | der Auftrag war unklar | nein |
| `edge-case` | ein Grenzfall fehlte | nein |
| `worker` | der Worker hat sich geirrt | ja |
| `decision` | der Orchestrator hat seine eigene Entscheidung geändert | nein |

- Auch Ergebnisse ohne Grund zählen. Die übrigen nicht, denn ein höheres Tier hätte sie nicht vermieden.
- `usage.py --show` listet die festgehaltenen Gründe auf.
- `doctor.py --inbox` betrachtet die letzten 30 Ergebnisse einer Rolle bei einem Tier; ältere fallen aus dem Fenster. `usage.py --outcome` hält ihre Reihenfolge in `.act-local/usage.json`.
- Die Zahlen (der Befund, die Ergebnisse je Rolle und Tier, die Kosten eines höheren Tiers) stehen in einem Inbox-Report, den `doctor.py` unmittelbar vor dem Vorschlag schreibt; der Vorschlag selbst ist eine eigene Inbox-Frage mit kurzem Hinweis.
- Die Schätzung in einem Auftrag hat die Form `~<n> min · ~<n> tkn fresh · ~<n> tkn cache`; sie stützt sich auf `usage.py --estimates`, wo Messwerte vorliegen.

## Sonderfälle

- **Älteres `none`:** Ein `none` in der Tabelle Roles oder in einer lokalen Rollen- oder Skill-Datei wird als `default` gelesen, und `act-doctor` nennt jede Stelle.
