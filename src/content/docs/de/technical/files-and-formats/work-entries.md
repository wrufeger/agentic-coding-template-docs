---
title: Inbox, Aufgaben und Journal
description: Ordner, Kopffelder, Statusablauf, Archiv, Compacting und Id-Vergabe hinter den Einträgen unter docs/ai/.
sidebar:
  order: 1
sourceHash: c40247ab487244d7e1662638881cde077a6016a4016f54dce2b9cfc34720f081
---

Diese Seite ergänzt die Mechanik hinter [Inbox, Aufgaben und Journal](/agentic-coding-template-docs/de/concepts/work-entries/): die Dateien und ihre Kopffelder, den Statusablauf, wie Archiv und Compacting arbeiten und wann ein Eintrag seine Id bekommt.

## Ordner

| Ordner | Enthält | Geschrieben von |
| :--- | :--- | :--- |
| `docs/ai/inbox/` | alles, was auf einen Menschen wartet | du und der Assistent |
| `docs/ai/work/tasks/` | offene Aufgaben, auch Arbeit, die ein Werkzeug für den Assistenten anlegt (`config-scaffold`, `translate-scaffold`) | der Assistent |
| `docs/ai/work/backlog/` | Ideen und Änderungswünsche, noch nicht gebaut | der Assistent |
| `docs/ai/work/ledger/` | das Journal, ein Eintrag pro Schritt | der Assistent |
| `docs/ai/work/archive/` | erledigte Einträge, die das Projekt behält | der Assistent |
| `docs/ai/whiteboard-<identity>.md` | ein Whiteboard pro Person | du |
| `docs/ai/recurring.md` | wiederkehrende Aufgaben mit Intervall und nächstem Fälligkeitsdatum (`act-doctor` 14 Tage, `act-audit-docs` 30 Tage, `act-security` 90 Tage) | `recurring.py`, die Skills |

Worker (Sub-Agenten) schreiben nie nach `docs/ai/`; das tut nur der Hauptassistent (siehe [Rollen](/agentic-coding-template-docs/de/concepts/roles/)).

Die Projektdokumentation unter `docs/project/` ordnet `R-docs-order`: eine `README.md` mit einer Zeile pro Datei und Unterordner in jedem Ordner mit fünf oder mehr Einträgen, und ein Thema pro Datei.

Eine Datei, die das Template über ihren Pfad liest (`testing.md`, `architecture.md`, `coding_rules.md` …), bleibt die Einstiegsdatei, wenn sie über etwa 300 Zeilen wächst; ihre Teile liegen im gleichnamigen Ordner daneben. `testing.md` führt kein Laufprotokoll. Eine Konzeptdatei wird archiviert, sobald sie entschieden oder gebaut ist, mit demselben `entries.py archive <path>` wie jeder Eintrag.

## Kopffelder

Jede Datei beginnt mit YAML-Frontmatter zwischen zwei `---`-Zeilen, damit Markdown-Editoren und Forges die Felder als Metadaten zeigen. Aufgaben, Backlog-Einträge, Journal-Einträge und das Archiv nutzen dasselbe Frontmatter. Einträge im älteren schlichten Kopfformat werden weiter gelesen, und `act-update` schreibt vorhandene einmal um.

