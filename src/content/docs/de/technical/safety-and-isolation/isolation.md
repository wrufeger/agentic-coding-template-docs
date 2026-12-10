---
title: Isolation im Detail
description: Wo die Prüfungen des Templates laufen, was jede davon rund um die Isolation sperrt oder meldet und wo sie enden.
sidebar:
  order: 3
sourceHash: a19bf2801cafbd79502af3b566fcbfbdb309adec229194dd8bff3803879840e9
---

Diese Seite ergänzt die Mechanik hinter [Isolation](/agentic-coding-template-docs/de/guides/isolation/): wo die Prüfungen laufen und was `secret-read`, `outside-root`, `git-metadata-guard`, der Write Scope des Workers, `template-write-guard`, `protected-watch`, `worker-git-write` und `worker-run-watch` sperren oder melden.

## Wo die Prüfungen laufen

- `secret-read`, `outside-root`, `git-metadata-guard` und der Write Scope des Workers wirken innerhalb der Sitzung, in Claude Code.
- GitHub Copilot führt dieselben Hooks und Worker-Prüfungen ebenfalls aus, schreibt aber keine Worker-Metadaten (`meta.json`): ein Worker-Aufruf lässt sich nicht wie unter Claude Code binden, und ein ungebundener wird vorsorglich abgelehnt; nur unter Windows mit `copilot` allein in `tools` wird ein schreibender Worker per Claim an seinen `Write scope:` gebunden, und ein ungebundener bekommt stattdessen einen Hinweis. Das gilt in einem Projekt mit `claude-code` in `tools` (unter Windows seit v2.7.0) und seit v2.8.0 auch, über `.github/hooks/act.json`, in einem mit `copilot` und ohne `claude-code`.
- Die anderen Werkzeuge haben keine Hooks; Gemini CLI liest die Regeln und Skills nur als Anweisungen, dort wird also nichts geprüft oder gesperrt. Siehe die [Einführung](/agentic-coding-template-docs/de/start/introduction/).

## Was die Prüfungen sperren

