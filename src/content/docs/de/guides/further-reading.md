---
title: Weitere Quellen
description: "Geprüfte Links zu Agentic Coding: Hintergrund, Einstieg, Werkzeuge, Standards, News und Grenzen, je mit Einschätzung und Prüfdatum."
sidebar:
  order: 7
sourceHash: ff8a91da9703b076a96b36c52deeeb412c8d2fb634680048efaf8ba278eca92e
---

Quellen außerhalb des Templates, die bei der Arbeit mit Coding-Agenten helfen: was der Ansatz ist, wie man einsteigt, welche Werkzeuge und Standards dahinterstehen, wo es Neues gibt und wo seine Grenzen liegen.

Jeder Eintrag sagt in eigenen Worten, was du dort findest, für wen es passt und wo es schwach ist, danach die Sprache der Quelle und das Datum, an dem der Link zuletzt geprüft wurde. Das Template ist mit keiner dieser Quellen verbunden.

`npm run check:links` im Doku-Repository prüft jeden Link dieser Seite auf Erreichbarkeit und Weiterleitungen. Eine Einschätzung wird neu geschrieben, sobald ihr Link ausfällt, spätestens sechs Monate nach ihrem Prüfdatum.

## Was ist Agentic Coding

- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) (Anthropic): Der Grundlagentext zu Workflow-Mustern wie Prompt Chaining, Routing und Orchestrator-Worker im Vergleich zu autonomen Agenten, auf den sich viele spätere Leitfäden beziehen. Geschrieben für alle, die Agenten bauen statt nutzen, und vom Dezember 2024: Die Seite sagt selbst, dass sich die beschriebenen Werkzeuge seither geändert haben. *Englisch, geprüft 2026-11-01*
- [What is agentic coding?](https://cloud.google.com/discover/what-is-agentic-coding) (Google Cloud): Kurze Erklärung, die Coding-Agenten von Code-Vervollständigung und „Vibe Coding“ abgrenzt, mit einem Abschnitt zur Absicherung von Agenten-Workflows. Gut für eine erste Definition; die zweite Hälfte wirbt für Googles eigene Agenten-Werkzeuge. *Englisch, geprüft 2026-11-01*
- [Agentic engineering patterns](https://simonwillison.net/guides/agentic-engineering-patterns/) (Simon Willison): Wachsender Leitfaden eines unabhängigen Entwicklers, in Kapiteln zu Grundsätzen, Arbeit mit Agenten, Testen, Code verstehen und kommentierten echten Prompts. Praxisnah und offen bei Anti-Patterns; die Kapitel tragen kein Änderungsdatum, du siehst also nicht, wie aktuell jedes ist. *Englisch, geprüft 2026-11-01*
- [Agentic Coding: Vom Coder zum Code-Controller](https://www.heise.de/hintergrund/Zwischen-Tempo-und-Tragfaehigkeit-KI-Agenten-in-der-Softwareentwicklung-11092303.html) (heise online, Dezember 2025): Hintergrund von zwei Beratern dazu, wo Agenten bei nicht-funktionalen Anforderungen (Performance, Sicherheit, Architekturkonventionen) scheitern und wie sich daraus technische Schulden aufbauen. Lohnend für Teamleitungen, die Tempo gegen Wartbarkeit abwägen; hinter der Bezahlschranke von heise+. *Deutsch, geprüft 2026-11-01*

## Einstieg

Hast du einen Assistenten bisher nur im Chat befragt, fang mit den ersten beiden Einträgen an: Sie erklären, was sich ändert, wenn er selbst handelt.

- [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works): Erklärt die agentische Schleife: Der Assistent sammelt Kontext, handelt über Tools, prüft das Ergebnis und beginnt von vorn, und was er dabei erreichen kann. Die klarste kurze Antwort auf „was ist anders als im Chat“; auf Claude Code zugeschnitten. *Englisch, geprüft 2026-11-01*
- [Build with AI in VS Code](https://code.visualstudio.com/docs/agents/overview): Überblick über die Stufen in einem Editor, von Inline-Vorschlägen über den Chat bis zu Agenten, die Code ändern und Prüfungen laufen lassen. Zeigt den Schritt vom Fragen zum Delegieren; verweist meist nur weiter und lässt diesen Unterschied unausgesprochen. *Englisch, geprüft 2026-11-01*
- [Claude Code quickstart](https://code.claude.com/docs/en/quickstart): Installieren, anmelden, erste Fragen zu einer Codebasis, eine erste Änderung und Git, Schritt für Schritt. Für die erste Stunde mit Claude Code; braucht einen bezahlten Claude-Plan oder ein API-Konto. *Englisch, geprüft 2026-11-01*
- [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices): Die Empfehlungen des Herstellers: dem Assistenten eine Prüfung geben, die er selbst ausführen kann, genaue Prompts schreiben, `CLAUDE.md` kurz halten und Regeln ohne Ausnahme mechanisch durchsetzen. Vieles am Template beruht auf denselben Gedanken; die Seite hängt an den Funktionen von Claude Code. *Englisch, geprüft 2026-11-01*
- [Best practices for using GitHub Copilot](https://docs.github.com/en/copilot/get-started/best-practices): Kurze offizielle Seite zu Stärken und Schwächen von Copilot, zur Wahl des passenden Copilot-Werkzeugs, zu Prompts und zum Prüfen der Ergebnisse. Gute Orientierung für Copilot-Nutzer; allgemein, mit wenig zur Arbeit mit Agenten. *Englisch, geprüft 2026-11-01*
- [Grok Build quickstart](https://docs.grok.com/build/agents-window/get-started/quickstart) (früher Cursor): Von der Installation bis zur ersten geprüften Änderung: anmelden, den Agenten die Codebasis erklären lassen, eine kleine Änderung machen, den Diff prüfen, für größere Änderungen den Plan Mode nutzen. Knapper Einstieg für Cursor-Nutzer, deren Editor jetzt Grok Build heißt; Herstellermaterial ohne Hintergrund. *Englisch, geprüft 2026-12-05*
- [KI-Chat: Agentic Coding](https://www.zdv.uni-mainz.de/ki-chat-agentic-coding/) (Zentrum für Datenverarbeitung der Universität Mainz): Kurze Einführung mit Best Practices: klares Ziel, Plan vor dem Handeln, durchgehend Versionskontrolle. Leicht lesbar für Einsteiger; knapp, allgemein und an den KI-Dienst der Universität gebunden. *Deutsch, geprüft 2026-11-01*

## Werkzeuge und ihre Dokumentation

Welche davon das Template unterstützt und was jedes bekommt, steht unter [Unterstützte KI-Werkzeuge](/agentic-coding-template-docs/de/start/introduction/#unterstützte-ki-werkzeuge).

- [Claude Code](https://code.claude.com/docs/en/overview): Der Coding-Agent von Anthropic für Terminal, IDE, Desktop und Browser; die Dokumentation behandelt Einrichtung, Einstellungen, Hooks, Skills und Sub-Agenten. Das Werkzeug, das das Template am vollständigsten unterstützt; braucht einen bezahlten Claude-Plan oder ein API-Konto. *Englisch, geprüft 2026-11-01*
- [GitHub Copilot](https://docs.github.com/en/copilot): Dokumentation zu Copilot im Editor, auf GitHub.com und als Cloud-Agent, der an Issues und Pull Requests arbeitet. Sehr breit, die Artikelliste ist darum schwer zu überblicken; die Best Practices oben sind der bessere Einstieg. *Englisch, geprüft 2026-11-01*
- [Grok Build](https://docs.grok.com/build) (früher Cursor): Dokumentation des KI-Editors, jetzt die Desktop-App Grok Build: Code verstehen, Features planen und bauen, Fehler finden, Änderungen prüfen, anpassen, Abläufe anbinden. Gut gegliedert; das Produkt ändert sich schnell und wurde umbenannt, Anleitungen Dritter passen deshalb oft nicht mehr. *Englisch, geprüft 2026-12-05*
- [Aider](https://aider.chat/docs/): Pair Programming im Terminal als Open Source, das direkt in einem lokalen Git-Repository mit vielen Modellanbietern arbeitet. Schlank und nachvollziehbar; seit August 2025 kein neues Release, prüfe also, ob es zu deinen Modellen noch passt. *Englisch, geprüft 2026-11-01*
- [Gemini CLI](https://geminicli.com/docs/): Googles quelloffener Agent für das Terminal; die Dokumentation behandelt Installation, Konfiguration, Tools, Erweiterungen und IDE-Anbindung. Vollständig von der Installation bis zu den Release Notes; auf Gemini-Modelle ausgerichtet. *Englisch, geprüft 2026-11-01*
- [Codex CLI](https://learn.chatgpt.com/docs/codex/cli): Der Coding-Agent von OpenAI für Terminal und Scripte: Installation, Anmeldung mit einem ChatGPT-Konto und eine erste Aufgabe; der Quellcode liegt auf [GitHub](https://github.com/openai/codex). Die Dokumentation ist auf die ChatGPT-Seite umgezogen, ältere Links darauf landen jetzt auf deren allgemeiner Startseite. *Englisch, geprüft 2026-11-01*
- [Cline](https://docs.cline.bot/): Quelloffener Agent für den Editor und als Desktop-App, der Dateien liest, Code schreibt und Befehle ausführt, jeden Schritt mit deiner Freigabe. Gut, um jede Änderung eng zu begleiten; den Modellanbieter wählst du selbst. *Englisch, geprüft 2026-11-01*
- [OpenHands](https://docs.openhands.dev/): Quelloffene Plattform für Coding-Agenten, lokal, als SDK mit eigenem Agent-Server oder als gehostete Cloud. Für Teams, die Agenten selbst betreiben wollen; mehr Einrichtung als eine Editor-Erweiterung. *Englisch, geprüft 2026-11-01*
- [Amp](https://ampcode.com/docs): Coding-Agent im Web, als CLI im Terminal und in mobilen Apps, dessen Agenten auf Cloud-Maschinen laufen und je nach Art der Aufgabe ein anderes Modell nutzen. Für die Arbeit mit Agenten abseits des eigenen Rechners; die Preise stehen auf einer eigenen Seite, und dein Code wird in der Cloud des Anbieters verarbeitet. *Englisch, geprüft 2026-11-01*
- [Devin](https://docs.devin.ai/): Gehosteter „KI-Softwareentwickler“, der in seiner eigenen Cloud-Umgebung an Tickets arbeitet und Pull Requests öffnet. Gedacht für Teams mit einem Backlog klar umrissener Aufgaben; kommerziell, und dein Code läuft auf den Rechnern des Anbieters. *Englisch, geprüft 2026-11-01*

Roo Code wurde am 15. Mai 2026 eingestellt; ältere Anleitungen nennen es noch. Sein Repository ist archiviert und verweist auf Cline, von dem es abgespalten wurde, und auf einen Fork aus der Community.

## Standards

- [Model Context Protocol](https://modelcontextprotocol.io/): Offenes Protokoll, das Assistenten über Server an Werkzeuge und Datenquellen anbindet; die Seite enthält die Spezifikation, die SDKs und Anleitungen zum Bau von Servern und Clients. Die Referenz zu MCP; jeder Server erweitert, was ein Agent erreichen kann, behandle ihn also wie eine Abhängigkeit. *Englisch, geprüft 2026-11-01*
- [AGENTS.md](https://agents.md/): Offene, herstellerunabhängige Konvention für eine Regeldatei, die Coding-Agenten lesen, „ein README für Agenten“, mit Beispielen; Historie und Diskussion im [Repository](https://github.com/agentsmd/agents.md). Kurz und praktisch; eine Konvention, keine Spezifikation, jedes Werkzeug liest sie also auf seine Weise. Das Template legt in jedem Projekt eine `AGENTS.md` an. *Englisch, geprüft 2026-11-01*
- [Agent Skills](https://agentskills.io/): Offenes Format für Skills: ein Ordner mit einer `SKILL.md` und optionalen Scripten und Referenzen, geladen erst, wenn eine Aufgabe sie braucht. Spezifikation und Schnellstart für Autoren von Skills und Hersteller von Werkzeugen; die Skills des Templates folgen diesem Format. *Englisch, geprüft 2026-11-01*

## Arbeitsweisen und Leitfäden

- [Agentic Coding Handbook](https://tweag.github.io/agentic-coding-handbook/) (Tweag): Ein guter Einstieg für Menschen: Es erklärt Arbeitsweisen wie Planen vor dem Prompten, Spec zuerst und Prüfschleifen, jeweils mit Begründung, Beispiel-Prompt und Fallstricken. Es behandelt die menschliche Seite, keine Mechanik wie Hooks oder Prüfungen, und die Zahl „45 % schneller“ auf der Startseite kommt ohne Methode oder Daten. *Englisch, geprüft 2026-11-01*
- [Writing and reviewing agent skills: common pitfalls](https://smcleod.net/2026/07/writing-and-reviewing-agent-skills-common-pitfalls/) (Sam McLeod, 4. Juli 2026): Für Autoren eigener Skills fünf Fallstricke aus vielen Reviews. Kurz und konkret; die Sicht eines einzelnen Praktikers. *Englisch, geprüft 2026-11-01*
  - Die Fallstricke: eine Beschreibung, die zusammenfasst statt den Auslöser zu nennen, kein gestuftes Laden, Scriptarbeit dem Modell überlassen, zu viel Inhalt (eine Zeile streichen und fragen, ob sich der Agent anders verhielte) und mehrstufige Abläufe ohne nummerierte Schritte.
- [Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) (Anthropic, September 2025): Warum der Kontext eines Agenten ein knappes Budget ist und wie man ihn füllt: knappe Anweisungen, Tools mit klaren Grenzen, Nachladen bei Bedarf, Verdichtung und Notizen bei langen Aufgaben. Hintergrund für alle, die Regeln oder Skills schreiben; aus Sicht derer geschrieben, die Agenten bauen. *Englisch, geprüft 2026-11-01*

## News und Changelogs

Changelogs veralten am schnellsten, genau deshalb stehen sie hier.

- [Claude Code changelog](https://code.claude.com/docs/en/changelog): Release Notes zu jeder Version, oft mehrere pro Woche. Vollständig und genau; eine Liste der Änderungen, keine Einführung in die Funktionen. *Englisch, geprüft 2026-11-01*
- [GitHub Changelog: Copilot](https://blog.github.com/changelog/?label=copilot): Jedes Release und jede Verbesserung von Copilot, oft mehrere am Tag. Vollständig, aber ohne Gewichtung; bei dieser Menge eher zum Nachschlagen als zum Lesen. *Englisch, geprüft 2026-12-05*
- [Cursor Changelog](https://cursor.com/changelog): Neue Funktionen mit kurzen Beschreibungen und Bildern. Gut lesbar; im werbenden Ton des Herstellers. *Englisch, geprüft 2026-11-01*
- [Codex Releases](https://github.com/openai/codex/releases): Release Notes der quelloffenen Codex CLI auf GitHub. Genau, aber knapp, und voller Alpha-Builds. *Englisch, geprüft 2026-11-01*
- [Latent Space](https://latent.space/): Newsletter und Podcast für Entwickler, die mit KI bauen, mit Interviews und Analysen statt Ankündigungen. Deckt die ganze KI-Branche ab; Coding-Agenten sind nur ein Thema. *Englisch, geprüft 2026-11-01*
- [Hacker News](https://news.ycombinator.com/): Diskussionsforum, in dem neue Werkzeuge und Studien früh auftauchen, oft mit scharfer Kritik in den Kommentaren. Ungefiltert und laut; ein frühes Signal, keine Quelle. *Englisch, geprüft 2026-11-01*

## Kritik und Grenzen

Dieser Abschnitt gehört dazu: Wer die Grenzen kennt, delegiert besser.

- [METR: early-2025 AI and experienced open-source developers](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/): Randomisierte Studie mit 16 Entwicklern an 246 Issues in ihren eigenen Repositories: Mit KI-Werkzeugen brauchten sie 19 % länger und hielten sich dabei für schneller. *Englisch, geprüft 2026-11-01*
  - Das [Update vom Februar 2026](https://metr.org/blog/2026-02-24-uplift-update/) findet mit neueren Werkzeugen eine mögliche Beschleunigung, nennt die eigenen Belege aber schwach, auch weil Entwickler zunehmend nicht mehr ohne KI arbeiten wollten.
- [GitClear: The maintainability gap](https://www.gitclear.com/the_ai_code_quality_maintainability_gap): Auswertung von 623 Millionen Codeänderungen aus den Jahren 2023 bis 2026: Duplizierte Blöcke nehmen zu, Refactoring und Wiederverwendung nehmen ab, je mehr Code KI schreibt. Brauchbare Zahlen für eine Diskussion im Team; GitClear verkauft Code-Analysen, und das vollständige Papier liegt hinter einem Kontaktformular. *Englisch, geprüft 2026-11-01*
- [OWASP: LLM01 prompt injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/): Der Referenzeintrag zum wichtigsten Angriffsweg: direkte und indirekte Injection, Beispielszenarien und Gegenmaßnahmen. Für alle, die einen Agenten fremde Inhalte lesen lassen; für LLM-Anwendungen allgemein geschrieben, nicht eigens für Coding-Agenten. *Englisch, geprüft 2026-11-01*
- [„Your AI, My Shell“: prompt injection attacks on agentic AI coding editors](https://arxiv.org/abs/2509.22040) (arXiv): Forschungsarbeit, die 314 eingeschleuste Anweisungen gegen GitHub Copilot und Cursor getestet und in bis zu 84 % der Fälle schädliche Befehle zur Ausführung gebracht hat. Zeigt konkret, warum fremde Inhalte Daten bleiben müssen; akademisch, und die getesteten Werkzeuge haben sich seit 2025 geändert. *Englisch, geprüft 2026-11-01*
- [The lethal trifecta for AI agents](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) (Simon Willison, Juni 2025): Kurzer Essay: Ein Agent, der private Daten hat, nicht vertrauenswürdige Inhalte liest und nach außen kommunizieren kann, lässt sich dazu bringen, diese Daten preiszugeben, und kein Prompt verhindert das zuverlässig. *Englisch, geprüft 2026-11-01*
  - Die klarste Faustregel dafür, worauf ein Agent Zugriff bekommt; sie benennt das Risiko, keine vollständige Abwehr.
- [caveman: Honest numbers](https://github.com/JuliusBrussee/caveman/blob/main/docs/HONEST-NUMBERS.md): caveman ist ein Skill und lokaler Proxy, die Antworten bzw. Werkzeugausgaben von Coding-Agenten kürzen. Lesenswert ist vor allem diese Seite: Kürzere Antworten sparen in Agentensitzungen kaum, der Hebel ist die Eingabe. *Englisch, geprüft 2026-11-01*
  - Vor einer Installation prüfen: Die CLI sendet standardmäßig Telemetrie, und der Cloud-Modus schickt deine Prompts samt angehängtem Kontext an den Anbieter, der sie im kostenlosen Plan behalten darf.
- [OmniRoute](https://github.com/cheaper-inference/OmniRoute): **Eine Warnung, keine Empfehlung.** Ein lokales KI-Gateway, das Anfragen mit automatischem Ausweichen über viele Anbieter verteilt; es bringt eine Tarnschicht gegen die Kennung von Claude Code mit und nutzt Web-Sitzungen und gebündelte Abo-Konten als „kostenlose“ API, was gegen die Nutzungsbedingungen der Anbieter verstoßen und dein Hauptkonto sperren lassen kann. *Englisch, geprüft 2026-11-01*
  - Jeder Prompt läuft durch Dritte, und beim Ausweichen antwortet unbemerkt ein anderes Modell; nie für Firmen- oder Kundencode.

## Verwandte Projekte

- [reginaldosilva27/agentic-coding-template](https://github.com/reginaldosilva27/agentic-coding-template): Ein anderes Projekt mit demselben Namen: ein leichter Startpunkt für Claude Code, Codex und Antigravity, den du einmal kopierst, Spec zuerst (SDD) und Test zuerst (TDD), ohne Durchsetzung und ohne Updates. *Englisch, geprüft 2026-11-01*
  - Suchst du genau das, bist du dort richtig; dieses Template ist eine laufende Arbeitsschicht, die ihre Regeln über Hooks durchsetzt und den Arbeitsstand über Sitzungen und Updates trägt. Seit dem 23. Juni 2026 keine Änderung außer automatischen Updates von Abhängigkeiten.

## Siehe auch

- [Unterstützte KI-Werkzeuge](/agentic-coding-template-docs/de/start/introduction/#unterstützte-ki-werkzeuge): welche der Werkzeuge oben das Template unterstützt.
- [Pakete nutzen](/agentic-coding-template-docs/de/guides/packages/): optionale Erweiterungen, die du dem Template hinzufügen kannst.
