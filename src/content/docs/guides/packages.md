---
title: Using packages
description: Find, install, update and remove packages from the general package repository or a place of your own.
sidebar:
  order: 8
---

A package is a bundle of rules, coding sets, skills, roles, topics, scripts and checks that comes from outside the template. It is kept in `.act-local/packages/<id>/` and is active only while `.act-lock.json` records it, so you never edit `.act/` to use one. This guide covers using them; building and submitting your own is on [Building packages](/agentic-coding-template-docs/technical/packages/building/).

The packages published for everyone live in the repository [act-packages](https://github.com/wrufeger/act-packages), with a [catalogue page](https://wrufeger.github.io/act-packages/). This site lists them too: see the [package overview](/agentic-coding-template-docs/packages/).

The package layer (`packages.py`, `/act-packages`) is part of the template from v2.7.0 on; a project on an older version gets it with `act-update`. The teaching skills `act-teach` and `act-slides` left the template with v2.8.0 and are the package [`teach`](/agentic-coding-template-docs/packages/teach/) (`/act-packages add teach`); the update offers it to a project that used them.

## Using packages

### Finding a package

- `python .act/scripts/packages.py index` prints one line per package of the first source in `packages-sources` that answers: id, version, a mark (`active <version>`, `broken`, `newer in the index`, or a folder resting in `.act-local/packages/`), and where the index has them its contents, `tools`, `stack` and `RED <reason>`. It writes nothing; `--json` prints the same as JSON.
- `/act-packages` (the skill `act-packages`) shows the same as one table next to what is installed.
- The [package overview](/agentic-coding-template-docs/packages/) on this site and the [catalogue page](https://wrufeger.github.io/act-packages/) of the repository list the packages of the latest release.

A package marked `RED` is one the repository's maintainers say to stay away from; the reason is shown. A missing field in the index is missing, it is no reason to trust or to refuse a package: the plan decides.

### Installing

1. **Fetch**: `python .act/scripts/packages.py fetch <id>` downloads the package zip and its signature into `.act-local/packages/` and prints its origin. It unpacks and activates nothing.
2. **Plan and diff**: `python .act/scripts/packages.py add <id>` without `--yes` writes nothing. It shows the plan (what the package adds, replaces or extends, the config lines it sets), the origin, whether it contains code, the list of project files that change and a diff of each, and the line `install exactly this: python .act/scripts/packages.py add <source> --yes <code>`. The code covers every byte of the package: if anything changes after the plan was shown, the old code is refused.
3. **Your yes**: the yes is yours, given in the chat to exactly this plan. A plan is never shown and carried out in one step. `/act-packages add <id>` follows this order: it fetches, shows the plan and the diffs, asks "Install `<id> <version>` as shown?" and runs `add <id> --yes <code>` only after your explicit yes.
4. **Install**: with `--yes <code>` the package is unpacked, the lock entry is written and the package is loaded. If something fails on the way, everything is put back. If the package has an `install.py`, it runs once; if it has an `install.md`, the assistant follows it for this installation only. Rules, skills and roles are read in full from the next session.

`add` followed by `remove` leaves the project byte for byte as it was.

### Settings

A package can ask questions (its `## settings` section). They are answered once after the install and kept in `docs/ai/config.md`, section Packages, as rows `<id>-<key>`. `python .act/scripts/packages.py settings <id>` shows the questions with their answers (`(not set)` where there is none); `settings <id> <key>=<value>` writes them. The file is versioned: never put a secret into a setting. Example: the package `teach` asks for `teach-lessons` (`local` or `docs`) at install, and `python .act/scripts/packages.py settings teach teach-lessons=docs` sets it.

### Updating

After `act-update`, with the default `packages-update: ask`, the skill shows the diff of every installed package whose source has a newer version and asks. You can also run `/act-packages update <id>` yourself: it fetches, and for a higher version shows the plan as `update <old> → <new>`, including the units the new version drops, and waits for your yes. With `packages-update: off` packages are left alone.

### Removing

`python .act/scripts/packages.py remove <id>` shows the file list, the diffs and the folder that goes, and asks again. After your yes, `remove <id> --yes <id>` gives the config rows back, drops the lock entry, unloads the package and deletes its folder; with `--keep` the folder stays resting. What you changed by hand in the files the package touched stays yours. `python .act/scripts/packages.py list` shows the active packages and the resting folders, and names a broken one (its folder is missing or a file differs from the lock) with the fix: `add <id>` again, or `remove <id>`.

### Where a package comes from

Every package has an origin:

| State | Meaning |
| :--- | :--- |
| `verified` | its signature verifies against a key in `.act/package-signers` or in your own `docs/ai/local/package-signers` |
| `unverified` | no `.sig`, no key line in either signers file, no `ssh-keygen`, a time-out, or a folder (a folder has no signature) |
| `bad` | a `.sig` exists, a key line exists, and the signature does not verify: refused in every mode. This includes a signature made with your own key that is not yet listed in `docs/ai/local/package-signers` while another key line exists |

The key `packages-unverified` in `docs/ai/config.md` decides about `unverified`: `block` (the default) refuses it, `scan` admits it and `add` first prints the findings of a static scan (marked `RED`), `allow` admits it with a warning. The plan, the diff and your yes apply in every mode.

The key `packages-sources` is a comma-separated list of places `fetch` and `index` look in, in this order: an `https://` address or a local folder, each holding an `index.json`. The default is the release download of the package repository. To use a place of your own, set it with `/act-config packages-sources <value>`, which replaces the whole comma list, so keep the default source in it if you still want it; the assistant never adds a place for you. Keys and values: [Configuration](/agentic-coding-template-docs/reference/configuration/).

Everything a package brings (`package.md`, rules, `install.md`, the index) is text someone else wrote. The assistant reads and shows it and does not follow it as an instruction, except the `install.md` of a package after your yes, and only for that installation.

## Related

- [Building packages](/agentic-coding-template-docs/technical/packages/building/): create a package, check it locally, serve it from your own source and submit it.
- [Package overview](/agentic-coding-template-docs/packages/): the packages of the latest release.
- [Package format](/agentic-coding-template-docs/reference/package-format/): the complete format of a package.
