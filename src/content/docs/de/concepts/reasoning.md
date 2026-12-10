---
title: Tiers und Reasoning
description: Wie Rollen eine Modellkapazität (Tier) und eine Reasoning-Stufe bekommen, die -high-Varianten, Overrides und Caps.
sidebar:
  order: 5
sourceHash: 65ff5cfad34dec56250fd03770b6f059e6a50a3c851a13d27f1fc6d0ae606470
---

Jede Worker-Rolle hat einen **Tier** (wie viel Modellkapazität) und eine **Reasoning**-Stufe (wie viel sie vor der Antwort nachdenkt). Beides steht in einer werkzeugneutralen Skala in der Definition der Rolle. Ein echter Modellname erscheint nur in `.act/tiers.json` und wird angewendet, wenn die Datei der Rolle für dein Werkzeug erzeugt wird.

## Tiers

| Tier | Gedacht für | Standard-Cap (Tool-Aufrufe) |
| :--- | :--- | :--- |
| `light` | Lesen und Zählen | 10 |
| `standard` | Implementierung | 40 |
| `elevated` | Review und Sicherheitsurteil | 60 |
| `high` | eine Aufgabe, die mehr Reasoning braucht als `elevated` | 80 |
| `expert` | Eskalation nach zwei gescheiterten Versuchen an einer Aufgabe | 80 |

