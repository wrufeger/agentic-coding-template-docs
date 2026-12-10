---
title: Eigene Regeln, Skills und Rollen
description: Regeldatei, Overrides, Skill-Kopien, Rollen-Brücken sowie Export und Import von Einstellungen hinter den eigenen Ergänzungen eines Projekts.
sidebar:
  order: 2
sourceHash: f509e0d89c11e8de1162aced4e3e94fa75b9048792a10a004a93d08acb6c69f9
---

Diese Seite ergänzt die Mechanik hinter [Eigene Regeln, Skills und Rollen](/agentic-coding-template-docs/de/guides/own-skills-and-rules/): wie die Regeldatei gelesen und aktuell gehalten wird, wo ein Override gesucht wird, wie Skill-Kopien und Rollen-Brücken entstehen und welche Optionen Export und Import von Einstellungen haben.

## Die Regeldatei

Importe in `docs/ai/local/rules.md` werden relativ zu `docs/ai/local/` aufgelöst, daher das `../../../`. Die Datei hieß früher `docs/ai/rules.md`; `act-update` verschiebt sie, schreibt ihre Importzeilen um und lässt `CLAUDE.md`, `AGENTS.md` und `.gitattributes` auf den neuen Ort zeigen. Existieren beide Dateien, verschiebt es nichts, und der Sitzungsstart meldet, dass `docs/ai/rules.md` noch am alten Ort liegt.

- **Eine abgeschaltete Regel:** Die Datei wird weiter ganz geladen, aber eine nicht angekreuzte Regel zählt als aus.
  - Verschiebt ein Update des Templates eine Regel in eine andere Regeldatei, nimmt `act-update` ihre Kästchenzeile in einer bearbeiteten `docs/ai/local/rules.md` mit, Kreuz und Grund unverändert; eine Regel, die du abgeschaltet hast, bleibt also aus.
  - Importierst du die neue Datei nicht, wird die Verschiebung nur gemeldet.
  - `rules.py` meldet auch eine verschobene Regel, deren neue Datei du mit einer eigenen Kopie unter `docs/ai/local/rules/` überdeckst, in der sie fehlt (die Regel wird nicht geladen), und eine ID, die in einem Block doppelt steht (nur die letzte Zeile zählt).
- **Neue Regeln des Templates:** `act-update` und der Sitzungsstart tragen auch Regeln, die das Template neu hinzugefügt hat, in eine bearbeitete `docs/ai/local/rules.md` ein, als Kästchenzeile je Regel, und eine neue Regeldatei als Importblock am Ende ihres Abschnitts.
  - Dein eigener Text, nicht angekreuzte Kästchen und von dir entfernte Importe bleiben, wie sie sind.
  - Eine entfernte Zeile kommt nicht zurück (`.act-lock.json` hält fest, was angeboten wurde); ihre Regel zählt weiter als an, entferne also das Kreuz, um sie abzuschalten.
  - Was sich nicht sicher eintragen lässt, nennt `python .act/scripts/rules.py --add-missing`.
