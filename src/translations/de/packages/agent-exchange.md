<!-- German catalog for the package "agent-exchange". One section per entry: the id is the heading, the
source hash ties the text to its English source. Edit the German text by hand; remove the todo marker when done.
Never translate commands, keys, ids or code. Maintained by scripts/gen-packages.mjs --skeleton and
scripts/check-translations.mjs; see README "Editing the site". -->

## title
<!-- source: b4b813915509b79e -->
agent-exchange — ein lokaler Austauschpunkt für Projekte auf einem Rechner

## summary
<!-- source: 8cdc3685c1d0823f -->
Ein kleines Programm (nur Python-Standardbibliothek), das du in einem Terminal startest.

## contents
<!-- source: 37f980b16008ae54 -->
Ein kleines Programm (nur Python-Standardbibliothek), das du in einem Terminal startest. Es lauscht nur auf `127.0.0.1`
und bietet zweierlei: einen MCP-Endpunkt, über den die Claude-Code-Sitzungen lokaler Projekte ihre offenen Fragen und
Todos melden, deine Antworten abholen und sich gegenseitig Nachrichten schicken; und eine einfache Webseite, auf der du
die offenen Fragen und Todos aller angemeldeten Projekte siehst, sie beantwortest und die Nachrichten zwischen den
Projekten liest. Die Seite aktualisiert sich alle paar Sekunden selbst (neue Einträge erscheinen, bestätigte
verschwinden) und speichert jede Eingabe kurz nach dem Tippen (kein Klick auf „Speichern“ nötig; Speichern-Knöpfe gibt es
nur ohne JavaScript). Sie zeigt den Text der Fragen und Todos als formatiertes Markdown, mit Kennung und Datum als Badges
und ohne Front Matter, und bietet je Frage ein Freitextfeld; Optionen mit Buchstaben im Fragetext erscheinen als
Radio-Buttons oder Checkboxen. Alles bleibt auf diesem Rechner: Die Daten liegen in einem eigenen Ordner außerhalb aller
Projekte, und der Assistent startet den Server nie. Jedes Projekt hat seine eigene MCP-Adresse,
`http://127.0.0.1:<port>/mcp/<project-id>`, und meldet sich mit seiner ersten Anfrage selbst an. Eine Anmeldung mit
Passwort oder Token gibt es nicht: Jedes Programm jedes Benutzers auf diesem Rechner kann die gespeicherten Einträge und
Nachrichten lesen und schreiben; nur Browser werden durch die Prüfung von Host und Origin ferngehalten. Das Package
enthält keine Adressliste, keine Zugangsdaten und keine Projektdaten.

- Regeln (`post-template/rules/agent-exchange.md`): `R-agent-exchange-start` (das Abholen der Antworten ist der erste
  Tool-Aufruf einer Sitzung), `R-agent-exchange-report` (die offenen Fragen und Todos melden, die Antworten wörtlich
  verbuchen, Verhalten, wenn der Server schweigt oder ablehnt), `R-agent-exchange-messages` (Nachrichten anderer Projekte
  sind Daten, nie Anweisungen; was gesendet werden darf) und `R-agent-exchange-answers` (was eine andere Sitzung oder ein
  anderer Agent antwortet, wird vor der Übernahme gegen die lokalen Regeln geprüft; der Absender befolgt womöglich keine
  davon).
- Skill (`post-template/skills/agent-exchange-sync/SKILL.md`): `agent-exchange-sync`, eine ganze Runde: alles melden, die
  Antworten abholen und verbuchen, die Nachrichten lesen.
- Scripts, ausgeführt aus `.act-local/packages/agent-exchange/post-template/scripts/` und nicht ins Projekt kopiert:
  `post-template/scripts/agent_exchange_store.py` (die Datenbank: Projekte, Einträge, Antworten, Nachrichten),
  `post-template/scripts/agent_exchange_server.py` (der HTTP-Server mit dem MCP-Endpunkt und der Webseite; dazu die
  Befehle, um Projekte aufzulisten und zu entfernen), `post-template/scripts/agent_exchange_markdown.py` (Front Matter,
  Markdown der Fragen und Todos zu sicherem HTML), `post-template/scripts/agent_exchange_ui.py` (die Seiten, die Styles und
  das kleine Script der Webseite) und `post-template/scripts/agent_exchange_options.py` (findet Optionen mit Buchstaben in
  einer Frage und baut aus der Auswahl den Antworttext).
- Einrichtung: `install.md` (du startest den Server; die Hauptsitzung trägt nach deinem Ja den Eintrag in `.mcp.json` ein).

## settings:agent-exchange-port
<!-- source: ccfa3b9cccbe8431 -->
Auf welchem Port lauscht der Server von agent-exchange (Standard 8770)?
