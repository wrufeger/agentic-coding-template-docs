---
title: Pakete bauen
description: Ein Package erstellen, lokal prüfen, aus einer eigenen Quelle nutzen und beim allgemeinen Package-Repository einreichen; die Konsolenaufrufe hinter den Chat-Befehlen.
sidebar:
  order: 1
sourceHash: 2246338389f2f113e2039c71df80a0b25d753472398a87d11da3dd8ee94ddebf
---

Diese Seite ergänzt, wie du ein eigenes Package baust, wie du es teilst und welche Konsolenaufrufe hinter `/act-packages` stehen. Zum Finden, Installieren und Entfernen von Packages beginne mit [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/).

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

Jede Seite enthält beliebige von `rules/`, `coding/`, `skills/`, `agents/`, `topics/`, `scripts/` und `hooks/checks/`, sonst nichts, und keine symbolischen Links.

`package.md` beginnt mit einem Header zwischen zwei `---`-Zeilen, gefolgt von Abschnitten:

- **Header:** `id`, `version` als `X.Y.Z`, `requires-template` als `>=X.Y.Z`, `tools`, `license`, `contains-code` als `yes` oder `no`; optional `stack`.
- **Abschnitte:** `## Contents` (freier Text) und optional `## disables`, `## settings` und `## checks`.

Wie Einheiten benannt und mit denen des Templates kombiniert werden:

- Eine neue Einheit heißt `<id>-<name>`.
- Ein Skill, eine Rolle oder ein Topic mit dem Namen einer Einheit des Templates ersetzt diese aus `pre-template/` und erweitert sie aus `post-template/`.
- Regeln und Coding-Sätze werden nur erweitert. Eine Regel-ID des Templates oder ein Coding-Satz mit dem Namen eines Template-Satzes in `pre-template/` wird abgelehnt: Setze solchen Text in `post-template/`.

