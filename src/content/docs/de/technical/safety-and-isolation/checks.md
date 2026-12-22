---
title: Die Prüfungen im Detail
description: Wie sich die Prüfungen verhalten, was die aufwendigeren einzeln tun, Ignore-Dateien und warum die Prüfungen keine Sandbox sind.
sidebar:
  order: 1
sourceHash: 4b5fc0f99ebe6c13650704ff9725add80891b69b9e372409221caee3ad558166
---

Diese Seite ergänzt die Mechanik hinter den Prüfungen aus [So funktioniert die Konfiguration](/agentic-coding-template-docs/de/concepts/configuration/#prüfungen-block-warn-off): Zeitgrenzen, die aufwendigeren Prüfungen einzeln und was die Prüfungen nicht sind. Die ganze Tabelle der Prüfungen mit ihren Standards steht in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#checks).

## Wie sich eine Prüfung verhält

- Jede Zeile der Checks-Tabelle benennt einen Wächter, der vor der Aktion läuft, die er beschreibt, zum Beispiel ein Commit, ein Schreibzugriff unter `.act/` oder ein Worker, der seinen Write Scope verlässt.
- Eine Prüfung, die „never refuses“ ist, behandelt `block` wie `warn`.
- `security-check` ist anders: Sie nimmt `off`, `local`, `deps` oder `full`, siehe [Sicherheitsprüfung](/agentic-coding-template-docs/de/guides/security-check/).
- Eine abgelaufene Zeitgrenze oder ein Absturz ist nie ein Durchlass. Eine Prüfung, die verweigern kann, verweigert den Aufruf, wenn ihr die Zeit ausgeht oder sie abstürzt (in `warn` vermerkt sie es), und nennt die Zeile, die sie abschaltet (`<row>: off`); führe den Befehl erneut aus.
- Eine Prüfung, die nie verweigert, sagt „incomplete“, statt zu schweigen.

## Geheimnisse

### secret-scan

- `secret-scan` hält einen Commit an, dessen gestagter Diff ein Schlüssel- oder Token-Muster enthält.
- Solange ein Merge-Konflikt noch nicht gestagt ist, wird die aufgelöste Datei mit `HEAD` verglichen; eine Datei, die `HEAD` nicht hat, wird ganz gelesen. Die Commit-Prüfung von `security-check` liest eine solche Datei genauso.
- Eine Zeile mit einem `act:allow-secret`-Kommentar ist ausgenommen.
- Für eine Datei, die keine Kommentare enthalten kann (JSON), trägst du die Zeile in `docs/ai/local/secret-accepted.md` als `- <path> <hash>: <reason>` ein. Die Haltemeldung gibt den fertigen Eintrag aus: Pfad und einen Zeilen-Hash, nie den Wert.
- Eine geänderte Zeile, dieselbe Zeile in einer anderen Datei oder eine fehlende oder unlesbare Liste wird wieder angehalten.
- Das Ziel einer Umleitung nach `git add` oder `git commit` (`git add a 2> b`, `2>/dev/null`) wird nicht als Pfadangabe gelesen.
- Die Nachrichtendatei eines Commits wird wie eine neue Datei geprüft: `git commit -F <file>`, `--file=<file>` und die Datei, die eine `<`-Umleitung an `git commit -F -` gibt. Ein `-F` in einem Bündel von Kurzoptionen (`-aF <file>`) zählt ebenso, und ein Accept-Eintrag passt auf eine Nachrichtendatei im Repository über ihren Pfad ab dem Repository-Root.
- Ein Commit, dessen Ordner oder Nachrichtendatei auf einem anderen Rechner liegt (ein UNC-Netzwerkpfad), wird mit einer eigenen Meldung verweigert, weil das Lesen den Hook aufhalten könnte. Committe aus einem lokalen Ordner.
- Die Override-Hashes, die `doctor --accept` in `.act-lock.json` im Projekt-Root schreibt, werden nicht angehalten. Jeder hat eine Regel-ID als Schlüssel, genau 64 Hex-Ziffern in Kleinbuchstaben als Wert und sonst nichts in der Zeile.

### secret-read-allow

`secret-read-allow` (standardmäßig `none`) listet Dateien, die `secret-read` durchlassen darf, obwohl sie wie Geheimnisse aussehen: relativ zum Projekt-Root, mit `~` beginnend oder absolut, mit einem `*` nur im letzten Teil des Pfads. Jede andere Geheimnis-Datei bleibt verweigert. Nur du schreibst diese Zeile; ein Package kann sie nicht setzen.

## Beobachten, was sich geändert hat

### protected-watch

- `protected-watch` (standardmäßig `block`; `warn` oder `off`) beobachtet die Dateien, die [`R-safe-git-metadata`](/agentic-coding-template-docs/de/reference/rules/#r-safe-git-metadata) schützt: Git-Hooks und die Config-Schlüssel, die Code starten, Claude-Einstellungen, Agents, Skills, Befehle und Regeln (`.claude/rules/` des Projekts), Copilot-Rollen- und Instruktionsdateien unter `.github/agents/` und `.github/instructions/`, `.mcp.json`, `.envrc`, `.devcontainer/**`, `.vscode/tasks.json`.
- Nach jedem Tool-Aufruf vergleicht sie diese mit einem Schnappschuss vom Sitzungsstart. So sieht sie auch eine Änderung durch eine Skriptdatei oder Inline-Code, die die statische Prüfung `git-metadata-guard` nicht lesen kann.
- Bei `block` wird eine Änderung aus dem Aufruf eines Workers sofort zurückgesetzt, und die geänderte Fassung bleibt unter `.act-local/protected-watch/kept/` erhalten. Eine Änderung des Orchestrators wird nur gemeldet, mit dem Befehl, der die vorherige Fassung zurückholt.
- Bei `warn` wird jede Änderung nur gemeldet. Die „immer erlauben“-Einträge von Claude Code in `settings.local.json` bleiben unangetastet und werden nur gemeldet.
- Sie meldet nach dem Aufruf und verhindert nichts.

### git-metadata-guard

- `git-metadata-guard` verweigert vor der Ausführung ein Schreiben in Git-Hooks und Repository-Konfiguration ([`R-safe-git-metadata`](/agentic-coding-template-docs/de/reference/rules/#r-safe-git-metadata)).
- Ein Worker schreibt außerdem nie Claude-Einstellungen, Agents, Skills, Befehle oder Regeln unter `.claude/` (Projekt oder Home) und nie Dateien unter `.github/agents/` und `.github/instructions/`; die Prüfung verweigert das wie Git-Hooks, auch die pfadgebundenen `act-*.md`-Regeldateien.
- Ein Pfad aus einer Ersetzung oder einer Variablen wird nach den geschützten Namen beurteilt, die in ihm stehen, auch mit doppelten Trennern oder `./` dazwischen (`$(echo .claude/./rules)/a.md`). Ein 8.3-Kurzname (`CLAUDE~1`) zählt als der Name, für den er steht.
- Ein Glob aus drei oder mehr Segmenten wird nach den geschützten Namen beurteilt, auf die seine Segmente passen; ein Segment, das auf keinen passt, bleibt wie geschrieben. Ein Glob, der einen geschützten Ort erreichen kann, aber zu viele Möglichkeiten hat oder nicht rechtzeitig geprüft ist, wird verweigert.
- Ein Lesen einer geschützten Datei geht durch (`Select-String`, `Get-Content`, `cat`, `grep` und Ähnliches), auch hinter `$var =` oder in einem Script-Block. Die Verweigerung eines Schreibens nennt `git config --get` zum Lesen eines Schlüssels.
- Der Inhalt eines quotierten Heredocs, den ein Bash-Aufruf nur speichert (`cat > note.md <<'EOF'`, `tee`, `git commit -F -`), ohne etwas nach dem Endwort, wird nicht als Git-Aufrufe gelesen, auch wenn eine Zeile davon wie ein Git-Config-Schlüssel aussieht.

### model-switch

- `model-switch` (standardmäßig `warn`, `off` überspringt sie; sie verweigert nie) sagt dir, wenn ein Worker oder die Sitzung selbst auf einem anderen Modell weiterläuft. Das passiert typischerweise, nachdem der Sicherheitsfilter eine Anfrage abgelehnt hat, was Claude Code in einem Sub-Agent nicht ankündigt.
- Bei `SubagentStop` und `Stop` wird der Orchestrator mit seinem nächsten Tool-Aufruf informiert, mit Rolle und Modellen, und sagt es dir im Chat.
- Der Hook selbst zeigt dir nichts, weil Claude Code die Meldung dieser Ereignisse aufzeichnet, ohne sie anzuzeigen.

### worker-run-watch

- `worker-run-watch` (standardmäßig `warn`, `off` überspringt sie; sie verweigert nie) meldet, wenn ein Skript, ein Programm, Python- oder Node-Inline-Code (`-c`, `-e`) oder ein Programm von der Standardeingabe, das ein Worker gestartet hat, committet, eine Ref bewegt oder eine Datei außerhalb des `Write scope:` jedes laufenden Workers geschrieben hat.
- Der Worker wird informiert, ebenso der Orchestrator, mit der ID des Workers und bei einem neuen Commit mit dem Weg zurück ([`R-role-worker`](/agentic-coding-template-docs/de/reference/rules/#r-role-worker)).
- Die verwandte Prüfung `worker-git-write` verweigert einem Worker außerdem `git update-ref` und ein schreibendes `git symbolic-ref`, `git tag` oder `git config`.
- Ein unsicherer Befund wird nur im Vorfallsprotokoll gezählt (als `uncertain findings`); er bleibt dort und wird nicht als Feedback weitergegeben. Ein sicherer Befund wird wie oben gemeldet.

### Vorfallsprotokoll

- In `.act-local/incidents.jsonl` stehen nur echte Fehler: ein Zurücksetzen durch `protected-watch` oder dessen Scheitern, eine abgestürzte oder langsame Prüfung, ein `warn`, das einen Aufruf auf eine Geheimnisdatei durchließ, eine Eskalation und ein Modellwechsel. Es hält Zeit, Art, Quelle, Rolle und eine kurze Meldung, nie einen Befehl oder Pfad. Eine Sperre wird nicht protokolliert, sondern gezählt.
- Der nächste Sitzungsstart gibt die neuen Zeilen als Feedback weiter, nicht als Inbox-Bericht: gleiche Zeilen werden ein Eintrag der Art `incident` im Postausgang, nur wenn die Datenschutzprüfung sie durchlässt. Mit `feedback: local` wird jeder stattdessen ein Backlog-Eintrag; mit `feedback: off` wird nichts übergeben.
- Ein Name, den ein Projekt selbst gewählt hat (das Prüfmodul eines Packages, eine eigene Rolle oder ein eigenes Tier), geht als `other` hinaus. Ein gescheitertes Zurücksetzen (`restore-failed`) legt außerdem einmal ein Todo für dich an, in jedem Modus.
- Übergebene Zeilen bleiben 30 Tage. `ACT_INCIDENT_LOG=off` in der Umgebung schreibt und übergibt für einen Lauf nichts.

### Hook-Zeitgrenze

- Jeder Bash-Hook-Befehl hat eine Zeitgrenze, damit ein hängendes Python keine Sitzung mehr sperrt. Er startet Python einmal, mit `.act/hooks/start.py`, und hat dafür 9 Sekunden (14 beim Sitzungsstart), in einer anderen Shell als bash eine Sekunde weniger.
- Die Grenze wirkt nur dort, wo es `/usr/bin/timeout` gibt und die Shell die Uhr lesen kann (bash 5 oder eine andere Shell mit `date`); sonst hat der Befehl keine Grenze. Sie gilt nur für Hook-Befehle, nicht für andere Script-Aufrufe.
- Die Hook-Befehle laufen in jeder POSIX-Shell. Claude Code startet sie unter Linux und macOS mit `sh`, und auf Debian und Ubuntu ist das dash. Ein Fehler der Shell beim Ausführen eines Hook-Befehls sperrt nie eine Sitzung. In Version 2.9.1 war das anders; siehe [der Weg aus der Sperre](/agentic-coding-template-docs/de/getting-started/update/#sitzung-gesperrt-nach-dem-update-auf-291).
- GitHub Copilot unter Windows führt eine PowerShell-Fassung der Befehle aus. Auch sie startet Python einmal, hat aber keine eigene Zeitgrenze: Copilot lässt einen Aufruf durch, wenn seine eigene Grenze abläuft.
- Gestartet wird der erste Interpreter, den die Shell findet: unter Windows `py -3`, dann `python3`, dann `python`; sonst `python3`, `python`, `py -3`. Einer, der nicht startet (älter als Python 3.9, nicht ausführbar), wird zugunsten des nächsten übersprungen.
- Eine Suchprobe von höchstens 3 Sekunden je Kandidat läuft vor dem Start nur beim Store-Platzhalter unter `WindowsApps`, in einer bash vor Version 4 und zehn Minuten lang nach einem Hänger oder einem Start, der aus einem anderen Grund als einem zu alten Python scheiterte.
- Läuft die Zeit ab, geht der Aufruf mit einer einfachen Meldung an dich durch, statt die Sitzung zu blockieren. Dieser Schritt wurde dann nicht geprüft; deshalb wird das Ereignis festgehalten und gemeldet.
- Das Ereignis steht in `.act-local/hook-timeouts.jsonl` (Zeit, Hook-Ereignis, Stufe, Interpreter; nie ein Befehl oder Pfad). Der nächste Sitzungsstart oder Prompt nennt es einmal in einer `[act] hook-timeout:`-Zeile und trägt es als Art `hook-timeout` ins Vorfallsprotokoll ein; von dort geht es wie jeder andere Vorfall als Feedback hinaus. Der Assistent sagt es dir in einfachen Worten und startet `act-bug`.
- Eine Art von Aufruf wird verweigert statt durchgelassen (Windows): Er nennt einen Pfad auf einem anderen Rechner (`//host/share`, `\\host\share`, `file://host/share`), und eine Prüfung wartet noch auf diesen Pfad, wenn die Zeit des Hooks abläuft. Die Verweigerung nennt die Prüfung und den Pfad.
- Die eigenen Namen dieses Rechners zählen dabei nicht, und ein erst zur Laufzeit zusammengesetzter Pfad wird nicht erkannt.
- Ein Python, das lief, nachdem ein anderes hing oder scheiterte, wird zehn Minuten lang zuerst versucht. Kurz vor der Grenze schreibt `dispatch.py` die Stacks aller seiner Threads nach `.act-local/hook-stacks.log`; die Datei bleibt auf deinem Rechner.

### worker-scope-overlap

- `worker-scope-overlap` verweigert einen Worker-Start, dessen `Write scope:` oder `Tests:` sich mit dem eines noch laufenden Workers überschneidet. Jeder Start wird in einem Register unter `.act-local/worker-scopes/` festgehalten, und der Eintrag wird frei, wenn der Worker endet.
- `SessionEnd` mit einem anderen Grund als `clear` beendet die Einträge dieser Sitzung, sodass ihre Worker einen Start in einer neuen Sitzung nicht mehr vor der 15-Minuten-Regel blockieren. `/clear` beendet nichts.
- Ein Start mit weder einer Zeile `Write scope:` noch `Tests:` zählt als `Write scope: none` für `web-fetch`, `claude-code-guide` und einen einfachen Projekt-Agenten, der nur lesende Tools nennt. Bei jedem Zweifel bleibt das Urteil „alles“.
- Berührt ein eigener Schreibzugriff oder Testlauf des Orchestrators den `Tests:`-Baum eines laufenden Workers, bekommt er nur einen Hinweis, nie eine Verweigerung. `python .act/scripts/worker_scopes.py` listet die Einträge; `--free <id>` gibt einen frei, dessen Worker nachweislich beendet ist.
- Die Schwesterprüfung `worker-git-write` verweigert außerdem das `git update-ref` eines Workers und ein schreibendes `git symbolic-ref`, `git tag` oder `git config`.

## Orte

### outside-root

- `outside-root` hält Lese- und Schreibzugriffe im Projekt-Root und seinen erlaubten Orten, für den Assistenten und seine Worker gleichermaßen. In neuen Projekten startet sie auf `block`; ein Projekt ohne die Zeile fährt sie als `warn`.
- Ausnahmen kommen in `outside-root-allow`: Pfade relativ zum Projekt-Root, mit `~` beginnend oder absolut, jeweils wahlweise gefolgt von ` (read)`.
- Ein absoluter Eintrag außerhalb des Projekts und deines Home-Ordners, etwa der Programmordner eines Browsers (`D:/Program Files/Browser`), ist wie ` (read)` nur lesbar.
  - Der Assistent darf darunter lesen und Programme starten, und die Schreibzugriffe, die die Prüfung erkennt, werden verweigert. Ein absoluter Eintrag mit Glob-Zeichen außerhalb des Projekts und deines Home-Ordners bleibt beschreibbar, solange kein ` (read)` folgt.
- Ein `file:`-Eintrag wird ignoriert, und eine `file:`-URL in einem Befehl wird als der Pfad gelesen, den sie nennt.
- Die Prüfung liest das Script von `sed -ne` oder `--expression=`, ein Muster-Literal in `python -c` oder `node -e` oder ein Musterwort in einem unquotierten Heredoc nicht als Pfad; `//host/share`-Literale und Datei-APIs bleiben geprüft.
  - Eine Script-Datei bleibt ein Pfad: `sed -f<file>` oder `--file=<file>`. Nach einem Script direkt am `-e` (`sed -ep`, `-nep`) ist das nächste Wort wieder eine Datei.
  - Den Inhalt eines Heredocs, den `eval "$(cat <<EOF …)"` oder `source <(…)` ausführt, liest die Prüfung als Befehle; mehr als 500 solche Zeilen werden verweigert.
  - `eval` oder `source` neben einem `/` (`docs/eval/x.md`) ist ein Pfadsegment und lässt den Inhalt eines Heredocs nicht als ausgeführt gelten.
  - Die Wörter einer literalen `for`-Schleife sind keine Pfade, wenn ihre Variable nur direkt hinter einem ausgeschriebenen `<scheme>://<host>` oder `<scheme>://<host>/<path>` (http, https, ftp, ftps, ws, wss) steht und die Schleife keinen Heredoc, keine Befehlsersetzung, kein `eval` und keine verschachtelte Schleife enthält. Trifft eine Verweigerung eine Schleife, deren Variable nur in URL-Wörtern steht (hinter einer ausgeschriebenen Adresse oder hinter einer Variablen, der derselbe Befehl einen `<scheme>://`-Wert zuweist), nennt die Meldung den Ausweg: ganze URLs als Schleifenwörter schreiben oder die Adresse vor der Variablen ausschreiben.
  - `rg --pre <program>` zählt als Start dieses Programms.
- Ein Wort, das mit einer Umgebungsvariablen beginnt, wird nach ihrem Wert in der Form der jeweiligen Shell beurteilt: Bash `$NAME`, PowerShell `$env:NAME`, `%NAME%` in `cmd /c`. Ein PowerShell-`$path` geht durch.
- Die Regel ist [`R-safe-outside-root`](/agentic-coding-template-docs/de/reference/rules/#r-safe-outside-root).

### throwaway-place

`throwaway-place` (standardmäßig `warn`, `off` schaltet sie stumm; sie verweigert nie) vermerkt in der Hauptsitzung einen Befehl oder Dateischreibzugriff, der Wegwerf-Ausgaben ins temporäre Systemverzeichnis oder direkt unter `.act-local/` legt. Sie nennt stattdessen `.act-local/tmp/<task-id>-<slug>/` oder `.act-local/tmp/<YYYYMMDD>-<slug>/` ([`R-work-throwaway`](/agentic-coding-template-docs/de/reference/rules/#r-work-throwaway)). Eine Datei, die ein Worker direkt oben in `.act-local/tmp/` schreibt, bekommt denselben Hinweis; ein Unterordner dort bleibt für einen Worker still.

### act-local-tidy

- `act-local-tidy` hält `.act-local/` klein. Beim Sitzungsstart, höchstens einmal am Tag und in einem Hintergrundprozess, entfernt sie:
  - `tmp/`-Einträge und unbekannte Einträge direkt unter `.act-local/` (keine, die ein Template-Skript anlegt), die älter als 7 Tage sind und deren Name nicht mit der ID einer offenen Aufgabe beginnt,
  - alle bis auf die neuesten 5 Sicherungen von `update`,
  - kompilierte Modul-Dateien unter `.act-local/pyc/`, die zu einer anderen Python-Version als der laufenden gehören und älter als 7 Tage sind.
- Ein unbekannter Eintrag bleibt unabhängig vom Alter, wenn er eine Env-Datei ist (`.env`, `.env.<x>`, `<x>.env`) oder eine enthält oder wenn ein Dokument im Projektstamm oder unter `docs/` `.act-local/<name>` nennt. Dokumente in `docs/ai/work/` und `docs/ai/inbox/` zählen nicht.
- Der nächste Sitzungsstart meldet Anzahl, Größe und Arten. Er nennt die ersten fünf unbekannten Einträge und die Einträge, die sich nicht entfernen ließen.
- Der erste Lauf in einem Projekt meldet nur, was er entfernen würde; das Entfernen beginnt an einem späteren Tag, nachdem ein Sitzungsstart diese Meldung gezeigt hat.
- `warn` meldet nur, `off` überspringt sie. `act-local-keep` listet Muster relativ zu `.act-local/` (zum Beispiel `exports, tmp/long-*`), die nie entfernt werden, oder `none`.
- `python .act/scripts/act_local_tidy.py` zeigt den Plan, ohne etwas zu entfernen. Die Regel dahinter ist [`R-work-throwaway`](/agentic-coding-template-docs/de/reference/rules/#r-work-throwaway).

## Commits und Git

- **`cd-git`** (standardmäßig `block`; `warn` oder `off`; läuft nur, wenn `tools` `claude-code` enthält) verweigert einen Bash-Aufruf, der `cd` oder `pushd` mit `git` verkettet, weil Claude Code dich für diese Kombination jedes Mal um Freigabe bittet. Sie nennt stattdessen `git -C <folder> <command>` in einem eigenen Aufruf. `warn` nennt den Weg und lässt den Aufruf durch.
  - Im Modus `block` unter Claude Code wird ein Aufruf, der genau `cd <folder> && git <arguments>` lautet, nicht verweigert. Er läuft als `git -C <folder> <arguments>`, sobald alle anderen Prüfungen diese Form durchlassen, und das Modell erfährt es in einer Zeile. Jede andere Kette wird verweigert wie bisher.
- **`inline-substitution`** (standardmäßig `block`; `warn` nennt den Weg und lässt den Aufruf durch, `off` überspringt sie) verweigert einen Bash-Aufruf, dessen `python -c`- oder `node -e`-Code außerhalb einfacher Anführungszeichen einen Backtick oder `$(` enthält, weil die Shell ihn vor dem Programmstart ausführt. Sie gilt für die Hauptsitzung und für Worker und nennt den Ausweg: den Code in eine Datei schreiben und ihren Pfad übergeben.
  - `\$(`, `$((1+2))`, `$name` und alles in einfachen Anführungszeichen gehen durch; PowerShell wird nicht angesehen.
- **`commit-hashes`** (standardmäßig `warn`, `off` überspringt sie; sie verweigert nie) vermerkt einen Commit-Hash in Backticks, den kein Repository kennt, in einer Commit-Nachricht oder in einer Zeile, die einer gestagten Journal-Datei hinzugefügt wurde. Ein in `.act-lock.json` verzeichneter Template-Commit gilt als bekannt, sodass die Änderung des Basis-Commits, die ein Update ins Journal schreibt, keinen Hinweis auslöst.
- **`commit-hashes-repos`** listet weitere Repositories, in denen nachgeschaut wird (`none` oder kommagetrennte Pfade wie `../agentic-coding-template`), für ein Journal, das Commits eines anderen Repositorys nennt ([`R-work-evidence`](/agentic-coding-template-docs/de/reference/rules/#r-work-evidence)).

## Prüfungen des Doctors

Diese laufen in `act-doctor` und verweigern nie; der zweite Teil von `own-rules-review` läuft in `act-update`.

- **`docs-order`** (standardmäßig `warn`) prüft, dass die Projektdoku auffindbar bleibt nach [`R-docs-order`](/agentic-coding-template-docs/de/reference/rules/#r-docs-order): Jeder Ordner unter `docs/project/` mit fünf oder mehr Einträgen hat eine `README.md` mit einer Zeile je Datei und Unterordner.
  - Der Doctor meldet eine fehlende oder veraltete Indexzeile, einen toten Link und ein Konzept, das schon entschieden ist.
  - Er vermerkt außerdem eine Datei unter `docs/project/` mit 300 Zeilen oder mehr (teile sie in einen Ordner mit `README.md`) und eine Indexzeile in `docs/README.md`, die unter einen Unterordner zeigt (sie gehört in die `README.md` dieses Ordners).
  - `move_doc.py` verschiebt ein Dokument und zieht Links und die Indexzeile mit.
- **`changelog-length`** (standardmäßig `warn`, `off` überspringt sie) nennt einen Eintrag unter `[Unreleased]` in `CHANGELOG.md`, der länger als 250 Zeichen ist, mit seinen ersten Worten.
- **`own-rules-budget`** (Standard 6000 Zeichen, `off` oder `0` überspringt sie) hält deine eigenen Regeln kurz. Der Doctor warnt, wenn die Abschnitte „Own rules“ von `docs/ai/local/rules.md` und `docs/project/coding_rules.md` zusammen es überschreiten, die mit `@` eingebundenen Dateien eingerechnet (auch verschachtelte, so tief wie Claude Code sie lädt, jede einmal; nicht die unter `.act/` oder außerhalb des Projekts).
  - Er nennt die Größe und bis zu fünf Zeilen, die wie Historie klingen (ein Datum, eine Eintragskennung, „früher … seit …“).
  - Er rät, das, was davon jedem Projekt helfen würde, als Feedback zu senden (`act-feedback`).
  - Der Abschnitt „Own rules“ im Gerüst von `coding_rules.md` hat eine Tabelle, wohin welche Art Regel gehört.
- **`own-rules-review`** (standardmäßig `warn`, `off` überspringt sie) hat zwei Teile.
  - Der Doctor nennt einen lokalen Skill, der einen gleichnamigen Template-Skill überschreibt, bis du ihn mit `python .act/scripts/doctor.py --accept skill:<name>` behältst. Ein behaltener erscheint als veraltet, wenn sich der Template-Skill ändert.
  - Nach einem Update hält `act-update` die neuen und geänderten Regeln und Skills gegen deine eigenen Regeln, Overrides und Skills in einer Inbox-Frage: verwerfen, behalten oder anpassen. Nichts wird gelöscht.
- **`entry-waits-done`** und **`decision-no-question`** sind Vermerke des Doctors zu Arbeitseinträgen: eine offene Aufgabe oder ein Backlog-Eintrag, dessen Abschnitt `## Open` einen erledigten Eintrag nennt, und ein Kopf `decision: open` ohne genannte offene Frage.
- **`--inbox`:** Befunde ohne Entscheidung sind kein Inbox-Bericht; der Doctor schreibt sie als einen Journal-Eintrag, nur wenn sich die Menge seit seinem letzten Lauf geändert hat. Ein Tier-Vorschlag trägt die Zahlen der Rolle in der Frage. Einstellungen, die das Gerüst hat und `docs/ai/config.md` fehlen, werden ein Task für den Assistenten.
- **Sperren im Auto-Modus:** Mit `--inbox` fragt der Doctor außerdem, wenn der Auto-Modus Aufrufe 3-mal innerhalb von 7 Tagen sperrt (gezählt je Tag, Rolle und Werkzeugname, nur Zahlen). Die Optionen sind, den Aufruf zu erlauben, den Ablauf zu ändern oder nichts zu tun; er fragt höchstens einmal in 7 Tagen.
- **`memory-dead-ref`** und **`memory-size`** sind Vermerke zum eigenen Gedächtnis des Werkzeugs (`~/.claude/projects/<project folder>/memory/`) nach [`R-work-memory`](/agentic-coding-template-docs/de/reference/rules/#r-work-memory): Dieses Gedächtnis hält nur Fakten über dich und deinen Rechner, und was für jeden Klon gilt, wird zur eigenen Regel oder zu einem Learning.
  - `memory-dead-ref` nennt einen Eintrag, der eine Datei, ein Script oder eine Regel anführt, die das Projekt nicht mehr hat; `memory-size` nennt ein Gedächtnis mit mehr als 50 Einträgen.
  - Der Doctor liest den Ordner nur, wenn `outside-root-allow` `~/.claude/projects` abdeckt, überspringt ihn sonst ohne ein Wort und schreibt dort nie.

## Ignore-Dateien und was die Prüfungen nicht sind

- Es gibt keine `.claudeignore`: Claude Code überspringt eine solche Datei ohne ein Wort.
- Seine Werkzeuge Glob und Grep lassen schon aus, was `.gitignore` ausschließt, `node_modules` und Build-Ordner eingeschlossen, deshalb bringt das Template keine eigene Ignore-Datei mit.
- `permissions.deny` mit `Read(...)`-Regeln erreicht die eigenen Datei-Werkzeuge von Claude Code, einen Shell-Befehl aber nur dort, wo seine Sandbox eingeschaltet ist.
- Ein gezielter, begrenzter Blick in den Quellcode einer Bibliothek (`grep -n … | head`) bleibt erlaubt. Oft findet man so einen Fehler in einer Abhängigkeit ([`R-work-bounded-output`](/agentic-coding-template-docs/de/reference/rules/#r-work-bounded-output)).
- Geheimnis-Dateien verweigert `secret-read`, auch in Shell-Befehlen, in den Grenzen, die ihre Regel nennt ([`R-safe-no-secret-read`](/agentic-coding-template-docs/de/reference/rules/#r-safe-no-secret-read)).
- Die Prüfungen sind Leitplanken gegen Versehen, keine Sandbox. Weder eine Ignore-Datei noch eine Deny-Regel allein hindert einen Agenten, oder in seinen Prompt eingeschleusten Text, daran, eine Datei über die Shell zu lesen.
- Dafür braucht es Isolation außerhalb des Agenten, etwa einen Container oder die Sandbox des Werkzeugs. Welche Schalter die Werkzeuge dafür bieten und wo sie enden, steht im [Isolation](/agentic-coding-template-docs/de/guides/isolation/).

## Sonderfälle

- **Prüfung ohne Zeile:** `outside-root` läuft als `warn` in einem Projekt, dessen `config.md` keine Zeile dafür hat; ergänze die Zeile, um `block` zu bekommen.
- **Zeitüberschreitung:** Eine Prüfung, die verweigern kann, verweigert den Aufruf, wenn ihr die Zeit ausgeht (in `warn` vermerkt sie es); führe den Befehl erneut aus oder senke die Zeile mit Grund.
