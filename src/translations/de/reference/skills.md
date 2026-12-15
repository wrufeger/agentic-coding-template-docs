<!-- German catalog for the reference page "skills". One section per entry: the id is the heading, the
source hash ties the text to its English source. Edit the German text by hand; remove the todo marker when done.
Never translate commands, keys, ids or code. Maintained by scripts/gen-reference.mjs --skeleton and
scripts/check-translations.mjs; see README "Editing the site". -->

## act
<!-- source: 6cc3b156d2cf783d -->
Verwenden, wenn gefragt wird, welche Skills oder Befehle es gibt, nach einer Skill-Liste oder den Anweisungen eines Skills, nach den Einstellungen, dem Stand oder der Template-Version, oder bei einem bloßen /act, /act-config, /act-info oder /act-version. Führt keinen Skill aus.

## act-a11y
<!-- source: 7eb0175e6aafb2dc -->
Verwenden, wenn gebeten wird, Barrierefreiheit zu prüfen, die Nutzung mit Tastatur oder Screenreader oder WCAG für eine Seite oder Komponente. Nicht für den Abgleich eines Builds mit seinem Design - dafür act-design-build.

## act-adopt
<!-- source: d98fafb4b6e3a2c3 -->
Verwenden, um ein neues Projekt aus diesem heraus zu starten oder um die Doku oder KI-Werkzeuge eines anderen Projekts zu übernehmen (altes oder fremdes Template, eigene Struktur). Nicht, um den aktuellen Ordner einzurichten - dafür act-setup.

## act-audit-docs
<!-- source: 25b61388b8f23dde -->
Verwenden nach einer Feature-Welle, vor einer Übergabe oder wenn docs/project veraltet sein oder dem Code widersprechen könnte. Nicht für Template-Abweichungen - dafür act-doctor.

## act-bug
<!-- source: 6c6156149b1609de -->
Verwenden, wenn ein Bug gemeldet wird, etwas kaputt ist oder gebeten wird, ein bestimmtes Verhalten zu debuggen oder zu beheben. Endet mit der Behebung, belegt durch einen Test. Nicht für Aufräumen oder Refactoring, das nebenbei auffällt.

## act-check-translations
<!-- source: b9490d4a4008f44a -->
Verwenden, wenn gebeten wird, Übersetzungen oder i18n zu prüfen, ob alle Sprachen vollständig sind, oder nach dem Hinzufügen einer Sprache oder neuer UI-Texte. Meldet fehlende, unbenutzte oder nicht passende Schlüssel.

## act-commit
<!-- source: bc9c8421578dc4b5 -->
Verwenden direkt nach der Abnahme einer Aufgabe, wenn ihr Beleg vorliegt, oder wenn gebeten wird, abzuschließen und zu committen. Wird nie von einem Sub-Agent ausgeführt.

## act-compact
<!-- source: a39880ebaa4db9df -->
Verwenden, wenn der Sitzungsstart meldet, dass eine Archiv-Verdichtung fällig ist, oder wenn gebeten wird, das Archiv oder das Journal zu verdichten oder zusammenzuführen. Wird nie von einem Sub-Agent ausgeführt.

## act-config
<!-- source: 2d5431fb688b1091 -->
Verwenden, wenn gebeten wird, eine Einstellung in docs/ai/config.md anzuzeigen oder zu ändern („act-config“, „setze feedback auf manual“). Nicht für die Rollen-Tabelle.

## act-deps
<!-- source: 12f850f5c5052c79 -->
Verwenden, wenn Abhängigkeiten veraltet sind, ein Security Advisory zu prüfen ist oder gebeten wird, Pakete zu aktualisieren oder das Alter der Abhängigkeiten zu prüfen. Aktualisiert in kleinen, nachvollziehbaren Schritten, nach jedem mit grünen Checks.

## act-design-assets
<!-- source: a45e87b638b15f9c -->
Verwenden, wenn gebeten wird, ein Logo, Icons, ein Favicon-Set, eine Illustration oder ein Produktbild zu gestalten, das im Projekt bleiben soll. Nicht für Wegwerf-Entwürfe - dafür act-design-ideas.

