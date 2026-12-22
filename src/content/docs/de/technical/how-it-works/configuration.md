---
title: Konfiguration im Detail
description: Wie docs/ai/config.md gelesen und bearbeitet wird, Umgebungs-Overrides und die Mechanik hinter den Gruppen.
sidebar:
  order: 4
sourceHash: 3a4eaf4cecc3dc39392f7dfc8fb57e348075aed8eda2f5c744fa37a3f7daf6f0
---

Diese Seite ergänzt die Mechanik hinter [So funktioniert die Konfiguration](/agentic-coding-template-docs/de/concepts/configuration/): wie die Datei gelesen und bearbeitet wird und was hinter den Gruppen liegt. Jeder Schlüssel mit seinen erlaubten Werten steht in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/). Die Prüfungen haben [eine eigene Seite](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/).

## Wie die Datei gelesen wird

- `docs/ai/config.md` besteht aus Markdown-Tabellen, ein Abschnitt pro Thema.
- `init` trägt die Werte ein, die es erfragt oder erkannt hat.
- Nichts braucht einen Neuaufbau: Der Hook beim Sitzungsstart liest die Datei und meldet, was sich seit dem letzten Abgleich geändert hat.
- Ein Update behält deine Werte.
- Eine Einstellung, die das Gerüst des Templates hat und deine Datei nicht: `update.py --plan` nennt sie, `act-update` lässt den Assistenten sie ergänzen, und `act-doctor --inbox` legt eine Aufgabe für den Assistenten mit den Standardwerten an (Prüfung `config-scaffold`). Fehlt ein Schlüssel, wird der Wert genannt, der bis dahin gilt; eine Prüfung wird nie stillschweigend geändert.

## Umgebung

`config.md` beschreibt das Projekt und ist versioniert. Geheimnisse und Abweichungen pro Rechner oder Lauf gehören in die Umgebung (zum Beispiel `AGENTIC_FEEDBACK_URL` oder `ACT_FORGE_API_URL`). Die Umgebung überschreibt die Datei für diesen Lauf und nie umgekehrt. Der Sitzungsstart nennt jeden aktiven Umgebungs-Override, nur die Namen, nie die Werte.

## Die Datei von Hand ändern

- In Claude Code beantwortet der Hook `UserPromptSubmit` `/act-config` ohne Modell-Durchlauf. Anderswo führst du `python .act/scripts/config.py [<key> [<value>]]` aus.
- Ein Schreibzugriff geht in genau diese eine Tabellenzelle. Nichts wird committet, der Rest der Datei bleibt Byte für Byte erhalten.
- Die Roles-Tabelle wird angezeigt, aber von Hand bearbeitet.
- Von Hand änderst du die Werte in den Tabellen, nicht die Schlüsselnamen oder die Marken (`<!-- act:... -->`): Die liest die Mechanik.
- `act-doctor` prüft den Wert jedes Schlüssels mit fester Liste oder festem Format und meldet einen ungültigen als `config-value`.
- Ändert sich das Projekt so, dass `config.md` es beschreibt, aktualisiert der Assistent sie im selben Schritt.

## Gruppen im Detail

### Project

