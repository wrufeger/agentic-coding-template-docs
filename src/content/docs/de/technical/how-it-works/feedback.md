---
title: Feedback
description: Die Mechanik des Feedbacks - Modi, der Modus local, Takt und Scope, die Aufrufe von feedback.py, die lokale Kopie und das lokale Incident-Log.
sidebar:
  order: 6
sourceHash: bd5d75111c976ad262db52d60395b23f62aca4694f18f63c2f78a9c88856e119
---

Diese Seite ergänzt die Mechanik hinter [Feedback](/agentic-coding-template-docs/de/guides/feedback/): was jeder Modus tut, was Takt und Scope sammeln, welche Aufrufe senden und was auf deinem Rechner bleibt.

## Modi

Drei Schlüssel im Abschnitt Feedback von `docs/ai/config.md` steuern das Feedback: `feedback`, `feedback-cadence` und `feedback-scope`. Der Modus ist der Wert von `feedback`:

| `feedback` | Verhalten |
| :--- | :--- |
| `off` | nichts wird von selbst gesendet |
| `confirm` | der Assistent zeigt dir die Nutzlast und fragt |
| `automatic` | die Nutzlast wird ohne Rückfrage gesendet |
| `manual` | Einträge werden gesammelt, aber nie von selbst gesendet; nur der Skill `act-feedback` sendet |
| `local` | nichts wird je an den Autor des Templates gesendet; Befunde werden Backlog-Einträge in deinem Projekt |

`python .act/scripts/feedback.py --enable [--mode off|confirm|automatic|manual|local]` setzt den Modus; `--enable` ohne `--mode` bedeutet `automatic`, das ohne Rückfrage sendet; `--disable` schaltet es ab.

## Modus `local`

Mit `feedback: local` sendet das Projekt nie etwas: `feedback.py --send` (auch mit `--force`), `--direct` und `--add` verweigern und verweisen auf das Backlog, `--plan` zeigt nichts, und Erinnerungen werden nie fällig.

Was sonst hinausginge, wird ein Backlog-Eintrag in deinem Projekt (`entries.py new backlog`): ein Fehler in der Vorlage selbst, ein Satz, den du hinter `feedback:` schreibst (in deinen Worten, unverändert), und die wiederkehrenden Befunde, die die Feedback-Regel nennt (eine unpraktische Regel oder ein unpraktisches Format, ein fehlender Ablauf, eine nötige Umgehung); sie legt der Assistent ohne Rückfrage an.

`/act-config feedback local` setzt ihn ebenfalls. Die folgenden Abschnitte gelten für die anderen Modi.

## Takt und Scope

`feedback-cadence` ist eine Obergrenze, nie eine Pflicht: `manual`, `immediate`, `hourly`, `daily`, `weekly` (der übliche Wert) oder `adaptive`, das daraus lernt, wie oft auf Erinnerungen reagiert oder sie verschoben werden. Gibt es nichts zu melden, wird nichts gesendet, egal wie kurz der Takt ist.

Bei `immediate` sendet `feedback.py --add` jeden Eintrag gleich beim Hinzufügen (Einwilligung und Modus gelten weiter; `--help` sagt das), darum sendet `--send` mit leerem Ausgang nichts und sagt es; `--send --force` sendet trotzdem.

`feedback-scope` sagt, was der Assistent **von sich aus** sammeln darf:

| Scope | Sammelt |
| :--- | :--- |
| `a` | Kennzahlen |
| `b` | Regel- und Strukturänderungen |
| `c` | Werkzeugnutzung: wie viele Agenten, Skills und Scripts es gibt und wie oft jeder Skill und jedes Script des Templates seit dem letzten Senden benutzt wurde (auch ein Skill, der durch Eintippen seines Slash-Befehls gestartet wurde, zählt). Deine eigenen Skills und Scripts erscheinen nur als eine `own`-Zahl je Art, nie mit Namen. Ein Senden zählt außerdem die festgehaltenen Gründe für nachgearbeitete oder eskalierte Worker-Ergebnisse je Rolle und Tier des Templates seit dem letzten Senden; eine eigene Rolle oder ein eigenes Tier geht nur als `own` / `other` mit, nie mit Namen. Ein Senden zählt außerdem, wie oft die Sicherheitsprüfungen einen Aufruf abgelehnt haben, je Prüfung und Rolle sowie je Prüfung und Klasse, als Zuwachs seit dem letzten Senden (höchstens 60 Schlüssel je Gruppe, `refusals` und `refusal_classes`; eine eigene Rolle geht nur als `own` mit). Namen von MCP-Servern werden nicht gesendet. |

