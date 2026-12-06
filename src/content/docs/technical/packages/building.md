---
title: Building packages
description: Create a package, check it locally, use it from your own source and submit it to the general package repository.
sidebar:
  order: 1
---

This page adds how to build a package of your own and how to share it; for finding, installing and removing packages, start with [Using packages](/agentic-coding-template-docs/guides/packages/).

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

Each side holds any of `rules/`, `coding/`, `skills/`, `agents/`, `topics/`, `scripts/` and `hooks/checks/`, nothing else, and no symbolic links. `package.md` starts with a header between two `---` lines (`id`, `version` as `X.Y.Z`, `requires-template` as `>=X.Y.Z`, `tools`, `license`, `contains-code` as `yes` or `no`; optionally `stack`) followed by sections: `## Contents` (free text), and optionally `## disables`, `## settings` and `## checks`. A new unit is named `<id>-<name>`; a skill, role or topic with a template unit's name replaces it from `pre-template/` and extends it from `post-template/`. Rules and coding sets are only extended: a template rule id or a coding set with a template name in `pre-template/` is refused, so put such text in `post-template/`. The complete format is on the [package format](/agentic-coding-template-docs/reference/package-format/) reference page, which also gives the contract and limits of check modules and `install.py`; the example package in the repository, `packages/example/`, is a small start, and [Creating a package](https://github.com/wrufeger/act-packages/blob/main/docs/creating-a-package.md) in the repository links back to this guide.

### Checking it locally

1. `python .act/scripts/packages.py plan <folder>` reads the folder, checks it against the format and prints what installing it would do. It writes nothing and runs no package code. A refused package prints every reason, not only the first, and exits 1.
2. Try the install in a throwaway project on the template, not in your real one. A folder has no signature, so it counts as `unverified`: set `packages-unverified` to `scan` or `allow` in the throwaway project (the default `block` refuses it). Run `add <folder>`, read the plan and the diff, then `add <folder> --yes <code>`, look at what changed, and finally `remove <id>` and `remove <id> --yes <id>`. The project is then byte for byte as it was before.

### Using it from your own source

You do not need the general repository to use a package. Put the zip, its signature and an `index.json` in a local folder or on an `https://` address:

```json
{"packages": {"<id>": {"version": "X.Y.Z", "zip": "<file name>", "sig": "<file name>"}}}
```

File names are plain names without a path. In the zip, `package.md` is at the root or in exactly one top folder. Sign the zip with `ssh-keygen -Y sign -f <private key> -n act-package <zip>` (the signature is written as `<zip>.sig`), and add the public key as one line to `docs/ai/local/package-signers`:

```
act-packages namespaces="act-package" <key type> <key>
```

Then name the place with `/act-config packages-sources <value>` (it replaces the whole comma list, so keep the default source in it if you still want it), and `fetch <id>` finds the package and reports it as `verified`. Never add a key to `.act/package-signers`; that file belongs to the template. Keep the private key out of the project.

## Submitting it to the general repository

The repository [act-packages](https://github.com/wrufeger/act-packages) is open to everyone by pull request:

1. Fork the repository, create a branch and add your package as `packages/<id>/`.
2. Raise `version` for every change that should reach projects. Before the pull request, run `python tools/build.py --template <template checkout>` in your checkout of the package repository: it checks every package with that template's `packages.py plan` and stops with the reasons on a refusal.
3. The maintainer merges after a review. A package with code (`contains-code: yes`) brings its own tests and gets a second, deeper review. Scripts in a package count as reviewed by the pull request.
4. The maintainer signs and publishes the package at the next release; authors do not sign. Until then, install from the folder, or sign it yourself with your own key as described above.

An id belongs to the first pull request that uses it. A package that has lost its author may be marked `RED` or left out of a release, with the reason given; only the maintainer marks a package `RED`.

## Related

- [Using packages](/agentic-coding-template-docs/guides/packages/): find, install, update and remove packages.
- [Package format](/agentic-coding-template-docs/reference/package-format/): the complete format of a package.