- `language-chat` ist die Sprache, in der der Assistent mit dir spricht (`auto` folgt deinen Nachrichten). `language-docs` ist die Sprache von allem, was er unter `docs/` schreibt. `.act/` bleibt in beiden Fällen Englisch.
- `commands` enthält Lint, Typecheck und Test, wahlweise ein vierter für die ganze oder die E2E-Suite, vor einem Push. Ein Befehl auf `(not set)` überspringt die passende Prüfung vor einem Commit.
- `run` ist der Befehl, der die Anwendung startet; `(not set)` heißt, es ist keiner festgehalten.
- `mode` (`solo` oder `team`) steht in [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/#solo--und-team-modus).

### Scope und Methoden

- `profile` ist `minimal`, `standard` oder `full`. Ein fehlender Schlüssel gilt als `full`. `init` schreibt `full` für ein Web-Projekt und `standard` für jedes andere, `--scope` entscheidet anders, und `update` ändert es nie.
- `standard` lässt die Web- und Design-Skills weg (die Teaching-Skills sind das Package `teach`). `minimal` behält nur die Kern-Skills und Rollen; `act-packages` gehört dazu.
- `exclude` (`none` oder eine kommagetrennte Liste) nennt dazu einzelne Skills, Rollen, Regeldateien wie `orchestrator/30-cost.md` oder Topics. Auch eine Rolle, die ein Package mitbringt, und die `-high`-Variante einer Rolle (auch nur einer Template-Rolle) lassen sich nennen: Ihre Kopie wird entfernt und nicht neu angelegt, eine von dir bearbeitete Kopie bleibt und wird im Plan genannt.
- Der Sitzungsstart entfernt die Kopien dessen, was fehlt, und stellt die Import-Zeile einer ausgeschlossenen Regeldatei in `docs/ai/local/rules.md` auf einen bloßen Pfad um, sodass Claude Code sie nicht mehr lädt. Er sagt das in einer Zeile; eine Änderung wirkt ab der nächsten Sitzung.
- `shared/10-safety.md` lässt sich nicht ausschließen, und die Prüfungen bleiben in jedem Fall an. Zum Rückgängigmachen setzt du `profile` auf `full` und `exclude` auf `none`.
- `methods` ist standardmäßig `none`, sonst eine kommagetrennte Liste aus `test-first`, `spec-first` und `simple-changes`. Eine Methode ist ein Regelsatz dafür, wie der Assistent arbeitet, aus `.act/methods/` oder deine eigene in `docs/ai/local/methods/`.
- Der Sitzungsstart, `act-update` und `python .act/scripts/rules.py --sync-methods` schreiben jede genannte Methode als importierten Satz in `docs/project/coding_rules.md`. Orchestrator und jeder Worker laden ihn, und eine einzelne Gruppe lässt sich dort abwählen.
- `init` fragt einmal. `act-doctor` meldet einen Namen ohne Datei oder einen Abschnitt, der nicht mehr zur Zeile passt.
- Die Skill- und Rollenlisten stehen in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#scope).

### Inbox

- `inbox-decisions`: Mit `immediate` landet eine offene Entscheidung in der Inbox, sobald sie verbucht ist; mit `at-start` darf ein Backlog-Eintrag sie behalten, bis die Arbeit daran beginnt.
- `quick-capture` (`on` oder `off`, Standard `on`) lässt den Hook `UserPromptSubmit` eine Chat-Nachricht, die mit `todo:`, `note:` oder `idea:` beginnt, ohne Modell-Durchlauf ablegen, siehe [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/#quick-capture).
- `inbox-stale` ist eine Zahl von Tagen, `off` oder `0`; Standard `14`. `act-doctor` nennt einen offenen Inbox-Eintrag, der auf eine schon archivierte oder erledigte Aufgabe, einen solchen Backlog-Eintrag oder eine solche Frage zeigt, und einen offenen Bericht, der älter ist, jeweils mit einem Hinweis, was zu tun ist. Er verweigert nie.

### Session length

- `context-hint` (eine Token-Zahl, Standard 250000, oder `off`) ist die Kontextgröße, ab der der Assistent an der nächsten Aufgabengrenze `/clear` oder eine neue Sitzung vorschlägt. Der Hinweis kommt in dem Prompt, der die Grenze überschreitet, nicht erst einen Prompt später. Bevor er „jetzt `/clear`“ sagt, prüft der Assistent die Übergabe selbst (`handover.py`). Nach `/clear` setzt ein bloßes „weiter“ am Board an.
- Die Grenze steigt nie über 80 % des Kontextfensters des Modells (Claude Code und Copilot): Die Statuszeile zeigt `ctx 125k/250k(1M)` mit dem größeren Fenster in Klammern, und der Sitzungsstart nennt einen kleineren Wert, den du setzen kannst. Ein Projekt, das noch auf dem alten Standard 180000 steht, setzt eine Migration auf 250000; jeder andere Wert bleibt.
- Ab `context-hint` startet kein Worker mehr für ein neues Thema: Eine neue Anfrage wird nur verbucht, laufende Arbeit wird committet, dann `/clear`. Startet die Hauptsitzung ab dem Limit trotzdem einen Worker, nennt ein Hinweis Größe, Limit und diese Regel; er sperrt nie, und ein Worker für die laufende Aufgabe ist in Ordnung. Ein höheres Limit braucht deine ausdrückliche Zahl ([`R-work-handover`](/agentic-coding-template-docs/de/reference/rules/#r-work-handover)).
- `session-name` (`project`, `auto` oder ein anderer Text, Standard `project`) setzt den Titel der Claude-Code-Sitzung bei Start, Fortsetzen und Fork, außerdem mit der ersten Nachricht einer Sitzung, die noch keinen Titel hat, etwa nach `/clear`. `project` nimmt den `name` des Projekts (sonst den Ordnernamen); `auto` überlässt es dem Werkzeug; anderer Text wird der Titel.
  - Ein mit `/rename` oder `claude -n` gesetzter Titel wird nie überschrieben.
  - Remote Control und andere Sitzungen sehen einen über `session-name` gesetzten Titel nicht (Claude Code 2.1.354). Dafür die Sitzung mit `claude -n` und dem Titel starten.
- `task-wait-hours` (Standard 12) ist, wie lange eine begonnene Aufgabe still bleiben darf, bevor sie als wartend gilt.
- `board-at-start` (`on` oder `off`, Standard `on`) fügt dem Sitzungsstart einen Auszug des Boards hinzu.
- `artifacts` (`on` oder `off`, Standard `off`): `off` hält Claude Code davon ab, das Werkzeug `Artifact` zu laden, etwa 13.700 Token weniger pro Sitzungsstart.

### Dependencies und Docs audit

- `dependency-check` und `docs-audit-due` steuern die Erinnerungen, `act-deps` und `act-audit-docs` auszuführen.
- Neue Projekte bekommen `dependency-check: regularly`: Der Sitzungsstart vermerkt einmal, dass noch kein `act-deps`-Lauf verzeichnet ist, danach wieder, sobald der letzte älter als 30 Tage ist. `once` legt stattdessen nach `init` einen einzigen Inbox-Eintrag an; bereits gesetzte Werte bleiben.
- Getrennt davon listet `docs/ai/recurring.md` wiederkehrende Aufgaben mit Intervall und nächstem Fälligkeitsdatum; der Sitzungsstart nennt eine fällige einmal am Tag. Verwaltet wird sie mit `python .act/scripts/recurring.py list|done|add`; die Skills `act-doctor`, `act-audit-docs` und `act-security` tragen ihren Lauf dort ein.

### Update

- `update-channel` (`release` oder `latest`, Standard `release`): `release` bringt nur das neueste stabile Release-Tag der Template-Quelle, `latest` die Spitze ihres Default-Branch. `init` fragt nach dem Wert; `act-doctor` meldet einen ungültigen.
- Der Sitzungsstart kündigt ein neues Release an (bei `latest`: eine neuere Spitze). `/act-version` zeigt drei Zeilen: installiert, neueste im Channel, ob ein Update verfügbar ist. `/act-version --all` zeigt die ganze Liste (`update.py --versions`) mit den Releases und was ein Update mitnähme.
- Die Ankündigung ist nicht einmalig. Die tägliche Prüfung hält sie fest, der Sitzungsstart wiederholt sie bei jedem Start, das Board führt sie unter Status, und die Statuszeile von Claude Code nennt `/act-update` unter dem Neuen, bis das Update installiert ist.
- `--versions`, `--plan` und ein Update-Lauf frischen den Hinweis auf oder löschen ihn, wenn das Projekt aktuell ist. `update-check` schaltet den Hinweis ab.
- `advisory-check` (`on` oder `off`, Standard `on`) lässt dieselbe tägliche Prüfung die Template-Quelle nach Warnmeldungen zu Template-Versionen mit bekanntem schwerem Problem fragen. Die, die auf deine installierte Version passen, erscheinen beim Sitzungsstart.
- Eine `critical`-Warnmeldung erscheint auch in der Statuszeile (`⚠ A<n>`), direkt unter dem Board-Titel, und einmal als Inbox-Todo. Ein Todo, das erledigt und gelöscht wurde, wird in der Git-Historie nachgeschlagen, nur lesend und binnen weniger Sekunden, damit ein anderer Arbeitsplatz es nicht ein zweites Mal anlegt.
- Eine Warnmeldung endet, wenn ein Update eine Version außerhalb des betroffenen Bereichs bringt, wenn die Dateien, die sie nennt, den fehlerhaften Text nicht mehr enthalten, oder wenn du sie quittierst: Sag „Warnung quittiert“ oder führe `python .act/scripts/advisory.py --ack A<n>` aus.
- `advisory-check: off` fragt und zeigt nichts; `update-check: off` stoppt auch die Abfrage. `advisory.py --status` zeigt den Zustand.
- Mehr unter [Update-Channel](/agentic-coding-template-docs/de/getting-started/update/#update-channel).

### Packages

- `packages-unverified` (`block`, `scan` oder `allow`, Standard `block`) bestimmt, was `packages.py` mit einem Package macht, das keine gültige Signatur des Template-Autors hat. Eine Signatur, die nicht passt, wird immer abgelehnt.
- `packages.py add`, `remove`, `install` und `update` brechen vor dem Schreiben ab, solange ein Worker läuft, damit `.act/` nie neu ist, während Settings und Bridges alt sind. `update.py` verhält sich genauso.
- `packages-sources` listet, wo `packages.py fetch <id>` sucht: eine `https://`-Adresse oder ein Ordner mit einer `index.json`.
- `packages-update` (`ask` oder `off`, Standard `ask`) lässt `act-update` jedes installierte Package mit neuerer Version anbieten, siehe [Update](/agentic-coding-template-docs/de/getting-started/update/).
- Ein Package kann eigene Einstellungen mitbringen, die bei der Installation erfragt werden. Die Teaching-Skills `act-teach` und `act-slides` sind das Package [`teach`](/agentic-coding-template-docs/de/packages/teach/); seine Einstellung `teach-lessons` (`local` oder `docs`) setzt du mit `python .act/scripts/packages.py settings teach teach-lessons=docs`.

### Archive

- `archive-compact` (`<n>d <n>` oder `off`, Standard `30d 300`) sagt, wann der Sitzungsstart vermerkt, dass `act-compact` fällig ist: Der älteste Eintrag im Archiv- oder Journal-Ordner ist älter als so viele Tage, oder der Ordner enthält mehr als so viele Dateien.
- `act-compact` führt nur zusammen, Wort für Wort. Ein fertiger Eintrag wird immer ins Archiv verschoben, und nichts verlässt `docs/`, bevor es in seiner Monatsdatei steht. Siehe [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/technical/files-and-formats/work-entries/#archiv).
- Die früheren Schlüssel `archive-shorten` und `done-entries` sind weg: Ein im Projekt verbliebener Wert wird übergangen, das Update entfernt eine übrig gebliebene Zeile `done-entries`, und `entries.py purge` gibt nur noch einen Hinweis aus.

### Formats

- `commit-format` (`auto`, `conventional`, `plain`), `changelog-format` (`keep-a-changelog`, `at-release`), `release-notes-format` (`standard`, `changelog-copy`) und `readme-format` (`standard`, `with-toc`, `minimal`) wählen je ein Preset aus `.act/formats/`.
- Eine Datei `docs/project/formats/<name>.md` (`commit.md`, `changelog.md`, `release-notes.md`, `project-readme.md`) ersetzt das Format des Templates für dieses Thema vollständig und geht der Zeile vor.
- `changelog` (`file`, `release-notes-only`, `off`; Standard `file`) bestimmt, ob das Projekt eine `CHANGELOG.md` in seinem Root führt. `init` legt sie mit einem leeren `## [Unreleased]` an, `act-update` bietet sie einem älteren Projekt einmal an, und keines von beiden überschreibt eine vorhandene Datei oder legt eine zweite neben einem Changelog unter anderem Namen an.
- Beim Standardformat ergänzt `act-commit` für jeden Commit mit sichtbarer Wirkung eine Zeile unter `[Unreleased]` und hält die Ein-Satz-Kopfzeile des Abschnitts aktuell; `at-release` überlässt das `act-release`.
- Eine vorhandene `config.md` hat keinen Formats-Abschnitt, bis du ihn von Hand aus `.act/skeleton/config.md` ergänzt. Siehe die [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#formats).

### Weitere Gruppen

- **Board:** `board` wählt, wohin das erzeugte Board geht (`docs`, `shared`, `local`); `board-others` schaltet den Abschnitt für Aufgaben um, die anderen Personen zugewiesen sind. Das Board zeigt unter `## Status` die Template-Version, den Channel und neuere Tags und hat die Abschnitte `## Feedback` und `## Configuration`; Pfade, Adressen und Befehle erscheinen dort nur als „set“. Das geteilte Board lässt nicht installierte Packages und den About-Text weg.
- **Statuszeile:** `status-activity` (`on` oder `off`, Standard `on`) beginnt die Zeile mit `RUN`, `WAIT n (agent 1, shell 1)` oder `IDLE`. Die Hooks der Sitzung halten den Zustand je Sitzung fest; ist er unbekannt, zeigt die Zeile keinen Status statt eines falschen `IDLE`. Dafür braucht es ein aktuelles Claude Code.
- **Git hosting:** `target-branch`, `forge` und `forge-host` sagen dem Pull-Request-Skill, wohin er geht. github.com und gitlab.com bekommen das Token, ohne genannt zu werden; ein selbst gehosteter Host erst, nachdem du ihn genannt hast.
- **Logging:** `logging` und `log-level` schreiben jede Agenten-Aktion in `ai.log` im Projekt-Root, nicht versioniert.
- **Feedback:** Neue Projekte starten mit `feedback: confirm`, also wird ohne dein Ja nichts gesendet. `feedback: local` sorgt dafür, dass das Projekt nie etwas sendet: `feedback.py --send`, `--direct` und `--add` verweigern, Erinnerungen werden nie fällig, und ein Template-Fehler, ein von Hand geschriebenes `feedback: <Text>` oder ein wiederkehrender Befund wird ein Backlog-Eintrag im Projekt. Siehe [Feedback](/agentic-coding-template-docs/de/guides/feedback/).
- **Tips:** `tips` (`never`, `occasionally`, `regularly`) steuert, wie oft der Sitzungsstart einen Tipp zeigt. Deine eigenen Erinnerungen in `docs/ai/local/reminders.md` bleiben unberührt.
- **Chat shortcuts:** eine Zeile `chat:<abbreviation>` mit dem Text, für den sie steht, als Wert (die Standardzeile ist `chat:...` = „continue (evaluate questions, tasks and whiteboard)“, in jeder Sprache gleich; Zeilen lassen sich frei ändern, ergänzen oder löschen; `act-update` trägt sie einmal ein, wo sie fehlt). Der Sitzungsstart nennt sie einmal, und eine Nachricht, die nur eine Abkürzung ist, in beliebiger Groß- und Kleinschreibung, bedeutet ihren Text. Auch der Prompt-Hook erkennt sie und reicht den Text mit der Nachricht weiter (`[act] chat shortcut: <abbreviation> = <text>`), ebenso wenn die Nachricht vor der Sitzungsstart-Zeile, nach `/clear` oder nach einer Verdichtung kommt; Copilot hat kein Prompt-Ereignis und behält die Startzeile.
- **Roles:** Überschreibungen von Tier und Reasoning je Rolle und Skill sowie der Copilot-Modelle, siehe [Tiers und Reasoning](/agentic-coding-template-docs/de/concepts/reasoning/).
- **Output depth:** `output-depth` (`verbose`, `normal`, `sparse`) steuert, wie viel der Assistent im Chat schreibt, nicht was dein Werkzeug anzeigt.

## Kleinerer Start-Kontext

Jede Sitzung beginnt mit den Regeln, den Listen der Skills, Rollen und Werkzeuge und den Hinweisen deiner MCP-Server, bevor du etwas eingibst. In Claude Code zeigt `/context` jeden Teil mit seiner Größe.

- **Der Teil des Templates:** `profile` lässt Skills und Rollen weg, `exclude` auch einzelne Regeldateien nach Namen, `artifacts: off` das Werkzeug `Artifact`, und ein Coding-Regelsatz, den du in `docs/project/coding_rules.md` abwählst, wird nicht geladen.
- **Der Teil von Claude Code:** die Schalter unten. Sie gehören zu Claude Code, nicht zu `config.md`.

| Was lädt | Schalter | Wo |
| :--- | :--- | :--- |
| Skills deines claude.ai-Kontos | `"syncClaudeAiSkills": false` | `.claude/settings.local.json` oder `~/.claude/settings.json`, nicht die `.claude/settings.json` des Projekts |
| Das Werkzeug `Workflow` | `"disableWorkflows": true` | `.claude/settings.json` |
| Ein MCP-Server oder claude.ai-Connector | `/mcp`, dann „Disable“ | gilt nur für dieses Projekt |
| Alle claude.ai-Connectoren | `"disableClaudeAiConnectors": true` | jede Settings-Datei |

Im Projekt, das das Template pflegt, sparte das Abschalten der Konto-Skills, des Werkzeugs `Workflow` und dreier Connectoren etwa 5.600 Tokens je Start (72.300 auf 66.700). Schalte nur ab, was das Projekt nicht braucht; die Wirkung zeigt sich in der nächsten Sitzung.

## Sonderfälle

- **Remote Helper als Update-Quelle:** Das `git ls-remote` der täglichen Prüfung erlaubt nur die Protokolle `file`, `git`, `http`, `https` und `ssh`. Eine Quelle hinter einem anderen Remote Helper (etwa `ext::`) bekommt beim Sitzungsstart keinen Hinweis; `act-update` selbst bleibt unverändert.
- **Quelle ohne Release-Tags:** Sie wird an ihrer Spitze verfolgt, mit einem Hinweis.
- **Ältere config.md:** Eine Datei hat keinen Formats-Abschnitt, bis du ihn von Hand aus `.act/skeleton/config.md` ergänzt.