Die Kennzahlen von Scope `a` zählen nur die Dateien des Projekts (`git ls-files`); ein Vendor-, IDE- oder Medienordner, den git ignoriert, geht also nicht ein; außerhalb eines git-Checkouts wird ein Ordner oder Link, der sich nicht lesen lässt, übersprungen. Ein von Hand geschriebener Befund landet immer im Ausgang, egal welcher Scope gilt.

## Die zwei Aufrufe

- **Ein Satz nach dem Auslöser** wird mit `feedback.py --direct "<text>"` gesendet. Eine Antwortadresse aus derselben Anfrage kommt als `--contact <adresse>` dazu. Der Text geht unverändert, auch mit `feedback: off`, nie aber mit `local`.
- **Der Auslöser allein** (der Skill `act-feedback`) zeigt den Stapel vorab mit `feedback.py --plan` und sendet ihn nach deinem Modus und Takt.

## Die lokale Kopie

- Jedes Senden schreibt eine vollständige Kopie seiner Nutzlast nach `.act-local/feedback/sent/` (per gitignore ausgeschlossen, verlässt nie deinen Checkout). Wartende Einträge und Buchführung liegen daneben in `.act-local/feedback/`.
- Messwerte der Worker (`usage.py --estimates`) bleiben in `.act-local/usage.json` und sind nie Teil einer Nutzlast; nur die Zählungen der Gründe und der Ablehnungen von Prüfungen aus Scope `c` gehen mit, als Zahlen ohne eigene Namen.
- Das Journal des Projekts bekommt einen Eintrag pro Tag, `<date>-feedback-sent.md`, mit einer Zeile pro Senden: Uhrzeit, Art des Sendens (Sammelversand oder Direktnachricht) und bei einem Sammelversand die Anzahl der Einträge sowie Art und Titel jedes Eintrags. Der Text eines Eintrags und einer Direktnachricht wird nie festgehalten.

## Das lokale Incident-Log

Echte Fehler (eine zurückgesetzte geschützte Datei, eine abgestürzte Prüfung, ein Hook, der seine [Zeitgrenze](/agentic-coding-template-docs/de/technical/safety-and-isolation/checks/#hook-zeitgrenze) erreichte (Art `hook-timeout`), ein Modellwechsel, ein `warn`-Treffer, der ein Schreiben, ein Löschen oder das Lesen einer geheimen Datei durchließ) werden auf diesem Rechner in `.act-local/incidents.jsonl` festgehalten. Beim Sitzungsstart werden sie als Feedback-Einträge der Art `incident` weitergegeben, nicht als Inbox-Bericht: ein Eintrag pro Art von Vorfall (Art, Quelle, Rolle, Meldung und eine Anzahl). Sie landen in der Outbox und gehen wie anderes Feedback hinaus; mit `feedback: local` wird jeder zu einem Backlog-Eintrag, mit `feedback: off` wird nichts weitergegeben. Ein Name, den ein Projekt selbst gewählt hat (das Prüfmodul eines Pakets, eine eigene Rolle oder Stufe), geht als `other` hinaus. Scheitert die Wiederherstellung einer geschützten Datei, legt das zusätzlich ein Todo für dich an, in jedem Modus.

Festgehalten werden nur Kennungen, nie ein Befehl oder ein Pfad. `ACT_INCIDENT_LOG=off` in der Umgebung pausiert das Log für einen Lauf. `ACT_INCIDENT_ORIGIN=<Marke>` fügt den Logzeilen ein Feld `origin` hinzu, damit ein Test-Runner die Zeilen seiner eigenen Proben von denen deiner Sitzung unterscheiden kann.

Ablehnungen der Sicherheitsprüfungen werden still gezählt, je Prüfung und Rolle (in `.act-local/usage.json`), und gehen mit dem Feedback von Scope `c` hinaus. `doctor.py --inbox` legt dazu keine Frage an; eine noch offene, unbeantwortete Frage der früheren Art schließt es mit einer Notiz. Wo die Zahlen nicht gesendet werden, nennt der Doctor-Bericht sie in einer Zeile.

`doctor.py --inbox` fragt weiterhin in zwei Fällen, still gezählt und nur mit Zahlen: Eine Rolle bekommt den gleichen Nacharbeitsgrund 3-mal in 7 Tagen, oder der Auto-Modus blockiert Aufrufe 3-mal in 7 Tagen.

## Sonderfälle

- **Modus nicht gewählt:** Neue Projekte starten mit `confirm`, wenn niemand wählt: bei einem Lauf ohne Terminal (so laufen `act-setup` und `act-adopt`), einer leeren Antwort oder dreimal ungültiger Eingabe.
- **Schlüssel fehlt:** Eine `config.md` ohne den Schlüssel `feedback` zählt als `off`.
