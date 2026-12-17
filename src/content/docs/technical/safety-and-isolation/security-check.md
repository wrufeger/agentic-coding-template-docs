---
title: The security check in detail
description: Which patterns the scan reports, how the dependency lookup runs, the deep check, and the special cases of the security check.
sidebar:
  order: 2
---

This page adds the mechanics behind [The security check](/agentic-coding-template-docs/guides/security-check/): the dangerous patterns and how the scan reads SQL, the dependency lookup, the deep check and the special cases.

## Dangerous patterns

On `git commit`, the added lines are scanned for constructs such as `eval`/`exec`, `shell=True`, `pickle.loads`, `yaml.load` without a safe loader, `v-html`, `innerHTML =` and SQL built by string concatenation.

- Only coding rule sets you have switched on in `docs/project/coding_rules.md` are scanned for.
- The scan loads these rule sets only for a commit. A broken `rules.py` or a `coding_rules.md` in cp1252 no longer blocks every shell command with `git` in it; a commit still blocks with the crash message.

### SQL

The SQL checks need a statement structure (`SELECT ... FROM`, `INSERT INTO`, `UPDATE ... SET`, `DELETE ... FROM`), so the word "update" or "select" in prose or a URL does not hold a commit.

- **Tagged template literals:** a query builder's literal where every `${…}` is a bound parameter is not reported. Examples are ``sql`select … where code = ${code}` `` in Kysely, Drizzle or postgres.js, ``Prisma.sql`…` ``, ``$queryRaw`…` `` and ``$executeRaw`…` ``.
- **Still reported:** a line with a raw helper (`sql.raw`, `sql.unsafe`, `Prisma.raw`, `$queryRawUnsafe` and similar), an untagged template literal, or real `+` concatenation.
- **PHP:** with the `sql` rule set on, in PHP files (`.php`, `.php3` to `.php8`, `.pht`, `.phtml`, `.inc`, `.module`) `sql-php-concat` (concatenation) and `sql-php-interpolation` (a variable inside the string, also `${name}`) report the same.
- **Format calls:** `sql-format` reports SQL built with `"..." % x` or `"...".format(...)`. A `LIKE '%…%'` operand or a date format such as `strftime('%Y', d)` is not read as the `%` operator.
- **Fixed strings:** a fixed `DELETE … FROM` or `INSERT INTO` string counts as concatenation only when its line carries a quote and `+`.
- **Messages:** a plain `raise`, `print`, logger or `warnings.warn` line (Python) or `echo`, `error_log`, `throw new` or logger line (PHP) that holds only string literals and simple operands is not read as SQL built from values, even if its message contains `select ... from`.

### Holds and exemptions

- A hit stops the commit once per file and pattern, with its location; committing again lets it through.
- A line carrying `act:allow-danger` is exempt.
- Documentation (`.md`, `.txt`, `.rst`) and everything under `.act/` are never scanned.

## Dependency gaps

A live lookup of known vulnerabilities in your dependencies. It uses `osv-scanner` if installed, otherwise `npm audit`, `pnpm audit`, `composer audit` or `pip-audit` for the matching ecosystem. Lock files and requirement files it reads include `package-lock.json`, `pnpm-lock.yaml` (pnpm 9 or newer), `composer.lock`, `requirements.txt`, `go.mod` and `Cargo.lock`.

### When it runs

- **On commit:** for exactly the lock files that commit touches. The scan runs in the background; if it has not finished, the commit is denied once with "dependency scan running", and the retry reads the result, which is cached for the day.
- **If a scan never finishes:** the commit starts one fresh scan; if that one dies too, the commit is refused instead of passing as "not checked". To drop only this scan, set `security-check: local`.
- **After `git merge`, `git pull` or `git cherry-pick`:** the lock files the command brought in are checked right after it. Nothing is held up; a finding becomes one todo for you instead of an inbox report, and the todo is extended while it is open or answered.
- **At session start:** once a day over every lock file in the project, except those in folders git ignores and in nested checkouts. The note is grouped per lock file and states the age of the scan; a result is dropped once a scanned lock file has changed or disappeared.

