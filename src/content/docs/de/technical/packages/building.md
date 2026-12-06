---
title: Pakete bauen
description: Ein Package erstellen, lokal prüfen, aus einer eigenen Quelle nutzen und beim allgemeinen Package-Repository einreichen.
sidebar:
  order: 1
sourceHash: a82aa4604abe1e9725c408c01461627c3c7adc7cca7ed72def546accc9bec427
---

Diese Seite ergänzt, wie du ein eigenes Package baust und weitergibst; zum Finden, Installieren und Entfernen von Packages beginnst du bei [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/).

## Ein Package erstellen

Ein Package ist ein Ordner `<id>/`:

```
<id>/
  package.md        required: header and sections
  install.py        optional: code that runs once at install (needs contains-code: yes)
  install.md        optional: the AI-guided setup, read after the install
  pre-template/     units that come before the template's own
  post-template/    units that come after the template's own
```

Jede Seite enthält beliebige der Ordner `rules/`, `coding/`, `skills/`, `agents/`, `topics/`, `scripts/` und `hooks/checks/`, sonst nichts, und keine symbolischen Links. `package.md` beginnt mit einem Kopf zwischen zwei `---`-Zeilen (`id`, `version` als `X.Y.Z`, `requires-template` als `>=X.Y.Z`, `tools`, `license`, `contains-code` als `yes` oder `no`; optional `stack`), gefolgt von Abschnitten: `## Contents` (freier Text) und optional `## disables`, `## settings` und `## checks`. Eine neue Einheit heißt `<id>-<name>`; ein Skill, eine Rolle oder ein Topic mit dem Namen einer Template-Einheit ersetzt diese aus `pre-template/` und erweitert sie aus `post-template/`. Regeln und Coding-Sätze werden nur erweitert: Eine Template-Regel-ID oder ein Coding-Satz mit einem Template-Namen in `pre-template/` wird abgelehnt; setze solchen Text in `post-template/`. Das vollständige Format steht auf der Referenzseite [Package-Format](/agentic-coding-template-docs/de/reference/package-format/), die auch Vertrag und Grenzen von Prüfmodulen und `install.py` nennt; das Beispiel-Package im Repository, `packages/example/`, ist ein kleiner Anfang, und [Creating a package](https://github.com/wrufeger/act-packages/blob/main/docs/creating-a-package.md) im Repository verweist (auf Englisch) zurück auf diese Anleitung.

### Lokal prüfen

1. `python .act/scripts/packages.py plan <folder>` liest den Ordner, prüft ihn gegen das Format und gibt aus, was seine Installation tun würde. Es schreibt nichts und führt keinen Package-Code aus. Ein abgelehntes Package gibt jeden Grund aus, nicht nur den ersten, und endet mit Exit 1.
2. Probiere die Installation in einem Wegwerf-Projekt auf dem Template, nicht in deinem echten. Ein Ordner hat keine Signatur und gilt daher als `unverified`: Setze im Wegwerf-Projekt `packages-unverified` auf `scan` oder `allow` (der Standard `block` lehnt ihn ab). Führe `add <folder>` aus, lies Plan und Diff, dann `add <folder> --yes <code>`, sieh dir an, was sich geändert hat, und schließlich `remove <id>` und `remove <id> --yes <id>`. Danach ist das Projekt Byte für Byte so wie vorher.

### Aus einer eigenen Quelle nutzen

Für ein Package brauchst du das allgemeine Repository nicht. Lege das Zip, seine Signatur und eine `index.json` in einen lokalen Ordner oder unter eine `https://`-Adresse:

```json
{"packages": {"<id>": {"version": "X.Y.Z", "zip": "<file name>", "sig": "<file name>"}}}
```

Dateinamen sind schlichte Namen ohne Pfad. Im Zip liegt `package.md` an der Wurzel oder in genau einem obersten Ordner. Signiere das Zip mit `ssh-keygen -Y sign -f <private key> -n act-package <zip>` (die Signatur wird als `<zip>.sig` geschrieben) und trage den öffentlichen Schlüssel als eine Zeile in `docs/ai/local/package-signers` ein:

```
act-packages namespaces="act-package" <key type> <key>
```

Nenne dann den Ort mit `/act-config packages-sources <value>` (es ersetzt die ganze Kommaliste; behalte die Standardquelle darin, wenn du sie weiter nutzen willst), und `fetch <id>` findet das Package und meldet es als `verified`. Trage nie einen Schlüssel in `.act/package-signers` ein; diese Datei gehört dem Template. Halte den privaten Schlüssel aus dem Projekt heraus.

## Beim allgemeinen Repository einreichen

Das Repository [act-packages](https://github.com/wrufeger/act-packages) steht per Pull Request allen offen:

1. Forke das Repository, lege einen Branch an und füge dein Package als `packages/<id>/` hinzu.
2. Erhöhe `version` bei jeder Änderung, die die Projekte erreichen soll. Führe vor dem Pull Request in deinem Checkout des Package-Repositorys `python tools/build.py --template <template checkout>` aus: Es prüft jedes Package mit dem `packages.py plan` dieses Templates und stoppt bei einer Ablehnung mit den Gründen.
3. Der Betreuer führt nach einem Review zusammen (Merge). Ein Package mit Code (`contains-code: yes`) bringt seine eigenen Tests mit und bekommt ein zweites, tieferes Review. Scripts in einem Package gelten durch den Pull Request als geprüft.
4. Der Betreuer signiert und veröffentlicht das Package beim nächsten Release; Autoren signieren nicht. Bis dahin installierst du aus dem Ordner oder signierst es selbst mit einem eigenen Schlüssel, wie oben beschrieben.

Eine ID gehört dem ersten Pull Request, der sie verwendet. Ein Package, das seinen Autor verloren hat, kann mit `RED` markiert oder aus einem Release herausgelassen werden, mit Angabe des Grundes; nur der Betreuer markiert ein Package mit `RED`.

## Siehe auch

- [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/): Packages finden, installieren, aktualisieren und entfernen.
- [Package-Format](/agentic-coding-template-docs/de/reference/package-format/): das vollständige Format eines Packages.