Das vollständige Format steht auf der Referenzseite [Package-Format](/agentic-coding-template-docs/de/reference/package-format/), die auch den Vertrag und die Grenzen von Prüfmodulen und `install.py` nennt. Das Beispiel-Package im Repository, `packages/example/`, ist ein kleiner Anfang, und [Creating a package](https://github.com/wrufeger/act-packages/blob/main/docs/creating-a-package.md) im Repository verweist auf diese Seiten zurück.

### Lokal prüfen

1. `python .act/scripts/packages.py plan <folder>` liest den Ordner, prüft ihn gegen das Format und gibt aus, was die Installation täte. Es schreibt nichts und führt keinen Package-Code aus. Ein abgelehntes Package gibt jeden Grund aus, nicht nur den ersten, und endet mit Exit 1.
2. Probiere die Installation in einem Wegwerf-Projekt auf dem Template, nicht in deinem echten. Ein Ordner hat keine Signatur und gilt daher als `unverified`: Setze `packages-unverified` im Wegwerf-Projekt auf `scan` oder `allow` (der Standard `block` lehnt ihn ab).
3. Führe `add <folder>` aus, lies Plan und Diff, dann `add <folder> --yes <code>`, und sieh dir an, was sich geändert hat.
4. Zum Schluss `remove <id>` und `remove <id> --yes <id>`. Danach ist das Projekt Byte für Byte so, wie es vorher war.

### Aus einer eigenen Quelle nutzen

Für ein Package brauchst du das allgemeine Repository nicht. Lege das Zip, seine Signatur und eine `index.json` in einen lokalen Ordner oder unter eine `https://`-Adresse:

```json
{"packages": {"<id>": {"version": "X.Y.Z", "zip": "<file name>", "sig": "<file name>"}}}
```

Dateinamen sind reine Namen ohne Pfad. Im Zip liegt `package.md` im Wurzelverzeichnis oder in genau einem obersten Ordner.

Signiere das Zip mit `ssh-keygen -Y sign -f <private key> -n act-package <zip>`; die Signatur wird als `<zip>.sig` geschrieben. Füge den öffentlichen Schlüssel als eine Zeile zu `docs/ai/local/package-signers` hinzu:

```
act-packages namespaces="act-package" <key type> <key>
```

Nenne dann den Ort mit `/act-config packages-sources <value>`. Das ersetzt die ganze Kommaliste; behalte also die Standardquelle darin, wenn du sie weiter nutzen willst. Danach findet `fetch <id>` das Package und meldet es als `verified`.

Füge nie einen Schlüssel zu `.act/package-signers` hinzu; diese Datei gehört dem Template. Halte den privaten Schlüssel aus dem Projekt heraus.

## Beim allgemeinen Repository einreichen

Das Repository [act-packages](https://github.com/wrufeger/act-packages) steht jedem per Pull Request offen:

1. Forke das Repository, lege einen Branch an und füge dein Package als `packages/<id>/` hinzu.
2. Erhöhe `version` bei jeder Änderung, die die Projekte erreichen soll.
3. Führe vor dem Pull Request in deinem Checkout des Package-Repositorys `python tools/build.py --template <template checkout>` aus. Es prüft jedes Package mit dem `packages.py plan` dieses Templates und hält bei einer Ablehnung mit den Gründen an.
4. Der Betreuer führt nach einem Review zusammen. Ein Package mit Code (`contains-code: yes`) bringt eigene Tests mit und bekommt ein zweites, tieferes Review. Scripts in einem Package gelten durch den Pull Request als geprüft.
5. Der Betreuer signiert und veröffentlicht das Package beim nächsten Release; Autoren signieren nicht. Bis dahin installierst du aus dem Ordner oder signierst es selbst mit einem eigenen Schlüssel, wie oben beschrieben.

Eine ID gehört dem ersten Pull Request, der sie verwendet. Ein Package, das seinen Autor verloren hat, kann mit `RED` markiert oder aus einem Release herausgelassen werden, mit Angabe des Grundes; nur der Betreuer markiert ein Package mit `RED`.

## Konsolenaufrufe

Jeder Chat-Befehl des Skills `act-packages` führt einen dieser Aufrufe aus. Nutze sie direkt nur dort, wo es keinen Chat-Weg gibt, etwa um eine Einstellung zu lesen oder zu ändern.

```sh title="Konsole"
# die Packages der ersten Quelle auflisten, die antwortet (--json für JSON)
python .act/scripts/packages.py index
# Tabelle der installierten und verfügbaren Packages, mit Update und Herkunft
python .act/scripts/packages.py list
# Zip und Signatur herunterladen; nichts wird entpackt
python .act/scripts/packages.py fetch <id>
# Plan und Diffs zeigen; nichts wird geschrieben
python .act/scripts/packages.py add <id>
# genau den gezeigten Plan installieren, mit dem Code aus seinen letzten Zeilen
python .act/scripts/packages.py add <id> --yes <code>
# in einem Ablauf holen und hinzufügen; --yes <code> wie bei add
python .act/scripts/packages.py install <id>
# ein Plan und ein Code für jedes Package mit einer neueren Version
python .act/scripts/packages.py update
python .act/scripts/packages.py update --yes <code>
```

Was sie tun:

- **index:** gibt eine Zeile je Package aus: ID, Version, eine Markierung (`active <version>`, `broken`, `newer in the index` oder ein Ordner, der in `.act-local/packages/` ruht) und, wo der Index sie hat, Inhalt, `tools`, `stack` und `RED <reason>`.
- **list:** eine Tabelle mit einer Zeile je installiertem oder verfügbarem Package: installiert (Version und Tag), verfügbar, Update und Herkunft (`local`, `release`, `verified`, `unverified`). Sie nennt ein defektes Package (sein Ordner fehlt oder eine Datei weicht vom Lock ab) mit der Abhilfe: erneut `add <id>` oder `remove <id>`, und listet die ruhenden Ordner. Der Lock hält je Package `installed` und `from` fest.
- **add ohne `--yes`:** zeigt den Plan, die Herkunft, ob das Package Code enthält, die geänderten Projektdateien mit einem Diff jeder davon und die Zeile `install exactly this: python .act/scripts/packages.py add <source> --yes <code>`.
- **Der Code:** Er deckt jedes Byte des Packages ab. Ändert sich nach dem Zeigen des Plans irgendetwas, wird der alte Code abgelehnt.
- **add mit `--yes <code>`:** entpackt, schreibt den Lock-Eintrag und lädt das Package. Geht etwas schief, wird alles zurückgesetzt.
- **install:** Eine lokale Quelle gewinnt (ein Ordner oder ein Zip in `.act-local/packages/`, das `fetch` nicht geschrieben hat, oder eines, das mit `--source` genannt wird; Herkunft `local`); sonst wird das Zip aus `packages-sources` geholt (Herkunft `release` bei einer `https://`-Quelle). Danach plant und installiert es wie `add`.
- **update:** plant jedes installierte Package mit einer neueren Version in einem Lauf, mit einem Code für den Satz. Ist nichts neuer, gibt es `all packages up to date` aus. Die Packages werden nacheinander in ID-Reihenfolge installiert; schlägt eines fehl, wird es zurückgesetzt, und der Lauf hört auf und nennt, was installiert wurde und was nicht. Ein Package, das beim Bereitstellen abgelehnt wird (schlechte Signatur, nicht lesbares Zip, ungeprüft unter `block`, `requires-template`), wird ausgelassen, und der Rest wird aktualisiert.
- **Warten auf Worker:** `add`, `remove`, `install` und `update` halten vor dem Schreiben an, solange ein Worker läuft, weil `protected-watch` die Einstellungen und Bridges zurücksetzen würde, die sie schreiben. Starte sie erneut, wenn der Worker fertig ist.
- **Package-Rollen:** Die Kopie einer Package-Rolle, deren Frontmatter du geändert hast (außer `model` und `effort`), zählt als bearbeitet. Ein Package-Update behält sie und nennt sie im Plan, statt sie zu überschreiben. `exclude` in § [Scope](/agentic-coding-template-docs/de/reference/configuration/#scope) nimmt auch eine Package-Rolle und ihre `-high`-Variante.

Entfernen und Einstellungen:

```sh title="Konsole"
# Dateiliste und Diffs zeigen; nichts wird entfernt
python .act/scripts/packages.py remove <id>
# entfernen; mit --keep bleibt der Ordner ruhend
python .act/scripts/packages.py remove <id> --yes <id>
# die Fragen eines Packages mit ihren Antworten zeigen
python .act/scripts/packages.py settings <id>
# eine Antwort schreiben
python .act/scripts/packages.py settings <id> <key>=<value>
```

- **remove (aktives Package):** Der Plan hat eine Liste `uses:`, wo das Projekt und andere aktive Packages es nennen (`path:line`; Gesprächsdateien unter `docs/ai/` übersprungen; Einstellungen nur genannt). Solange eine gelistete Stelle steht oder Git die Dateien nicht auflisten konnte, wird `--yes` verweigert, außer mit `--despite-uses`.
- **remove (ruhender, nie installierter Ordner):** Ein Lauf löscht den Ordner und seine Zips.
- **remove, nach deinem Ja:** gibt `--yes <id>` die Config-Zeilen zurück, entfernt den Lock-Eintrag, entlädt das Package und löscht seinen Ordner.
- **settings:** zeigt `(not set)`, wo es keine Antwort gibt. Beispiel: `python .act/scripts/packages.py settings teach teach-lessons=docs` setzt die Antwort für `teach`. Die Datei ist versioniert: Schreibe nie ein Geheimnis in eine Einstellung.

## Siehe auch

- [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/): Packages finden, installieren, aktualisieren und entfernen, auch eigene.
- [Package-Format](/agentic-coding-template-docs/de/reference/package-format/): das vollständige Format eines Packages.
