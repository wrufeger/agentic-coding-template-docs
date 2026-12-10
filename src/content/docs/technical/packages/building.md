---
title: Building packages
description: Create a package, check it locally, use it from your own source and submit it to the general package repository; the console calls behind the chat commands.
sidebar:
  order: 1
---

This page adds how to build a package of your own, how to share it, and the console calls behind `/act-packages`. For finding, installing and removing packages, start with [Using packages](/agentic-coding-template-docs/guides/packages/).

## Creating a package

A package is a folder `<id>/`:

```
<id>/
  package.md        required: header and sections
  install.py        optional: code that runs once at install (needs contains-code: yes)
  install.md        optional: the AI-guided setup, read after the install
  pre-template/     units that come before the template's own
  post-template/    units that come after the template's own
```

Each side holds any of `rules/`, `coding/`, `skills/`, `agents/`, `topics/`, `scripts/` and `hooks/checks/`, nothing else, and no symbolic links.

`package.md` starts with a header between two `---` lines, followed by sections:

- **Header:** `id`, `version` as `X.Y.Z`, `requires-template` as `>=X.Y.Z`, `tools`, `license`, `contains-code` as `yes` or `no`; optionally `stack`.
- **Sections:** `## Contents` (free text), and optionally `## disables`, `## settings` and `## checks`.

How units are named and combined with the template's:

- A new unit is named `<id>-<name>`.
- A skill, role or topic with a template unit's name replaces it from `pre-template/` and extends it from `post-template/`.
- Rules and coding sets are only extended. A template rule id, or a coding set with a template name, in `pre-template/` is refused: put such text in `post-template/`.

