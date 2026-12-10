---
title: Tiers and reasoning
description: Models per tool, the generated -high files, how role files are refreshed, the default cap and how outcomes become tier proposals.
sidebar:
  order: 5
---

This page adds the mechanics behind [Tiers and reasoning](/agentic-coding-template-docs/concepts/reasoning/): which models the tiers map to, which files are generated and how outcomes are counted. What each tier and level means, and the overrides, are on that page; the caps per tier are also in [Roles and workers underneath](/agentic-coding-template-docs/technical/how-it-works/roles/#caps).

## Models per tool

For Claude Code, `.act/tiers.json` maps `light` to Haiku, `standard` to Sonnet, `elevated` and `high` to Opus (`high` with the reasoning bumped one step) and `expert` to the top model.

For Copilot, the `copilot` table in the same file gives each tier an ordered list of models, and the first one your plan offers wins:

| Tier | Models, in order |
| :--- | :--- |
| `light` | claude-haiku-5.5, then claude-haiku-4.5 |
| `standard` | claude-sonnet-5.5 |
| `elevated`, `high` | claude-opus-5.5, then claude-sonnet-5.5 (`high` again with the reasoning bumped one step) |
| `expert` | claude-fable-5.2, then claude-opus-5.5 |

- The reasoning goes into the `reasoning-effort` field.
- Other tools have no mapping yet; for them the generated files keep whatever model they have.

## The -high variant files

Next to `.claude/agents/<role>.md` (with Copilot also `.github/agents/<role>.agent.md`), the template generates `.claude/agents/<role>-high.md` (`.github/agents/<role>-high.agent.md`) for `builder` and `reviewer`.

- An update removes variants generated earlier for roles that have none now.
- `exclude` in `docs/ai/config.md` can name a `-high` variant (also of a template role alone): its copy is removed and not made again; an edited copy is kept and named in the plan.
- An assignment that named a removed variant names the role itself, or `builder-high` or `reviewer-high`.

## Refreshing the generated role files

- The generated files are refreshed at session start and on every update.
- Only their `model` and `effort` lines are touched (for Copilot `model`, `models` and `reasoning-effort`), never your own additions in the role's text.
- After changing the `Copilot` column of the Roles table, run `python .act/scripts/update.py --catch-up --yes`.

## Reasoning of a skill

A skill's `reasoning: <level>` becomes `effort:` in the Claude Code copy under `.claude/skills/`; the `.agents/skills/` mirror stays verbatim.

## Default cap without a `Cap:` line

The default of the tier applies. The tier is the one a `Tier:` line names, else the role's own:

- `quick-check`: `light`
- `reviewer`: `elevated`
- `expert-solver`: `expert`
- every other role: `standard`
- a `-high` variant: as its base role

A tier set for the role in the Roles table of `docs/ai/config.md` replaces that role default. The note at the cap and the refusal from 1.5 times the cap are described in [Roles and workers underneath](/agentic-coding-template-docs/technical/how-it-works/roles/#caps).

## Outcomes and tier proposals

After each result the assistant records accepted, reworked or escalated; a rework or escalation carries a reason.

| Reason | Meaning | Counts in the window |
| :--- | :--- | :--- |
| `assignment` | the assignment was unclear | no |
| `edge-case` | an edge case was missing | no |
| `worker` | the worker erred | yes |
| `decision` | the orchestrator changed its own decision | no |

- Outcomes without a reason count too. The others do not, since a higher tier could not have avoided them.
- `usage.py --show` lists the recorded reasons.
- `doctor.py --inbox` looks at the last 30 outcomes of a role at a tier; older outcomes drop out of the window. `usage.py --outcome` keeps their order in `.act-local/usage.json`.
- The numbers (the finding, the outcomes per role and tier, the cost of a higher tier) stand in an inbox report that `doctor.py` writes right before the proposal; the proposal itself is an inbox question of its own with a short hint.
- The estimate in an assignment has the form `~<n> min · ~<n> tkn fresh · ~<n> tkn cache`; it rests on `usage.py --estimates` where measurements exist.

## Special cases

- **Older `none`:** a `none` in the Roles table or in a local role or skill file is read as `default`, and `act-doctor` names each place.