- `secret-read` sperrt das Lesen einer Geheimnis-Datei.
- `outside-root` sperrt ein Lesen oder Schreiben außerhalb des Projekts und seiner erlaubten Orte.
- `git-metadata-guard` sperrt ein Schreiben in Git-Hooks und Repository-Konfiguration.
- Der Write Scope sperrt ein Schreiben eines Workers außerhalb seines Auftrags (`.act-local/tmp/` steht jedem Worker offen).
- Eine Verweigerung durch eine Datenbank, einen Dienst oder ein Konto (ein Login oder eine Berechtigung, die die Arbeit braucht) ist keine Prüfung: Nach [`R-safe-access-refused`](/agentic-coding-template-docs/de/reference/rules/#r-safe-access-refused) meldet der Assistent sie sofort mit Code und Meldung und versucht es nicht erneut mit anderen Werten, Hosts oder Kodierungen.
- Eine Ablehnung endet mit „nothing of the call ran“ (nichts vom Aufruf ist gelaufen). Für einen Worker nennt sie auch den Ausweg: den Git-Schritt, oder die Datei und die Änderung, in seinem Ergebnis nennen; der Orchestrator führt ihn aus.

## Write Scope der Worker

- Ein Eintrag in `Write scope:` oder `Tests:`, der einen vorhandenen Ordner nennt, braucht `*` oder ein abschließendes `/` (`docs/` schreiben). Ein Worker-Start wird abgelehnt, wenn sein Scope-Eintrag nicht geschrieben werden kann.
- Klammern in einem Pfad sind wörtlich (`server/api/[id]/**` nennt den Ordner `[id]`). Ein Eintrag mit den Escapes `[[]` oder `[]]` trifft nichts; nennt seine einfache Form einen vorhandenen Pfad, bekommen der Worker und der Orchestrator einen Hinweis mit der wörtlichen Form, und kein Urteil ändert sich.
- `python .act/scripts/worker_scopes.py` listet die Einträge noch nicht beendeter Worker. `--free <id>` gibt einen nur frei, wenn das Transkript der Sitzung belegt, dass sein Worker beendet ist.
- Endet eine Sitzung (`SessionEnd`, nicht nach `/clear`), enden ihre Einträge mit ihr, sodass ihre Worker einen Start in der nächsten Sitzung nicht mehr blockieren ([`worker-scope-overlap`](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#worker-scope-overlap)).

## Orte und Geheimnisse

- `outside-root` und `secret-read` prüfen auch die Pfade, die die bekannten Lese-Werkzeuge des IDE-Servers nehmen.
- Ein Ort außerhalb des Projekts ist nur als Eintrag in `outside-root-allow` erlaubt. Ein absoluter Eintrag außerhalb von Projekt und Home (ein Browser- oder SDK-Ordner) ist nur lesbar, ein `file:`-Eintrag wird ignoriert ([`outside-root`](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#outside-root)).
- Eine Datei, die wie ein Geheimnis aussieht, aber gelesen werden darf, kommt in `secret-read-allow`, eine Zeile, die nur du schreibst; ein Package kann sie nicht setzen ([`secret-read-allow`](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#secret-read-allow)).
- `template-write-guard` sperrt außerdem Schreibzugriffe auf `.act-local/packages/` und das Verschieben, Umbenennen oder Löschen von `.act-local` als Ganzes. Eine einfache Kopie hinein lässt diese Prüfung durch.

## Im Nachhinein

- `protected-watch` vergleicht nach jedem Tool-Aufruf die Dateien, die `R-safe-git-metadata` schützt, mit einem Schnappschuss vom Sitzungsstart, auf welchem Weg sie sich auch geändert haben, eine Script-Datei eingeschlossen.
- Das sind Git-Hooks, die Schlüssel von `.git/config`, die Code starten, Claude-Einstellungen, Agents, Skills, Befehle und Regeln (des Projekts), Copilot-Rollen- und Instruktionsdateien unter `.github/`, `.mcp.json`, `.envrc`, Dev Container und Editor-Tasks.
- Eine Änderung eines Workers wird zurückgesetzt und unter `.act-local/protected-watch/kept/` aufbewahrt; eine des Orchestrators wird nur gemeldet. Es verhindert nichts, da es nach dem Aufruf meldet ([Prüfungen](/agentic-coding-template-docs/de/reference/configuration/#checks)).
- `worker-run-watch` (Standard `warn`, `off` überspringt es) meldet nach einem Script, einem Programm oder Inline-Code (`python -c`, `node -e`, ein Programm von der Standardeingabe), den ein Worker gestartet hat, wenn es einen Commit gemacht, eine Ref verschoben oder außerhalb des `Write scope:` aller laufenden Worker geschrieben hat.
- Es lehnt nichts ab und macht nichts rückgängig, und der Worker nennt eine solche Änderung in seinem Ergebnis.
- Beide stehen auch auf der Prüfungen-Seite unter [protected-watch](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#protected-watch) und [worker-run-watch](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#worker-run-watch).

## Git der Worker

- `worker-git-write` lehnt Git-Befehle eines Workers ab, die Baum, Verlauf, Refs oder Konfiguration ändern: `commit`, `reset`, `update-ref`, ein schreibendes `symbolic-ref`, Änderungen an Tags, schreibende `config`-Aufrufe und Ähnliches.
- Es lehnt außerdem die schreibenden Formen von `gc`, `notes`, `remote`, `reflog`, `worktree`, `submodule` und `lfs` ab, die Objekt- und Pack-Befehle (`receive-pack`, `index-pack`, `unpack-objects`) und alles, was mit einem Remote arbeitet (`fetch`, `clone`). Die vollständige Liste steht unter [Prüfungen](/agentic-coding-template-docs/de/reference/configuration/#checks).
- Die Git-Prüfungen sehen Git auch hinter `wsl`, `$(…)` und in PowerShell-Formen (`. git reset`, `cmd /c git`).
- Die Git-Probe eines Workers läuft nur in einem eigenen Repository unter dem Wegwerf-Ordner.

## Sonderfälle

- **Was der Befehl zeigt:** Die Prüfungen sperren nur, was der Befehl zeigt. Inline-Code, dessen Schreibziel sein Text nicht zeigt, kommt durch, ein gezeigter `.act/`-Pfad wird weiterhin gesperrt, und ein Lesen eines nicht vorhandenen Pfads passiert `outside-root`.
- **Keine Sandbox:** Die Prüfungen sind Leitplanken gegen Versehen; keine ersetzt die Isolation einer Stufe. Ihre Grenzen stehen in [Die Prüfungen im Detail](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#ignore-dateien-und-was-die-prüfungen-nicht-sind) und in den Regeln, zu denen sie gehören.