- **Das Template beschneiden:** Die Schlüssel `profile` (`minimal`, `standard` oder `full`, der Default) und `exclude` im Abschnitt Scope von `docs/ai/config.md` lassen Skills, Rollen, Regeldateien (nicht `shared/10-safety.md`) und Topics des Templates weg.
  - Der Sitzungsstart entfernt die Kopien, stellt die Importzeile einer ausgeschlossenen Regeldatei in `docs/ai/local/rules.md` auf einen bloßen Pfad um und nennt den Schnitt in einer Zeile.
  - `exclude` nimmt auch eine Rolle, die ein Package mitbringt, und die `-high`-Variante einer Rolle (auch einer reinen Template-Rolle): die Kopie wird entfernt und nicht wieder angelegt; eine bearbeitete Kopie bleibt und wird genannt.
  - Er gilt ab der nächsten Sitzung, und die Prüfungen bleiben an. Siehe [Scope](/agentic-coding-template-docs/de/reference/configuration/#scope).
- **Den Wortlaut einer Regel ersetzen:** Unter `## Overrides` nennt ein Punkt der Form ``- replaces `R-...`: <deine Fassung>`` die Regel und deine Fassung (Zeilen, die mit `<!--` beginnen, werden übersprungen). Eine `replaces`-Zeile gewinnt gegenüber dem Text des Templates, ob die Regel angekreuzt ist oder nicht.
- **Eigene Regeln:** Unter `## Own rules` ein Eintrag je Regel, die im Template keine Entsprechung hat.
  - Eine eigene Regel behält ihre ID, wenn sie als ``- `R-x` — Text``, fett (``**`R-x`:** Text``, auch mit Titel) oder als ``**`R-x`** — Text`` geschrieben ist.
  - `rules.py --validate` weist auf einen Anfang hin, der wie eine ID aussieht, aber nicht als solche gelesen wird. `rules.py --list` zeigt eine eigene Regel als `[+] <id> — <erster Satz>`, bei etwa 100 Zeichen gekürzt.
  - Eine eingerückte Liste direkt unter einer eigenen Regel (oder einer `replaces`-Zeile) gehört zu ihr und wird als Teil ihres Textes gelesen.
  - Halte jede eigene Regel auf einer Zeile: Vorfall, Beleg und Kennungen gehören in die Projektdoku, die nicht in jeder Sitzung geladen wird.
  - Der Abschnitt „Own rules“ des Gerüsts von `coding_rules.md` hat eine Tabelle, wohin welche Art Regel gehört (eine eigene Regel, eine pfadgebundene Regeldatei unter `.claude/rules/`, ein eigener Regelsatz, die Projektdoku oder nirgends).
  - `act-doctor` warnt, wenn die Abschnitte „Own rules“ von `docs/ai/local/rules.md` und `docs/project/coding_rules.md` samt den mit `@` eingebundenen Dateien (auch verschachtelte, so tief wie Claude Code sie lädt, jede einmal; nicht die unter `.act/` oder außerhalb des Projekts) zusammen `own-rules-budget` überschreiten (Default 6000 Zeichen, `off` oder `0` schaltet es ab), und nennt bis zu fünf Zeilen, die wie Verlauf klingen; es blockiert nie. Siehe [Checks](/agentic-coding-template-docs/de/reference/configuration/#checks).

### Was ein Worker bekommt

Die Regeldateien des Orchestrators, die im Abschnitt „Orchestrator only“ von `docs/ai/local/rules.md` importiert werden (`.act/rules/orchestrator/` oder ihre Overrides unter `docs/ai/local/rules/orchestrator/`), erreichen Worker nicht; anderer Text in diesem Abschnitt schon.

Die Rollen des Templates laden keine `CLAUDE.md`. Ein Hook gibt ihnen stattdessen die Shared-Regeln, die Coding-Regeln, deine eigenen Regeln aus `docs/ai/local/rules.md`, `CLAUDE.local.md` und `~/.claude/CLAUDE.md`, ohne `.act/rules/orchestrator/`. Eine Regel für Worker gehört daher in die Abschnitte Shared oder Coding oder unter `## Own rules`. `python .act/scripts/rules.py --worker` zeigt, was ein Worker bekommt.

### Was geladen wird

Lass die Marken (`<!-- act:overrides -->`, `<!-- act:own-rules -->`) stehen, wo sie sind; die Mechanik findet die Abschnitte über sie. `python .act/scripts/rules.py --imports` zeigt, was tatsächlich geladen wird.

Jede Datei endet mit ihrer Größe in Zeichen (ein CRLF-Zeilenende zählt als eins), und eine letzte Zeile gibt die Summe an, aufgeteilt in den Anteil des Templates unter `.act/` und den des Projekts.

## Coding-Regelsätze

Coding-Regelsätze funktionieren genauso in `docs/project/coding_rules.md`.

- Eine Satzzeile nimmt nach dem Pfad optional einen Grund (`- [ ] use: <path> — <Grund>`), wie eine Gruppenzeile, um festzuhalten, warum ein Satz aus ist.
- **Import oder Kopie:** Ein großer Regelsatz mit `paths:`-Kopf (2.000 Zeichen oder mehr) wird nicht mit `@` importiert, sondern als pfadgebundene Kopie `.claude/rules/act-<set>.md` geschrieben (mit Copilot auch `.github/instructions/act-<set>.instructions.md`), ohne seine abgewählten Gruppen; sie lädt nur, wenn eine Datei gelesen oder geschrieben wird, die zu den `paths:`-Mustern passt. Das gilt nur, wenn `tools` kein anderes Tool als Claude Code und Copilot nennt. `(copy)` oder `(import)` nach dem Pfad erzwingt den Modus, z. B. `- [x] use: .act/coding/bash.md (copy)`.
  - `python .act/scripts/rules.py --sync-copies` schreibt, erneuert oder entfernt die Kopien; der Sitzungsstart, `init` und `update` tun es auch. Es endet mit Exit 1, wenn eine Kopie stehen blieb (von Hand geändert, eine fremde Datei dieses Namens, ein unsicherer Ort) oder `docs/project/coding_rules.md` nicht lesbar ist.
  - Eine Kopie änderst du in `docs/project/coding_rules.md` oder `docs/ai/local/coding/<set>.md`, nie in der Kopie. `act-doctor` (`coding-copies`) meldet eine Kopie, die fehlt, veraltet ist, von Hand geändert wurde oder nicht mehr gewollt ist.
- Ein eigener Satz oder ein lokaler Override eines Satzes des Templates liegt unter `docs/ai/local/coding/<set>.md` und wird auch in `docs/project/coding_rules.md` eingeschaltet (geladen wird nur die lokale Datei, statt der des Templates).
- `act-update` listet neue Sätze und Gruppen des Templates in `docs/project/coding_rules.md` auf: ein neuer Satz nicht angekreuzt, eine neue Gruppe eines angekreuzten Satzes angekreuzt; deine Zeilen, Kästchen und Gründe bleiben. `update.py --plan` zeigt genau diese Liste vorab und schreibt nichts.
- Hat `docs/project/coding_rules.md` nicht committete Änderungen, trägt das Update nichts ein (es würde in den Update-Commit gehen) und sagt das mit dem Befehl, den du nach deinem Commit ausführst: `python .act/scripts/rules.py --add-new-coding`.
- `rules.py --list` und `--validate` zeigen auch die pfadgebundenen Regeln von Claude Code unter `.claude/rules/` mit ihren `paths:`-Mustern, warnen vor einem Muster, das auf keine Datei passt, und weisen auf eine Datei ohne `paths:` hin (sie wird bei jedem Start geladen).
- Eine solche Regel wird erst geladen, wenn eine passende Datei gelesen oder geschrieben wird, und `act-adopt` bietet an, diese Dateien unverändert zu lassen.

## Overrides unter docs/ai/local/

`docs/ai/local/<path>` wird vor `.act/<path>` gesucht. Um eine Skill-Datei des Templates zu ändern, kopiere sie nach `docs/ai/local/skills/<name>/<file>` und bearbeite die Kopie; die Projektkopie wird dann aus deinem Override erzeugt. Eine Datei direkt in `docs/ai/local/` (etwa `rules.md`) gehört dir und ist nie ein Override einer Datei unter `.act/`; die einzige Ausnahme ist `tips.md`.

Benennt oder entfernt das Template eine Datei, die du überschreibst, hat die Überschreibung stillschweigend keine Wirkung; `act-doctor` meldet eine solche Datei mit dem ähnlichsten Namen unter `.act/`. Regel-Overrides, Rollen und eigene Skills bleiben außen vor, ebenso ein eigenes Script oder ein eigener Coding-Satz, es sei denn, ein Name ist der Anfang des anderen oder unterscheidet sich nur in der Endung.

Eine Datei `docs/project/formats/<name>.md` (`commit.md`, `changelog.md`, `release-notes.md`, `project-readme.md`) ersetzt das Format des Templates für dieses Thema vollständig.

Optionale Arbeitsmethoden (`test-first`, `spec-first`, `simple-changes`) sind Regelsätze, die die Zeile `methods` im Abschnitt Scope von `docs/ai/config.md` einschaltet. Sie werden als Importe in `docs/project/coding_rules.md` geschrieben, sodass Orchestrator und jeder Worker sie laden, und eine Gruppe lässt sich dort wie in jedem Regelsatz abwählen.

Der Ordner enthält auch optionale eigene Dateien, zum Beispiel `reminders.md` (eine Zeile „erinnere mich“ pro Zeile, mit optionalem Takt) und `security-accepted.md`.

## Eigene Skills

Dein eigener Skill liegt unter `docs/ai/local/skills/<name>/SKILL.md`; seine Werkzeugkopien (`.claude/skills/<name>/`, und `.agents/skills/<name>/` nur, wenn codex, copilot, gemini oder cursor (Alias `grok`) eingerichtet ist) schreibt `act-load-settings` beim Import.

- Ein von Hand platzierter Skill bekommt sie beim nächsten Sitzungsstart (mit `session-start-refresh` auf dem Default `block`) oder `update.py`-Lauf, oder mit `python .act/scripts/unit_copies.py`.
- Eine Kopie folgt ihrer Quelle: Eine unveränderte Kopie wird beim Sitzungsstart aufgefrischt, wenn sich die Quelle ändert, und `act-doctor` markiert eine Kopie, die du von Hand bearbeitet hast; sie bleibt erhalten. Eine, die du gelöscht hast, bleibt gelöscht.
- Ein Skill-Name, den das Template schon mitbringt, ist ein Override dieses Skills; `act-doctor` meldet ihn, bis du ihn mit `python .act/scripts/doctor.py --accept skill:<name>` behältst oder löschst (`own-rules-review`).
- `python .act/scripts/skills.py --check` prüft die `description`, und `doctor` meldet eine fehlende oder zu lange bei deinen eigenen Skills. `doctor` prüft auch das Frontmatter deiner eigenen Skills und Rollen: gültiges YAML, ein `name` gleich dem Ordner- oder Dateinamen, keine unbekannten oder ungültigen Felder.

## Eigene Rollen

Eine neue Rolle ist ihre eigene Brückenquelle: `docs/ai/local/agents/<name>.md` ist die Datei selbst, mit Frontmatter (`name`, `description`, Tier/Reasoning, `tools`) und ihren Regeln im Text.

Die werkzeugspezifische Datei unter `.claude/agents/` legen init und Update an; eine eigene Rolle bekommt sie auch beim Sitzungsstart unter dem Default von `session-start-refresh`. Existiert eine solche Datei, gehört ihr Text dir: Updates frischen nur ihre Zeilen `model` und `effort` auf.

Tier und Reasoning (bei einem Skill: `reasoning` im Frontmatter, überschreibbar durch eine Zeile mit dem Namen des Skills) lassen sich auch in der Tabelle Roles von `docs/ai/config.md` setzen.

Die Rollen des Templates tragen `omitClaudeMd: true`; eine eigene Rolle ohne das Feld lädt `CLAUDE.md` wie bisher, einschließlich der Regeln des Orchestrators, setze das Feld also, wenn sie nur die Worker-Regeln bekommen soll (siehe [Update](/agentic-coding-template-docs/de/getting-started/update/)).

Eine Ergänzung zu einer Rolle des Templates kommt in den Text ihrer Brücke `.claude/agents/<role>.md`, die kein Update ersetzt. Eine `<role>-high.md`, die die Zeile der Rolle oder das Template nicht mehr verlangt, wird mit Sicherung entfernt; setze ihre Ergänzung daher zurück in die Basis-Brücke oder in die Variante, sobald es sie wieder gibt.

Eine Datei `docs/ai/local/agents/<role>.md` mit dem Namen einer Template-Rolle (oder ihrer `-high`-Variante) ist kein Override: Sie wird übersprungen, aus ihr entsteht keine Brücke, und nichts liest sie.

## In ein anderes Projekt mitnehmen

Optionen von `act-export-settings`:

- `--all` listet auch die unveränderten Regeln auf.
- `--with-scripts`, `--with-checklists`, `--with-agents`, `--with-skills` fügen die Dateien aus `docs/ai/local/` hinzu; jede davon erzeugt eine `.zip` statt einer `.md`.
- `--with-topics` fügt die Topic-Regeln unter `docs/ai/local/rules/topics/` hinzu: ein eigenes Topic als `[+] <name>.md`, ein Override eines Topics des Templates als `[~] <name>.md` mit einem Fingerabdruck des überschriebenen Topics. Ganze Dateien, also entsteht auch hier eine `.zip`.
- `--with-formats` fügt deine Formatdateien aus `docs/project/formats/` hinzu (nur die vier oben genannten Namen), erzeugt also eine `.zip`; `act-load-settings` schreibt sie dorthin zurück.
- `--strict` bricht ab, statt einen Platzhalter einzusetzen; nutze es, wenn die Datei deine Hände verlässt.
- `--out PATH` wählt den Ort; der Default ist `.act-local/export/`. `--profile` schreibt stattdessen in dein persönliches Profil. Ein Pfad außerhalb des Projekts wird von der Prüfung `outside-root` abgelehnt: bleib beim Default-Ordner, nimm den Pfad in `outside-root-allow` auf ([Checks](/agentic-coding-template-docs/de/reference/configuration/#checks)) oder setze `ACT_OUTSIDE_ROOT=warn` für einen Lauf.

Das Script durchsucht jeden Wert nach Zugangsdaten, Mailadressen, IP-Adressen, lokalen Pfaden und internen Hosts und ersetzt einen Treffer durch einen sichtbaren Platzhalter `<setup:KIND>`. Es meldet die Zahl der Funde.

`python .act/scripts/settings_load.py plan` zeigt, was der Import täte, und schreibt nichts; ohne genannte Datei nimmt es alles aus `.act-local/import/`. Eine Datei außerhalb des Projekts lehnt `outside-root` ab: lege sie in `.act-local/import/`, erlaube ihren Ordner in `outside-root-allow` oder setze `ACT_OUTSIDE_ROOT=warn` für einen Lauf. `apply` schreibt dann, was eindeutig ist.

## Sonderfälle

- **Ein Skill oder eine Rolle trägt den Namen eines Template-Eintrags oder verlangt riskantes Frontmatter (Hooks, MCP-Server, Permission-Modi):** `act-load-settings` meldet es und schreibt es nie.
- **Eigene Topic-Regeln und Topic-Overrides:** Sie kommen nach `docs/ai/local/rules/topics/<name>.md`. Ein Topic, das dort schon mit anderem Inhalt liegt, wird als geändert gemeldet und in Ruhe gelassen; ein Override, dessen Template-Topic nicht mehr existiert, wird als tot gemeldet und nicht geschrieben; einer, dessen Template-Topic sich seit dem Export geändert hat, wird als changed-since-export gemeldet und ist von Hand zu prüfen.
- **Kein Terminal für die Frage `Write <file>?`:** Bekommt eine Settings-Datei keine Eingabe, wird sie nicht geschrieben.