| Feld | Bedeutung |
| :--- | :--- |
| `id` | die kurze Id (`Q12`, `U3`, `T7`, `B5`); Journal-Einträge haben keine |
| `kind` | nur Inbox: `question`, `todo`, `report` oder `note`; ein Eintrag ohne `kind` zählt als `todo` |
| `for` | an wen der Eintrag gerichtet ist: `all` oder die Workspace-Identität einer Person; bei einer Aufgabe heißt `all` oder kein Feld: geteilt |
| `status` | `open`, `answered` oder `done` |
| `created` | der Zeitpunkt der Anlage |
| `started`, `finished` | bei einer Aufgabe: die erste Arbeitsstand-Zeile oder `entries.py start T7` schreibt `started:`; das Archivieren schreibt `finished: <Zeitstempel>` darunter (sonst unter `created:`) |
| `by` | `by: assistant` nur noch an einem älteren Todo, das ein Werkzeug für den Assistenten selbst angelegt hat: Board und Sitzungsstart listen es als eigene Arbeit des Assistenten, nicht unter „Waiting for you“. Solche Arbeit ist jetzt eine Aufgabe (`config-scaffold`, `translate-scaffold` und eine Antwort, auf die der Assistent wartet); `act-update` bietet an, ein altes in eine Aufgabe zu verschieben |
| `triage` | `triage: open` markiert ein Quick Capture, das der Assistent noch sortieren muss |
| `decision` | `decision: open` an einem Backlog-Eintrag, mit `inbox-decisions: at-start` |

Journal-Dateien heißen `YYYY-MM-DD-<slug>.md`. Ein Eintrag mit `done` wird archiviert, egal welcher Art; das Archivieren setzt bei einem Inbox-Eintrag `status: done`.

## Eintragsarten und Statusablauf

| `kind` | Id | Was es ist | Statusablauf |
| :--- | :--- | :--- | :--- |
| `question` | `Q12` | eine Entscheidung oder Frage an dich; du antwortest unter dem Label `**Answer:**` | `open` → `answered` → `done` |
| `todo` | `U3` | ein Schritt, den nur ein Mensch tun kann, abgelegt, sobald er umsetzbar ist | `open` → `done` |
| `report` | keine | der lesende Bericht eines Werkzeugs, nur wo eine Person ihn angefordert hat, zum Beispiel der Übernahmebericht; `doctor --inbox` schreibt seine Befunde ins Journal, und Vorfälle gehen als Feedback hinaus | `open` → `done` (gelesen) |
| `note` | keine | deine eigene Notiz; der Assistent antwortet darunter | `open` → `answered` → `done` |

Eine Antwort, die der Assistent versprochen hat, oder eine Gegenprüfung, die er von einer anderen Sitzung erwartet, kommt in den Stand der offenen Aufgabe, zu der sie gehört (`entries.py state <id> --wait`), sonst in eine neue Aufgabe, nie in ein `todo`, das ist für eine Person; so überlebt das Versprechen die Sitzung. `act-commit` fragt „wartet jemand?“, bevor es berichtet.

Der Assistent legt Einträge mit `python .act/scripts/entries.py new <kind> <title>` an; die [Script-Referenz](/agentic-coding-template-docs/de/reference/scripts/#entriespy) listet jede Option.

## Format einer Frage

Eine Frage ist eine Datei pro Frage. Ihre Überschrift ist die Frage selbst und endet mit einem Fragezeichen. Darunter steht ein Hinweis von höchstens drei Sätzen ohne Liste; Hintergrund und Gründe bleiben in dem Backlog-Eintrag oder Konzept, das sie nennt.

Dann 2-5 Optionen als Zeilen `- **a)** …` (keine nummerierte Liste), je ein bis zwei Zeilen mit dem Aufwand, mit einer Leerzeile davor, dazwischen und danach. Eine empfohlene Option steht immer zuerst, als a), und ist direkt hinter dem Buchstaben mit `(Recommended)` markiert (`(Empfehlung)` bei `language-docs: de`), nicht fett; ihr Grund schließt die Zeile in einem Satz ab.

Zusammengehörige Entscheidungen dürfen als nummerierte Teile in einer Datei stehen (`**1. PART**`, Optionen darunter, in jedem Teil wieder ab a)); die Antwort lautet dann `Q<n> 1a 2b`. Eine Frage ohne sinnvolle Optionen bleibt freier Text.

`entries.py new question` beendet die Datei mit einem leeren Label `**Answer:**` (`**Antwort:**` bei `language-docs: de`); die Antwort kommt darunter.  Vor dem Verbuchen liest der Assistent die Datei erneut, damit sie nie unter einem zweiten Label landet.