## act-design-build
<!-- source: c3d791bb243bbfa5 -->
Verwenden, wenn gebeten wird, eine Komponente nach einem Screenshot zu bauen, eine über act-design-ideas gewählte Variante umzusetzen oder einen Seitenentwurf in Code zu überführen. Nicht zum Erkunden von Optionen - dafür act-design-ideas.

## act-design-ideas
<!-- source: b403e5b9f1ccb8e5 -->
Verwenden, wenn gebeten wird um Design-Ideen, Varianten für eine Komponente oder Seite, oder wie etwas aussehen könnte, bevor es Code gibt. Nicht zum Bauen der gewählten Variante - dafür act-design-build.

## act-doctor
<!-- source: 5e6e339702b82934 -->
Verwenden, um Abweichungen vom Template zu prüfen, nach einem Update oder wenn gefragt wird, ob lokale Overrides noch sinnvoll sind. Standardmäßig günstige mechanische Prüfungen. Nicht zum Durchführen eines Updates - dafür act-update.

## act-export-settings
<!-- source: ef5ab6aa58ffd540 -->
Verwenden, um das Setup dieses Projekts an ein neues Projekt zu übergeben oder um zu prüfen, was ein Settings-Export preisgeben würde, bevor er irgendwohin geht. Schreibt eine portable Settings-Datei.

## act-feedback
<!-- source: 8879808a040309e5 -->
Verwenden, wenn gebeten wird, Feedback zu senden, „ans Template zurückzumelden“ oder bei „feedback: <Text>“, oder wenn eine Regel, ein Workflow, ein Script oder ein Skill des Templates geholfen hat, versagt hat oder fehlte. Sendet nie Projektspezifisches.

## act-handover
<!-- source: eecf2986299098d5 -->
Verwenden, wenn der Mensch die Sitzung übergeben oder verlassen will - „übergib“, „kann ich die Sitzung schließen“, „ist /clear sicher“, „neue Sitzung“. Endet bereit für ein bloßes „weiter“. Löscht nie von sich aus.

## act-idea
<!-- source: 9952106372446048 -->
Verwenden, wenn ein Feature, eine Idee oder ein Änderungswunsch vorgeschlagen wird: „können wir X ergänzen“, „es wäre gut, wenn“. Endet damit, dass die Entscheidung als Backlog-Eintrag und Aufgabe abgelegt ist. Nicht zum Planen eines entschiedenen Blocks - dafür act-prepare.

## act-info
<!-- source: 4ede4f23b3a50d3d -->
Verwenden, wenn gefragt wird, in welchem Projekt, Ordner, Branch oder mit welcher Template-Version diese Sitzung arbeitet oder was hier offen ist („act-info“). Rein lesend. Nicht für die neueste Version - dafür act-version.

## act-integrations
<!-- source: 8821036ff5ff9bea -->
Verwenden, wenn gefragt wird, welcher GitHub- oder GitLab-Zugriff besteht oder welche MCP-Server oder Tools zum Projekt passen, vor act-pr oder act-issue ohne aktuelle Integrations-Datei oder nachdem sich ein Token oder MCP-Server geändert hat. Hält den Zugriff lesend fest; richtet einen MCP-Server erst nach einem Ja ein.

## act-issue
<!-- source: 7cf5b844054cc223 -->
Verwenden bei „zeig die Issues“ oder Stories, „zeig Issue 42“, zum Erstellen, Kommentieren oder Schließen eines GitHub- oder GitLab-Issues oder bei „fang mit Issue 42 an“. Nicht für Pull oder Merge Requests - dafür act-pr.

## act-load-settings
<!-- source: 5778ff9f687934f2 -->
Verwenden, wenn eine settings.md- oder settings.zip-Datei (Ausgabe von act-export-settings) zum Einspielen in dieses Projekt übergeben wird. Nicht für einen Konflikt bei einem Template-Update - dafür act-update.

## act-packages
<!-- source: 8654ac68e231e905 -->
Verwenden, wenn gebeten wird, ein Package aufzulisten, zu holen, zu installieren, zu aktualisieren oder zu entfernen (Regeln, Skills, Rollen, Prüfungen von außerhalb des Templates), bei „/act-packages“ oder wenn ein installiertes Package eine neuere Version hat. Wartet auf dein Ja.

