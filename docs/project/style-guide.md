# Style guide for the hand-written pages

How the hand-written pages under `src/content/docs/` are written, so they stay clear, scannable and in step
with their German twins. Generated pages (`reference/`, `packages/`, also under `de/`) are never touched.

## Who reads what

The goal is a clear page, not a short one; most pages get shorter anyway once only what matters stays on them.

| Page | Reader | Holds |
| :--- | :--- | :--- |
| Main page (`start/`, `getting-started/`, `concepts/`, `guides/`) | someone who uses the template in a project | what it is, what to type, what happens, what to watch for |
| Technical page (`technical/<group>/<topic>`) | someone who wants to know how it works underneath or adapts the mechanism | scripts and their calls, internal steps, file formats, special cases |
| Reference (`reference/`, generated) | someone looking up one skill, rule, script or key | everything, one entry each |

The sidebar has three areas: Guide (main pages, with the group Extensions for the packages guide and the generated
package pages), Technical (the technical pages, in the theme groups `how-it-works`, `install-and-update`,
`files-and-formats`, `safety-and-isolation` and `packages`) and Reference.

- A main page states the common path. A special case (rare, or only after an unusual setup) goes into the section
  "Special cases" of the technical page, never into the main flow. That section is one bullet list, no subheadings:
  one bullet per case, opening with a bold label and a colon (`- **Older Claude Code:** …`), as on
  `technical/how-it-works/roles`. A special case tells the reader what to do or what to expect; a line that only says a past bug is
  fixed ("no longer fails with …") is no special case and stays in the changelog.
- Commands on a main page are first the ones the reader types in the AI chat (`/act-update`, or plain words such as
  "update the template"). A console command only where there is no other way, and short. Script calls
  (`python .act/scripts/...`) belong on the technical page.
- A technical page sits in a theme group and has the same name as its main page (`getting-started/update` →
  `technical/install-and-update/update`) where there is one; it opens with one sentence on what it adds. The main
  page links to it in its "Related" block, labelled "Technical details" (German "Technik").
- Model: the Astro docs (docs.astro.build) — short intro, short paragraphs, many lists, advanced material on pages
  of its own instead of collapsible blocks. Take the ideas, never the wording.

## Text

- A page opens with one or two sentences: what it is and what it is for.
- A paragraph holds one thought, at most about 60 words; one to three sentences is the norm.
  `npm run check:readability` warns about longer paragraphs and list items (`--limit <n>` changes the limit,
  `--strict` makes a finding exit 1).
- An H2 that another page links to keeps its anchor (today: `getting-started/update/#update-channel` and
  `#advisories`). Other headings may change or go; `starlight-links-validator` checks every internal link and
  anchor during `npm run build`. Before removing a heading, search the other pages for links to it.

## Chat or console

The reader must see at a glance where an input goes.

- **AI chat:** the `Chat` component (`src/components/Chat.astro`), drawn like a console block (title bar, copy
  button) in its own color, titled "AI chat" (German "KI Chat"). Generated pages use a fence with the language
  `chat`. One input per box; German pages show the German wording of a sentence (glossary rule 5), a slash
  command stays as it is.

```mdx
<Chat>/act-update</Chat>
```

- **Console:** a fenced block with language `sh` and the title "Console" (German "Konsole"); Expressive Code
  draws it as a terminal window. A comment line above the command says what it does; no prompt sign.

````md
```sh title="Console"
# fetch the newest template state
git pull
```
````

## Configuration

- A setting the reader needs, or may want, is named where it matters, with a link to its entry in
  `reference/configuration/` (one anchor per key). The main page explains only what the choice means for the
  reader (for example `release` against `latest`), never every value.
- Where a page depends on several settings, a short table "Setting · what it changes · link" replaces prose.

## Related

- A main page ends with an H2 "Related" (German "Siehe auch"): the chat commands that belong to the topic, one
  line each, the neighbouring pages, and the technical page.
- Use a list or `LinkCard`s; at most about eight entries.

## The fitting form

