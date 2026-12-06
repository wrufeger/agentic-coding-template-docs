# Style guide for the hand-written pages

How the hand-written pages under `src/content/docs/` are written, so they stay short, scannable and in step
with their German twins. Generated pages (`reference/`, `packages/`, also under `de/`) are never touched.

## Text

- A page opens with one or two sentences: what it is and what it is for.
- A paragraph holds one thought, at most about 60 words. `npm run check:readability` warns about longer
  paragraphs and list items (`--limit <n>` changes the limit, `--strict` makes a finding exit 1).
- Every H2 keeps its text: its anchor is made from it, and other pages or bookmarks link to it. No way to set a
  heading id by hand is verified here. `starlight-links-validator` checks internal links and anchors during
  `npm run build`.

## The fitting form

| Content | Form |
| :--- | :--- |
| Procedure, ordered steps | `Steps` |
| Comparison, options | Table |
| Note, tip, warning | `Aside`; in `.md`: `:::note`, `:::tip`, `:::caution` |
| File tree | `FileTree` |
| Signpost to other pages | `Card` / `LinkCard` |
| Alternatives side by side | `Tabs`, only where the reader needs one of them |

- Never put a section that is a jump target into `Tabs`: a hidden tab cannot be reached by an anchor.
- A stable flow may become a diagram (below); an unstable one stays text.

## Components need `.mdx`

- A page that needs a component becomes `.mdx`. Rename the English and the German file in the same step: the
  translation check pairs by exact path including the extension. The URL stays.
- Import line, directly after the frontmatter, only the names the page uses:

```mdx
import { Aside, Card, CardGrid, FileTree, LinkCard, Steps, TabItem, Tabs } from '@astrojs/starlight/components';
import Diagram from '../../../components/Diagram.astro';
```

- Verified against the installed Starlight 0.43.2: the `exports` of its `package.json` map `./components` to
  `dist/components.ts`, which exports `Aside`, `Badge`, `Card`, `CardGrid`, `Icon`, `Tabs`, `TabItem`,
  `LinkCard`, `Steps`, `FileTree`, `LinkButton`, `Code`.
- The `Diagram` path is relative: `../../../components/Diagram.astro` from `src/content/docs/<section>/`
  (as in `start/walkthrough.mdx`), one more `../` under `de/`.

## Diagrams

- Only for a stable flow. No new dependency (no Mermaid).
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

## German pages

- Translate from the new English in the same step: same structure, wording after `german-glossary.md`.
- Then run `npm run stamp:translations`; `npm run check:translations` must report 0 stale, 0 missing.

## Before a commit

| Command | Expected |
| :--- | :--- |
| `npm run build` | green |
| `npm run check:translations` | 0 stale, 0 missing |
| `npm run check:readability -- --strict <changed files>` | 0 findings |
| `npm run check:links` | green |
