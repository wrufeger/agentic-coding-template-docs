---
title: Die Sicherheitsprüfung im Detail
description: Welche Muster der Scan meldet, wie die Abhängigkeitsabfrage läuft, die tiefe Prüfung und die Sonderfälle der Sicherheitsprüfung.
sidebar:
  order: 2
sourceHash: 677da33fe67e906940b12f3e481df4da29ce74cbc1cdbfec18de3c3ce7b19b9f
---

Diese Seite ergänzt die Mechanik hinter [Sicherheitsprüfung](/agentic-coding-template-docs/de/guides/security-check/): die gefährlichen Muster und wie der Scan SQL liest, die Abhängigkeitsabfrage, die tiefe Prüfung und die Sonderfälle.

## Gefährliche Muster

Bei `git commit` werden die hinzugefügten Zeilen nach Konstrukten wie `eval`/`exec`, `shell=True`, `pickle.loads`, `yaml.load` ohne sicheren Loader, `v-html`, `innerHTML =` und per Zeichenkettenverkettung gebautem SQL durchsucht.

- Gesucht wird nur nach den Coding-Regelsätzen, die du in `docs/project/coding_rules.md` eingeschaltet hast.
- Diese Regelsätze lädt der Scan nur für einen Commit. Ein kaputtes `rules.py` oder eine `coding_rules.md` in cp1252 sperrt so nicht mehr jeden Shell-Befehl mit `git`; ein Commit sperrt weiterhin mit der Absturzmeldung.

### SQL

Die SQL-Prüfungen verlangen eine Anweisungsstruktur (`SELECT ... FROM`, `INSERT INTO`, `UPDATE ... SET`, `DELETE ... FROM`); das Wort „update“ oder „select“ in Fließtext oder URL hält also keinen Commit auf.

- **Getaggte Template-Literale:** das Literal eines Query-Builders, in dem jedes `${…}` ein gebundener Parameter ist, wird nicht gemeldet. Beispiele sind ``sql`select … where code = ${code}` `` in Kysely, Drizzle oder postgres.js, ``Prisma.sql`…` ``, ``$queryRaw`…` `` und ``$executeRaw`…` ``.
- **Weiterhin gemeldet:** eine Zeile mit einem Raw-Helfer (`sql.raw`, `sql.unsafe`, `Prisma.raw`, `$queryRawUnsafe` und ähnliche), ein ungetaggtes Template-Literal oder echte `+`-Verkettung.
- **PHP:** mit eingeschaltetem Regelsatz `sql` melden in PHP-Dateien (`.php`, `.php3` bis `.php8`, `.pht`, `.phtml`, `.inc`, `.module`) `sql-php-concat` (Verkettung) und `sql-php-interpolation` (eine Variable in der Zeichenkette, auch `${name}`) dasselbe.
- **Format-Aufrufe:** `sql-format` meldet SQL, das mit `"..." % x` oder `"...".format(...)` gebaut wird. Ein `LIKE '%…%'`-Operand oder ein Datumsformat wie `strftime('%Y', d)` gilt nicht als `%`-Operator.
- **Feste Zeichenketten:** ein festes `DELETE … FROM`- oder `INSERT INTO`-Literal gilt nur dann als Verkettung, wenn seine Zeile ein Anführungszeichen und `+` enthält.
- **Meldungen:** eine schlichte `raise`-, `print`-, Logger- oder `warnings.warn`-Zeile (Python) oder `echo`-, `error_log`-, `throw new`- oder Logger-Zeile (PHP), die nur Zeichenketten-Literale und einfache Operanden enthält, gilt nicht als SQL aus Werten, auch wenn ihre Meldung `select ... from` enthält.

### Halt und Ausnahmen

- Ein Treffer stoppt den Commit einmal pro Datei und Muster, mit Fundstelle; erneutes Committen lässt ihn durch.
- Eine Zeile mit `act:allow-danger` ist ausgenommen.
- Dokumentation (`.md`, `.txt`, `.rst`) und alles unter `.act/` wird nie gescannt.