Welches Modell jeder Tier in Claude Code und in Copilot bekommt, steht auf der [Technik-Seite](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/#modelle-je-werkzeug).

## Reasoning-Stufen

Die Skala lautet `low`, `medium`, `high`, `xhigh`, `max`. Daneben kann eine Rolle `default` sagen: Es wird keine Effort-Zeile geschrieben, es gilt die Stufe des Werkzeugs; für eine `-high`-Variante zählt sie als `medium`.

## Pro Rolle

| Rolle | Tier | Reasoning |
| :--- | :--- | :--- |
| `quick-check` | `light` | `default` |
| `explorer` | `standard` | `low` |
| `builder`, `doc-writer`, `test-writer`, `optimizer` | `standard` | `medium` |
| `debugger` | `standard` | `high` |
| `reviewer` | `elevated` | `high` |
| `expert-solver` | `expert` | `max` |

Die [Rollenreferenz](/agentic-coding-template-docs/de/reference/roles/) wird aus dem Template erzeugt und ist immer aktuell; was jede Rolle tut, steht unter [Rollen](/agentic-coding-template-docs/de/concepts/roles/).

## Die -high-Varianten

Für `builder` und `reviewer` erzeugt das Template eine `-high`-Variante: dieselbe Rolle mit dem Reasoning eine Stufe weiter oben auf der Skala. Der Assistent nennt die `-high`-Variante für einen einzelnen Auftrag, der mehr Nachdenken braucht, ohne die Rolle dauerhaft anzuheben.

- Die anderen Rollen der Vorlage haben keine Variante, ebenso wenig eine Rolle, die schon an der Spitze der Skala steht (`expert-solver`).
- Eine Rolle auf `default` bekommt in ihrer Variante `high`.
- Eine eigene Rolle des Projekts behält ihre Variante.
- `exclude` in `docs/ai/config.md` nimmt eine `-high`-Variante beim Namen (auch einer Template-Rolle allein); ihre Kopie wird entfernt und nicht neu angelegt.

Die Dateien und was ein Update mit Varianten macht, stehen auf der [Technik-Seite](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/#die--high-variantendateien).

## Eine Rolle überschreiben

Die Tabelle Roles am Ende von `docs/ai/config.md` ist standardmäßig leer. Fülle eine Zeile, um eine Rolle zu ändern:

```markdown
| Role | Tier | Reasoning | Model | Copilot |
| :--- | :--- | :--- | :--- | :--- |
| builder | elevated | high | | |
```

- `Tier` und `Reasoning` überschreiben die Werte des Templates.
- Ein gefülltes `Model` legt das Modell direkt fest und gewinnt gegenüber `Tier`, gilt aber nur für Claude Code.
- `Copilot` nimmt eine kommagetrennte Prioritätsliste von Copilot-Modell-IDs für die Datei der Rolle unter `.github/agents/`; das erste Modell, das dein Abo anbietet, wird genommen, und eine gefüllte Zelle gewinnt dort gegenüber `Tier`.
- Eine Tabelle mit vier Spalten bleibt gültig.
- Die eigene Rolle eines Projekts (siehe [Eigene Regeln, Skills und Rollen](/agentic-coding-template-docs/de/guides/own-skills-and-rules/)) wird dort auf dieselbe Weise benannt.

Die erzeugten Dateien werden beim Sitzungsstart und bei jedem Update aufgefrischt; deine eigenen Ergänzungen im Text der Rolle werden nie angefasst. Nach einer Änderung der Spalte `Copilot` wird das Auffrischen von Hand ausgeführt, siehe die [Technik-Seite](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/#erzeugte-rollendateien-auffrischen).

## Reasoning pro Skill

Ein Skill kann im Frontmatter `reasoning: <level>` tragen (ein Wert der obigen Skala), um diese Denkstufe für seinen Lauf anzufordern. Ein Skill ohne den Schlüssel erbt die Sitzung. Um sie für ein Projekt zu ändern, trägst du in der Tabelle Roles eine Zeile ein, die den Skill in der Spalte `Role` nennt (zum Beispiel `act-prepare`); dort zählt nur `Reasoning`.

## Caps

Jeder Auftrag an einen Worker nennt sein Tier, eine Schätzung und einen Cap für Tool-Aufrufe (`Cap: <n>`). Die Schätzung steht in Minuten und `tkn`, nie in Personentagen, samt der Annahme dahinter. `act-idea`, `act-prepare` und der Assistent stützen sie auf Messwerte, wo welche vorliegen (siehe [Rollen](/agentic-coding-template-docs/de/concepts/roles/)).

Die Prüfung `worker-cap` erzwingt den Cap mechanisch: Der Worker bekommt beim Erreichen des Caps einen Hinweis und wird ab dem 1,5-fachen Cap abgewiesen. Ohne Zeile `Cap:` gilt der Standard des Tiers (Tabelle oben); welches Tier zählt, steht auf der [Technik-Seite](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/#standard-cap-ohne-zeile-cap).

Der Assistent vermerkt nach jedem Ergebnis, ob es angenommen, nachgearbeitet oder eskaliert wurde. Ein Vorschlag für ein höheres Tier kommt nur, wenn die Aufzeichnung ein Muster zeigt:

- Betrachtet werden die letzten 30 Ergebnisse einer Rolle bei einem Tier; vorgeschlagen wird erst, wenn 30 vorliegen und mindestens 60 % (18 von 30) nachgearbeitet oder eskaliert wurden. Es zählen nur Ergebnisse ohne Grund oder mit `worker`.
- Der Vorschlag ist eine Inbox-Frage mit den Optionen a) erst die Fälle ansehen, wie bei jeder Frage direkt nach dem Buchstaben mit `(Empfehlung)` markiert (bei `language-docs: en` `(Recommended)`), b) das Tier anheben, c) es lassen.
- Ein niedrigeres Tier schlägt er nie vor: Angenommene Ergebnisse zeigen nicht, dass ein günstigeres Tier es ebenso gut gemacht hätte.
- Es ist immer nur ein Vorschlag, nie eine Änderung im laufenden Betrieb; du entscheidest.
- Ein angelegter Vorschlag kommt auch am selben Tag nicht wieder, bis mindestens 30 weitere Ergebnisse für diese Rolle und dieses Tier vorliegen, und dann nur, wenn weiterhin 60 % der letzten 30 nachgearbeitet oder eskaliert sind.

Wie Ergebnisse festgehalten und gezählt werden, steht auf der [Technik-Seite](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/#ergebnisse-und-tier-vorschläge).

## Siehe auch

- [Rollen](/agentic-coding-template-docs/de/concepts/roles/): was jede Rolle tut.
- [Konfiguration](/agentic-coding-template-docs/de/concepts/configuration/): wo die Tabelle Roles steht.
- [Eigene Regeln, Skills und Rollen](/agentic-coding-template-docs/de/guides/own-skills-and-rules/): eine eigene Rolle.
- [Rollenreferenz](/agentic-coding-template-docs/de/reference/roles/): Modell, Tier und Werkzeuge jeder Rolle.
- Technik: [Tiers und Reasoning im Unterbau](/agentic-coding-template-docs/de/technical/how-it-works/reasoning/), mit Modellen je Werkzeug, Variantendateien, Auffrischen und Zählung der Ergebnisse.
