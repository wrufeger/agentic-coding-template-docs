<!-- German catalog for the reference page "scripts". One section per entry: the id is the heading, the
source hash ties the text to its English source. Edit the German text by hand; remove the todo marker when done.
Never translate commands, keys, ids or code. Maintained by scripts/gen-reference.mjs --skeleton and
scripts/check-translations.mjs; see README "Editing the site". -->

## table:act_local_tidy.py
<!-- source: b7fbdbeddce8b89c -->
Hält `.act-local/` klein. Wegwerfmaterial (Proben, Wegwerfprojekte, alte Backups, Reste früherer Versionen) sammelt sich dort ohne…

## table:act_profile.py
<!-- source: d03d0e51aa944a2a -->
Der Scope des Templates innerhalb eines Projekts — docs/ai/config.md § Scope: `profile` (minimal \| standard \| full) und `exclude` (eine durch Kommas getrennte Liste…

## table:actlib.py
<!-- source: 8911ee0e74f116a2 -->
Gemeinsame Bibliothek für jedes Script unter .act/scripts/ und .act/hooks/ — die einzige Stelle, die weiß, wie Template und Projekt aufgelöst werden…

## table:adopt.py
<!-- source: de3341acc9508788 -->
Mechanischer Ausführer einer freigegebenen Übernahmetabelle (Skill `act-adopt`, Schritte 4 und 7). Läuft aus einem Template-Checkout oder aus einem Projekt…

## table:adopt_baseline.py
<!-- source: 389721b83262d372 -->
Basisprüfung eines bestehenden Projekts vor seinem ersten Commit mit diesem Template (Skill `act-adopt`). Ein übernommenes Projekt wurde nie…

## table:adopt_config.py
<!-- source: 04acfad216fda8bc -->
Übernimmt die Einstellungen einer älteren deutschen AI-CONFIG.md (der Steuerdatei des Vorgänger-Templates) in die docs/ai/config.md des Projekts…

## table:adopt_entries.py
<!-- source: 7135d10e3e6d811e -->
Stapel-Schreiber für den Inhaltsschritt einer Übernahme (Skill `act-adopt`). Das Modell liest das alte Material in dem Format, in dem es vorliegt, und schreibt…

## table:adopt_passages.py
<!-- source: 93048cc6a37b6980 -->
Mechanisches Einfügen der eigenen Passagen eines übernommenen Projekts in docs/project/coding_rules.md und docs/README.md (Skill `act-adopt`, Schritt 6…

## table:adopt_scan.py
<!-- source: cc1b929d0ace3c8f -->
Rein lesende Sichtung der Dokumentation und des KI-Werkzeug-Materials eines bestehenden Projekts vor der Übernahme (Skill `act-adopt`). Durchläuft das Ziel…

## table:advisory.py
<!-- source: d3e6a8e4a02e0ebc -->
Warnungen des Template-Autors an Projekte, die eine betroffene Template-Version einsetzen („Advisories“). Die Template-Quelle trägt einen verwaisten…

## table:board.py
<!-- source: 4bb21fb40b4a4068 -->
Erzeugt das Board — einen vollständig abgeleiteten Schnappschuss (aktueller Branch, letzter Commit, Änderungsstand, jüngste Journal-Einträge, eine Liste „Waiting for you“…

## table:board_sections.py
<!-- source: c94031fdb5f3d6ee -->
Die Teile des Boards, die die Einrichtung des Projekts beschreiben statt seiner Arbeit, von board.py gelesen: die Template-Zeile unter „Status“, die…

## table:compact_check.py
<!-- source: 7c8d387d4d19041a -->
Prüft die Abschnitte der Archiv-Sammeldateien (`entries.py compact`) gegen ihren vollen Text sowie die monatliche Übersicht…

## table:config.py
<!-- source: fb19cffef5f5961a -->
Zeigt und setzt die Einstellungen in docs/ai/config.md ohne Modell: die Übersicht aller Einstellungen, eine einzelne Einstellung mit ihren erlaubten Werten…

## table:context_size.py
<!-- source: 9516ad1176c51fb8 -->
Kontextgröße der laufenden Claude-Code-Sitzung, für die Statuszeile („ctx 127k/250k“: Größe und Limit aus `context-hint`; „ctx 127k/250k(1M)“…

## table:doctor.py
<!-- source: 3cf9de477dcfd1f4 -->
Mechanische Hälfte des Abgleich-Skills `act-doctor` — die günstigen Prüfungen, die nach jedem Update und auf Anforderung laufen, ohne ein Modell in der…

## table:entries.py
<!-- source: c2c3cf3e6b9fc8c4 -->
Legt die kurzlebigen Eintragsdateien des Projekts an und verbucht sie — Aufgaben, Backlog-Einträge, Journal-Einträge und Einträge in docs/ai/inbox/ (Fragen…

## table:feedback.py
<!-- source: 2b08639c30cb90f8 -->
Freiwilliges Feedback eines abgeleiteten Projekts an den Template-Autor — damit aus der echten Arbeit in echten Projekten bessere Standardregeln, Scripte werden…

## table:feedback_privacy.py
<!-- source: 30db4e368a39a1b2 -->
Die Datenschutzprüfungen, die entscheiden, ob ein String als Teil einer Feedback-Nutzlast das Projekt verlassen darf (.act/scripts/feedback.py) — Muster…

## table:forge.py
<!-- source: cb93b1ee95211681 -->
Ein kleiner REST-Client für den Git-Host des Projekts (GitHub, GitHub Enterprise, GitLab.com und selbst gehostetes GitLab) — das eine Script, das die Skills…

## table:frontmatter.py
<!-- source: d5e574c6e2ab4c9a -->
Ein gemeinsamer Frontmatter-Parser für jeden „---\n...\n---\n“-Block unter .act/ und docs/ai/local/ -- früher waren es zwei: der von tiers.py…

## table:handover.py
<!-- source: ff19cd6a8442e4cc -->
Beantwortet „Kann diese Sitzung jetzt verlassen werden?“ mechanisch und rein lesend: uncommittete Änderungen, begonnene Aufgaben ohne Stand-Zeile, Inbox…

## table:i18n_check.py
<!-- source: 8238d909d48803ef -->
Prüft die Übersetzungsdateien eines Projekts auf Vollständigkeit und Konsistenz — die mechanische Hälfte des Skills `act-check-translations`. Nur Code…

## table:id_links_install.py
<!-- source: 8b674e85db3320ec -->
Einmalige Einrichtung je Rechner für die anklickbaren Eintrags-IDs (Editor-Unterstützung). Kopiert den Language Server und sein Hilfsmodul in einen Ordner je Benutzer…

## table:id_links_lsp.py
<!-- source: d929c6c7f4b8d78a -->
Language Server, der Eintrags-IDs wie T12, B7, Q3 oder U5 in Markdown-Dateien anklickbar macht, die in einem Editor geöffnet sind (VS Code, IntelliJ mit einem…

## table:incidents.py
<!-- source: daf7710df440b06d -->
Das Incident-Log. Hooks und Scripts halten fest, was schiefging, ohne jemanden aufzuhalten, und was der Mensch später sehen soll: eine geschützte Datei …

## table:info.py
<!-- source: 3bbc667bf24cde04 -->
Zeigt in einem kompakten Block, in welchem Projekt diese Sitzung arbeitet und wie es dort steht: Projektname, Ordner und Host, der Sitzungsname, den das Projekt…

## table:init.py
<!-- source: d2e5bd01a6c2fdf3 -->
Macht aus einem Checkout dieses Templates ein Projekt („here, in this clone“) oder dockt an ein bestehendes oder leeres Verzeichnis an („--target“). Zehn Schritte…

## table:integrations.py
<!-- source: e76bd501b0d52097 -->
Ermittelt, welche Wege von diesem Projekt zu seinem Repo-Host und Issue-Tracker führen (REST-Zugriff über forge.py, MCP-Server) und was jeder…

## table:log.py
<!-- source: ce74ae1a64c05aa5 -->
Schreibt eine Zeile in ai.log im Projektwurzelverzeichnis (AGENTS.md § „Logging (optional)“, .act/rules/topics/logging.md) und die kleinen Werkzeuge zum Lesen…

## table:manifest.py
<!-- source: da5917c3a95a3d83 -->
Erzeugt oder prüft .act/MANIFEST.json — einen SHA-256-Hash je Datei unter .act/, um lokale Änderungen am Template vor einem Update zu erkennen…

## table:move_doc.py
<!-- source: 0a8b407ddcba2d45 -->
Verschiebt ein Dokument (eine Datei oder einen Ordner samt Inhalt) unterhalb von docs/ an eine neue Stelle und zieht die Verweise mit, sodass eine Neuordnung…

## table:package_load.py
<!-- source: eb957add17747efa -->
Laden der aktiven Packages (der Eintrag `packages` im Lock, Ordner unter .act-local/packages/): was ein Package mitbringt, wirkt in…

## table:package_scan.py
<!-- source: e749b31f211201a8 -->
Der statische Scan eines Package-Ordners: was darin über Text hinaus auf das Projekt wirken kann. Er liest den Ordner nur - er importiert nie, führt nie aus oder…

## table:packages.py
<!-- source: a7e403eca110eda1 -->
Holt ein Package, liest es und macht es aktiv oder inaktiv: prüft einen Package-Ordner oder eine Zip gegen das Template und gibt aus, was eine Installation…

## table:recurring.py
<!-- source: 2c69ba21086ca0d2 -->
Wiederkehrende Aufgaben mit Fälligkeitsdatum. Das Projekt führt sie in einer versionierten Datei, docs/ai/recurring.md: einer Markdown-Tabelle mit der Aufgabe, ihrem…

## table:rules.py
<!-- source: 5c387e9b86e110f4 -->
Liest die *wirksamen* Regeln — die Regelsätze des Templates, nachdem die Kästchen, Ersetzungen und Ergänzungen des Projekts angewendet wurden. Ein…

## table:script_docs.py
<!-- source: 406ed1258f2c9271 -->
Erzeugt .act/scripts/README.md — eine Referenz für jedes Script unter .act/scripts/, gebaut aus der eigenen `--help`-Ausgabe jedes Scripts plus einem…

## table:security_deep.py
<!-- source: 9464a5a890a12325 -->
Sicherheitsprüfung „Art C“: ein tiefer, sprachübergreifender Scan mit Semgrep über die Dateien, die seit einem Ref (Standard: das neueste Tag) geändert wurden, oder das ganze…

## table:security_scan.py
<!-- source: 5bb99ae4ad45d9af -->
Sicherheitsprüfung Art B: eine Live-Abfrage nach Schwachstellen in Bibliotheken anhand der Lock-Dateien, die ein Ökosystem tatsächlich hat, entweder als manueller Befehl…

## table:security_secrets.py
<!-- source: 66568b2353e83790 -->
Secret-Scan über den ganzen Baum, der erste Schritt des Skills `act-security`. Die Commit-Prüfung (hooks/checks/secret_scan.py) sieht nur, was ein…

## table:seo_check.py
<!-- source: 0f59373b6b4c9139 -->
SEO-Prüfungen nur im Code über HTML, Templates, Markdown-Seiten und Framework-Konfiguration eines Projekts — die mechanische Hälfte des Skills `act-seo`. Liest…

## table:seo_crawl.py
<!-- source: b3a87b3dec4db361 -->
Crawl einer laufenden Website — die Crawl-Hälfte des Skills `act-seo`. Startet bei einer Basis-URL und folgt den internen Links desselben Ursprungs (Schema…

## table:seo_lighthouse.py
<!-- source: 2e371af94e7a7a7b -->
Lighthouse-Messung für die URLs einer laufenden Website — die Labormess-Hälfte des Skills `act-seo`. Führt eine festgelegte Lighthouse-Version aus…

## table:settings_export.py
<!-- source: 36814737f8168627 -->
`act-export-settings` — schreibt die eigenen Regelabweichungen des Projekts (und, mit einem Schalter, lokale Scripte/Checklisten) in eine portable Einstellungsdatei…

## table:settings_format.py
<!-- source: 14ab4c08ab4bec32 -->
Datenmodell, Parser und Serialisierer für die Einstellungsdatei („settings.md“) — der portable Schnappschuss der eigenen Regelabweichungen eines Projekts (und, in…

## table:settings_load.py
<!-- source: 62e3dfae2ddee264 -->
`act-load-settings` — importiert eine portable Einstellungsdatei (oder mehrere) in dieses Projekt: das Gegenstück zu settings_export.py. Führt dieselben…

## table:skills.py
<!-- source: bcef523f67d68b13 -->
Listet die Skills des Projekts wie eine Man-Page (Name plus einzeilige Beschreibung aus dem Frontmatter jeder `SKILL.md`) oder gibt die `SKILL.md` eines Skills aus…

## table:test_env.py
<!-- source: f9474166a8feec4d -->
Startet, listet und beendet die Test-Server eines Projekts auf den Ports, die es dafür reserviert hat, und räumt Übriggebliebenes auf. Ein hier gestarteter Server bekommt…

## table:tiers.py
<!-- source: c7ee14df033437f0 -->
Löst Tier/Reasoning einer Rolle -- nirgends sonst unter .act/ steht ein echter Modellname -- in ein konkretes Paar aus Modell-Alias und Effort für ein…

## table:unit_copies.py
<!-- source: 13ca1347c50f667b -->
Werkzeugkopien für die eigenen Skills und Rollen eines Projekts — ein von Hand unter docs/ai/local/skills/&lt;name>/ geschriebener Skill bekommt seine Kopien unter…

## table:update.py
<!-- source: e5451d99c921d588 -->
Holt einen neueren Stand des Templates in ein bereits initialisiertes Projekt. Zehn Schritte, immer in derselben Reihenfolge: das Template in ein temporäres Verzeichnis holen…

## table:usage.py
<!-- source: 5f4b17ec0429dca6 -->
Lokaler Nutzungszähler — wie oft jede Rolle startet, mit welchem Tier/Modell; wie oft jeder Skill, Slash-Befehl, jedes Script und jede Checkliste genutzt wird…

## table:watch_run.py
<!-- source: 19b4f2e75033a75a -->
Beobachtet einen Test- oder Probenlauf, während er noch läuft, und meldet die erste rote Zeile sofort, statt den Fehler bis…

## table:whiteboard.py
<!-- source: a13c431e0f9dbc1c -->
Das Whiteboard je Person `docs/ai/whiteboard-<identity>.md` — eine versionierte Datei für jede Person eines Projekts, von dieser Person geschrieben als…

## table:worker_block.py
<!-- source: 293c3afb1cce9e83 -->
ein gemeinsamer Test von update.py und packages.py für „in diesem Projekt läuft ein Worker“.

## table:worker_scopes.py
<!-- source: 36befd99eb8517bd -->
Gibt den festgehaltenen Write Scope eines Workers DIESER Sitzung frei, der nachweislich beendet ist. Der Agent/Task-Start des Orchestrators hält einen Eintrag fest…

## _intro
<!-- source: 374e60a4342af8ad -->
Eine Zeile je Script unter `.act/scripts/`; die Abschnitte je Script weiter unten sind jeweils die eigene `--help`-Ausgabe des Scripts, nicht von Hand abgetippt. Neu erzeugen mit `python .act/scripts/script_docs.py`, nachdem die Argumente eines Scripts geändert wurden — `--check` erkennt Abweichungen, und `doctor.py` meldet sie als Befund.