## Abhängigkeitslücken

Eine Live-Abfrage bekannter Schwachstellen in deinen Abhängigkeiten. Sie nutzt `osv-scanner`, falls installiert, sonst `npm audit`, `pnpm audit`, `composer audit` oder `pip-audit` für das passende Ökosystem. Zu den Lock- und Requirement-Dateien, die sie liest, gehören `package-lock.json`, `pnpm-lock.yaml` (pnpm 9 oder neuer), `composer.lock`, `requirements.txt`, `go.mod` und `Cargo.lock`.

### Wann sie läuft

- **Beim Commit:** für genau die Lock-Dateien, die dieser Commit berührt. Der Scan läuft im Hintergrund; ist er nicht fertig, wird der Commit einmal mit „dependency scan running“ abgelehnt, und der erneute Versuch liest das Ergebnis, das für den Tag zwischengespeichert ist.
- **Wird ein Scan nie fertig:** der Commit startet einen neuen Scan; stirbt auch der, wird der Commit verweigert, statt als „nicht geprüft“ durchzugehen. Um nur diesen Scan abzuschalten, setze `security-check: local`.
- **Nach `git merge`, `git pull` oder `git cherry-pick`:** die Lock-Dateien, die der Befehl hereingebracht hat, werden gleich danach geprüft. Nichts wird aufgehalten; ein Befund wird statt eines Inbox-Berichts ein Todo für dich, und das Todo wird erweitert, solange es offen oder beantwortet ist.
- **Beim Sitzungsstart:** einmal am Tag über jede Lock-Datei im Projekt, außer in Ordnern, die git ignoriert, und in verschachtelten Checkouts. Der Hinweis ist je Lock-Datei gruppiert und nennt das Alter des Scans; ein Ergebnis entfällt, sobald eine gescannte Lock-Datei sich geändert hat oder verschwunden ist.

### Was einen Commit aufhält

- Ein nicht akzeptierter Befund der Schwere high oder critical hält den Commit an, mit Paket, Version, Advisory-Id, Schwere und behobener Version.
- Mit `osv-scanner` ist die genannte behobene Version die kleinste Korrektur, die neuer ist als die installierte.
- Ein Befund ohne eine solche ist als „likely range artifact“ (wahrscheinlich ein Bereichsartefakt) markiert; das Advisory nennt einen offenen Bereich für eine ältere Release-Linie. `npm audit`, `pnpm audit`, `composer audit` oder `pip-audit` läuft dann als Gegenprobe, deren Ergebnis die Markierung nennt.
- Derselbe Text erscheint in `python .act/scripts/security_scan.py --deps`.
- Eine geringere oder unbekannte Schwere wird nur vermerkt. `pip-audit` meldet keine Schwere, seine Befunde werden daher nur vermerkt.

### Einen Befund akzeptieren

Füge eine Zeile `- <advisory-id>: <reason>` in `docs/ai/local/security-accepted.md` ein, eine pro Zeile; `#`-Kommentare und Leerzeilen werden ignoriert. Die Id ist die, die das Scan-Werkzeug meldet (`npm audit` nutzt Zahlen, `osv-scanner` und `pnpm audit` nutzen GHSA-Ids). Nach einem Wechsel des Paketmanagers brauchen die Einträge neue Ids; `act-deps` weist darauf hin.

## Die tiefe Prüfung

`python .act/scripts/security_deep.py [--since <ref> | --all]` führt Semgrep mit offenen Regelsätzen über die Dateien aus, die sich seit dem jüngsten Tag geändert haben, oder mit `--all` über den ganzen Baum.

