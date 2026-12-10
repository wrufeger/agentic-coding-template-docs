---
title: Tiers and reasoning
description: How roles get a model capacity (tier) and a reasoning level, the -high variants, overrides and caps.
sidebar:
  order: 5
---

Every worker role has a **tier** (how much model capacity) and a **reasoning** level (how much it thinks before answering). Both are written in a tool-neutral scale in the role's definition. A real model name appears only in `.act/tiers.json`, and is applied when the role's file for your tool is generated.

## Tiers

| Tier | Meant for | Default cap (tool calls) |
| :--- | :--- | :--- |
| `light` | reads and counts | 10 |
| `standard` | implementation | 40 |
| `elevated` | review and security judgment | 60 |
| `high` | a task that needs more reasoning than `elevated` | 80 |
| `expert` | escalation after two failed attempts on one task | 80 |

Which model each tier gets in Claude Code and in Copilot is on the [technical page](/agentic-coding-template-docs/technical/how-it-works/reasoning/#models-per-tool).

## Reasoning levels

The scale is `low`, `medium`, `high`, `xhigh`, `max`. Next to it a role may say `default`: no effort line is written, so the tool's own level applies; for a `-high` variant it counts as `medium`.

## Per role

| Role | Tier | Reasoning |
| :--- | :--- | :--- |
| `quick-check` | `light` | `default` |
| `explorer` | `standard` | `low` |
| `builder`, `doc-writer`, `test-writer`, `optimizer` | `standard` | `medium` |
| `debugger` | `standard` | `high` |
| `reviewer` | `elevated` | `high` |
| `expert-solver` | `expert` | `max` |

The [roles reference](/agentic-coding-template-docs/reference/roles/) is generated from the template and always current; what each role does is in [Roles](/agentic-coding-template-docs/concepts/roles/).

## The -high variants

For `builder` and `reviewer` the template generates a `-high` variant: the same role with the reasoning one step further up the scale. The assistant names the `-high` variant for a single assignment that needs more thought, without raising the role for good.

- The other template roles have no variant, and neither does a role already at the top of the scale (`expert-solver`).
- A role at `default` gets `high` in its variant.
- A project's own role keeps its variant.
- `exclude` in `docs/ai/config.md` takes a `-high` variant by name (also of a template role alone); its copy is removed and not made again.

The files and what an update does with variants are on the [technical page](/agentic-coding-template-docs/technical/how-it-works/reasoning/#the--high-variant-files).

## Overriding a role

The Roles table at the end of `docs/ai/config.md` is empty by default. Fill a row to change one role:

```markdown
| Role | Tier | Reasoning | Model | Copilot |
| :--- | :--- | :--- | :--- | :--- |
| builder | elevated | high | | |
```

- `Tier` and `Reasoning` override the template's values.
- A filled `Model` sets the model outright and wins over `Tier`, but applies to Claude Code only.
- `Copilot` takes a comma-separated priority list of Copilot model IDs for the role's file under `.github/agents/`; the first one your plan offers is used, and a filled cell wins over `Tier` there.
- A table with four columns stays valid.
- A project's own role (see [Own rules, skills and roles](/agentic-coding-template-docs/guides/own-skills-and-rules/)) is named there the same way.

The generated files are refreshed at session start and on every update; your own additions in the role's text are never touched. After changing the `Copilot` column the refresh is run by hand, see the [technical page](/agentic-coding-template-docs/technical/how-it-works/reasoning/#refreshing-the-generated-role-files).

## Reasoning per skill

A skill may carry `reasoning: <level>` in its frontmatter (a value of the scale above) to ask for that thinking level while it runs. A skill without the key inherits the session. To change it for one project, add a row to the Roles table that names the skill (for example `act-prepare`) in the `Role` column; only `Reasoning` counts there.

## Caps

Every assignment to a worker names its tier, an estimate and a cap on tool calls (`Cap: <n>`). The estimate is given in minutes and `tkn`, never in person-days, plus the assumption behind it. `act-idea`, `act-prepare` and the assistant base it on measurements where they exist (see [Roles](/agentic-coding-template-docs/concepts/roles/)).

The `worker-cap` check enforces the cap mechanically: the worker gets one note on reaching the cap and is refused from 1.5 times the cap. Without a `Cap:` line the default of the tier applies (table above); which tier counts is on the [technical page](/agentic-coding-template-docs/technical/how-it-works/reasoning/#default-cap-without-a-cap-line).

The assistant records after each result whether it was accepted, reworked or escalated. A proposal for a higher tier comes only when the record shows a pattern:

- It looks at the last 30 outcomes of a role at a tier, and proposes only once 30 are recorded and at least 60 % (18 of 30) were reworked or escalated. Only outcomes without a reason or with `worker` count.
- The proposal is an inbox question with the options a) look at the cases first, marked `(Recommended)` right after the letter, as for every question, b) raise the tier, c) leave it.
- It never proposes a lower tier: accepted results do not show that a cheaper tier would have done as well.
- It is only ever a proposal, never a live change; you decide.
- A filed proposal does not return, even the same day, until at least 30 more outcomes for that role and tier, and then only if 60 % of the last 30 are still reworked or escalated.

How outcomes are recorded and counted is on the [technical page](/agentic-coding-template-docs/technical/how-it-works/reasoning/#outcomes-and-tier-proposals).

## Related

- [Roles](/agentic-coding-template-docs/concepts/roles/): what each role does.
- [Configuration](/agentic-coding-template-docs/concepts/configuration/): where the Roles table sits.
- [Own rules, skills and roles](/agentic-coding-template-docs/guides/own-skills-and-rules/): a role of your own.
- [Roles reference](/agentic-coding-template-docs/reference/roles/): model, tier and tools of each role.
- Technical details: [Tiers and reasoning underneath](/agentic-coding-template-docs/technical/how-it-works/reasoning/), with models per tool, variant files, refresh and outcome counting.