Auch eine Frage mit gegebener `--id` (oder `--formerly`) bekommt das Label. Ein Text, der schon eine Zeile mit einem Antwort-Label beginnt, auf Englisch oder Deutsch, oder eine Frage mit `--status answered`, bekommt kein zweites.

Eine Notiz bekommt eine Antwort in einem angehängten Block von höchstens drei Zeilen Text, nie in deinen eigenen Worten. Deine Worte werden nie geändert oder gelöscht, nur darunter kommentiert.

## Quick Capture

Eine Chat-Nachricht, die mit `todo:`, `note:` oder `idea:` beginnt (Groß-/Kleinschreibung egal), legt der `UserPromptSubmit`-Hook ohne Modellaufruf ab, wenn [`quick-capture`](/agentic-coding-template-docs/de/reference/configuration/#inbox) an ist (Standard).

- `todo:` und `note:` werden Inbox-Einträge mit `triage: open`.
- `idea:` wird ein neuer Abschnitt am Ende deines Whiteboards.
- Der Assistent bearbeitet jeden Eintrag mit `triage: open` direkt nach den beantworteten: Er entscheidet, für wen ein Todo ist, oder macht daraus einen Backlog-Eintrag, oder er antwortet unter einer Notiz.
- Wo der Hook nicht läuft, legt der Assistent die Nachricht selbst ab (`R-human-capture`), mit `entries.py new todo|note --triage`, das dieselbe Zeile `triage: open` schreibt.

## Einträge schreiben und pflegen

Der Assistent schreibt Einträge direkt nach dem Schritt, der sie erzeugt hat ([`R-work-record-now`](/agentic-coding-template-docs/de/reference/rules/#r-work-record-now)). Wird eine Antwort verbucht, ein Commit gemacht oder eine Aufgabe beendet, bringt er im selben Schritt auch die offenen Einträge auf den neuesten Stand, die dieser Schritt berührt: korrigiert, oder archiviert, sobald abgedeckt.

Eine Ergänzung zu einem offenen Eintrag wird in den Abschnitt eingearbeitet, den sie ändert, und ersetzt den veralteten Text des Assistenten, nie als Nachtrag darunter.

Die Reihenfolge ist die Information: `## History` mit einer Zeile pro Ereignis und, zuletzt nach `---`, `## Open` (Überschriften in `language-docs`).

`## Open` enthält die Optionen einer Frage und das Antwort-Label als letzte Zeile, die fehlenden Teile einer Aufgabe oder eines Backlog-Eintrags oder den Schritt eines Todos für dich. Ein Todo enthält nur noch offene Schritte: ein teilweise erledigtes wird auf den Rest gekürzt, und die schon versuchten Wege stehen in einer Zeile „Checked:“.

Ein Punkt, der von einem Eintrag an einen anderen übergeben wird, steht zuerst im empfangenden Eintrag, mit seiner Herkunft, und erst dann vermerkt der Abgebende die Übergabe.

## Archiv

Nichts verlässt `docs/`, bevor es in seiner Monatsdatei steht: Ein erledigter Eintrag wird nie gelöscht, nur archiviert und später von `act-compact` zusammengefasst.

Der frühere Schlüssel `done-entries` und der Befehl `entries.py purge` sind weg (eine übrig gebliebene Zeile wird ignoriert und vom Update entfernt, ein `purge`-Aufruf gibt einen Hinweis aus), und ein Projekt mit `done-entries: delete` archiviert wie jedes andere.

Erledigte Aufgaben, Backlog-Einträge, bearbeitete Inbox-Einträge sowie entschiedene oder gebaute Konzeptdateien wandern unter ihrem alten Namen nach `docs/ai/work/archive/`. Der Assistent tut das, wenn er eine angenommene Aufgabe abschließt (`act-commit`). Ein einzelner Eintrag geht mit `entries.py archive <id|file>`, und Links auf ein Konzept folgen ihm.

- Bilder und andere Dateien, die der Eintrag neben sich verlinkt (ein eingefügtes `img.png`), wandern mit; allgemeine oder schon vergebene Namen bekommen die Eintrags-Id davor (`Q12-img.png`), und Links werden umgeschrieben.
- Eine Datei, die eine andere Markdown-Datei unter `docs/` noch verlinkt, wird kopiert statt verschoben.
- Alles wird vor dem ersten Schreiben geplant, ein Fehler hinterlässt also nichts Halbfertiges.
- `doctor` meldet Dateien unter `docs/ai/inbox/` und direkt in `docs/ai/` (die Bilder der Whiteboards), die keine Markdown-Datei verlinkt (Art `orphan-file`), zum Beispiel ein Bild, das nach dem Archivieren von Hand zurückblieb.
- `doctor` vermerkt außerdem eine offene Aufgabe oder einen Backlog-Eintrag, dessen Abschnitt `## Open` einen schon erledigten Eintrag nennt (`entry-waits-done`), und einen Backlog-Eintrag mit `decision: open`, der keine offene Frage nennt (`decision-no-question`).

### Compacting

Tausend Einzeldateien in einem Ordner sind in einer IDE unlesbar. Sagt `archive-compact` in `docs/ai/config.md` § Archive es so, meldet der Sitzungsstart, dass Compacting fällig ist, und nennt die Zahl der zusammenzufassenden Einträge.

Der Skill `act-compact` läuft an der nächsten Aufgabengrenze (im Team-Modus nur auf dem Default-Branch); kein Worker ist beteiligt.

Die Meldung zählt Einträge so, wie `entries.py compact` sie datiert (nach dem Tag, an dem Git sie archiviert hat), zählt also nie Einträge, die `compact` liegen ließe.

`entries.py compact` fasst archivierte und Journal-Einträge, die älter als eine Woche sind, zu einer Datei pro Art und Monat zusammen (`Q-2026-09.md`, `ledger-2026-09.md` ..., Konzeptdateien in `other-2026-09.md`), mit einem verankerten Abschnitt pro Eintrag, jeder wortgetreu.

- Links werden auf die Anker umgeschrieben, und der Dateikopf nennt den Commit, der den vollen Text noch hält.
- `--plan` zeigt eine Vorschau; ein zweiter Lauf ändert nichts; es verweigert, solange eine zusammenzufassende Datei uncommittet ist.
- Für jeden Monat mit einem Q-, T-, B- oder U-Abschnitt schreibt es auch die Übersicht `archive/YYYY-MM.md`: eine Zeile pro Eintrag mit Link auf seinen Abschnitt, seinem Titel und seinem Status. Eine vorhandene Übersicht, auch eine handgeschriebene, bekommt nur die Zeilen der Einträge, die sie noch nicht aufführt.
- Nichts wird gekürzt. Der volle Text jedes Eintrags bleibt in Git.

`compact_check.py` vergleicht jeden Abschnitt mit dem Original in Git: Ids, Hashes, Versionen, Daten, Pfade, Zahlen und jede Zeile, die du geschrieben hast, markiert oder nicht, müssen erhalten bleiben; eine Zeile darf auch als der Link stehen, zu dem `compact` sie umgeschrieben hat.

Nach einem normalen Zusammenfassen meldet es nichts; ein Problem deutet auf eine Handänderung oder einen Fehler.

Ein von Hand gelöschter Abschnitt wird gemeldet, und `--restore` stellt einen Abschnitt in voller Länge wieder her.

## Whiteboard

Jede Person hat ihre eigene Datei `docs/ai/whiteboard-<identity>.md`, wobei `<identity>` der Kurzname in `.act-local/identity.json` ist. Sie ersetzt die Ideen-Datei `docs/ai/concept/ideas-<identity>.md`; die Ordner `docs/ai/concept/` und `docs/ai/proposals/` sind abgeschafft. Konzeptseiten liegen unter `docs/project/concepts/`, und ein offener Regelvorschlag wird eine Inbox-Frage.

Der Sitzungsstart legt `.act-local/identity.json` aus `git config user.name` an, wenn sie fehlt oder kein `identity` hat (ein frischer Klon, ein zweiter Rechner). `python .act/scripts/board.py --identity <name>` setzt oder ändert den Namen.

- Jeder Eintrag ist ein eigener Abschnitt `## <Art>: <Titel>`, damit zwei Personen nie dieselbe Datei bearbeiten. Die Art ist `Idea:` (auch der Standard ohne Art), `Bug:`, `Note:`, `Reminder <YYYY-MM-DD>:` oder `Reminder after <Ereignis>:`.
- Ein Eintrag, an dem noch geschrieben wird, bleibt unberührt, bis du sagst, dass du fertig bist.
- Ein bearbeiteter Eintrag wandert wortgetreu in den Backlog-Eintrag, die Aufgabe oder das Konzept, das daraus wurde, und verlässt die Datei im selben Schritt.
- `python .act/scripts/whiteboard.py --check` weist darauf hin, wenn eine Datei `###`-Überschriften, aber keinen `## `-Eintrag hat (sie zählen als ein Block).
- Die Antwort auf `idea:` nennt die aus der Überschrift gelesene Art und was folgt, zum Beispiel dass der Sitzungsstart eine Note nicht meldet.

## Board und Statuszeile

Das Board wird beim Sitzungsstart und nach Git-Befehlen neu geschrieben, die den ausgecheckten Stand ändern. Unter Status nennt es ein Template-Update, das auf die Installation wartet (`Template update available: 2.4.0`). Eine `critical`-Warnmeldung für die installierte Template-Version steht direkt unter dem Titel (siehe [Warnmeldungen](/agentic-coding-template-docs/de/getting-started/update/#warnmeldungen)).

Wohin das Board geht, bestimmt der Schlüssel `board`:

| `board` | Geschrieben nach |
| :--- | :--- |
| `docs` (Standard) | `docs/ai/board.md`, von Git ignoriert |
| `shared` | zusätzlich ein versioniertes `docs/ai/board-<identity>.md`, beim Commit geschrieben |
| `local` | unter `.act-local/` |

Wird eine Liste gekürzt, sagen es das Board und der Auszug beim Sitzungsstart: `- … +N more (docs/ai/inbox/)` unter einer gekürzten Gruppe oder der Liste der beantworteten, und das `+N more` des Auszugs zählt jeden offenen Eintrag, der nicht gezeigt wird. Eine zweite erzeugte Datei, `.act-local/inbox-<identity>.md`, sammelt den vollen Text jedes offenen Eintrags an dich.

Die Statuszeile zeigt eine Zeile mit nur dem, was neu ist, zum Beispiel `act · RUN · new: 1 question, 2 todos, /act-update · ctx 220k/250k`:

- der führende Status, aus den Hooks der Sitzung (Hintergrundaufgaben bei `Stop` und das Worker-Register): `RUN`, solange der Assistent arbeitet, `WAIT n (agent 1, shell 1)`, solange er auf Hintergrundarbeit oder einen laufenden Worker wartet, `IDLE`, wenn nichts bekannt ist, was diese Sitzung gestartet hat und noch läuft; ist der Zustand unbekannt, steht kein Status da (`status-activity`, Standard `on`);
- jede offene Frage an dich, bis sie beantwortet ist, ein offenes Todo in seinen ersten 24 Stunden und `/act-update`, solange ein Template-Update wartet;
- die Kontextgröße mit dem Limit `context-hint` (`ctx 127k` ohne Limit; ein größeres Modellfenster folgt in Klammern, `ctx 125k/250k(1M)`);
- eine `critical`-Warnmeldung für die installierte Version direkt nach `act` und dem Status, als `⚠ A<n>`;
- Aufgaben, Reports, Notizen und ältere Todos bleiben auf dem Board.

Eine gestartete Aufgabe zählt als wartend, und das Board markiert sie mit „(waiting)“, wenn ihre letzte Statuszeile mit `entries.py state <id> --wait` geschrieben wurde, älter als `task-wait-hours` ist oder ein offenes Todo oder eine offene Frage sie nennt. Die Schlüssel stehen in der [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#status-line).

Der aktuelle Arbeitsstand selbst liegt im von Git ignorierten `.act-local/state/`, nicht in der Aufgabendatei; `entries.py state` hängt die Zeile außerdem mit Datum an den Abschnitt `## History` (`## Verlauf`) der Aufgabe an und legt ihn an, wenn er fehlt.

## Wegwerfmaterial

Proben, Wegwerfprojekte, Klone und Hilfsdateien entstehen nur, wenn die Arbeit sie braucht, und nur unter `.act-local/tmp/<task-id>-<slug>/` (`.act-local/tmp/<YYYYMMDD>-<slug>/` für Arbeit ohne Aufgabe, etwa einen Skill-Lauf oder einen Doctor-Bericht): nie im System-Temp-Verzeichnis und nie direkt unter `.act-local/` (`R-work-throwaway`).

- Wer sie anlegt, entfernt sie nach Gebrauch; ein Worker sagt das in seinem Ergebnis. Ein nur lesender Worker (`Write scope: none`) entfernt nichts: Er nennt den Ordner, und die Hauptsitzung entfernt ihn nach der Abnahme.
- `.act-local/tmp/` steht jedem Worker offen, egal welchen `Write scope:` er hat.
- Eine Probe setzt nie ein Zugriffsrecht, das ihr Besitzer nicht allein zurücknehmen könnte, und nimmt jedes Recht zurück, das sie gesetzt hat.
- Committet der Assistent eine Aufgabe, entfernt `act-commit` die Ordner dieser Aufgabe (`act_local_tidy.py --task <id>`). Ein einzelner Ordner geht mit `--folder <task-id>-<slug>` oder `--folder <YYYYMMDD>-<slug>`.
- Was übrig bleibt, räumt `act-local-tidy` beim Sitzungsstart nach 7 Tagen ab, es sei denn, der Name beginnt mit der Id einer offenen Aufgabe oder `act-local-keep` nennt ihn (siehe die [Konfigurationsreferenz](/agentic-coding-template-docs/de/reference/configuration/#checks)).

## Solo- und Team-Modus

Der Schlüssel `mode` (`solo` oder `team`) ändert eines: wann ein Eintrag seine kurze Id bekommt.

- **`solo`**: Der Assistent vergibt die Id sofort.
- **`team`**: Nur wer den Eintrag auf dem Default-Branch ablegt, vergibt sie (`entries.py assign`), damit zwei Personen nie dieselbe Nummer vergeben. Bis dahin zitierst du den Dateinamen, zum Beispiel `T-<identity>-<YYYYMMDD-HHMM>-<slug>.md`.

Dateinamen, Orte und Formate sind in beiden Modi gleich, du kannst also jederzeit wechseln; bereits vergebene Ids bleiben. Siehe [Im Team arbeiten](/agentic-coding-template-docs/de/guides/team/).

## Sonderfälle

- **Ältere schlichte Köpfe:** Ein Eintrag im älteren schlichten Kopfformat wird weiter gelesen; `act-update` schreibt ihn einmal um.
- **Alte Inbox-README:** Ein Update ersetzt die Inbox-README eines bestehenden Projekts nicht, sie zeigt also vielleicht noch die ältere Form einer Frage.
- **Copilot:** Wo der Quick-Capture-Hook nicht läuft, legt der Assistent `todo:`- und `note:`-Nachrichten selbst ab.