- Sie läuft nur auf Anforderung und vor einem Release (`act-release`), nie bei jedem Commit.
- Bei einer anderen Stufe als `full` gibt sie eine Zeile aus und tut nichts, es sei denn, du übergibst `--force`.
- Der Release-Skill fügt einen Sicherheitsdurchgang durch die Rolle `reviewer` hinzu.
- Das Urteil folgt dem Schweregrad. `BLOCK` nur für einen Fehler auf einem Pfad, den gewöhnliche Arbeit erreicht, einen fehlenden Teil des Auftrags, eine Sicherheitslücke, die ein Modell ohne Absicht erzeugen kann, oder eine abgeschwächte Prüfung, deren Grund der Autor nicht nennt. Ein konstruierter Randfall wird stattdessen als Backlog-Fall abgelegt.

## secret-scan

`secret-scan` ist von der Sicherheitsstufe getrennt: eine reguläre `block`/`warn`/`off`-Prüfung, beschrieben samt Listendatei in [Die Prüfungen im Detail](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#secret-scan). Über das dort Beschriebene hinaus erkennt sie auch:

- Zugangsdaten in einem URL-Query-String,
- einen Schlüssel in einfachen Anführungszeichen (`{'token': '...'}`),
- einen PHP-Array-Eintrag (`'token' => '...'`),
- einen Literal-Fallback hinter einer Umgebungsvariablen-Abfrage (`os.environ.get("API_TOKEN", "...")`, `process.env.API_TOKEN || "..."`),
- ein Zugangsdaten-Paar in einem Wert in Anführungszeichen.

Eine Regel-ID wie `R-safe-no-secret-cli` neben einem Hex-Wert in `.act-lock.json` gilt nicht mehr als Zugangsdaten; eine bekannte Token-Form in dieser Zeile wird weiter erkannt.

Zur Liste `docs/ai/local/secret-accepted.md`:

- `<path>` ist relativ zur Projektwurzel, mit `/`.
- Eine zu große Liste nimmt nichts aus.
- Ein Eintrag, der die Liste selbst nennt, wird ignoriert.

## Sonderfälle

- **Ein verlinkter Scan-Cache hält den Commit an:** Solange `.act-local` oder sein Scan-Cache-Ordner ein Link oder eine Junction ist, lässt sich dadurch kein Scan-Ergebnis festhalten; ein Commit, der eine Lock-Datei berührt, wird deshalb angehalten, statt ungeprüft durchzugehen. Die Meldung nennt den Link; mach daraus einen echten Ordner oder setze `security-check: off`.
- **Übernommene Projekte:** ein Fund, den die Übernahme-Baseline von `act-adopt` gebucht hat, geht ohne den ersten Halt durch, sodass der erste Commit nicht wegen Mustern aufgehalten wird, die schon vorher da waren. `adopt_baseline.py` prüft den vorhandenen Code einmal und bucht die Funde im Backlog. Geheimnisse halten weiterhin.
- **Eine Buchung läuft nicht ab:** es zählt nur das genaue Paar aus Datei und Regel, aber ein neuer Treffer dieser Regel in dieser Datei geht ebenfalls durch, bis ihr Schlüssel aus `.act-local/danger-scan-hints/baseline.json` entfernt ist.
- **Werkzeug- oder Netzwerkfehler:** ein fehlendes Werkzeug wird einmal pro Rechner mit seinem Installationsbefehl vermerkt. Ein Netzwerk- oder Werkzeugfehler wird jedes Mal vermerkt, und der Commit geht durch, damit ein Rechner ohne Netz weiter committen kann. `security_scan.py --deps` meldet dann „scan incomplete“ statt „no known vulnerability found“.
- **Unlesbarer Bericht:** endet ein Werkzeug mit seinem Exitcode für Funde, hinterlässt aber keinen lesbaren Bericht (bei `pip-audit`, dessen eigene schwere Fehler ebenfalls mit 1 enden, nur einen nicht leeren), hält das den Commit an, weil niemand sagen kann, was gefunden wurde. `security_scan.py --deps` endet mit 1 und `UNREAD FINDINGS`, auch Sitzungsstart-Hinweis und das Todo nach einem Merge zeigen es.
- **Ein Scan, der zweimal stirbt,** hält den Commit ebenfalls an, siehe „Wird ein Scan nie fertig“ oben.