| Content | Form |
| :--- | :--- |
| Procedure, ordered steps | `Steps` |
| Comparison, options | Table |
| Note, tip, warning | `Aside`; in `.md`: `:::note`, `:::tip`, `:::caution` |
| Input in the AI chat | `Chat` |
| Console command | fenced `sh` block titled "Console" |
| File tree | `FileTree` |
| Signpost to other pages | `Card` / `LinkCard` |
| Alternatives side by side | `Tabs`, only where the reader needs one of them |

- Asides are rare, about one per page. A `caution` only for something the reader really runs into; a technical
  warning about a rare case goes to "Special cases" on the technical page.
- Never put a section that is a jump target into `Tabs`: a hidden tab cannot be reached by an anchor.
- A stable flow may become a diagram (below); an unstable one stays text.

## Components need `.mdx`

- A page that needs a component becomes `.mdx`. Rename the English and the German file in the same step: the
  translation check pairs by exact path including the extension. The URL stays.
- Import line, directly after the frontmatter, only the names the page uses:

```mdx
import { Aside, Card, CardGrid, FileTree, LinkCard, Steps, TabItem, Tabs } from '@astrojs/starlight/components';
import Chat from '../../../components/Chat.astro';
import Diagram from '../../../components/Diagram.astro';
```

- Verified against the installed Starlight 0.43.2: the `exports` of its `package.json` map `./components` to
  `dist/components.ts`, which exports `Aside`, `Badge`, `Card`, `CardGrid`, `Icon`, `Tabs`, `TabItem`,
  `LinkCard`, `Steps`, `FileTree`, `LinkButton`, `Code`.
- The paths of `Chat` and `Diagram` are relative: `../../../components/...` from `src/content/docs/<section>/`
  (as in `concepts/walkthrough.mdx`), one more `../` under `de/`.

## Diagrams

- Only for a stable flow. No new dependency (no Mermaid).
- A diagram is correct and complete: every actor and every channel of the real flow, the way back to the reader
  included; where something can run several times at once (several workers), the picture shows it. It says
  nothing the text does not say. The review checks it against the template's rules.
- No caption that explains the colours; the picture must be readable without it.
- Hand-written SVG in `src/assets/diagrams/<name>.svg`, German `<name>.de.svg`, shown with
  `<Diagram name="<name>" caption="..." />`.
- Colours come from the theme, as in `idea-path-a.svg`:
  - A `<style>` block scoped to a class on the root `<g>`; every colour is `var(--sl-color-...)` with a
    light-theme hex as fallback; fonts come from `--sl-font`.
  - Text `--sl-color-gray-2`, headings `--sl-color-white`, lines `--sl-color-gray-3`, the warning path
    `--sl-color-red`.
  - Each actor type has a fill from `--sl-color-<hue>-low` and a stroke from `--sl-color-<hue>` (orange, accent,
    green).
  - The SVG has `role="img"` with `<title>` and `<desc>`.
- Every diagram has a text version next to it (a list or `Steps`), so nothing is only in the picture.

## Moving content

- Nothing is lost silently. What leaves a main page goes to its technical page, or is already in the generated
  reference or the template's `CHANGELOG.md` (then the main page links there).
- Version notes ("Upgrading to x.y") are not repeated on the pages: the template's `CHANGELOG.md` holds them under
  "Upgrading from …" for each release; the update page links there.

## German pages

- Translate from the new English in the same step: same structure, wording after `german-glossary.md`.
- Then stamp it: `npm run stamp:translations` stamps only pages that carry no stamp yet; a German page that had one
  and was brought up to date needs `node scripts/check-translations.mjs --stamp <de-file>`. `npm run
  check:translations` must report 0 stale, 0 missing.

## Before a commit

| Command | Expected |
| :--- | :--- |
| `npm run build` | green |
| `npm run check:sidebar` (also runs as `postbuild`) | 0 dead, 0 missing (no page without a sidebar entry) |
| `npm run check:translations` | 0 stale, 0 missing |
| `npm run check:readability -- --strict <changed files>` | 0 findings |
| `npm run check:links` | green |
