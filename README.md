# Agentic Coding Template: documentation site

Source of the documentation site for the agentic coding template, built with Astro and Starlight, in English
and German. The reference pages under `reference/` are generated from the template; the other pages are
written by hand, German pages are translations of the English ones.

```
npm install                    # once
npm run dev                    # local preview
npm run build                  # production build (checks the generated reference first)
npm run gen                    # regenerate the reference pages
npm run check:sidebar          # every prev/next link of the reference pages (and any sidebar link with an anchor) lands on an existing target (dist/; runs after each build)
npm run check:translations     # report stale German pages
npm run check:links            # check the links on the further-reading pages (network)
npm run sync                   # plan: what a template update would change
npm run sync -- --apply        # update the template state, regenerate, list pages to review
```

`sync` calls `.act/scripts/update.py` (pass `--source <path>` to use another template checkout) and ends with
the translation report.

Deploy: a GitHub Actions workflow builds and publishes on every push to `main`. Publishing happens only on
the owner's word.

## Editing the site

- Pages are Markdown files under `src/content/docs/` (English, root locale) and `src/content/docs/de/` (German,
  same relative path). Frontmatter: `title`, `description`, `sidebar.order`.
- The sidebar is `sidebar` in `astro.config.mjs`. The Guide and Technical areas use one `autogenerate` directory per group;
  the Reference area lists its pages by name in three groups. A new page is a new file in a group folder (for
  Reference: also an entry in its group); a new group is a new folder plus an entry there with a German label
  (`translations.de`). `npm run check:sidebar` (also `postbuild`) fails and names every built page, in either
  language, that has no entry in the sidebar.
- The landing page is `src/content/docs/index.mdx` (and `de/index.mdx`).
- Reference pages are generated: change the template or `scripts/gen-reference.mjs`, then `npm run gen`. Each page
  names the template commit it comes from (`template.commit` in `.act-lock.json`, linked to GitHub) — `sync` takes the
  tip of the template's `main`, not the last release, so the release number is never shown. Without a commit the
  generator stops instead of writing a placeholder. `gen:check` (run by `prebuild`) fails when a generated page is stale.
- German reference texts live in a catalog, `src/translations/de/reference/<page>.md`: one `## <id>` section per entry
  with `<!-- source: <hash> -->` of its English text. `npm run translations:skeleton` adds entries for new ids
  (English text, marked `<!-- todo: translate -->`, never overwriting); translate the text, remove the marker, run
  `npm run gen`. A missing, todo or stale entry shows the English text with "_(noch nicht übersetzt)_".
  `npm run check:translations` lists them per page (and orphans); after reviewing stale entries,
  `node scripts/check-translations.mjs --stamp-catalog <page>` stamps all non-todo entries of that page.
  Commands, keys, ids, code and `--help` output are never in the catalog.
- After changing an English page, `npm run check:translations` lists the stale German page; after updating it,
  run `node scripts/check-translations.mjs --stamp <de-file>`.
- Package pages are generated from the package repository, outside `prebuild` and CI: after each release of
  `act-packages`, run `npm run gen:packages` (it reads the newest tag of `../act-packages`), write the missing German
  entries under `src/translations/de/packages/` (`node scripts/gen-packages.mjs --skeleton` adds them as English text
  with a todo marker), then run `npm run check:translations`.
- German wording follows `docs/project/german-glossary.md`.
- Preview with `npm run dev` (http://localhost:4321/agentic-coding-template-docs/), check with `npm run build`. A dev
  server left running across a `sync` can keep serving old pages from its content cache: stop it and start it again;
  if it still shows old text, delete `.astro/data-store.json` first.
- Look and feel (title, logo, social links, custom CSS) are set in `astro.config.mjs`, see the Starlight docs.
