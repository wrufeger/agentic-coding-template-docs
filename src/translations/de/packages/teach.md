<!-- German catalog for the package "teach". One section per entry: the id is the heading, the
source hash ties the text to its English source. Edit the German text by hand; remove the todo marker when done.
Never translate commands, keys, ids or code. Maintained by scripts/gen-packages.mjs --skeleton and
scripts/check-translations.mjs; see README "Editing the site". -->

## title
<!-- source: 182b74c1eccb35a9 -->
teach — Lektionen und Slides

## summary
<!-- source: 0a6013c1faf70c93 -->
Die beiden Teaching-Skills, die das Template früher selbst mitbrachte: `act-teach` (kurze Markdown-Lektionen mit Übungen und einem Lernstand, möglichst am eigenen Code des Projekts) und `act-slides` (ein Foliensatz über das Projekt als versioniertes Markdown, exportiert nach HTML oder PDF).

## contents
<!-- source: 90986aeddd9a492b -->
Die beiden Teaching-Skills, die das Template früher selbst mitbrachte: `act-teach` (kurze Markdown-Lektionen mit Übungen
und einem Lernstand, möglichst am eigenen Code des Projekts) und `act-slides` (ein Foliensatz über das Projekt als
versioniertes Markdown, exportiert nach HTML oder PDF). Die Skills behalten ihre Namen. Ein Template, das sie noch
hat, bekommt diese Kopien statt seiner eigenen; eines, das sie nicht mehr hat, bekommt sie dazu. Das Package bringt
außerdem die Einstellung `teach-lessons` mit und erweitert den Template-Skill `act-audit-docs` um die Prüfung der
versionierten Lektionen. Das Package enthält keinen Code.

## settings:teach-lessons
<!-- source: aa6f2e4179a622ca -->
Wo hält act-teach seine Lektionen: local (Standard, unter .act-local/learn/<topic>/ in language-chat, nicht versioniert) oder docs (unter docs/learn/<topic>/ in language-docs, versioniert und von act-audit-docs geprüft; der Lernstand bleibt lokal)?