The complete format is on the [package format](/agentic-coding-template-docs/reference/package-format/) reference page, which also gives the contract and limits of check modules and `install.py`. The example package in the repository, `packages/example/`, is a small start, and [Creating a package](https://github.com/wrufeger/act-packages/blob/main/docs/creating-a-package.md) in the repository links back to these pages.

### Checking it locally

1. `python .act/scripts/packages.py plan <folder>` reads the folder, checks it against the format and prints what installing it would do. It writes nothing and runs no package code. A refused package prints every reason, not only the first, and exits 1.
2. Try the install in a throwaway project on the template, not in your real one. A folder has no signature, so it counts as `unverified`: set `packages-unverified` to `scan` or `allow` in the throwaway project (the default `block` refuses it).
3. Run `add <folder>`, read the plan and the diff, then `add <folder> --yes <code>` and look at what changed.
4. Finally run `remove <id>` and `remove <id> --yes <id>`. The project is then byte for byte as it was before.

### Using it from your own source

You do not need the general repository to use a package. Put the zip, its signature and an `index.json` in a local folder or on an `https://` address:

```json
{"packages": {"<id>": {"version": "X.Y.Z", "zip": "<file name>", "sig": "<file name>"}}}
```

File names are plain names without a path. In the zip, `package.md` is at the root or in exactly one top folder.

Sign the zip with `ssh-keygen -Y sign -f <private key> -n act-package <zip>`; the signature is written as `<zip>.sig`. Add the public key as one line to `docs/ai/local/package-signers`:

```
act-packages namespaces="act-package" <key type> <key>
```

Then name the place with `/act-config packages-sources <value>`. It replaces the whole comma list, so keep the default source in it if you still want it. After that `fetch <id>` finds the package and reports it as `verified`.

Never add a key to `.act/package-signers`; that file belongs to the template. Keep the private key out of the project.

## Submitting it to the general repository

The repository [act-packages](https://github.com/wrufeger/act-packages) is open to everyone by pull request:

1. Fork the repository, create a branch and add your package as `packages/<id>/`.
2. Raise `version` for every change that should reach projects.
3. Before the pull request, run `python tools/build.py --template <template checkout>` in your checkout of the package repository. It checks every package with that template's `packages.py plan` and stops with the reasons on a refusal.
4. The maintainer merges after a review. A package with code (`contains-code: yes`) brings its own tests and gets a second, deeper review. Scripts in a package count as reviewed by the pull request.
5. The maintainer signs and publishes the package at the next release; authors do not sign. Until then, install from the folder, or sign it yourself with your own key as described above.

An id belongs to the first pull request that uses it. A package that has lost its author may be marked `RED` or left out of a release, with the reason given; only the maintainer marks a package `RED`.

## Console calls

Each chat command of the skill `act-packages` runs one of these calls. Use them directly only where there is no chat way, for example to read or change a setting.

```sh title="Console"
# list the packages of the first source that answers (--json for JSON)
python .act/scripts/packages.py index
# table of installed and available packages, with update and origin
python .act/scripts/packages.py list
# download the zip and its signature; nothing is unpacked
python .act/scripts/packages.py fetch <id>
# show the plan and the diffs; nothing is written
python .act/scripts/packages.py add <id>
# install exactly the plan shown, with the code from its last lines
python .act/scripts/packages.py add <id> --yes <code>
# fetch and add in one flow; --yes <code> as for add
python .act/scripts/packages.py install <id>
# one plan and one code for every package with a newer version
python .act/scripts/packages.py update
python .act/scripts/packages.py update --yes <code>
```

What they do:

- **index:** prints one line per package: id, version, a mark (`active <version>`, `broken`, `newer in the index`, or a folder resting in `.act-local/packages/`) and, where the index has them, contents, `tools`, `stack` and `RED <reason>`.
- **list:** a table with one row per installed or available package: installed (version and day), available, update and origin (`local`, `release`, `verified`, `unverified`). It names a broken package (its folder is missing or a file differs from the lock) with the fix: `add <id>` again, or `remove <id>`, and lists the resting folders. The lock records `installed` and `from` for each package.
- **add without `--yes`:** shows the plan, the origin, whether the package contains code, the changed project files with a diff of each, and the line `install exactly this: python .act/scripts/packages.py add <source> --yes <code>`.
- **The code:** it covers every byte of the package. If anything changes after the plan was shown, the old code is refused.
- **add with `--yes <code>`:** unpacks, writes the lock entry and loads the package. If something fails, everything is put back.
- **install:** a local source wins (a folder or a zip in `.act-local/packages/` that `fetch` did not write, or one named with `--source`; origin `local`); otherwise the zip is fetched from `packages-sources` (origin `release` for an `https://` source). Then it plans and installs as `add` does.
- **update:** plans every installed package with a newer version in one run, with one code for the set. Nothing newer prints `all packages up to date`. The packages are installed one after another in id order; if one fails it is put back and the run stops, naming what was installed and what was not. A package refused at staging (bad signature, unreadable zip, unverified under `block`, `requires-template`) is left out, and the rest is updated.
- **Waiting for workers:** `add`, `remove`, `install` and `update` stop before writing while a worker runs, since `protected-watch` would put back the settings and bridges they write. Run them again once the worker has ended.
- **Package roles:** a copy of a package role whose frontmatter you changed (other than `model` and `effort`) counts as edited. A package update keeps it and names it in the plan instead of overwriting it. `exclude` in § [Scope](/agentic-coding-template-docs/reference/configuration/#scope) also takes a package role and its `-high` variant.

Removing and settings:

```sh title="Console"
# show the file list and diffs; nothing is removed
python .act/scripts/packages.py remove <id>
# remove it; --keep leaves the folder resting
python .act/scripts/packages.py remove <id> --yes <id>
# show the questions of a package with their answers
python .act/scripts/packages.py settings <id>
# write an answer
python .act/scripts/packages.py settings <id> <key>=<value>
```

- **remove (active package):** the plan has a `uses:` list of where the project and other active packages name it (`path:line`; conversation files under `docs/ai/` skipped; settings named only). While a listed place stands, or if git could not list the files, `--yes` is refused unless `--despite-uses` is added.
- **remove (resting folder, never installed):** one run deletes the folder and its zips.
- **remove, after your yes:** `--yes <id>` gives the config rows back, drops the lock entry, unloads the package and deletes its folder.
- **settings:** shows `(not set)` where there is no answer. Example: `python .act/scripts/packages.py settings teach teach-lessons=docs` sets the answer for `teach`. The file is versioned: never put a secret into a setting.

## Related

- [Using packages](/agentic-coding-template-docs/guides/packages/): find, install, update and remove packages, also your own.
- [Package format](/agentic-coding-template-docs/reference/package-format/): the complete format of a package.