## act-perf
<!-- source: 04c01c52bcb041f7 -->
Verwenden, wenn etwas als langsam gemeldet wird oder gebeten wird, eine benannte Seite, Query oder einen Endpoint zu beschleunigen. Endet damit, dass genau dieser Teil messbar schneller ist. Nicht für verhaltenserhaltendes Umstrukturieren - dafür act-refactor.

## act-pr
<!-- source: 5bb88e19ac75755b -->
Verwenden, wenn gebeten wird, einen Pull Request zu öffnen, einen Merge Request anzulegen, eine PR-Beschreibung zu schreiben oder bei „schick diesen Branch ins Review“. Nicht für Issues - dafür act-issue; nicht für lokale Commits - dafür act-commit.

## act-prepare
<!-- source: 4fc4b4126b51c792 -->
Verwenden beim Planen eines größeren Features oder Blocks, bei „plane das durch“, vor Arbeit, die unbeaufsichtigt laufen soll, oder wenn der Mensch nicht da ist. Nicht für eine erste Idee, der noch eine Entscheidung fehlt - dafür act-idea.

## act-refactor
<!-- source: 27f78c7cc7fe0dd3 -->
Verwenden, wenn gebeten wird, bestehenden Code zu refactoren, aufzuräumen oder umzustrukturieren, ohne zu ändern, was er tut. Nicht, um Code schneller zu machen - dafür act-perf.

## act-release
<!-- source: 7e9920f6c226c073 -->
Verwenden, wenn gebeten wird, ein Release vorzubereiten, eine neue Version zu veröffentlichen oder zu taggen oder einen Changelog zu erzeugen. Nicht für gewöhnliche Commits - dafür act-commit.

## act-security
<!-- source: 41072d1875101f6e -->
Verwenden, wenn die vollständige Sicherheitsprüfung des ganzen Projekts fällig ist (alle 90 Tage über docs/ai/recurring.md), wenn nach einer Sicherheitsprüfung des ganzen Projekts gefragt wird oder wenn act-release sie vor dem Taggen aufruft. Nicht für einen einzelnen Commit - dafür sind die Commit-Prüfungen zuständig.

## act-seo
<!-- source: 207b7b72e001314f -->
Verwenden, wenn gebeten wird, SEO zu prüfen, warum Seiten in der Suche schlecht gefunden werden, nach Lighthouse-Werten, nach der Seitengeschwindigkeit oder vor dem Start einer Website. Standard ist eine Codeprüfung; Crawl und Lighthouse nur auf Wunsch.

## act-setup
<!-- source: 907e2d0d729a87b9 -->
Verwenden, um in einem frischen Template-Klon ein Projekt einzurichten („Setup“, „initialisieren“, „installieren“, „richte … ein“, „neues Projekt“). Nicht, um bestehende Doku zu übernehmen - dafür act-adopt.

## act-test-gap
<!-- source: 2b206fa9366a3b3c -->
Verwenden, wenn gebeten wird, Testlücken zu finden, die Testabdeckung eines Bereichs zu prüfen, Tests für bestehenden Code nachzuholen oder eine redundant gewachsene Test-Suite auszudünnen. Endet mit einer nach Risiko geordneten Liste der echten Lücken.

## act-update
<!-- source: e9e42150933f95b7 -->
Verwenden, um auf eine neuere Template-Version zu prüfen oder sie einzuspielen, oder wenn gefragt wird, welche Template-Version installiert oder die neueste ist („aktualisiere das Template“, „act-update“). Nicht, um lokale Abweichungen zu prüfen - dafür act-doctor.

## act-version
<!-- source: e677d19f5aac395c -->
Verwenden, wenn gefragt wird, welche Template-Version installiert ist oder welche Releases die Quelle anbietet („act-version“, „gibt es ein neueres Release“). Nicht, um ein Update einzuspielen - dafür act-update.

## _intro
<!-- source: 46565377cf8cbe79 -->
Ein Skill ist eine wiederverwendbare Prozedur, die der Assistent auf Anfrage oder dann ausführt, wenn seine Beschreibung zur Situation passt.