### What holds a commit

- An unaccepted finding of severity high or critical holds the commit, naming package, version, advisory id, severity and fixed version.
- With `osv-scanner` the fixed version shown is the smallest fix newer than the installed one.
- A finding that has none is marked "likely range artifact" (the advisory names an open range for an older release line). `npm audit`, `pnpm audit`, `composer audit` or `pip-audit` is then run as a cross-check whose result the mark states.
- The same text appears in `python .act/scripts/security_scan.py --deps`.
- A lower or unknown severity only notes. `pip-audit` reports no severity, so its findings only note.

### Accepting a finding

Add a line `- <advisory-id>: <reason>` to `docs/ai/local/security-accepted.md`, one per line; `#` comments and blank lines are ignored. The id is the one the scanning tool reports (`npm audit` uses numbers, `osv-scanner` and `pnpm audit` use GHSA ids). After a change of package manager the entries need new ids; `act-deps` points this out.

## The deep check

`python .act/scripts/security_deep.py [--since <ref> | --all]` runs Semgrep with open rule sets over the files changed since the latest tag, or the whole tree with `--all`.

- It runs only on request and before a release (`act-release`), never on every commit.
- With a level other than `full` it prints one line and does nothing unless you pass `--force`.
- The release skill adds a security pass by the `reviewer` role.
- The verdict follows severity. `BLOCK` only for an error on a path ordinary work reaches, a missing part of the assignment, a security hole a model can produce without intent, or a weakened check whose reason the author does not name. A constructed edge case is filed as a backlog case instead.

## secret-scan

`secret-scan` is separate from the security level: a regular `block`/`warn`/`off` check, described with its list file in [The checks in detail](/agentic-coding-template-docs/technical/safety-and-isolation/checks/#secret-scan). Beyond what is described there, it also catches:

- a credential in a URL query string,
- a single-quoted key (`{'token': '...'}`),
- a PHP array entry (`'token' => '...'`),
- a literal fallback after an environment lookup (`os.environ.get("API_TOKEN", "...")`, `process.env.API_TOKEN || "..."`),
- a credential pair inside a quoted value.

A rule ID such as `R-safe-no-secret-cli` next to a hex value in `.act-lock.json` no longer reads as a credential; a known token shape on that line is still caught.

About the list `docs/ai/local/secret-accepted.md`:

- `<path>` is relative to the project root, with `/`.
- An oversized list accepts nothing.
- An entry naming the list itself is ignored.

## Special cases

- **A linked scan cache holds the commit:** while `.act-local` or its scan cache folder is a link or junction, no scan result can be recorded through it, so a commit that touches a lock file is held instead of let through unchecked. The message names the link; make it a real folder, or set `security-check: off`.
- **Adopted projects:** a finding that the adoption baseline of `act-adopt` booked passes without the first hold, so the first commit is not held for patterns that were there before. `adopt_baseline.py` scans the existing code once and books the findings in the backlog. Secrets keep holding.
- **A booking does not expire:** only the exact file and rule pair counts, but a new hit of that rule in that file also passes until its key is removed from `.act-local/danger-scan-hints/baseline.json`.
- **Tool or network failure:** a missing tool is noted once per machine with its install command. A network or tool failure is noted every time and the commit goes through, so a machine without network can still commit. `security_scan.py --deps` then prints "scan incomplete" instead of "no known vulnerability found".
- **Unreadable report:** a tool that exits with its findings code but leaves no readable report (for `pip-audit`, whose own fatal errors also exit 1, only a non-empty one) holds the commit, since nobody can tell what was found. `security_scan.py --deps` exits 1 with an `UNREAD FINDINGS` line, and the session-start note and the todo after a merge show it too.
- **A scan that dies twice** also holds the commit, see "If a scan never finishes" above.
