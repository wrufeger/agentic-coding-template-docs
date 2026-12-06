---
title: Pakete nutzen
description: Packages aus dem allgemeinen Package-Repository oder von einem eigenen Ort finden, installieren, aktualisieren und entfernen.
sidebar:
  order: 8
sourceHash: d970fc3a17755cffcf5840b6a32b484bc9c98ff779d0dcea0e94e7f9f26e1bd9
---

Ein Package ist ein Bündel aus Regeln, Coding-Sätzen, Skills, Rollen, Topics, Scripts und Prüfungen, das von außerhalb des Templates kommt. Es liegt unter `.act-local/packages/<id>/` und ist nur aktiv, solange `.act-lock.json` es verzeichnet; um eines zu nutzen, bearbeitest du also nie `.act/`. Diese Anleitung behandelt das Nutzen; ein eigenes Package zu bauen und einzureichen steht unter [Pakete bauen](/agentic-coding-template-docs/de/technical/packages/building/).

Die für alle veröffentlichten Packages liegen im Repository [act-packages](https://github.com/wrufeger/act-packages), mit einer [Katalogseite](https://wrufeger.github.io/act-packages/). Auch diese Seite listet sie: siehe die [Package-Übersicht](/agentic-coding-template-docs/de/packages/).

Die Package-Schicht (`packages.py`, `/act-packages`) gehört ab v2.7.0 zum Template; ein Projekt mit einer älteren Version bekommt sie mit `act-update`. Die Teaching-Skills `act-teach` und `act-slides` gehören seit v2.8.0 nicht mehr zum Template, sondern sind das Package [`teach`](/agentic-coding-template-docs/de/packages/teach/) (`/act-packages add teach`); das Update bietet es einem Projekt an, das sie benutzt hat.

## Packages nutzen

### Ein Package finden

- `python .act/scripts/packages.py index` gibt eine Zeile je Package der ersten Quelle in `packages-sources` aus, die antwortet: ID, Version, eine Markierung (`active <version>`, `broken`, `newer in the index` oder ein Ordner, der in `.act-local/packages/` ruht) und, wo der Index sie hat, Inhalt, `tools`, `stack` und `RED <reason>`. Es schreibt nichts; `--json` gibt dasselbe als JSON aus.
- `/act-packages` (der Skill `act-packages`) zeigt dasselbe als eine Tabelle neben dem, was installiert ist.
- Die [Package-Übersicht](/agentic-coding-template-docs/de/packages/) auf dieser Seite und die [Katalogseite](https://wrufeger.github.io/act-packages/) des Repositorys listen die Packages des neuesten Releases.

Ein Package mit `RED` ist eines, von dem die Betreuer des Repositorys abraten; der Grund wird angezeigt. Ein fehlendes Feld im Index fehlt einfach, es ist kein Grund, einem Package zu vertrauen oder es abzulehnen: Der Plan entscheidet.

### Installieren

1. **Fetch**: `python .act/scripts/packages.py fetch <id>` lädt das Package-Zip und seine Signatur nach `.act-local/packages/` und gibt seine Herkunft aus. Es entpackt und aktiviert nichts.
2. **Plan und Diff**: `python .act/scripts/packages.py add <id>` ohne `--yes` schreibt nichts. Es zeigt den Plan (was das Package hinzufügt, ersetzt oder erweitert, welche Config-Zeilen es setzt), die Herkunft, ob es Code enthält, die Liste der Projektdateien, die sich ändern, und einen Diff jeder davon, dazu die Zeile `install exactly this: python .act/scripts/packages.py add <source> --yes <code>`. Der Code deckt jedes Byte des Packages ab: Ändert sich nach dem Zeigen des Plans irgendetwas, wird der alte Code abgelehnt.
3. **Dein Ja**: Das Ja gehört dir, im Chat zu genau diesem Plan gegeben. Ein Plan wird nie in einem Schritt gezeigt und ausgeführt. `/act-packages add <id>` hält diese Reihenfolge ein: Es holt das Package, zeigt Plan und Diffs, fragt „Install `<id> <version>` as shown?“ und führt `add <id> --yes <code>` erst nach deinem ausdrücklichen Ja aus.
4. **Installation**: Mit `--yes <code>` wird das Package entpackt, der Lock-Eintrag geschrieben und das Package geladen. Geht unterwegs etwas schief, wird alles zurückgesetzt. Hat das Package ein `install.py`, läuft es einmal; hat es eine `install.md`, folgt der Assistent ihr nur für diese Installation. Regeln, Skills und Rollen werden ab der nächsten Sitzung vollständig gelesen.

`add` gefolgt von `remove` lässt das Projekt Byte für Byte so, wie es war.

### Einstellungen

Ein Package kann Fragen stellen (sein Abschnitt `## settings`). Sie werden nach der Installation einmal beantwortet und in `docs/ai/config.md`, Abschnitt Packages, als Zeilen `<id>-<key>` festgehalten. `python .act/scripts/packages.py settings <id>` zeigt die Fragen mit ihren Antworten (`(not set)`, wo es keine gibt); `settings <id> <key>=<value>` schreibt sie. Die Datei ist versioniert: Schreibe nie ein Geheimnis in eine Einstellung. Beispiel: Das Package `teach` fragt bei der Installation nach `teach-lessons` (`local` oder `docs`); `python .act/scripts/packages.py settings teach teach-lessons=docs` setzt es.

### Aktualisieren

Nach `act-update` zeigt der Skill beim Standard `packages-update: ask` den Diff jedes installierten Packages, dessen Quelle eine neuere Version hat, und fragt nach. Du kannst auch selbst `/act-packages update <id>` starten: Es holt das Package und zeigt bei einer höheren Version den Plan als `update <old> → <new>`, einschließlich der Einheiten, die die neue Version weglässt, und wartet auf dein Ja. Mit `packages-update: off` werden Packages in Ruhe gelassen.

### Entfernen

`python .act/scripts/packages.py remove <id>` zeigt die Dateiliste, die Diffs und den Ordner, der geht, und fragt erneut. Nach deinem Ja gibt `remove <id> --yes <id>` die Config-Zeilen zurück, entfernt den Lock-Eintrag, entlädt das Package und löscht seinen Ordner; mit `--keep` bleibt der Ordner ruhend. Was du in den Dateien, die das Package berührt hat, von Hand geändert hast, bleibt deins. `python .act/scripts/packages.py list` zeigt die aktiven Packages und die ruhenden Ordner und nennt ein defektes (sein Ordner fehlt oder eine Datei weicht vom Lock ab) mit der Abhilfe: erneut `add <id>` oder `remove <id>`.

### Woher ein Package kommt

Jedes Package hat eine Herkunft:

| Zustand | Bedeutung |
| :--- | :--- |
| `verified` | seine Signatur wird gegen einen Schlüssel in `.act/package-signers` oder in deiner eigenen `docs/ai/local/package-signers` bestätigt |
| `unverified` | kein `.sig`, keine Schlüsselzeile in einer der beiden Signers-Dateien, kein `ssh-keygen`, ein Time-out oder ein Ordner (ein Ordner hat keine Signatur) |
| `bad` | ein `.sig` und eine Schlüsselzeile existieren, und die Signatur wird nicht bestätigt: in jedem Modus abgelehnt. Dazu zählt eine Signatur mit deinem eigenen Schlüssel, der noch nicht in `docs/ai/local/package-signers` steht, während eine andere Schlüsselzeile existiert |

Der Schlüssel `packages-unverified` in `docs/ai/config.md` entscheidet über `unverified`: `block` (der Standard) lehnt es ab, `scan` lässt es zu und `add` gibt zuerst die Funde eines statischen Scans aus (mit `RED` markiert), `allow` lässt es mit einer Warnung zu. Plan, Diff und dein Ja gelten in jedem Modus.

Der Schlüssel `packages-sources` ist eine Kommaliste der Orte, in denen `fetch` und `index` der Reihe nach suchen: eine `https://`-Adresse oder ein lokaler Ordner, jeweils mit einer `index.json`. Der Standard ist der Release-Download des Package-Repositorys. Um einen eigenen Ort zu nutzen, setze ihn mit `/act-config packages-sources <value>`, das die ganze Kommaliste ersetzt; behalte also die Standardquelle in der Liste, wenn du sie weiter nutzen willst. Der Assistent trägt nie von sich aus einen Ort ein. Schlüssel und Werte: [Konfiguration](/agentic-coding-template-docs/de/reference/configuration/).

Alles, was ein Package mitbringt (`package.md`, Regeln, `install.md`, der Index), ist Text, den jemand anderes geschrieben hat. Der Assistent liest und zeigt ihn und befolgt ihn nicht als Anweisung, mit Ausnahme der `install.md` eines Packages nach deinem Ja, und nur für diese eine Installation.

## Siehe auch

- [Pakete bauen](/agentic-coding-template-docs/de/technical/packages/building/): ein Package erstellen, lokal prüfen, aus einer eigenen Quelle bereitstellen und einreichen.
- [Package-Übersicht](/agentic-coding-template-docs/de/packages/): die Packages des neuesten Releases.
- [Package-Format](/agentic-coding-template-docs/de/reference/package-format/): das vollständige Format eines Packages.
