<!-- German catalog for the reference page "coding-rules". One section per entry: the id is the heading, the
source hash ties the text to its English source. Edit the German text by hand; remove the todo marker when done.
Never translate commands, keys, ids or code. Maintained by scripts/gen-reference.mjs --skeleton and
scripts/check-translations.mjs; see README "Editing the site". -->

## bash
<!-- source: 5ccd706af7f08593 -->
Coding-Regeln — Bash
summary: Strict Mode, Quoting, Exit-Codes, Fehlermeldungen, shellcheck, Fallstricke

Regeln für Bash-Skripte. Gruppen-IDs (`CR-bash-<name>`) sind stabil und werden nie neu vergeben; eine
Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-bash-basics
<!-- source: 3031ea346436f142 -->
Strict Mode, Quoting, Fehlerbehandlung, shellcheck
summary: set -euo pipefail, Quoting, bewusste Exit-Codes, Fehler auf stderr, shellcheck, Fallstricke

- Jedes Skript beginnt mit `set -euo pipefail` als erster ausführbarer Zeile.
- Variablen konsequent quoten (`"$var"`), besonders Pfade, die Leerzeichen enthalten können.
- Exit-Codes bewusst setzen (`exit 0`/`exit 1`/bestimmte Codes), statt den Status des letzten Befehls
  stillschweigend durchzureichen.
- Argumente und Eingaben vor der Verwendung prüfen (Anzahl, ob ein Pfad existiert); Fehler auf stderr
  melden und benennen, was woran gescheitert ist — nicht nur ein pauschales „Fehler“.
- `shellcheck` als Standard-Linter des Stacks vor jedem Commit ausführen; dessen Warnungen nicht pauschal
  unterdrücken.
- Fallstricke:
  - Die Ausgabe von `ls` nie in einer Schleife auswerten — Globbing oder `find ... -print0` mit
    `read -d ''` verwenden.
  - Das Ergebnis von `cd` prüfen (`cd dir || exit 1`); sonst laufen die folgenden Befehle im falschen
    Verzeichnis.

## CR-bash-script-shape
<!-- source: 01029fe0b544ff6a -->
Ein Skript, ein Zweck
summary: Kopfkommentar, Funktionen statt Duplikation, Skripte mit nur einem Zweck

- Mit einem Kopfkommentar beginnen, der Zweck, einen Beispielaufruf und die erwartete Ausgabe bzw. das
  Exit-Verhalten nennt.
- Wiederverwendbare Abschnitte als Funktionen schreiben, statt dieselbe Befehlsfolge zu kopieren.
- Ein Skript, ein klar benannter Zweck — kein Mehrzweck-Skript mit Modus-Flags für unzusammenhängende
  Aufgaben.

## c
<!-- source: 2bc81f0e98a0ca10 -->
Coding-Regeln — C
summary: Sprachstandard, Speicherbesitz und Puffer, geprüfte Rückgabewerte, Undefined Behavior, Warnungen und Sanitizer

Regeln nur für C; sie gelten nicht für C++, dessen Idiome sich unterscheiden (RAII, Container, Exceptions) und
das einen eigenen Satz hat. Gruppen-IDs (`CR-c-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe,
deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-c-basics
<!-- source: 8a32fa5b2cd41323 -->
Standard, Build und Warnungen
summary: fester Sprachstandard, strenge Warnungen als Fehler, clang-tidy, Build-System wie konfiguriert

- Den C-Standard aus der Build-Konfiguration nehmen (`-std=c11`, `c17`, `c23` oder `CMAKE_C_STANDARD`) und
  nichts Neueres verwenden: `nullptr`, `constexpr`, `bool` als Schlüsselwort und `typeof` gibt es erst in C23;
  `_Generic`, `_Static_assert` und `<threads.h>` brauchen C11. Ohne konfigurierten Standard C11 annehmen.
- Keine C++-Gewohnheiten in C schreiben: kein Cast des `malloc`-Ergebnisses, kein `bool`/`true` ohne
  `<stdbool.h>` vor C23, und parameterlose Funktionen als `f(void)` deklarieren, nicht als `f()`.
- Warnungen ernst nehmen (`-Wall -Wextra`; MSVC `/W4`): eine im Code beheben, nicht mit einem Cast oder
  einem Pragma zum Schweigen bringen. `-Werror` (`/WX`) einmal vorschlagen; Build-Flags nie ungefragt setzen
  (`R-code-tools`).
- `clang-tidy` als üblichen Linter und `clang-format` als üblichen Formatter ausführen, oder was das Projekt
  konfiguriert hat (`R-code-tools`); beim vorhandenen Build-System bleiben (CMake, Make, Meson) und keines
  ungefragt installieren.

## CR-c-memory
<!-- source: 09f029bfd22e3c44 -->
Puffer und Besitz
summary: jeder Puffer trägt seine Größe, ein Besitzer pro Allokation, keine unbegrenzten String-Funktionen

- Einen Puffer zusammen mit seiner Größe übergeben und die Größe vor dem Schreiben prüfen; nie `gets`,
  `strcpy`, `strcat` oder `sprintf` in einen Puffer fester Größe — `snprintf` und `memcpy` mit ausdrücklicher
  Länge verwenden und Strings selbst abschließen, wo die Funktion es nicht tut (`strncpy`).
- Das Ergebnis jedes `malloc`/`calloc`/`realloc` vor der Verwendung auf `NULL` prüfen. `realloc` schreibt in
  eine temporäre Variable, damit der alte Zeiger bei einem Fehlschlag nicht verloren geht.
- Allokationsgrößen aus dem Ziel berechnen (`malloc(n * sizeof *p)`) und die Multiplikation vorher auf
  Überlauf prüfen (`calloc` übernimmt das).
- Jede Allokation hat genau einen Besitzer, benannt in einem Kommentar oder im Kopfkommentar der Funktion:
  wer sie freigibt und wer sie nur borgen darf. Einmal freigeben, den Zeiger danach auf `NULL` setzen, wo er
  im Gültigkeitsbereich bleibt, und auf jedem Fehlerpfad freigeben (ein einziger `goto cleanup`-Ausgang ist
  das anerkannte Idiom).
- Nie einen Zeiger auf eine lokale (Stack-)Variable zurückgeben oder speichern.

## CR-c-correctness
<!-- source: 40e4206a1a995d98 -->
Rückgabewerte und Undefined Behavior
summary: keine ignorierten Fehler, Integer-Überlauf, signed/unsigned und Strict Aliasing

- Den Rückgabewert jedes Aufrufs prüfen, der scheitern kann (`fopen`, `fread`, `fwrite`, `fclose`,
  Abschneiden bei `snprintf`, `read`/`write`, `pthread_*`); eine Fehlermeldung nennt den Aufruf, sein Argument
  und `errno` (`strerror`).
- Ein Überlauf bei vorzeichenbehafteten Ganzzahlen ist Undefined Behavior: die Operanden vor der Rechnung
  prüfen, nicht danach. `size_t` für Größen und Indizes verwenden und signed nie ohne ausdrückliche
  Umwandlung mit unsigned vergleichen. Schiebeweiten, Division durch null und `INT_MIN / -1` prüfen.
- Ein Objekt nicht über einen Zeiger eines unverträglichen Typs lesen (Strict Aliasing) und keine
  uninitialisierte Variable; für Type Punning `memcpy` verwenden und bei der Deklaration initialisieren.
- Ungenutzte Parameter und Durchfallen im `switch` ausdrücklich kennzeichnen (`(void)x;`, ein Kommentar oder
  in C23 `[[fallthrough]]`), nicht stillschweigend.

## CR-c-tests
<!-- source: 9c4597b4ddb9a329 -->
Tests unter Sanitizern
summary: Tests laufen mit ASan und UBSan, Test Runner wie konfiguriert

- Die Test-Suite mindestens einmal mit `-fsanitize=address,undefined -fno-omit-frame-pointer` ausführen
  (MSVC: `/fsanitize=address`); ein Sanitizer-Bericht ist ein Fehlschlag und wird nie unterdrückt, um grün zu
  werden (`R-code-checks-intact`).
- Das Test-Framework verwenden, das das Projekt eingerichtet hat (Unity, Check, CMocka oder schlicht `ctest`);
  keines ungefragt hinzufügen. Den Fehlerpfad jeder Allokation und jedes I/O-Aufrufs abdecken, nicht nur den
  Normalfall.

## ci
<!-- source: 8bc56d261eba1154 -->
Coding-Regeln — CI
summary: gepinnte Actions, minimale Berechtigungen, injektionssichere Workflows, Secrets, Caching und Concurrency für GitHub Actions und GitLab CI

Regeln für Pipeline-Definitionen: GitHub Actions (`.github/workflows/*.yml`) und GitLab CI
(`.gitlab-ci.yml`). Eine Pipeline läuft mit den Secrets und dem Schreibzugriff des Projekts, daher erweitern
diese Regeln die Sicherheitsregeln (`R-safe-no-secret-log`, `R-safe-no-secret-cli`, `R-safe-approval`).
Gruppen-IDs (`CR-ci-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe, deren Zweck nicht mehr
gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-ci-supply-chain
<!-- source: 53f2b75e8ede89d2 -->
Pinnen, was die Pipeline ausführt
summary: Actions und Includes auf einen Commit-SHA gepinnt, minimale Token-Berechtigungen, automatische Updates

- GitHub: jede Action eines Dritten auf den vollständigen 40-stelligen Commit-SHA pinnen, die Version als
  Kommentar dahinter (`uses: actions/checkout@<sha> # v4.2.2`). Einen Tag oder Branch kann sein Eigentümer
  verschieben, und dann läuft unbemerkt neuer Code in deiner Pipeline. Prüfen, dass der SHA zum
  Upstream-Repository gehört.
- GitLab: `include: project`/`remote` und CI-Images auf einen Commit-SHA oder einen Image-Digest pinnen,
  nie auf `main` oder `latest`.
- `permissions:` ganz oben in jedem Workflow auf `contents: read` setzen und pro Job nur erweitern, wo ein
  Job es braucht (`pull-requests: write`, `id-token: write`). Den Standardumfang des Tokens nie der
  Repository-Einstellung überlassen.
- Kurzlebige OIDC-Zugangsdaten (`id-token: write`, GitLab `id_tokens:`) langlebigen Cloud-Schlüsseln
  vorziehen, die als Secrets liegen.
- Pins mit dem Updater des Projekts aktuell halten (Dependabot oder Renovate), nicht von Hand; ein Pin, den
  niemand aktualisiert, wird zu einer ungepatchten Abhängigkeit.
- `actions/checkout` mit `persist-credentials: false`, außer ein späterer Schritt pusht.

## CR-ci-injection
<!-- source: ea3e4e5d9d30c001 -->
Nicht vertrauenswürdige Eingaben erreichen nie eine Shell oder einen privilegierten Lauf
summary: keine Event-Daten inline in run:, kein pull_request_target mit Fork-Code, keine Secrets für Forks

- Nie `${{ github.event.* }}`, `github.head_ref`, den Titel oder Text eines Issues/PR, einen Branch-Namen
  oder eine Commit-Nachricht direkt in ein `run:`-Skript schreiben — der Text wird vor dem Parsen durch die
  Shell eingesetzt und wird zu Code. Stattdessen über `env:` durchreichen und `"$VAR"` verwenden. GitLab
  expandiert Variablen zur Laufzeit in der Shell, dort liegt die Gefahr also in unquotierter Verwendung:
  `"$CI_COMMIT_MESSAGE"`, `"$CI_MERGE_REQUEST_TITLE"` und Branch-Namen in `script:` quoten, nie per `eval` ausführen oder
  in einen Befehl einsetzen.
- `pull_request_target` und `workflow_run` laufen im Kontext des Basis-Repositorys mit Secrets und einem
  beschreibbaren Token. Dort nie den Head des Pull Requests auschecken oder ausführen
  (`ref: ${{ github.event.pull_request.head.sha }}`) und nie dessen Skripte oder Build-Schritt laufen lassen.
  Für alles, was beigesteuerten Code baut, schlichtes `pull_request` verwenden.
- Fork-Pull-Requests bekommen keine Secrets: keine Prüfung entwerfen, die bei `pull_request` eines braucht;
  sie in einen unprivilegierten Build und einen getrennten, geprüften privilegierten Schritt aufteilen.
- Ein Deploy- oder Release-Job läuft nur auf geschützten Branches und Tags (`if:` auf dem Ref, GitLab
  `rules:` mit `$CI_COMMIT_REF_PROTECTED`), hinter der geforderten Freigabe des Environments.

## CR-ci-secrets
<!-- source: d96c257076856f3b -->
Secrets bleiben aus Logs, Argumenten und Artefakten heraus
summary: Secrets über Secret Store und Umgebung, maskiert, nie ausgegeben, nie in Cache oder Artefakten

- Secrets aus dem Secret Store der Plattform nehmen (GitHub `secrets`/Environment-Secrets, GitLab maskierte
  und geschützte CI/CD-Variablen) und einem Schritt über `env:` übergeben, nicht als Argument.
- Nie ein Secret oder einen daraus abgeleiteten Wert mit `echo` ausgeben, und kein `set -x`/CI-Debug-Trace in
  einem Job mit Secrets. Einen berechneten Wert mit `::add-mask::` maskieren, bevor er ausgegeben wird.
- Kein Secret in ein Artefakt, einen Cache, ein Build-Argument (`docker build --build-arg`) oder einen
  hochgeladenen Bericht; sie überdauern den Job und sind für mehr Leute lesbar als das Secret.
- Ein Secret, das in ein Log gelangt ist, gilt als kompromittiert und wird rotiert, nicht nur aus dem Log
  gelöscht.

## CR-ci-runtime
<!-- source: d2c263a03f3f3748 -->
Caching, Concurrency, Timeouts
summary: Caches nach Lockfile benannt, Concurrency-Gruppen, eine schnelle Vorstufe, die früh abbricht, Job-Timeouts, dieselben Prüfungen wie lokal

- Einen Cache über den Hash der Lockfile schlüsseln (`hashFiles('**/package-lock.json')`, GitLab
  `cache:key:files`), nie über einen festen String; heruntergeladene Abhängigkeiten cachen, nicht die
  Build-Ausgabe nicht vertrauenswürdiger Branches.
- `concurrency:` mit `cancel-in-progress: true` für Pull-Request-Prüfungen setzen; nie einen laufenden Deploy
  oder Release abbrechen — dafür eine Gruppe ohne Abbruch vergeben. GitLab: `resource_group` für Deploys.
- GitLab: die Jobs von Branch-Pipelines mit `interruptible: true` markieren, damit ein neuerer Commit auf derselben
  Ref den überholten Lauf abbricht; nie einen Deploy-Job.
- Eine schnelle Vorstufe führt die als kritisch markierten Tests und die geänderten Specs aus (gegen den letzten
  grünen Stand) und bricht beim ersten Fehlschlag ab (`--max-failures`/`-x`, `--maxfail`, `--bail`); ein Rot dort
  beendet die Pipeline. Der volle Lauf bricht nie früh ab: es verbirgt weitere Fehlschläge.
- Abhängige Playwright-Projekte in getrennten Aufrufen ausführen (jedes mit eigenem `--project`, das abhängige mit
  `--no-deps`) und ihre Berichte zusammenführen; der Job ist rot, sobald ein Aufruf rot ist.
- Ein Shallow Clone braucht eine Tiefe, die den Vergleichsstand (den letzten grünen Commit) noch enthält.
- Einen langen Test-Job beobachten, wie `R-cost-wait` es sagt: GitLab `glab ci trace <job> | python
  .act/scripts/watch_run.py --runner <runner>`; GitHub hat keinen dokumentierten Live-Log-Stream.
- `timeout-minutes:` (GitLab `timeout:`) an jedem Job setzen; der Standard der Plattform liegt bei Stunden.
- CI führt dieselben Befehle aus, die das Projekt für die lokale Nutzung dokumentiert (`docs/ai/config.md`,
  `R-code-tools`) — keine Prüfung, die nur in der Pipeline existiert. Eine fehlschlagende Prüfung wird im
  Code behoben, nicht übersprungen oder auf `continue-on-error` gesetzt (`R-code-checks-intact`).
- GitLab: `rules:` verwenden, nicht das veraltete `only:`/`except:`.

## cpp
<!-- source: 882454465321623c -->
Coding-Regeln — C++
summary: Sprachstandard, RAII und Besitz, const und Rule of Zero, Warnungen und Sanitizer, CMake und Tests

Regeln nur für C++; sie gelten nicht für C, dessen Code mit manueller Speicherverwaltung und C-Idiomen
geschrieben wird und das einen eigenen Satz hat. Gruppen-IDs (`CR-cpp-<name>`) sind stabil und werden nie neu
vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-cpp-basics
<!-- source: f2add71de13bc60d -->
Standard, Build und Warnungen
summary: Standard aus dem Build, davon abhängige Features, strenge Warnungen, clang-tidy, CMake

- Den Standard aus der Build-Konfiguration nehmen (`CMAKE_CXX_STANDARD`, `-std=c++17`, `20`, `23`) und
  nichts Neueres verwenden. Je Standard: `std::optional`, `std::variant`, `std::string_view` und Structured
  Bindings sind C++17; Concepts, Ranges, `std::span` und `std::format` sind C++20 (`std::format` braucht
  zudem eine aktuelle Standardbibliothek); `std::expected` und `std::print` sind C++23. Ohne konfigurierten
  Standard C++17 annehmen.
- Warnungen ernst nehmen (`-Wall -Wextra -Wpedantic`; MSVC `/W4`): eine im Code beheben, nicht mit einem
  Cast oder einem Pragma zum Schweigen bringen. `-Werror` (`/WX`) einmal vorschlagen; Build-Flags nie
  ungefragt setzen (`R-code-tools`).
- `clang-tidy` als üblichen Linter und `clang-format` als üblichen Formatter ausführen, oder was das Projekt
  konfiguriert hat (`R-code-tools`). CMake ist das übliche Build-System; das verwenden, das das Projekt hat
  (Make, Meson, Bazel), und keines ungefragt installieren.
- Kein C in C++ schreiben: kein `malloc`/`free`, keine C-Casts, kein `NULL` (`nullptr` verwenden) und keine
  rohen Arrays, wo `std::array`, `std::vector` oder `std::string` passen.

## CR-cpp-ownership
<!-- source: 8a17387d8c244d69 -->
RAII, kein rohes new und delete
summary: Ressourcen gehören Objekten, Smart Pointer, Rule of Zero

- Jede Ressource (Speicher, Datei, Lock, Handle) gehört einem Objekt, das sie in seinem Destruktor freigibt
  (RAII). Kein rohes `new`/`delete`: `std::make_unique` (Standard) oder `std::make_shared` (nur bei wirklich
  geteiltem Besitz), Container oder `std::lock_guard`/`std::scoped_lock` verwenden.
- Ein roher Zeiger oder eine Referenz ist nicht besitzend und geliehen; nie darüber `delete` aufrufen und
  nie länger als die Lebensdauer des Besitzers behalten. Keine Referenz und keinen `std::string_view` auf
  eine lokale Variable oder ein Temporary zurückgeben.
- Rule of Zero: Eine Klasse, die nur RAII-Member hält, deklariert keine der speziellen Memberfunktionen.
  Muss eines von Destruktor, Kopieren oder Verschieben geschrieben werden, alle fünf definieren oder löschen
  (Rule of Five); Move-Operationen `noexcept` markieren.
- Exceptions nicht über eine C-Schnittstelle laufen lassen und keinen Thread unbehandelt verlassen lassen;
  dem vorhandenen Fehlerstil des Projekts folgen (Exceptions oder `std::expected`/Fehlercodes), statt beide
  zu mischen.

## CR-cpp-correctness
<!-- source: b41b59d04920fd5e -->
const, Typen und Undefined Behavior
summary: const als Standard, explizite Konstruktoren, keine ungeprüften Casts, Invalidierung von Containern

- `const` als Standard für Variablen, Memberfunktionen und Parameter; große schreibgeschützte Argumente per
  `const&`, kleine per Wert übergeben. Konstruktoren mit einem Argument `explicit` und Überschreibungen
  `override` markieren.
- `static_cast` und Verwandte nur einsetzen, wo nötig; keine C-Casts und nie `reinterpret_cast` oder einen
  Cast, der `const` entfernt, ohne einen Kommentar, warum das sicher ist.
- Signed-Überlauf, `operator[]` außerhalb des Bereichs, Verwendung nach einem Move und die Verwendung eines
  Iterators nach einer Änderung des Containers sind Undefined Behavior: bei nicht vertrauenswürdiger Eingabe
  `.at()` verwenden oder Grenzen prüfen, und ein verschobenes Objekt nur zum Zuweisen wiederverwenden.
- Mit geschweiften Klammern oder bei der Deklaration initialisieren; `enum class` dem schlichten `enum`
  vorziehen.

## CR-cpp-tests
<!-- source: 896428e639470083 -->
Tests unter Sanitizern
summary: GoogleTest oder Catch2 über CTest, ASan und UBSan im Testlauf

- Das Test-Framework verwenden, das das Projekt eingerichtet hat (GoogleTest oder Catch2 sind die übliche
  Wahl), ausgeführt über `ctest`; keines ungefragt hinzufügen.
- Die Suite mindestens einmal mit `-fsanitize=address,undefined -fno-omit-frame-pointer` ausführen; ein
  Sanitizer-Bericht ist ein Fehlschlag und wird nie unterdrückt, um grün zu werden
  (`R-code-checks-intact`).

## csharp
<!-- source: 353516e5996fb867 -->
Coding-Regeln — C#
summary: Nullable-Kontext, async-Konventionen, Fehlerbehandlung, Analyzer, DI, Bibliothekscode

Regeln für C#-Projekte. Gruppen-IDs (`CR-csharp-<name>`) sind stabil und werden nie neu vergeben; eine
Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-csharp-basics
<!-- source: 912e974f283d9801 -->
Nullable-Kontext, async, Fehlerbehandlung, Analyzer
summary: Nullable aktiviert, Async-Suffix, kein async void, kein Blockieren auf Tasks, using, Exceptions

- Den Nullable-Kontext (`<Nullable>enable</Nullable>`) projektweit eingeschaltet lassen; die dabei
  entstehenden Warnungen nicht unterdrücken.
- Asynchrone Methoden mit dem Suffix `Async` benennen und `Task`/`Task<T>` zurückgeben.
- `async void` nie außerhalb von Event-Handlern verwenden — stattdessen `async Task`, sonst werden
  Exceptions verschluckt.
- `.Result`/`.Wait()` auf Tasks vermeiden; wer so auf einen Task blockiert, riskiert in synchronen
  Kontexten einen Deadlock.
- Jede `IDisposable`-Ressource ausschließlich über `using`/`await using` verwalten.
- Exceptions für Ausnahmefälle verwenden, nicht für den regulären Kontrollfluss — für erwartbare
  Fehlerfälle einen Rückgabetyp (`Result<T>`/`bool`) erwägen; wo immer eine Exception geworfen wird,
  nennt ihre Meldung, was woran gescheitert ist.
- `dotnet format` und die Analyzer-Regeln (`.editorconfig`, Abschnitt `dotnet_diagnostic`) als
  Standard-Linting/statische Analyse des Stacks verwenden; in jedem Projekt einrichten, ausführen, was
  installiert ist.

## CR-csharp-conventions
<!-- source: ea7611f7c92f8945 -->
var, Records, ein Typ pro Datei
summary: var nur bei offensichtlichem Typ, Records für Value Objects, ein öffentlicher Typ pro Datei

- `var` nur verwenden, wenn der Typ aus der rechten Seite offensichtlich ist, sonst den Typ ausschreiben.
- Records für unveränderliche Value Objects/DTOs verwenden, Klassen für Objekte mit Identität und
  Verhalten.
- Ein öffentlicher Typ pro Datei, der Dateiname entspricht dem Typnamen.

## CR-csharp-dependency-injection
<!-- source: 42475e085b79c7d9 -->
Constructor Injection
summary: Constructor Injection, kein Service Locator

- Abhängigkeiten über den Konstruktor injizieren; kein versteckter Zugriff über einen Service Locator.

## CR-csharp-library-code
<!-- source: 9b8d2f37173ea8e5 -->
ConfigureAwait in Bibliothekscode
summary: ConfigureAwait(false) in Code ohne UI-Kontext

- In Bibliothekscode ohne Abhängigkeit von einem UI-Kontext `ConfigureAwait(false)` verwenden.

## css
<!-- source: 73280f9bb79c1553 -->
Coding-Regeln — CSS
summary: Custom-Property-Tokens, geringe Spezifität, kein !important, Mobile-first, stylelint

Regeln für handgeschriebenes CSS (und SCSS) in Projekten, die kein Tailwind verwenden. Diesen Satz nicht in
einem Projekt ankreuzen, das `tailwind` ankreuzt: Utility-Klassen und eine handgeschriebene Kaskade ziehen in
entgegengesetzte Richtungen, und die Regeln unten würden denen von Tailwind widersprechen (`@apply`,
getrennte CSS-Dateien). Gruppen-IDs (`CR-css-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe,
deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-css-tokens
<!-- source: 27f21aba7fc01c0f -->
Design Tokens als Custom Properties
summary: ein Ort für Farben, Abstände und Schrift; keine wiederholten Literale; Dark Mode durch Neuzuordnung

- Farben, Abstände, Radien, Schriftgrößen und z-index-Ebenen einmal als Custom Properties auf `:root`
  definieren (`--color-surface`, `--space-2`) und sonst überall `var(--…)` verwenden; ein Hex-Wert oder
  `13px`, der sich in Regelrümpfen wiederholt, ist ein fehlendes Token.
- Tokens nach Rolle benennen (`--color-text-muted`), nicht nach Wert (`--grey-600`) oder Ort
  (`--header-blue`).
- Dark Mode und Themes ordnen dieselben Tokens unter einem Selektor oder `prefers-color-scheme` neu zu; nie
  ein zweiter Satz hartkodierter Farben in parallelen Regeln.
- `var()` nur dort einen Fallback geben, wo die Eigenschaft absichtlich fehlen kann, nicht um einen
  Tippfehler im Namen zu verbergen.

## CR-css-cascade
<!-- source: 3cfcf384995c8b7d -->
Spezifität und die Kaskade
summary: flache Selektoren, kein !important, keine ID-Selektoren, Layer für die Reihenfolge, ein Namensschema

- Selektoren flach halten: eine Klasse, höchstens eine weitere Ebene (`.card__title`, `.nav a`). Keine
  `#id`-Selektoren, keine Ketten aus drei oder mehr Teilen, keine Klassen mit Elementbezug (`div.card`).
- Kein `!important`. Gewinnt eine Regel nicht, die Spezifität der konkurrierenden Regel senken oder die
  Quellen mit `@layer` ordnen (seit 2022 in allen aktuellen Browsern unterstützt); eine Ausnahme für ein
  Utility, das gewinnen muss, wird an der Deklaration dokumentiert.
- Ein Namensschema wählen (BEM oder was das Projekt schon verwendet) und dabei bleiben; in einer Datei nicht
  mehrere Schemata mischen.
- Über Klassen stylen, nie über DOM-Struktur, die eine Markup-Änderung brechen würde
  (`div > div:nth-child(3)`).
- Kein `outline: none` ohne einen sichtbaren Ersatz über `:focus-visible`.

## CR-css-layout
<!-- source: ada2743baa0e42a4 -->
Layout und Responsivität
summary: Mobile-first mit min-width-Queries, Flex/Grid, relative Einheiten, logische Eigenschaften

- Die Basisregeln für den kleinsten Bildschirm schreiben und für größere `@media (min-width: …)` ergänzen;
  Breakpoints kommen aus Tokens oder einer Liste, nicht aus pro Komponente erfundenen Zahlen.
- Flexbox und Grid für das Layout verwenden, `gap` für Abstände zwischen Elementen; keine Floats und keine
  festen Höhen, die Text abschneiden.
- Text und Abstände in `rem`/`em` bemessen, nicht in `px`, damit die Schrifteinstellungen der Nutzer
  weiter wirken; `px` ist für Rahmen und Haarlinien in Ordnung.
- Logische Eigenschaften (`margin-inline`, `padding-block`) im neuen Code bevorzugen, wenn das Projekt
  Rechts-nach-links-Schrift unterstützt.
- Aussagen zur Browser-Unterstützung gegen die `browserslist` oder die genannten Ziele des Projekts prüfen,
  bevor ein neues Feature verwendet wird (Container Queries, `:has()`, Nesting); nicht annehmen, dass die
  neueste Syntax verfügbar ist.

## CR-css-toolchain
<!-- source: b5de53db0120aba2 -->
Lint- und Format-Tooling
summary: standardmäßig stylelint, Formatter des Projekts, SCSS nur wenn das Projekt es schon nutzt

- `stylelint` mit der gemeinsamen Konfiguration des Projekts ist die übliche Wahl des Templates für das
  Linting, `prettier` für die Formatierung — in beiden Fällen ausführen, was das Projekt tatsächlich
  konfiguriert hat (siehe `R-code-tools`).
- SCSS, PostCSS-Plugins oder eine CSS-in-JS-Bibliothek nicht in ein Projekt einführen, das keine hat; mit
  nativem Nesting und Custom Properties sind die meisten alten Gründe entfallen.
- In SCSS das Nesting auf höchstens drei Ebenen halten und `@use` / `@forward` verwenden, nicht `@import`,
  das seit Dart Sass 1.80 veraltet ist.

## docker
<!-- source: 07bf0a42e42f1b5a -->
Coding-Regeln — Docker
summary: gepinnte Base Images, Non-root- und Multi-Stage-Builds, Build-Kontext und Secrets, Compose, hadolint

Regeln für Dockerfiles und Compose-Dateien. Gruppen-IDs (`CR-docker-<name>`) sind stabil und werden nie neu
vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-docker-image
<!-- source: 11be356ede22f9b7 -->
Gepinntes Base Image, klein und mehrstufig
summary: Tag plus Digest, kein latest, Multi-Stage-Build, ein Prozess pro Container, Reihenfolge der Layer und Aufräumen

- Das Base Image mit Tag und Digest pinnen (`FROM python:3.12-slim@sha256:...`); nie `latest` oder einen
  nackten Major-Versions-Tag allein. Die Sprachversion aus den Projektdateien nehmen (`R-code-version`),
  nicht aus Gewohnheit, und den Digest bewusst aktualisieren, nicht durch erneutes Bauen.
- In Stufen bauen: Compiler, Dev-Abhängigkeiten und Caches bleiben in einer `builder`-Stufe; die letzte
  Stufe kopiert nur das Ergebnis (`COPY --from=builder`) in eine schlanke oder distroless Basis.
- Layer nach der Seltenheit ihrer Änderung ordnen: zuerst das Abhängigkeits-Manifest kopieren und
  installieren, den Quellcode zuletzt, damit eine Codeänderung nicht alles neu installiert. Die Installation
  und ihr Aufräumen in einem einzigen `RUN` erledigen
  (`apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*`), da
  ein späteres `rm` einen früheren Layer nicht verkleinert.
- `COPY` dem `ADD` vorziehen; für `CMD` und `ENTRYPOINT` die Exec-Form verwenden (`["python", "app.py"]`),
  damit Signale das Programm erreichen; ein Hauptprozess pro Container.

## CR-docker-security
<!-- source: 0865f7a77127fe65 -->
Non-root-Nutzer, keine Secrets in Layern
summary: USER gesetzt, .dockerignore, Build Secrets statt ARG/ENV, keine Zugangsdaten im Image

- Als Non-root-Nutzer laufen: ihn anlegen (`RUN useradd --system --uid 10001 app`) und `USER` vor `CMD`
  setzen; Dateien mit `--chown` kopieren. Einen Dienst nicht als root laufen lassen, „damit es geht“.
- Neben dem Dockerfile eine `.dockerignore` führen, die mindestens `.git`, `.env*`, Abhängigkeitsordner
  (`node_modules`, `.venv`), Build-Ausgabe und lokale Daten ausschließt, damit nichts davon in den
  Build-Kontext oder einen Layer gelangt.
- Ein Secret kommt nie in `ARG`, `ENV`, `COPY` oder ein `RUN`-Argument: Jedes bleibt in der Image-History
  lesbar (`docker history`). Für die Build-Zeit einen BuildKit Secret Mount verwenden
  (`RUN --mount=type=secret,id=name ...`, übergeben mit `--secret`), für die Laufzeit die Umgebung oder eine
  eingebundene Datei (`R-safe-no-secret-cli`).
- Konfiguration, die sich je Umgebung unterscheidet, nicht ins Image einbacken; sie zur Laufzeit übergeben.

## CR-docker-compose
<!-- source: fe182158df74e4fb -->
Compose-Dateien
summary: kein version-Key, gepinnte Images, benannte Volumes, Env-Datei außerhalb der Versionsverwaltung, gesunde Abhängigkeiten

- Die Compose Specification verwenden (Docker Compose v2, `docker compose`): den veralteten Top-Level-Key
  `version:` weglassen. Die installierte Version mit `docker compose version` prüfen.
- Jedes `image:` wie oben pinnen; kein `latest`. Volumes benennen statt anonymer zu verwenden, und den
  Docker-Socket (`/var/run/docker.sock`) nicht in einen Container einbinden.
- Werte und Secrets in einer `.env`-Datei oder in `secrets:` halten, nie in `compose.yaml`; nur eine
  `.env.example` committen. Nur die nötigen Ports veröffentlichen, gebunden an `127.0.0.1`, außer der Dienst
  soll von außen erreichbar sein. Ein Host-Port kollidiert mit dem Server des Eigentümers — siehe
  `R-safe-dev-server`.
- Die Startreihenfolge real machen: `depends_on` mit `condition: service_healthy` und einem `healthcheck`,
  nicht ein Sleep.

## CR-docker-toolchain
<!-- source: 190707e25bdfb12d -->
Lint und Build-Prüfungen
summary: hadolint für Dockerfiles, docker compose config für Compose, oder was das Projekt eingerichtet hat

- `hadolint` ist der übliche Dockerfile-Linter des Templates; Compose-Dateien mit
  `docker compose config --quiet` validieren. Ausführen, was das Projekt konfiguriert hat, und nichts
  ungefragt installieren (`R-code-tools`).
- Mit BuildKit bauen (Standard im aktuellen Docker) und das Ergebnis prüfen, indem das Image einmal
  ausgeführt wird, nicht nur anhand eines grünen Builds.

## go
<!-- source: a1cf0bbe4110476f -->
Coding-Regeln — Go
summary: strikte Fehlerprüfung, Werkzeuge für statische Analyse, Paketdesign

Regeln für Go-Projekte. Gruppen-IDs (`CR-go-<name>`) sind stabil und werden nie neu vergeben; eine
Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-go-basics
<!-- source: f62de315fb3c3976 -->
Fehlerbehandlung, Formatierung, statische Analyse
summary: Fehler prüfen und wrappen, mit gofmt formatieren, vet/staticcheck ausführen, Panics und Leaks vermeiden

- Jede Datei vor dem Commit mit `gofmt`/`goimports` formatieren; keine handgepflegte Abweichung von beiden.
- Einen Fehler unmittelbar nach dem Aufruf prüfen, der ihn zurückgegeben hat (`if err != nil`), statt
  Fehler für später zu sammeln, und einen Rückgabewert nie mit `_` verwerfen, wenn er einen ungeprüften
  Fehler mitbringt.
- Fehler mit `%w` wrappen (`fmt.Errorf("...: %w", err)`), damit `errors.Is`/`errors.As` weiter oben in der
  Aufrufkette funktionieren; den zugrunde liegenden Fehler nie verlieren oder einebnen.
- `go vet` und `staticcheck` in der CI als Standard der statischen Analyse des Stacks ausführen — einrichten,
  aber nur ausführen, was installiert ist; fehlt ein Werkzeug, das einmal sagen und nichts ungefragt
  installieren.
- Keine Panics in Bibliothekscode für erwartbare Fehlerfälle; panic nur bei echten Programmierfehlern.
- `context.Context` ist der erste Parameter jeder Funktion, die Abbruch, eine Deadline oder
  request-bezogene Werte weitergeben muss.
- Jede Goroutine hat ein sichtbares Lebensende (`WaitGroup` oder Abbruch über den Context) — eine Goroutine
  ohne Möglichkeit zu stoppen ist ein Leak.
- Zustand, den Goroutinen gemeinsam nutzen, über Channels oder explizite Locks synchronisieren, nie
  stillschweigend.

## CR-go-package-design
<!-- source: 2a236e6b334ba672 -->
Kleine Interfaces, keine Sammelpakete
summary: Interfaces vom Konsumenten definiert, Pakete nach Domäne benannt und geschnitten

- Interfaces auf der Seite des Konsumenten definieren (klein, oft ein oder zwei Methoden), nicht vorab vom
  Anbieter, der sie implementiert.
- Pakete mit kurzen, aussagekräftigen Namen nach Domäne schneiden; kein Sammelpaket `util`/`common` ohne
  eigenen Gegenstand.

## java
<!-- source: e99152267bb70f37 -->
Coding-Regeln — Java
summary: Nullability, Fehlerbehandlung, Struktur, Toolchain, Tests

Regeln für Java-Projekte. Gruppen-IDs (`CR-java-<name>`) sind stabil und werden nie neu vergeben; eine
Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-java-basics
<!-- source: 484e3bbc035a0768 -->
Nullability, Fehlerbehandlung, bekannte Fallstricke
summary: explizite Nullability, keine Raw Types, korrekte Exception-Behandlung, sicheres Logging und SQL

- Nullability an Feldern, Parametern und Rückgabetypen explizit machen (JSpecify `@Nullable`/`@NonNull` oder
  die Alternative, auf die sich das Projekt festgelegt hat), statt sie implizit zu lassen.
- Kein rohes `Object`, keine Raw Types bei Generics.
- Keine leeren `catch`-Blöcke und kein `catch (Exception e)` ohne konkreten Grund; Unchecked Exceptions für
  Programmierfehler, Checked Exceptions für erwartbare, behebbare Fehler — die Meldung muss nennen, was
  woran gescheitert ist.
- Ressourcen ausschließlich über try-with-resources verwalten.
- `java.util.concurrent` (Executors, `CompletableFuture`, Concurrent Collections) statt manuellem
  `synchronized`/`wait`/`notify` verwenden.
- Über SLF4J loggen, parametrisiert (`log.info("user {} failed", id)`, nie per String-Konkatenation) —
  was gar nicht in eine Logzeile gehört, steht in `R-safe-no-secret-log`.
- `var` nur verwenden, wo der Typ aus der rechten Seite offensichtlich ist, sonst den Typ ausschreiben.
- `Optional<T>` nur als Rückgabetyp einer Methode für „möglicherweise kein Ergebnis“ zurückgeben — nie als
  Feld, als Parameter oder innerhalb einer Collection.
- Fallstricke: `equals`/`hashCode` nur gemeinsam überschreiben; `java.time` verwenden, nie
  `Date`/`Calendar`; für Geldbeträge `BigDecimal`, nie `float`/`double`; `UTF_8` ausdrücklich angeben, sich
  nie auf den Plattform-Default verlassen; ausschließlich parametrisiertes SQL verwenden, nie per
  String-Konkatenation gebaute Abfragen; eine einfache Schleife liest sich unter Umständen besser als ein
  erzwungener Stream.
- Statische Analyse ist der Standard des Stacks — einrichten, aber nur ausführen, was installiert ist; fehlt
  ein Werkzeug, das einmal sagen und nichts ungefragt installieren.

## CR-java-modern-idioms
<!-- source: 73a1783abb076fa2 -->
Records, Sealed Types, Text Blocks, Virtual Threads
summary: moderne Sprachfeatures, meist ab Java 17, Pattern Matching für switch und Virtual Threads ab Java 21

- Records für unveränderliche Datenträger (DTOs, Value Objects) verwenden statt einer handgeschriebenen
  Klasse mit Gettern, `equals`, `hashCode` und Konstruktor — erfordert Java 16 (Records; Preview in 14 und 15).
- Sealed Interfaces/Classes statt offener Hierarchien verwenden — erfordert Java 17; mit Pattern Matching
  für `switch` (`switch` auf den Typ) statt `instanceof`-Ketten — erfordert Java 21 (dort final; in 17 nur
  Preview).
- Text Blocks für mehrzeilige Strings (SQL, JSON-Vorlagen) statt Konkatenation verwenden — erfordert
  Java 17.
- Virtual Threads nur verwenden, wo die Laufzeit und jede Bibliothek auf dem Weg sie unterstützen —
  erfordert Java 21.

## CR-java-structure
<!-- source: bf4cc84ed8f80849 -->
Paketschnitt, Immutability, Constructor Injection
summary: Pakete nach Domäne, Immutability als Standard, Constructor Injection

- Pakete nach fachlicher Domäne schneiden, nicht nach technischer Schicht.
- Sichtbarkeit so eng wie möglich halten, Felder `final`, kein Setter ohne Grund — Immutability ist der
  Standard und der beste Schutz gegen Nebenläufigkeitsfehler.
- Constructor Injection statt Field Injection verwenden, auch außerhalb eines DI-Containers.

## CR-java-toolchain
<!-- source: 381e2c8f7ee679b2 -->
Build- und Analysewerkzeuge
summary: standardmäßig Maven oder Gradle; statische Analyse mit dem, was das Projekt eingerichtet hat

- Mit Maven oder Gradle bauen — das Projekt entscheidet, womit.
- Formatierung und statische Analyse in der CI erzwingen: Spotless oder google-java-format für die
  Formatierung, dazu Checkstyle, SpotBugs, Error Prone oder PMD — die übliche Wahl des Templates; ausführen,
  was das Projekt tatsächlich eingerichtet hat (siehe `R-code-tools`).

## CR-java-tests
<!-- source: 46082cb29b5e2077 -->
Standardmäßig JUnit 5 mit AssertJ
summary: standardmäßig JUnit 5/AssertJ, Testnamen beschreiben das Verhalten, keine Zufallswerte ohne Seed, kein Thread.sleep

- Tests mit JUnit 5 und AssertJ schreiben — die übliche Wahl des Templates; stattdessen das Test-Framework
  verwenden, das das Projekt tatsächlich eingerichtet hat (siehe `R-code-tools`).
- Tests nach dem erwarteten Verhalten benennen, nicht nach der getesteten Methode.
- Nie Zufall ohne festen Seed verwenden.
- Nie mit `Thread.sleep` warten; stattdessen auf die tatsächliche Bedingung warten.

## javascript
<!-- source: 363abc8873e17842 -->
Coding-Regeln — JavaScript
summary: ESM, moderne Syntax, gepinnte Node-Version, ESLint Flat Config, Prettier, eingebaute Tests oder Vitest, behandelte Promises

Regeln für JavaScript auf Node.js in Projekten ohne TypeScript; mit TypeScript gilt der Satz `typescript`.
Gruppen-IDs (`CR-javascript-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe, deren Zweck nicht
mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-javascript-basics
<!-- source: f29095c0487cdbff -->
Moderne Sprachstandards
summary: ESM, const/let, strikte Gleichheit, async/await, ausdrückliche Fehler

- ES-Module verwenden: `"type": "module"` in `package.json`, `import`/`export`, das Präfix `node:` für
  eingebaute Module (`import fs from "node:fs/promises"`) und die Dateiendung in relativen Imports. Kein
  neues CommonJS (`require`, `module.exports`); `__dirname` wird zu `import.meta.dirname` (Node 20.11+).
- `const` als Standard, `let` wo neu zugewiesen wird, nie `var`.
- Mit `===`/`!==` vergleichen; `==` nur für die bewusste Prüfung `x == null`, mit einem Kommentar.
- `async`/`await` statt `.then`-Ketten. `forEach` wartet nicht auf einen asynchronen Callback — `for…of` mit
  `await` verwenden oder `Promise.all` über `map`, wenn die Aufrufe unabhängig sind.
- `Error`-Objekte werfen (mit `cause`, wenn umhüllt wird), nie Strings. Jede Fehlermeldung nennt, was mit
  welchem Wert gescheitert ist.
- Die Standardbibliothek und eingebaute Funktionen (`fetch`, `structuredClone`, `node:test`,
  `util.parseArgs`) vor einem zusätzlichen Paket verwenden.
- Die Form strukturierter Daten mit einem JSDoc-`@typedef` beschreiben, nicht als loses Objekt
  herumreichen.

## CR-javascript-promises
<!-- source: bc26a91ebbeeecfa -->
Keine freischwebenden Promises
summary: jedes Promise erwartet, zurückgegeben oder abgefangen; unbehandelte Rejections beenden den Prozess

- Jedes Promise wird erwartet (`await`), zurückgegeben oder endet in `.catch(...)`. Der Aufruf einer
  asynchronen Funktion als bloße Anweisung verbirgt ihren Fehlschlag; ab Node 15 beendet eine unbehandelte
  Rejection den Prozess.
- Keine `async`-Funktion als Event-Handler oder `setInterval`-Callback ohne eigenes `try/catch`.
- Kein `new Promise(async (resolve) => …)`; kein `await` in einer Schleife, wo die Aufrufe unabhängig sind.
- ESLint Core findet freischwebende Promises nicht (`@typescript-eslint/no-floating-promises` braucht
  Typen), also im Review darauf achten und einen Handler auf oberster Ebene für `unhandledRejection` setzen,
  der loggt und mit Fehlercode beendet.

## CR-javascript-toolchain
<!-- source: 7f48376c5e5e0a96 -->
Node-Version, Lint, Format, Tests
summary: Node-Version gepinnt, ESLint 9+ Flat Config, Prettier, node:test oder Vitest, Lockfile

- Die Node.js-Version pinnen: `engines.node` in `package.json` plus `.nvmrc` (oder `.node-version`), und in
  der CI dieselbe Version verwenden. Eine aktive LTS-Linie verwenden; die installierte Version prüfen
  (`R-code-version`).
- ESLint ab v9 liest nur die Flat Config `eslint.config.js`; `.eslintrc*` ist Legacy und wird nicht
  verwendet, solange das Projekt nicht noch ESLint 8 betreibt. Ausführen, was das Projekt konfiguriert hat
  (`R-code-tools`).
- Prettier ist der übliche Formatter des Templates; ESLint deckt nur Korrektheit ab, mit
  `eslint-config-prettier`, wo beide laufen — kein zweiter Styleguide.
- Tests: der eingebaute Runner `node:test` (`node --test`) oder Vitest, je nachdem, was das Projekt
  eingerichtet hat.
- Die Lockfile des Paketmanagers committen und in der CI daraus installieren, eingefroren: `npm ci`,
  `pnpm install --frozen-lockfile` oder `yarn install --immutable`, nie eine schlichte Installation. Mit pnpm
  ersetzen `pnpm update` und `pnpm why <package>` die Befehle `npm update` / `npm ls`; Script-Argumente
  gehen ohne `--` (`pnpm run test -t name`).
- Eigene Script-Optionen tragen nie den Namen einer Node-Option (`--env-file`, `--env-file-if-exists`, `--require`,
  `--import`). Eine Env-Datei, deren Inhalt die Prozessumgebung nicht ändern darf, liest das Script selbst mit
  `util.parseEnv` (der Inhalt wird in ein Objekt geparst, nicht `process.loadEnvFile`, das in `process.env`
  schreibt); Node wendet außerdem `NODE_OPTIONS` aus einer mit `--env-file` angegebenen Datei an. `util.parseEnv`
  braucht Node v20.12.0 oder v21.7.0 oder neuer; die installierte Version prüfen (`R-code-version`).
- Ein fehlschlagendes Lint oder ein fehlschlagender Test wird im Code behoben, nicht mit `eslint-disable`
  zum Schweigen gebracht (`R-code-checks-intact`).

## kotlin
<!-- source: da85e8423ca0489b -->
Coding-Regeln — Kotlin
summary: Null Safety, Structured Concurrency, Datenmodellierung, Toolchain, Tests

Regeln für Kotlin-Projekte (JVM, Android oder Multiplatform). Gruppen-IDs (`CR-kotlin-<name>`) sind stabil
und werden nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in
diesem Kopf als `retired:` aufgeführt. Ein Kotlin-Projekt nimmt normalerweise nicht den Java-Satz; bei
gemischten Quellen kreuzt `init` beide an, und wo nur gelegentlich ein Java-Aufruf vorkommt, genügt die
Interop-Regel unten.

## CR-kotlin-basics
<!-- source: 3f00c45f70353d4b -->
Null Safety, Unveränderlichkeit, Fehlerbehandlung
summary: kein !!, val vor var, spezifische Exceptions, explizite API an Grenzen, Java-Interop

- Nie `!!` verwenden. Nullability mit `?.`, `?:`, `let`, einem frühen `return` oder
  `requireNotNull(x) { "message" }` / `checkNotNull` behandeln, wo ein fehlender Wert ein Fehler ist — die
  Meldung nennt, was fehlte. `lateinit` nur für vom Framework injizierte Felder.
- `val` dem `var` vorziehen, in Signaturen schreibgeschützte Collections (`List`, `Map`) statt
  veränderlicher, und Ausdrücke (`when`, `if`) statt Mutation.
- Spezifische Exception-Typen abfangen; nie eine Exception verschlucken oder `Throwable` abfangen. In
  Coroutines nie `CancellationException` abfangen, ohne sie erneut zu werfen. `Result` oder einen Sealed
  Type für erwartbare Fehler statt Exceptions als Kontrollfluss verwenden.
- Den Typ öffentlicher Funktionen und Properties ausdrücklich deklarieren, statt sich über eine
  Modulgrenze hinweg auf Inferenz zu verlassen.
- Plattformtypen aus Java (`String!`) werden nicht vertraut: ihnen am Eintrittspunkt einen nullable oder
  nicht-null Typ geben, und Kotlin-APIs für Java-Aufrufer (`@JvmStatic`, `@JvmOverloads`, `@Throws`) nur
  dort annotieren, wo die Java-Seite es braucht.
- String-Templates statt Konkatenation verwenden, und auf der JVM `java.time`-Typen (nicht
  `Date`/`Calendar`).
- Über SLF4J oder die Logging-Fassade des Projekts loggen, mit parametrisierten Meldungen — was nie in eine
  Logzeile gehört, steht in `R-safe-no-secret-log`.

## CR-kotlin-coroutines
<!-- source: a7b51ec6cfa36261 -->
Structured Concurrency
summary: kein GlobalScope, Scopes mit Lebenszyklus, injizierte Dispatcher, kein runBlocking im Produktionscode

- Nie Arbeit im `GlobalScope` starten. Coroutines in einem Scope starten, der ihren Lebenszyklus besitzt
  (`coroutineScope`, `supervisorScope`, `viewModelScope`, der eigene `CoroutineScope` eines Dienstes), damit
  Fehler und Abbruch weitergegeben werden.
- Im Produktionscode außerhalb von `main` und Test-Brücken kein `runBlocking` aufrufen und keinen
  Coroutine-Thread mit `Thread.sleep` oder blockierendem I/O blockieren: `delay` und
  `withContext(Dispatchers.IO)` verwenden.
- Dispatcher als Parameter injizieren, statt `Dispatchers.IO`/`Default` fest zu verdrahten, damit Tests sie
  ersetzen können. Aus APIs `suspend`-Funktionen oder `Flow` bereitstellen, nicht `Deferred` oder
  Callbacks.
- Für Coroutine-Tests `kotlinx-coroutines-test` (`runTest`) verwenden; nie mit `Thread.sleep` warten.

## CR-kotlin-data-modeling
<!-- source: 9935fc2fb805a3ef -->
data class, Sealed Types, Value Classes
summary: data class für Werte, Sealed Types für geschlossene Mengen, copy statt Mutation

- Schlichte Werte als `data class` mit `val`-Properties modellieren und mit `copy()` ändern; keine Logik mit
  Nebenwirkungen in eine `data class` legen.
- Geschlossene Mengen von Fällen als `sealed interface`/`sealed class` modellieren und mit einem
  erschöpfenden `when` ohne `else`-Zweig behandeln, damit ein hinzugefügter Fall den Build bricht.
- `@JvmInline value class` für typisierte Bezeichner (IDs, Einheiten) statt nacktem `String`/`Long`
  verwenden; `enum class` nur für eine feste Menge ohne Daten je Fall.

## CR-kotlin-toolchain
<!-- source: 1dfc6e78d41c22b5 -->
Build, Formatierung, statische Analyse, Tests
summary: Gradle Kotlin DSL als Standard, ktlint und detekt, JUnit 5 oder Kotest

- Die Kotlin-Version aus der Build-Datei oder dem Version Catalog (`libs.versions.toml`) lesen und nur
  Sprachfeatures verwenden, die diese Version unterstützt (`R-code-version`): Context Parameters und
  Guard-Bedingungen in `when` sind zum Beispiel neuer als Kotlin 2.0.
- Mit Gradle und der Kotlin DSL (`build.gradle.kts`) bauen — die übliche Wahl des Templates; Versionen von
  Abhängigkeiten an einer Stelle halten und den Gradle Wrapper verwenden, den das Projekt mitbringt.
- Mit ktlint (oder `ktfmt`/Spotless) formatieren und mit detekt analysieren — die übliche Wahl des
  Templates; ausführen, was das Projekt tatsächlich eingerichtet hat (siehe `R-code-tools`), und nichts
  ungefragt installieren.
- Tests mit JUnit 5 schreiben — die übliche Wahl des Templates —, optional mit Kotest-Assertions oder
  MockK; das Framework verwenden, das das Projekt eingerichtet hat. Tests nach dem erwarteten Verhalten
  benennen; nie Zufall ohne festen Seed verwenden.

## nuxt
<!-- source: 7f4eab86966cf3c4 -->
Coding-Regeln — Nuxt
summary: Verzeichniskonventionen, Datenabruf, Runtime-Konfiguration, SSR-Modus, Tooling

requires: vue, typescript

Regeln für Nuxt-Projekte. Gruppen-IDs (`CR-nuxt-<name>`) sind stabil und werden nie neu vergeben; eine
Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

Auf Nuxt 5 ergänzt der Satz `nuxt5` (`.act/coding/nuxt5.md`) diesen. `init` prüft ihn, wenn `package.json` `nuxt` in
Hauptversion 5 nennt. Fehlt die Zeile des Satzes in `docs/project/coding_rules.md` in einem Nuxt-5-Projekt (eines,
das vor dem Satz eingerichtet wurde), vor Arbeit an Nuxt-Code `.act/coding/nuxt5.md` lesen und vorschlagen,
`- [x] use: .act/coding/nuxt5.md` samt seinen Gruppen hinzuzufügen; eine abgewählte Zeile ist die Entscheidung des
Eigentümers.

## CR-nuxt-basics
<!-- source: 4343bb5560855e48 -->
Bewährte Nuxt-Standards
summary: Verzeichnisstruktur, Datenabruf, typisierte Handler, Runtime-Konfiguration, `vue-tsc` mit TypeScript unter 7, Fallstricke

- Der Verzeichniskonvention folgen (`pages/`, `components/`, `composables/`, `server/`), statt eine eigene
  Struktur zu erfinden; Auto-Imports nutzen, keine manuellen Re-Exports für Dateien in diesen Verzeichnissen.
- Daten beim Rendern mit `useFetch`/`useAsyncData` lesen, `$fetch` für einmalige Schreibzugriffe und
  Aktionen verwenden.
- Den Rückgabewert von `useFetch`/`useAsyncData` nie in ein eigenes `ref` kopieren — das zurückgegebene
  Objekt durchreichen und dort `await`en, wo `data`/`status`/`error` das Template erreichen. Kopieren
  verliert die Awaitability: Der Aufruf löst sich später auf, der Server rendert ohne Daten, der Client
  füllt sie nachträglich ein, und das Ergebnis ist ein Hydration-Mismatch.

      ```ts
      // Falsch — die Awaitability geht verloren
      function useThing() {
        const result = ref()
        useFetch('/api/thing').then(r => (result.value = r.data.value))
        return result
      }

      // Richtig — das zurückgegebene Objekt unverändert durchreichen
      async function useThing() {
        return await useFetch('/api/thing')
      }
      ```

- Pfad-Aliase, je nach installierter Nuxt-Hauptversion (`R-code-version`). Seit Nuxt 4 zeigt `~` auf `app/`,
  ohne eigenen Eintrag löst `~/types` also woanders auf als `~types`.
  - Nuxt 4 und neuer: Aliase nur in `nuxt.config.ts` (`alias`) deklarieren; Nuxt übernimmt jeden in die
    erzeugten `.nuxt/tsconfig*.json`. Die `tsconfig.json` im Root enthält nichts außer `references` auf diese
    erzeugten Konfigurationen und nie eigene `paths`: Mit `files: []` plus `references` ersetzt ein `paths`
    dort nichts, es erreicht die referenzierten Projekte schlicht nicht, der Alias wirkt also nirgends. Nur
    ein Root, der eine erzeugte Konfiguration erweitert, ersetzt die ganze erzeugte Zuordnung durch seine
    `paths`, und die Framework-Aliase verschwinden.
  - Nuxt 3: Aliase ebenfalls in `nuxt.config.ts` deklarieren; eine Root-`tsconfig.json`, die
    `./.nuxt/tsconfig.json` erweitert, darf `paths` nur ergänzen, wenn sie jeden erzeugten Eintrag
    wiederholt. Nuxt 3 schreibt außerdem jeden `alias` in die erzeugten `paths`, der Eintrag in
    `nuxt.config.ts` allein genügt also; die erzeugte `.nuxt/tsconfig.json` zeigt es.
- Dateien, die die erzeugten Kontexte auslassen (Unit- und E2E-Tests, Konfigurationen des Test Runners),
  überspringt `nuxt typecheck` ohne Meldung. Sie über die TypeScript-Optionen von Nuxt in `nuxt.config.ts`
  aufnehmen (`typescript.tsConfig.include`, oder auf Nuxt 4 die Objekte je Kontext
  `typescript.sharedTsConfig` / `typescript.nodeTsConfig` / `typescript.tsConfig`; den Server-Kontext über
  `nitro.typescript.tsConfig`) und dann jeden Kontext einmal nachweisen: einen absichtlichen Typfehler in eine
  Datei davon setzen, `nuxt typecheck` fehlschlagen sehen, ihn wieder entfernen. Die Namen der Optionen in
  der Doku der installierten Nuxt-Version prüfen, bevor man sie verwendet.
- pnpm-Projekte: siehe die Hinweise zum Paketmanager in den JavaScript-Regeln.
- `runtimeConfig` für Konfigurationswerte verwenden, statt `process.env` in Komponenten zu lesen; Secrets
  gehören in den privaten Teil von `runtimeConfig`, nie unter `public`.
- Typen für Props, Emits, Store-Actions, Composables und `defineEventHandler` ausschreiben, einschließlich
  der Rückgabetypen.
- Server-Routen unter `server/api/` mit einem Verb-Suffix benennen (`login.post.ts`, `users.get.ts`) und
  Fehler mit `createError` und einem passenden HTTP-Status zurückgeben — nie einen Fehler verschlucken oder
  mit 200 antworten.
- Lint und Typecheck sind der Standard des Stacks und gehören ins Projekt; `nuxt typecheck` braucht
  `vue-tsc` als Abhängigkeit, ohne es gibt es keinen Typecheck. Ausführen, was installiert ist, nichts
  ungefragt installieren. `vue-tsc` 3.4.1 scheitert mit TypeScript 7 (`ERR_PACKAGE_PATH_NOT_EXPORTED ./lib/tsc`),
  `nuxt typecheck` bricht also ganz ab; eine frische Installation löste TypeScript 7.0.2 auf (geprüft). `typescript`
  in `package.json` unter 7 halten, bis das installierte `vue-tsc` es unterstützt.
- Die npm-Scripts überall gleich benennen: `lint` (`eslint .`), `typecheck` (`nuxt typecheck`), dazu
  `test` (`vitest run`) und `test:e2e` (`playwright test`), wo es Tests gibt.
- Fallstricke:
  - SSR-Code darf Browser-Globals (`window`, `document`) nicht ohne Absicherung anfassen.
  - `<ClientOnly>` nur dort verwenden, wo eine Komponente auf dem Server wirklich nicht rendern kann, nicht
    als Standardlösung.
  - **Sicherheit:** nie Zustand pro Request in einem `ref`/`reactive` auf Modulebene halten. Auf dem Server
    überlebt ein solcher Wert den Request und wird zwischen Nutzern geteilt — der nächste Request sieht die
    Daten des vorigen. Für Zustand, der den Request überleben muss, `useState` verwenden.
  - Formulare mit `@submit.prevent` brauchen zusätzlich `method="post"` (siehe `CR-vue-basics`).
  - Exportnamen in Ordnern mit Auto-Import (`composables/`, `utils/`, `server/utils/`, `shared/utils/`) sind über alle
    ihre Dateien eindeutig. Exportieren zwei Dateien denselben Namen, gewinnt eine von ihnen ohne Fehler, es erscheint
    nur eine Warnung über doppelte Imports, und Lint und Typecheck können grün bleiben. Jedem Bereich ein Präfix
    geben und diese Warnung in der Ausgabe von Dev, Build oder Typecheck als Befund behandeln.
  - Eine Page-Komponente hat genau ein Wurzelelement; ein HTML-Kommentar zählt als eines. Bei mehr warnt Nuxt nur im
    Dev (im Nuxt-5-Nightly: `NUXT_E4004`), und die Seite bricht bei einem clientseitigen Routenwechsel, während das
    direkte Öffnen und Tests der einzelnen Seite grün bleiben. Nach dem Anlegen oder Umbauen einer Seite die
    Browser-Konsole und die Dev-Ausgabe auf diese Warnung prüfen; sie ist ein Befund.
  - Hat `docs/project/testing.md` den Abschnitt Test-Env, einen solchen Testserver mit `.act/scripts/test_env.py`
    starten und stoppen (`topics/test-env.md`); das Rezept unten ist der Ausweg ohne ihn.
  - **Windows:** Ein abgebrochener Dev-Server kann seinen Port belegt halten; der nächste Start weicht auf
    den nächsten freien Port aus, und HMR-/WebSocket-Fehler folgen. Ist es ein Server, den der Assistent
    selbst gestartet hat, genau diesen Prozess beenden, statt einen eigenen HMR-Port zu konfigurieren. Die
    lauschende PID findet `(Get-NetTCPConnection -LocalPort <port> | Where-Object RemotePort -eq 0).OwningProcess`.
    Weder auf `-State Listen` verlassen (liefert auf manchen Windows-Builds Client-Verbindungen oder nichts) noch auf
    `netstat | findstr LISTENING` (das Wort ist lokalisiert, auf deutschem Windows `ABHÖREN`). Der Filter kann
    trotzdem Bound- oder Closed-Einträge und mehrere oder veraltete PIDs liefern: vor `Stop-Process -Id <pid>`
    prüfen, dass die Befehlszeile des Prozesses (`(Get-CimInstance Win32_Process -Filter "ProcessId=<pid>").CommandLine`)
    der selbst gestartete Testserver ist (`R-safe-dev-server`). Aus Git Bash die Befehle in
    `powershell -NoProfile -Command "…"` packen oder `taskkill //PID <pid> //F` verwenden (ein einzelnes `/PID` wird
    dort in einen Pfad umgeschrieben und beendet nichts). Danach `http://localhost:<port>/` anfragen (ein Server kann
    nur auf `::1` lauschen): die Anfrage muss abgelehnt werden. Anderswo `lsof -iTCP:<port> -sTCP:LISTEN` und `kill <pid>`.
    Ein Server auf dem Port des Eigentümers gehört ihm: erst fragen.
  - **Sicherheit:** `workspaceDir` in `nuxt.config.ts` auf den Projektordner selbst setzen und den aufgelösten Wert
    prüfen, ohne den Server zu starten, indem man die Config lädt. Grund: Ist der Dev-Server aus dem Netz erreichbar,
    kann eine verirrte Lock- oder Workspace-Datei in einem übergeordneten Ordner diesen Ordner darüber lesbar machen
    (Advisory `GHSA-mjrq-cffv-q4qc`, Nuxt 3 und 4 mit `@nuxt/schema` ab 3.5.0 bis unter 4.6.4, behoben in 4.6.4).

## CR-nuxt-root-folders
<!-- source: f338f1501a84673b -->
Feste Root-Ordner mit eigenen Aliasen
summary: /types, /constants, /server und shared/utils/ im Repo-Root, jeweils der einzige Ort seiner Art

- Vier Ordner im Repository-Root halten, jeweils mit eigenem Alias und jeweils der einzige Ort seiner Art:
  `/types` (`~types`, gemeinsame Typen und Interfaces), `/constants` (`~constants`, Konstanten,
  Enumerationen, feste Schlüssel), `/server` (`~server`, das Nitro-Backend), `shared/utils/` (Nuxts `#shared`,
  Code, den App und Server beide ausführen, etwa Formatierung, Validierung oder Berechnungen).
- Typen und Konstanten von dort importieren, statt sie in Komponenten zu duplizieren. Ein zweiter
  Typen-Ordner unter `app/types/` oder `shared/types/` ist ein Fehler, keine Ergänzung: Typen bleiben in `/types`.
- Code in `shared/` importiert weder Vue noch Nitro-Code (Nuxts eigene Grenze). Code, den nur die App ausführt,
  bleibt in `app/utils/`, Code, den nur der Server ausführt, in `server/utils/`.
- `shared/` braucht Nuxt 3.14 oder neuer (`R-code-version`). Nuxt 4 importiert `shared/utils/` in App und Server
  automatisch; Nuxt 3 tut das nur mit `future.compatibilityVersion: 4`, sonst aus `#shared/utils/…` importieren.

## CR-nuxt-ssr
<!-- source: f1bbab3386057df2 -->
Den SSR-Modus bewusst wählen
summary: vor der Annahme von SSR fragen, die Hydration-Kosten kennen, nach SSR-Arbeit auf Mismatches prüfen, `app:mounted` vor dem Ende der Hydration, Icons ohne SSR bündeln

- `ssr: false` oder eine reine SPA ist bei einer rein lokalen Oberfläche ohne SEO- oder
  First-Paint-Anforderung (z. B. ein Admin-Tool) oft die einfachere Wahl. Den Nutzer einmal fragen, wenn die
  App aufgesetzt oder umstrukturiert wird, statt ungefragt SSR als Standard zu nehmen.
- Wissen, was SSR kostet: Jedes Rendern einer Seite läuft zweimal, einmal auf dem Server und einmal auf dem
  Client. Alles, was nur im Browser existiert oder sich zwischen beiden Läufen unterscheidet — Zeitstempel,
  Zufallswerte, `window`, `localStorage`, Erkennung von Locale oder Zeitzone —, erzeugt einen
  Hydration-Mismatch.
- Nach Arbeit an einer Komponente, die serverseitig rendert, gezielt auf Hydration-Fehler prüfen: die Seite
  im Browser laden und die Konsolenwarnung „Hydration ... mismatch“ lesen — sie nennt Komponente und Knoten.
  Diese Warnung als Befund behandeln, nicht als Fußnote.
- Bekannte Ursachen und ihre Behebung in Kürze: Werte, die nur im Browser existieren, hinter
  `onMounted`/`import.meta.client` legen; request-bezogenen Zustand über `useState` teilen, nie über ein
  `ref` auf Modulebene; ungültige HTML-Verschachtelung beheben (z. B. ein Block-Element in einem `<p>`);
  `<ClientOnly>` nur als letztes Mittel einsetzen.
- Ein HTML-Kommentar zwischen den Zweigen einer `v-if`-/`v-else-if`-/`v-else`-Kette bricht die Hydration im Dev, und
  weder Lint noch der Typecheck bemerken es; den Kommentar vor die ganze Kette oder in einen Zweig setzen.
- Das Ergebnis von `useFetch`/`useAsyncData` in ein eigenes `ref` zu kopieren ist ebenfalls eine häufige
  Ursache für Hydration-Mismatches — Grund und Behebung stehen in `CR-nuxt-basics`, hier nicht wiederholt.
- `app:mounted` feuert, wenn `mount()` zurückkehrt, doch unter Suspense läuft die Hydration bis `app:suspense:resolve`
  weiter. Code, der bei `app:mounted` startet und gemeinsamen Zustand ändert (ein Live-Stream, ein Zähler, der den Store
  speist), kann ihn mitten in der Hydration ändern; der Mismatch zeigt sich dann nur auf langsamen Rechnern. Ist
  `useNuxtApp().isHydrating` wahr, einmal auf `app:suspense:resolve` warten, sonst sofort starten. Mit
  CPU-Drosselung im Browser (DevTools-Protokoll) nachstellen, nicht auf einem schnellen Rechner.
- Mit `ssr: false` lädt `@nuxt/icon` (auch über `@nuxt/ui`) Icons zur Laufzeit von der öffentlichen Iconify-API,
  solange sie nicht gebündelt sind: die Icon-Sets als `@iconify-json/<set>` installieren, Provider `none`,
  `clientBundle.scan`, `fallbackToApi: false`; ein unbekanntes Icon erscheint dann als fehlend, mit einer Warnung in
  der Konsole.

## CR-nuxt-toolchain
<!-- source: 342a42a91eb9e683 -->
Lint- und Format-Tooling
summary: ESLint mit `@nuxt/eslint` plus Prettier, oder was das Projekt eingerichtet hat

- ESLint mit `@nuxt/eslint`, konfiguriert in `eslint.config.mjs`, und Prettier für die Formatierung sind die
  übliche Wahl des Templates; maßgeblich ist, was das Projekt tatsächlich installiert und konfiguriert hat
  (siehe `R-code-tools`).

## CR-nuxt-tests
<!-- source: 4d0b3ed402c2a555 -->
Unit- und End-to-End-Tests
summary: standardmäßig vitest/Playwright, aber die Suite, die das Projekt ausführt, muss bestehen; verankerte Locators, isolierte parallele Testserver, Seeding unter `fullyParallel`, geschlossene Browser-Kontexte, der lokale Typecheck, der `.nuxt/` in Ruhe lässt

- `vitest` (`vitest.config.ts`) für Unit- und Komponententests, `@playwright/test`
  (`playwright.config.ts`) für End-to-End-Tests — die übliche Wahl des Templates; hat das Projekt einen
  anderen Test Runner installiert und konfiguriert (z. B. Selenium, Nightwatch, Cypress), stattdessen diesen
  verwenden (siehe `R-code-tools`).
- Welche Test-Suiten das Projekt tatsächlich hat, die existieren und laufen; eine Änderung, die sie bricht,
  ist nicht fertig.
- Nach einem roten Lauf zuerst die zuletzt fehlgeschlagenen Tests erneut ausführen (Playwright `--last-failed`,
  Vitest `--lastFailed`), dann alles. Tests, die von einer anderen Gruppe abhängen (ein Setup- oder Login-Projekt),
  dürfen nach einem Fehlschlag nicht stillschweigend wegfallen: die abhängige Gruppe noch einmal ohne die
  Abhängigkeit ausführen und die Berichte zusammenführen. Nach N Fehlschlägen (Playwright `--max-failures`/`-x`,
  Vitest `--bail`) nur dort abbrechen, wo das Projekt es will; es verbirgt jeden weiteren Fehlschlag.
- Mit Playwright `fullyParallel` läuft `beforeAll` einmal pro Worker, nicht pro Datei; ein Seed dort läuft also
  mehrfach gleichzeitig gegen dieselbe Testdatenbank. In `beforeAll` nur seeden, wenn alle Tests der Datei einen
  Worker teilen (`fullyParallel` aus, oder `test.describe.configure({ mode: 'serial' })`); sonst pro Test oder
  idempotent seeden und neuen Specs eigene Testkonten geben. Ein grüner Lauf beweist hier nichts (Timing; CI läuft
  oft mit einem Worker).
- Einen langen Lauf (über etwa fünf Minuten) mit `.act/scripts/watch_run.py --runner playwright|vitest`
  beobachten, damit der erste rote Test sichtbar wird, während der Lauf weitergeht.
- Einen Locator aus Rolle und Name vollständig verankern: Ein Pflichtfeld kann `*` in seinem zugänglichen Namen
  tragen, sodass `/^Name/` auf mehrere Felder passt und der Strict Mode von Playwright fehlschlägt; `/^Name\*?$/`
  verwenden.
- Die eingebauten Beschriftungen einer UI-Bibliothek (Paginierung, Schließen-Buttons) aus ihren Locale-Dateien
  nehmen, statt den Text in den Test zu schreiben: Eine Bibliothek kann bei einem Update anfangen, der i18n-Sprache
  der App zu folgen (gemeldet für `@nuxt/ui` 4.12 mit `@nuxtjs/i18n`).
- Parallele Test-Builds oder Testserver laufen unter dem Wegwerf-Ordner (`R-work-throwaway`); Lint, Formatter und
  File Watcher müssen ihn als Ganzes ausnehmen: `.act-local/` in ihre Ignore-Listen aufnehmen (`ignores` in
  `eslint.config`, `.prettierignore`, `ignore` in `nuxt.config`), wo sie ihn nicht schon überspringen. Jeder
  Testserver bekommt ein eigenes `buildDir`, ein eigenes Nitro-Ausgabeverzeichnis und ein eigenes Vite-`cacheDir`
  (absolut: Vite löst ein relatives gegen `app/` auf), alle drei aus einer Umgebungsvariable, die `nuxt.config`
  liest, dazu einen eigenen Port aus `docs/project/testing.md` (mit dem Abschnitt Test-Env dort: ein Slot von
  `.act/scripts/test_env.py`, `topics/test-env.md`); vor dem Wiederverwenden eines Servers, der dort schon antwortet,
  prüfen, dass es die eigene App ist (`R-safe-dev-server`): `reuseExistingServer` von Playwright prüft nur, dass die
  URL antwortet. Gemeldet für die CLI von Nuxt 5: `nuxt dev` sperrt sein `buildDir` und verweigert einen zweiten
  Dev-Server darauf, und auf demselben Port beendet ein nicht interaktives `nuxt dev` einen nicht interaktiven
  Inhaber, sodass ein Test Runner auf dem Port des Eigentümers dessen Server stoppen kann (`R-safe-dev-server`). Eine
  veraltete Lock-Datei im eigenen `buildDir` eines Testservers darf vor dem Start nur entfernt werden, wenn ihr
  Prozess nicht mehr läuft oder ihre PID inzwischen einem anderen Prozess gehört, nie nach ihrem Alter. Ordner pro
  Lauf (`buildDir`, Nitro-Ausgabe, Vite-`cacheDir`) liegen nur unter dem Wegwerf-Ordner der Aufgabe, sonst nirgends
  (nicht unter `node_modules`, nicht im Temp-Verzeichnis des Systems): nur dort werden sie mit der Aufgabe oder von
  `act-local-tidy` entfernt, und nur dort darf jeder Worker seine eigenen entfernen. Ein fester Ordner pro Testplatz
  (ein über Läufe wiederverwendeter Build-Cache) liegt unter `.act-local/tmp/` mit einem Namen, den `act-local-keep`
  aufführt (`docs/ai/config.md`). Wer einen Lauf-Ordner angelegt hat, entfernt ihn nach dem Lauf, nie solange sein
  Server noch läuft (dieselbe Prüfung wie bei der veralteten Lock-Datei).
- Ein Browser-Kontext, den ein Test selbst öffnet (`browser.newContext()`), und seine Seiten bleiben bis zum Ende des
  Playwright-Worker-Prozesses am Leben, wenn man sie nicht schließt; mehrere Worker, die ständig Kontexte öffnen,
  können den Arbeitsspeicher der Maschine erschöpfen. Jeden selbst geöffneten Kontext pro Test an einer Stelle
  schließen: mit einer Auto-Fixture in einem gemeinsamen Test-Modul, aus dem alle Specs `test` und `expect` importieren.
  Die eingebauten Fixtures `context` und `page` schließt Playwright schon selbst. Abmelden und Aufräumen pro Test in
  `afterEach`, nicht in `afterAll`. Bei langen Läufen jeder besuchten Seite einen neuen Tab geben: ein Tab über viele
  Dev-Seiten hob unter Windows gemeldet den vom System zugesagten Speicher, den der Browser-Prozess selbst nicht
  zeigt; also diesen Wert prüfen, nicht nur den freien RAM.
- `nuxt typecheck` führt `vue-tsc -b --noEmit` über die Wurzel-`tsconfig.json` aus, deren Referenzen fest auf
  `.nuxt/tsconfig.{app,server,shared,node}.json` zeigen (geprüft mit Nuxt 4.7.1; für den Nuxt-5-Nightly genauso
  gemeldet). Mit der Variable für das eigene `buildDir` landen die erzeugten Typen woanders, die Prüfung liest aber
  weiter `.nuxt/`: ein veraltetes `.nuxt/` (eine neue Komponente oder Seite, ein Abhängigkeits-Update) verbirgt
  Typfehler, und der Lauf berührt `.nuxt/` (die vier `tsconfig.*.json`, ein neues `cache/typecheck/`), auch während
  der Dev-Server des Eigentümers läuft. Der lokale Weg lässt `.nuxt/` unberührt: `nuxt prepare` mit der Variable für
  das eigene `buildDir`, eine Solution-`tsconfig` im eigenen `buildDir`, die auf die vier `tsconfig.*.json` dieses
  Ordners verweist, dann `vue-tsc -b <solution> --noEmit --force` (`--force` gegen veraltete Build-Infos). CI auf einem
  frischen Checkout bleibt bei `nuxt typecheck`. Diesen Befehl samt Variable in `docs/project/testing.md` neben dem
  Testport und dem Build-Ordner nennen und in jedem Builder-Auftrag, der einen Typecheck einschließt
  (`R-safe-dev-server`). Entfällt, sobald `nuxt typecheck` die erzeugten Typen aus dem konfigurierten `buildDir` liest
  und `.nuxt/` unberührt lässt.

## nuxt5
<!-- source: 06bf90338447a673 -->
Coding-Regeln — Nuxt 5
summary: Nightly-Kanal, Module, Nitro 3/h3 v2, typisiertes Routing und `$fetch`, Unhead 3, Prüfungen nach jedem Update

requires: nuxt

Regeln für Projekte auf Nuxt 5, geschrieben gegen den Nightly-Kanal vor dem stabilen Release. Sie ergänzen
`CR-nuxt-*` und ersetzen davon nichts. `init` prüft diesen Satz, wenn `package.json` `nuxt` in Hauptversion 5
nennt (`^5.0.0`, `npm:nuxt-nightly@5x`). Gruppen-IDs (`CR-nuxt5-<name>`) sind stabil und werden nie neu vergeben;
eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-nuxt5-channel
<!-- source: e77845c028fffb0c -->
Nightly-Kanal und Versionen
summary: `nuxt-nightly@5x` als Tag, die Lockfile als einzige Festlegung, pnpm löst den Tag neu auf, der `vue`-Bereich der Nightly, Hauptversionen im Gleichschritt mit Nuxt, `nuxt prepare` von Hand, DevTools ausdrücklich, ein Paket ohne Nuxt bewegt

- Bis zum stabilen Release `nuxt` als `"npm:nuxt-nightly@5x"` eintragen — ein Tag, nie eine Build-Nummer. Schreibt
  `npm install` (`pnpm install`) eine feste Version, sie von Hand auf `@5x` zurücksetzen und erneut installieren
  (mit pnpm ist diese Installation selbst ein Nuxt-Update, siehe unten); nur die Lockfile hält den Stand fest.
  Entfällt, sobald `nuxt/nuxt` `v5.0.0` getaggt hat (github.com/nuxt/nuxt/releases); dann `^5.0.0`.
- Mit `npm update nuxt` (`pnpm update nuxt`) vorrücken, als eigener Commit, danach die volle Prüfung aus
  `CR-nuxt5-checks`.
- Direkte Abhängigkeiten, die Nuxt mitbringt, bleiben auf derselben Hauptversion wie Nuxt (z. B. `vue-router` 5,
  `@unhead/vue` 3); nach jedem Update zeigt `npm ls <package>` (`pnpm why <package>`) je Paket eine Kopie.
- Mindestens Node 22.21 oder 24.11.
- `@nuxt/devtools` ausdrücklich als devDependency installieren; nur im Dev-Server und nur mit `NUXT_DEVTOOLS=1`
  ausführen, und jeden Browser einmal mit dem Code aus dem Dev-Terminal bestätigen. `devtools.disableAuthorization`
  nie setzen.
- Mit pnpm und `nuxt` als Alias auf den Nightly-Tag kann jedes Schreiben der Lockfile den Tag neu auflösen und Nuxt
  auf eine neuere Nightly bewegen: `pnpm add`, `pnpm install` nach einer Änderung von Hand, `pnpm update <package>
  --depth Infinity` für einen transitiven Fix; selbst mit Nuxt exakt festgelegt in `package.json` wurde sein
  Teilbaum neu aufgelöst. Mit pnpm daher Pakete nur direkt nach einem bewussten Nuxt-Update hinzufügen, entfernen
  oder aktualisieren (eigener Commit, volle Prüfkette) und danach mit `pnpm why nuxt` bestätigen, dass das
  aufgelöste Nuxt unverändert ist. Entfällt, sobald Nuxt 5 ein stabiles Release hat und das Projekt den Nightly-Tag
  verlässt.
- Um ein einzelnes Paket (einen Sicherheitsfix) ohne Nuxt zu bewegen, mit pnpm: `nuxt` in `package.json` für den Lauf
  auf die genaue Version setzen, die die Lockfile hält, das Paket aktualisieren, `package.json` wiederherstellen, dann
  den Specifier von `nuxt` in der Lockfile auf den Kanal-Tag zurücksetzen. Danach muss `pnpm install --frozen-lockfile`
  bestehen, und der Lockfile-Diff zeigt nur neue Einträge, keine geänderten oder entfernten; sonst von vorn als
  bewusstes Nuxt-Update. Ein mitgewanderter Nightly-CLI wird in der Lockfile zurückgenommen. Dieselben Schritte heben
  die in `CR-nuxt5-checks` genannten Modulkopien auf die behobene Version, ohne die Nightly zu bewegen. Entfällt mit der
  pnpm-Zeile oben.
- Eine Nightly kann ihren eigenen `vue`-Bereich und Peer-Bereiche wie `vue-router` anheben, auch innerhalb einer
  Hauptversion; ein Eintrag des Projekts, der auf dem alten Minimum bleibt, hält eine zweite Kopie. Nach jedem
  Vorrücken die Bereiche der Nightly lesen (`npm view <nightly>@<version> dependencies.vue peerDependencies`, `pnpm
  view` ebenso), die eigenen Einträge darauf anheben, danach zeigt `npm ls vue` / `pnpm why vue` (und dasselbe für
  `vue-router`) eine Version.
- Nach jedem Update oder jeder Installation `nuxt prepare` selbst ausführen. Geprüft mit Nightly `5.0.0-2611281251`: Das
  `postinstall` der Wurzel läuft nach einem Update, das etwas geändert hat, aber nicht nach einer Installation ohne
  Änderung, einem Update ohne Änderung oder einer eingefrorenen Installation. Gemeldet: einmal lief es nicht einmal nach
  einem echten `pnpm update`, und Lint lief danach stillschweigend gegen die alte erzeugte ESLint-Konfiguration.
- Mit `minimumReleaseAge` von pnpm 11 nimmt `pnpm update nuxt` die neueste Nightly, die älter als dieses Alter ist:
  das nicht umgehen; die tatsächlich installierte Version in Commit und Upgrade-Log nennen.
- pnpm misst `minimumReleaseAge` ab dem Zeitpunkt, zu dem eine Version auf npm erschien, und der kann nach ihrem
  GitHub-Release liegen; eine Version, die nach dem Release-Datum alt genug aussieht, kann trotzdem zurückgehalten
  werden.
- Nach `dev` oder `build` den Diff von `package.json` lesen: Jeder Eintrag, den das Tooling von sich aus ergänzt
  hat, ist einer, den du erklären kannst.

## CR-nuxt5-modules
<!-- source: 0e8ae250aa3edd80 -->
Module unter Nuxt 5
summary: `NUXT_B8013` heißt abgeschaltet, Pinia 4 mit seinem Peer, der i18n-Rückweg, Build-Fehler von `@nuxt/fonts`, gebündelte Icons, die Nitro-v2-Brücke nur in Modulen

- `NUXT_B8013` schaltet ein Modul ab, dessen Feld `compatibility` nicht passt, und zeigt nur eine Warnung: das
  Feld vor dem Update prüfen, die Warnungen danach lesen.
- Pinia 4: `@pinia/nuxt` 1 oder neuer, `@vue/devtools-api` ^8 als direkte Abhängigkeit.
- `@nuxtjs/i18n` 10.6, solange es Nuxt 5 nicht unterstützt: `i18n.experimental.nitroContextDetection: false`. Ohne
  das antwortet der Server auf einen Pfad unterhalb der Wurzel ohne Locale-Präfix mit 404 statt mit einer
  Weiterleitung, und nur der Client leitet weiter (geprüft mit `@nuxtjs/i18n` 10.6.0 auf Nightly `5.0.0-2611281251`).
  Entfernen, sobald ein Release nuxt-modules/i18n#4066 schließt (Unterstützung für Nuxt 5 und Nitro 3). `experimental.nitroViteEnvironment:
  false` ist ab Nightly `5.0.0-2611031025` nicht mehr nötig; entfernen, sobald `build` und die E2E-Tests ohne es
  bestehen.
- `@nuxt/fonts` 1.x (`@nuxt/ui` zieht es ebenfalls nach): Eine Schrift, die sich nicht auflösen lässt, bricht den
  Produktions-Build (`throwOnError` gilt außerhalb des Dev); im Dev ist es nur eine Warnung. `fonts.throwOnError: false`
  macht daraus wieder eine Warnung. Aus dem Code und den Release Notes des Moduls entnommen, nicht mit einem echten
  Schriftfehler nachgestellt.
- Das gebündelte Icon-Setup aus `CR-nuxt-ssr` verwenden und eine E2E-Prüfung, dass Icons gerendert werden und keine
  Anfrage an die öffentliche Iconify-API geht. Ältere Versionen von `@nuxt/icon` brauchten einen Workaround: einen
  serverseitigen Icon-Provider und ein von Hand gesetztes Cache-`allowQuery` für den Icon-Endpunkt. Ab `@nuxt/icon`
  2.6.3 ist er nicht mehr nötig (gemeldet auf Nitro 3); beides in der Konfiguration suchen und entfernen.
- Die Nitro-v2-Brücke (`NUXT_B9003`) nie im eigenen Code nachbauen.

## CR-nuxt5-server
<!-- source: 9506b06a34245225 -->
Nitro 3 und h3 v2
summary: ausdrückliche Imports aus `nuxt/server`, `event.req` als Web-Request, typisierte Bodies, `status`/`statusText`, kein Komma in Kommentaren an Export-Zeilen (gescannte Ordner), Header und CSP (Reload-Skript im Dev, frühe Abweisung im Dev), Dateien löschen unter dem Dev-Server des Eigentümers, eine synchrone Startprüfung, Speicher bei vielen URLs

- In `server/` `defineEventHandler`, `readBody`, `getQuery`, `createError` … aus `nuxt/server` importieren und
  Plugins mit `definePlugin` aus `nitro` definieren; `server/utils/` bleibt auto-importiert.
- `event.req` ist der Web-`Request` (es gibt kein `event.node`); einen Multipart-Body mit `event.req.formData()`
  lesen.
- `readBody<T>()` mit einem eigenen `interface`, Fallback `.catch((): Body => ({}))`. Der Typ ist keine
  Validierung — den Body wie bisher validieren (z. B. mit einer Schema-Bibliothek).
- Eine Antwort am Rückgabewert typisieren (`const response: ApiThing = …; return response`), der Typ im
  `/types` (`CR-nuxt-root-folders`).
- Fehler mit `createError({ status, statusText })`; `statusText` nur in ASCII (z. B. `'Unprocessable Entity'`),
  lokalisierter Text kommt in `data`.
- Im Client kommt `createError({ data })` unter `response._data.data` an; die Feldfehler einer 422 liegen unter
  `…data.errors` (z. B. für `UForm.setErrors` von Nuxt UI).
- `useRuntimeConfig()` ohne `event`.
- In einem Ordner, den Nuxt auto-importiert (siehe die Liste unten), kein Komma in einem Zeilenkommentar hinter einer
  exportierten Deklaration: Der Export-Scan (`scanDirExports` aus `unimport`, das Exporte mit `findExports` aus `mlly`
  liest) liest das Wort nach dem Komma als weiteren Export (geprüft auf Nightly `5.0.0-2611281251` mit `@pinia/nuxt`
  1.0.3). Der Scan liest auf der App-Seite `app/composables/`, `app/utils/`, `app/types/`, `shared/utils/`,
  `shared/types/` und `imports.dirs`; auf der Server-Seite `server/utils/`, `server/types/`, `shared/utils/`,
  `shared/types/`; `@pinia/nuxt` ergänzt `app/stores/`. Der falsche Name landet aus jedem davon in den erzeugten
  Import-Listen (aus `app/types/` und `app/stores/` nur in Deklarationsdateien); nach `export type` oder `export
  interface` nirgends. Der Server-Build scheitert mit `MISSING_EXPORT` nur aus den vier Ordnern, die
  `.nuxt/types/server-imports.mjs` speisen, und nur, wenn ein Modul verhindert, dass diese Datei per Tree-Shaking
  wegfällt (gesehen mit `@nuxtjs/i18n` 10.6.0). Den Kommentar über die Zeile setzen, in jedem gescannten Ordner.
  Entfällt, sobald die erzeugten Dateien nur echte Exporte auflisten (kein Upstream-Bericht bekannt).
- Feste Sicherheits-Header (nicht die CSP) kommen in eine Route Rule `/**` in `nuxt.config`: Nitro 3 liefert Dateien
  aus `public/` und `/_nuxt/` vor den Middlewares der App aus, ein Header, den eine Middleware setzt, erreicht sie
  also nie. Die Header gegen den Produktions-Build prüfen.
- Von einem Projekt gemeldet, nicht nachgestellt: Nuxt 5 setzt selbst keine CSP, und noch kein CSP-Modul
  unterstützt es. Den CSP-Header in einem Server-Plugin auf `render:html` setzen (`useServerHooks` aus
  `nuxt/server`), mit Hashes für die festen Inline-Skripte und einer Nonce je Request auf dem Payload-Skript; Nuxt
  setzt eine Nonce auf seine eigenen Streaming-Skripte nur, wenn schon ein Head-Skript eine trägt. Eine CSP, die eine
  frühe Middleware setzt, überschreibt die des Renderers, dort also nur für API-Routen eine setzen. Entfällt, sobald
  ein CSP-Modul (z. B. `nuxt-security`) Unterstützung für Nuxt 5 erklärt.
- Strikte Nonce-CSP im Dev: Das Fehler-Badge des Dev-Servers nimmt die in `render:html` gesetzte Nonce (von einem Projekt
  auf Nightly `5.0.0-2611281251` im Browser unter einer strikten Nonce-CSP geprüft, mit dem Upstream-Fix von Nuxt 4.7.0);
  einen Workaround nur für den Dev, der dem Badge die Nonce des Payload-Skripts gibt, entfernen und im Upgrade-Log
  vermerken. Das Reload-Skript von Nitro auf 5xx-Seiten im Dev (gemeldet mit Nitro 3.0.261103-rc, nicht neu geprüft)
  hat gar keine Nonce; eine CSP-Meldung davon erwarten und aus Konsolenprüfungen herausfiltern. Ein E2E-Helfer löst den
  Fehler mit einer 5xx-Antwort aus. Entfällt, sobald das Dev-Reload-Skript auf 5xx-Seiten eine eigene Nonce bekommt.
- Keep-alive nach einer frühen Abweisung (413, 401) mit ungelesenem Body braucht keine Notlösung: Der Hänger ist
  upstream behoben (der Body-Stream wird erst beim Lesen erzeugt, im gemeinsamen Body-Buffering-Wrapper; in Nuxt 4.7.0).
  Geprüft auf Nightly `5.0.0-2611281251` ohne jeden Workaround: kein Hänger mit einem Handler oder einer Middleware, ein
  Keep-alive-Socket wiederverwendet, acht parallele rohe Clients. Eine Notlösung mit `Connection: close` ab dieser
  Nightly entfernen und im Upgrade-Log vermerken.
- Frühe Abweisung im Dev: den Request-Body bis zum Ende lesen, bevor früh abgewiesen wird. Nur für unsichere Methoden,
  nur bei bekannter Länge bis zum größten Upload-Limit, nie einen Body, der schon gelesen oder gesperrt ist, und um die
  ganze Middleware-Kette (`next()` in einem try/catch), nicht nur um den eigenen Guard. Unit-Tests übergeben ihren
  eigenen Stub für `next`.
  Geprüft auf Nightly `5.0.0-2611281251`: Clients, die ein eigenes `Connection: close` senden (Node `agent: false`), mit
  einem Body knapp über dem Limit, mehrere parallel gegen `nuxt dev`, bekommen nie das frühe 413; der Dev-Proxy bricht
  mit `ECONNRESET` ab. Browser und Keep-alive-Clients sind nicht betroffen. Von einem anderen Projekt gemeldet: unter
  `nuxt dev` erreicht ein `Connection: close`, das die App setzt, den Client nicht (der CLI-Proxy antwortet mit
  Keep-alive). Entfällt, sobald `nuxt dev` einem solchen Client die frühe Antwort ohne das Leerlesen zustellt.
- E2E-Läufe gegen den Dev-Server scheitern ab und zu mit einem 404 „Cannot GET <api route>“ oder `ECONNRESET` (ein
  Projekt, Nightly mit Nitro 3 rc und Node 26; anders als der Hänger bei früher Abweisung oben): Der Dev-Proxy
  verwendet einen Keep-alive-Socket genau dann wieder, wenn das Leerlauf-Limit des Workers ihn schließt, und der
  Middleware-Modus von Vite macht aus der fehlgeschlagenen Anfrage ein 404. Zuerst das Server-Log prüfen; es ist kein
  Fehler der App. Es endet mit einem Zeitlimit am Agent des Proxys unter dem Leerlauf-Limit des Workers oder einem Retry
  im Proxy; beides ist in `nuxt.config` nicht einstellbar, und ein Paket-Patch ändert die Lockfile (mit einer Nightly
  nur zusammen mit einem Nuxt-Update, das man ohnehin will). Eine längere Keep-alive-Zeit auf dem Server macht den Wettlauf
  seltener, aber nicht weg.
- Den Keep-alive-Fall mit einem POST über dem Limit testen, gefolgt von einer zweiten Anfrage über denselben Agent: Das
  prüft, ob der Upstream-Fix hält. Der Dev-Fall braucht mehrere rohe `node:http`-Clients mit `agent: false` parallel
  gegen `nuxt dev`, die einen Body knapp über dem Limit senden; eine Probe nur mit Keep-alive-Clients findet ihn nicht.
- Nach dem Umbenennen oder Entfernen eines Exports in `server/utils/` den eigenen Testserver neu starten (sein
  Port, wie `R-safe-dev-server` es sagt), bevor Tests gegen ihn zählen; den Server des Eigentümers erst nach
  Rückfrage. Kein Übergangs-Alias für den alten Namen. Nie `NUXT_IGNORE_LOCK` oder `NUXT_LOCK=0` setzen.
- Eine Datei aus einem auto-importierten Ordner (`server/utils/`, `app/composables/`, `app/components/`) löschen,
  während der Dev-Server des Eigentümers läuft: zuerst jede Verwendung entfernen, dann die Datei löschen; der Server
  antwortet weiter (geprüft auf Nightly `5.0.0-2612071955` mit `nuxt dev`, eine Datei, die nirgends mehr verwendet wird,
  auch direkt nachdem ihre letzte Verwendung entfernt wurde, vor und nach einem Neustart). Eine Datei, die noch
  verwendet wird, bricht nur ihre Nutzer: Eine Server-Route, die noch ein gelöschtes Util aufruft, antwortet mit 500,
  auch nach einem Neustart; eine Komponente, die noch als Tag verwendet wird, hinterlässt die Vue-Warnung „Failed to
  resolve component“; eine Komponente, die noch ausdrücklich importiert wird, antwortet auf dieser Seite mit 500. Nie
  eine Datei als Notlösung leeren: Eine leere (0-Byte-)Komponente bricht schon jede Seite, die sie verwendet, mit einem
  500, und der nächste Neustart registriert die leere Datei wieder. Gemeldet auf einer früheren Nightly: ein Löschen,
  das jede Seite bei 500 ließ; passiert das, hilft nur ein Neustart, und der Server des Eigentümers wird erst nach
  Rückfrage neu gestartet (`R-safe-dev-server`).
- Eine Startprüfung (nötige Konfiguration, Umgebung) in einem Nitro-Server-Plugin darf nicht mit einem asynchronen
  `throw` enden: Unter Nitro 3 läuft der Prozess weiter, spätere Plugins laufen nie, und jede Anfrage antwortet mit 500
  (von einem Projekt auf Nightly `5.0.0-2611281251` im Produktions-Build geprüft); ein synchrones `throw` beendet den
  Start mit Exit-Code 1. Die Prüfung synchron ausführen oder den Fehler loggen und den Prozess mit einem Exit-Code
  beenden (`process.exit(1)`); Unit-Tests ersetzen das Beenden des Prozesses durch einen Stub.
- Speicher (gemeldet für Nitro `3.0.261103-rc`): Die Suche nach öffentlichen Dateien behält einen Eintrag für jede neue
  URL, der Speicher wächst also bei vielen verschiedenen URLs (Crawler-Verkehr); auf dem Main-Branch von Nitro behoben,
  unveröffentlicht (das neueste Release ist weiter `3.0.261103-rc`). Den Speicher eines lange laufenden gebauten Servers
  über viele verschiedene URLs beobachten. Ein Workaround (gemeldet: ein kleines Build-Plugin) entfällt mit dem ersten
  Nitro-Release nach `3.0.261103-rc`, das den Fix enthält.
- Jede Runtime-Abhängigkeit kommt in `package.json`, auch eine, die transitiv schon da ist.

## CR-nuxt5-app
<!-- source: 334b455e553017cf -->
Seiten, Routing, Datenabruf, Head
summary: `import.meta.*`, `query` statt `params`, typisiertes `$fetch` und typisierte Routenziele, serverseitiges `navigateTo` und die Query, Unhead 3 mit seinem og-Hinweis und der Prüfung je Regel, `experimental.staticRoutes`, kein `baseUrl`

- `import.meta.*` statt `process.*` (`import.meta.client`, `import.meta.dev` …).
- `query` statt `params` in den Optionen von `$fetch`/`useFetch`.
- `$fetch` wird aus den erzeugten Server-Routen typisiert: Ein Wrapper, der freie Pfade annimmt, bekommt eine
  eigene, enge Signatur (`type FreeFetch = <R>(request: string, options: FetchOptions) => Promise<R>`) und wandelt
  `$fetch` mit `as unknown as FreeFetch` um, mit einem Kommentar, der sagt, warum.
- Mit Typed Pages und `@nuxtjs/i18n` ist ein Seitenziel ein Routenname ohne Locale-Suffix:
  `localePath({ name, params, query })` oder `<NuxtLinkLocale :to="{ name: … }">` — auch für `navigateTo`,
  `router.push`, `NuxtLink` und ein `to` von Nuxt UI; ein schlichter Pfad bekommt kein Locale-Präfix und endet in
  einer 404. Aus demselben Grund `definePageMeta({ redirect })` relativ zum aktuellen Pfad bauen.
- Unhead 3: kein `hid`/`vmid`, mit `key` deduplizieren; ein Dev-Hinweis zu `og:*` oder zur Description ist ein
  Befund, außer im bekannten Fall unten.
- Unhead 3 meldet `og-missing-title` auf einer Seite, die andere `og:`-Meta-Tags trägt (oft app-weit gesetzt), aber kein
  `og:title` (geprüft in Unhead 3.4.3, das Validate-Plugin in `dist/plugins.mjs`). Auf einer Seite, die bewusst kein
  `og:title` hat (private Seite, Fehlerseite), dort auch die anderen `og:`-Tags weglassen; wo das nicht geht, den
  Hinweis als bekannten Fehlalarm behandeln und nach jedem Unhead-Update neu prüfen.
- Eine Validate-Regel stummschalten: Nuxt hängt das Validate-Plugin von Unhead über sein Vite-Plugin nur mit `{ root }`
  ein (geprüft durch Lesen des Quellcodes auf Nightly `5.0.0-2612071955`, Unhead 3.5.5), eine Einstellung je Regel wie
  `rules: { 'og-missing-title': 'off' }` hat aus `nuxt.config` also keinen Weg hinein; nur der ganze Validator lässt sich
  abschalten (`unhead.vite.validate: false`), was echte Fälle verdeckt. Der Hinweis auf veraltete `twitter:`-Meta-Tags
  erscheint auch im Server-Log. Von einem Projekt gemeldet: Die Regel `inline-style-size` (Standardlimit 14 KB) schlägt im
  Dev auf fast jeder Seite an, weil eingebettete Styles dort nicht minifiziert sind. Um eine Regel im Dev stummzuschalten,
  den ganzen Validator abschalten und ein Plugin nur für den Dev ergänzen, das das Validate-Plugin mit nur dieser
  abgeschalteten Regel auf der Head-Instanz von Nuxt registriert; den Head-Helfer aus dem Auto-Import nehmen, nicht aus
  dem Paket `unhead`, dessen direkter Import eine eigene Warnung auslöst. Nur eine Regel abschalten, die keine Seite
  erfüllen kann (wie `inline-style-size` im Dev), nie `og-missing-title`. Entfällt, sobald `nuxt.config` Regeln an das
  Validate-Plugin übergeben kann.
- `experimental.staticRoutes` (aus dem Schema der Nightly `5.0.0-2612071955` gelesen, nicht gegen einen Build
  ausgeführt; die CPU-Zahl ist gemeldet): Für eine App mit vielen Seiten und ohne zur Laufzeit hinzugefügte Routen baut
  es den Route Matcher einmal pro Prozess statt pro Anfrage (gemeldet: 9 bis 14 % weniger CPU pro Anfrage). Es lässt
  `router.addRoute`, `removeRoute` und `clearRoutes` einen Fehler werfen und schaltet `experimental.early404` ein, außer
  es steht auf false: Ein Pfad, auf den keine Seite passen kann, bekommt ein 404, ohne dass die Vue-App, ihre Plugins
  oder Middleware auf dem Server laden (bei `ssr: false`-Routen ein 404 statt der SPA-Hülle). Nicht im Dev, nicht mit
  Hash-Modus, einer Catch-all-Seite auf Wurzelebene oder Router-Optionen, die die Routen ändern. Vor und nach dem
  Einschalten vergleichen, was ein unbekannter Pfad im Produktions-Build antwortet (Status, Seite, Header).
- Jede Seite setzt ihren Titel, eine öffentliche Seite auch ihre Description; die Fallbacks (Titel-Template,
  `og:site_name`, Standard-Description) kommen in `app.vue` **und** `error.vue`, da Nuxt `error.vue` anstelle von
  `app.vue` rendert. Ein fehlender Head-Wert wird weggelassen, nie als `undefined` übergeben —
  `useSeoMeta({ description: undefined })` entfernt den Fallback (der `og:title`-Fall oben wird also durch Weglassen von
  Tags gelöst, nicht durch `undefined`).
- Ein serverseitiges `navigateTo` in einer Middleware baut `Location` aus dem Router-Pfad neu, sodass die Query in der
  Kodierung des Routers herauskommt (gemeldet ab Nightly 2611151847): signierte Parameter, OAuth-Rücksprung-Links und
  geteilte Links brechen ohne jeden Fehler. Auf dem Server ein relatives Ziel derselben Origin mit der Option
  `external: true` übergeben (mit `@nuxtjs/i18n` dieses Ziel mit `localePath(...)` bauen, sonst fehlt das
  Locale-Präfix); im Client die Navigation dem Router überlassen. Ein Test vergleicht den genauen Search-String im
  `Location`-Header.
- `workspaceDir` festlegen, wie es die Sicherheitszeile in `CR-nuxt-basics` sagt; das gilt auch für Nuxt 5.
- Kein `compilerOptions.baseUrl` in `tsconfig.json` — Nuxt ignoriert es; Aliase kommen nur in
  `nuxt.config.ts` (`CR-nuxt-basics`).

## CR-nuxt5-checks
<!-- source: a1f7f91211a931e2 -->
Prüfungen nach jedem Nuxt-Update
summary: die volle Prüfkette, die Typfehlerliste verglichen statt gezählt, Warnungen (eine Liste je Nightly mit bekannten Einträgen, eine bekannte Listener-Warnung), Kopien (wie man zählt, der erwartete `@nuxt/schema`-Treffer) und `invalid` im Baum, Workarounds gegen Upstream, ein Build oder Guard-Test vor Commits an auto-importierten Ordnern oder `nuxt.config`, der lokale Typecheck, ein Protokoll

- Die Ausgabe des Typechecks vor dem Update sichern und danach die Fehler vergleichen — die Liste, nicht die Zahl.
- Dann `npm run lint`, `typecheck` (lokal so, wie `CR-nuxt-tests` es nennt), `test`, `build`, `dev` (Hauptseiten
  antworten mit 200, keine Hydration-Warnung), die Hauptseiten noch einmal gegen den gebauten Server, die
  Browser-Konsole gelesen (ein Modul kann nur dort brechen), und `test:e2e`; `dev` und der gebaute Server als eigene
  Testserver (Port, wie `R-safe-dev-server` es sagt), danach beendet.
- Auch zwischen Updates führt ein Commit, der `server/`, `shared/` oder einen anderen Ordner ändert, den der Export-Scan
  liest (die Liste in `CR-nuxt5-server`), oder `nuxt.config`, neben Lint, Typecheck und Tests auch `build` oder einen
  Guard-Unit-Test aus: Sie bleiben bei einem kaputten Export-Scan grün, nur der Build scheitert. Der Guard-Test lässt den
  Export-Scan von Nuxt über jeden gescannten Ordner laufen (`scanDirExports` aus `unimport`), vergleicht dessen Namen mit
  den echten Exporten, gelesen über die TypeScript-Compiler-API, und hat eine Fixture mit dem Komma-Fall, die erkannt
  werden muss. Der Build bleibt nach jedem Nuxt-Update. Mit eigenem `buildDir` und eigenem Nitro-Ausgabeverzeichnis
  bauen, wie `CR-nuxt-tests` es sagt, nie in das `.nuxt/` des Eigentümers, während dessen Dev-Server läuft
  (`R-safe-dev-server`).
- Die Liste der Warnungen je Nightly führen und nach jedem Update vergleichen, wie bei den Typfehlern; eine neue Warnung
  wird nachgeschlagen, bevor sie akzeptiert wird. Bekannte Einträge:
  - `The rollup:before hook is deprecated` im Produktions-Build kommt von `@nuxt/fonts` vor 1.2.1 (geprüft: 1.2.0 zeigt
    sie, 1.2.2 nicht, auf Nightly `5.0.0-2612071955`). `@nuxt/ui` 4.13.1 zieht noch 1.2.0: diese Kopie heben, wie
    `CR-nuxt5-channel` es für ein einzelnes Paket beschreibt. Entfällt, sobald `pnpm why @nuxt/fonts` (`npm ls`) keine
    Kopie unter 1.2.1 mehr zeigt.
  - `NUXT_E5002` im Dev-Log von E2E-Läufen (gemeldet): eine Seite wird verlassen, während das App-Manifest noch geladen
    wird, nur mit Payload-Extraktion; kein Fehler der App.
  - Ein gelegentliches 404 „Cannot GET“ oder `ECONNRESET`, während E2E gegen den Dev-Server läuft: der Wettlauf im
    Dev-Proxy aus `CR-nuxt5-server`, kein Fehler der App. Die Ausgabe des Dev-Servers eines roten Laufs mit den
    CI-Ergebnissen aufbewahren.
- Die Warnungen lesen (`NUXT_B8013`, `NUXT_B9003`, `[unhead]`), auf doppelte Kopien prüfen,
  `python .act/scripts/security_scan.py --deps` ausführen.
- Kopien eines Pakets zählen mit `npm ls <package>` / `pnpm why <package>`; Ordner unter `node_modules/.pnpm`, die von
  früheren Installationen übrig sind, bleiben, bis pnpm sie bereinigt (`modulesCacheMaxAge`), und sind keine Kopien.
- Unter der Nightly ziehen gängige Module noch `@nuxt/kit` 4.x und damit ein `@nuxt/schema` 4.x: Der Abhängigkeits-Scan
  meldet das `workspaceDir`-Advisory (`CR-nuxt-basics`) auf dieser Kopie, nicht auf der Nightly, der Treffer ist also
  erwartet. Die Kopie heben, wie `CR-nuxt5-channel` es für ein einzelnes Paket beschreibt. Entfällt, sobald die gängigen
  Module von einem Nuxt-5-Kit abhängen.
- Eine `MaxListenersExceededWarning` zu `close`-Listenern auf der Server-Response im `nuxt dev` der Nightly ist
  Toolchain-Rauschen: Die Listener kommen vom CLI, von Vite, der Server-Schicht und Stream-Helfern (mit TTY auch von der
  Oberfläche des CLI), ihre Zahl hängt von der Art der Anfrage ab, nicht von der Laufzeit, und fällt wieder auf null,
  sobald die Response schließt; Anwendungscode erreicht die Response nicht. Eine einfache CLI-Ausgabe ohne die
  Oberfläche vermeidet sie. Sie erscheint auch auf Sockets nach einem Reload im Dev-Server, ohne Leck; ein Neustart des
  eigenen Dev-Servers beseitigt sie (gemeldet). Nur untersuchen, wenn sie auch im Produktions-Build erscheint oder mit der
  Lebensdauer eines Streams wächst. Entfällt, sobald die Warnung im `nuxt dev` einer aktuellen Nightly nicht mehr erscheint.
- Eine Build-Warnung `INEFFECTIVE_DYNAMIC_IMPORT` (ein Modul wird statisch und dynamisch importiert, der dynamische
  Import erzeugt also keinen eigenen Chunk) ist meist kein Befund: Das Verhalten ist gleich, nur die Aufteilung fehlt.
  Ein Befund ist sie, wenn dieser dynamische Import einen Importzyklus brechen oder Code bewusst aus dem Bundle halten
  sollte.
- `npm ls --all 2>&1 | grep invalid`: eine veraltete Auflösung mit `npm update <package>` beheben (mit pnpm: `pnpm
  why <package>`, `pnpm update <package>`, unter der pnpm-Zeile von `CR-nuxt5-channel`); bereits bekannte Einträge
  stehen im Upgrade-Log, nur neue melden.
- Jeden Workaround dieses Satzes gegen das Upstream-Issue oder Release prüfen, das er nennt; den entfernen, dessen
  Bedingung erfüllt ist, und das im Upgrade-Log vermerken. Die Ausstiegsbedingung eines Workarounds (Keep-alive, CSP)
  beschreibt das Upstream-Issue in Worten, damit eine Behebung auffällt.
- `nuxt typecheck` mit der Variable für das eigene `buildDir` prüft weiter über `.nuxt/` (geprüft mit Nuxt 4.7.1, für
  die Nightly genauso gemeldet): stattdessen den lokalen Typecheck-Weg aus `CR-nuxt-tests` verwenden, damit das `.nuxt/`
  des Eigentümers unberührt bleibt.
- Jeden Bruch in einem Upgrade-Log des Projekts festhalten (z. B. `docs/project/nuxt-5-upgrade.md`): das Symptom
  kurz zitiert, die Ursache geprüft oder als **assumption** markiert, die Behebung, die Stelle. Eine allgemeine
  Lehre wird eine eigene Regel in `docs/project/coding_rules.md` und geht per `act-feedback` ans Template.

## php
<!-- source: 6d28e3173cec2ea7 -->
Coding-Regeln — PHP
summary: strict types, PSR-12/PSR-4, Exceptions, Prepared Statements, Toolchain

Regeln für PHP-Projekte (8.x und neuer). Gruppen-IDs (`CR-php-<name>`) sind stabil und werden nie neu
vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-php-basics
<!-- source: 34fdd424990e0f9f -->
Strict Types, sichere Fehler, sichere Abfragen
summary: strict_types, PSR-12/PSR-4, typisierte Methoden, Exceptions, PDO, Fehler in Produktion, statische Analyse

- `declare(strict_types=1);` als erste Anweisung in jede PHP-Datei schreiben.
- Für die Formatierung PSR-12 befolgen (Einrückung mit 4 Leerzeichen) und für Namespaces PSR-4, ein
  Namespace pro Composer-Autoload-Root.
- Eine Klasse pro Datei, der Dateiname entspricht dem Klassennamen.
- Abhängigkeiten ausschließlich über Composer verwalten; nie eine Bibliothek von Hand einbinden.
- Parameter- und Rückgabetypen an jeder öffentlichen Methode deklarieren. `mixed` nur mit einem Kommentar
  verwenden, der es begründet, und nullable Typen (`?Type`) ausdrücklich markieren, statt auf ein
  implizites `null` auszuweichen.
- Exceptions werfen, statt `false` oder einen Fehlercode zurückzugeben. Eine Exception-Klasse pro
  Fehlerdomäne definieren, statt pauschal `\Exception` zu werfen, und die Meldung nennen lassen, was woran
  gescheitert ist — eine Datenbank-Exception nennt die Abfrage oder Tabelle, eine Validierungs-Exception das
  Feld und den abgelehnten Wert.
- Geschäftslogik aus Templates (Blade, Twig, reine PHP-Templates) heraushalten; Templates rendern, sie
  entscheiden nicht.
- Auf die Datenbank ausschließlich über PDO mit Prepared Statements zugreifen; nie SQL bauen, indem Werte
  in den Abfrage-String konkateniert werden.
- `===`/`!==` verwenden, wo Typgleichheit gemeint ist, nicht die losen Operatoren.
- `display_errors` in Produktion ausschalten; Fehler gehören ins Log, nicht in die Antwort.
- Statische Analyse ist der Standard des Stacks und gehört ins Projekt. Ausführen, was installiert ist,
  nichts ungefragt installieren.

## CR-php-conventions
<!-- source: 75963d2d459eda52 -->
Closures statt globaler Callbacks
summary: Arrow Functions und Closures statt globaler Callback-Funktionen

- Arrow Functions/Closures statt globaler Callback-Funktionen verwenden.

## CR-php-toolchain
<!-- source: ff6f339a77178e02 -->
Formatter und Werkzeuge für statische Analyse
summary: standardmäßig PHP-CS-Fixer/PHP_CodeSniffer plus PHPStan/Psalm, oder was das Projekt eingerichtet hat

- PHP-CS-Fixer oder PHP_CodeSniffer, für PSR-12 konfiguriert, und PHPStan oder Psalm für die statische
  Analyse — die übliche Wahl des Templates; ausführen, was das Projekt tatsächlich eingerichtet hat
  (siehe `R-code-tools`).

## powershell
<!-- source: d6b1440d636ae49d -->
Coding-Regeln — PowerShell
summary: gepinnte PowerShell-Edition, Encoding, Strict Mode und Fehler, Exit-Codes nativer Programme, Skriptstil, PSScriptAnalyzer und Pester

Regeln für PowerShell-Skripte und -Module. Gruppen-IDs (`CR-powershell-<name>`) sind stabil und werden nie
neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-powershell-edition
<!-- source: 78b8aba824a18f20 -->
Die Edition pinnen, das Encoding ausdrücklich halten
summary: Windows PowerShell 5.1 gegenüber PowerShell 7, ein Ziel pro Skript, ausdrückliches Encoding, keine Bash-Syntax

- Das Ziel im Projekt benennen: Windows PowerShell 5.1 (`powershell.exe`) oder PowerShell 7+ (`pwsh`).
  `$PSVersionTable.PSVersion` und die Projektdateien prüfen, bevor etwas unten Genanntes angewendet wird
  (`R-code-version`); es im Skript mit `#Requires -Version 5.1` oder `#Requires -Version 7.0` deklarieren.
- Die beiden Editionen unterscheiden sich in den Standardwerten: 5.1 schreibt mit `>`, `>>` und `Out-File`
  UTF-16 LE, und `Set-Content` nutzt die ANSI-Codepage; 7 schreibt überall UTF-8 ohne BOM. Sich nie auf den
  Standard verlassen — jedem `Out-File`, `Set-Content`, `Add-Content` und `Export-Csv` `-Encoding utf8`
  mitgeben (5.1 fügt ein BOM hinzu; `utf8NoBOM` gibt es nur in 7) und das Encoding einer vorhandenen Datei
  beibehalten (`R-code-encoding`).
- Keine Bash-Syntax einmischen: kein `&&`/`||` zwischen Befehlen (nur PowerShell 7 kennt sie), kein
  `export VAR=...` (`$env:VAR = ...` verwenden), kein `rm -rf` (`Remove-Item -Recurse` auf einem geprüften
  Pfad verwenden).
- Windows-Fallen (die PowerShell-Punkte geprüft in 5.1 und 7.6, der Fehler mit CRLF-Shebang in Bash unter WSL):
  - `sc` ist in 5.1 der Alias von `Set-Content` (in 7 löst es zum Programm auf); das Dienstwerkzeug als `sc.exe`
    aufrufen.
  - `Set-Content`/`Add-Content` beenden den Text mit CRLF, auch wenn er LF enthält. Ein Shell-Skript braucht
    `-NoNewline` und durchgehend LF (oder `[IO.File]::WriteAllText` mit `UTF8Encoding $false`); ein Shebang mit
    CRLF scheitert unter Linux mit „required file not found“ oder `bad interpreter`.
  - Eine UTF-8-Datei ohne BOM, die 5.1 mit `Get-Content` liest, wird als ANSI-Codepage genommen und macht aus `─`
    `â”€`: beim Lesen `-Encoding UTF8` mitgeben.
  - CSV für Excel in einem Gebietsschema mit Dezimalkomma: `-UseCulture` oder `-Delimiter ';'`; 5.1 `Export-Csv`
    schreibt standardmäßig ASCII (Nicht-ASCII wird zu `?`), `-Encoding UTF8` schreibt dort ein BOM, das Excel
    braucht; in 7 `-Encoding utf8BOM` verwenden.
  - Ein abgefangener oder umgeleiteter Fehlerstrom von `pwsh` 7 enthält ANSI-Escape-Sequenzen; in diesem Prozess
    `$PSStyle.OutputRendering = 'PlainText'` setzen, um sie zu entfernen (5.1 hat keine).
- Pfade: mit `Join-Path` und `$PSScriptRoot` bauen, nie durch Zusammenfügen von `\`; Pfade quoten, die
  Leerzeichen enthalten können; `-LiteralPath` verwenden, wenn ein Name `[` oder `]` enthalten kann.

## CR-powershell-strictness
<!-- source: 7fa003e5f80fa308 -->
Strict Mode und Fehler, die anhalten
summary: Set-StrictMode, ErrorActionPreference Stop, Exit-Codes nativer Programme, try/catch mit dem fehlgeschlagenen Wert

- Ein Skript mit `Set-StrictMode -Version Latest` und `$ErrorActionPreference = 'Stop'` beginnen; ein nicht
  abbrechender Fehler lässt das Skript sonst mit fehlerhaften Daten weiterlaufen.
- Ein natives Programm (`git`, `docker`, `npm`) löst bei einem Fehlschlag keinen Fehler aus, und
  `$ErrorActionPreference` fängt ihn nicht ab: `$LASTEXITCODE` unmittelbar nach dem Aufruf prüfen und mit
  `throw` oder `exit` und einer Meldung beenden, die den Befehl und den Code nennt. PowerShell 7.4+ kann das
  mit `$PSNativeCommandUseErrorActionPreference = $true`; 5.1 nicht.
- Spezifische Fehler in `try`/`catch` abfangen und nennen, was mit welchem Wert gescheitert ist
  (`"Cannot read '$Path': $($_.Exception.Message)"`); nie ein leeres `catch {}`. `-ErrorAction
  SilentlyContinue` nur an einem einzelnen Aufruf verwenden, dessen Fehlschlag erwartet und danach geprüft
  wird.
- Exit-Codes bewusst setzen (`exit 0`/`exit 1`) am Ende eines Skripts, das CI oder ein anderes Programm
  aufruft; Fehler mit `Write-Error` oder `throw` ausgeben, nicht mit `Write-Host`.

## CR-powershell-style
<!-- source: 58fc1bbdbdf38bdf -->
Namen, Parameter, keine Aliase
summary: freigegebene Verben, Advanced Functions, param-Blöcke mit Typen, volle Cmdlet-Namen, Ausgabe als Objekte

- Funktionen als `Verb-Noun` mit einem freigegebenen Verb benennen (`Get-Verb` listet sie: `Get-`, `Set-`,
  `New-`, `Remove-`, `Test-`, `Invoke-` …); ein Nomen im Singular, kein `Do-`, `Run-` oder `Check-`.
- Eine Funktion als Advanced Function schreiben: `[CmdletBinding()]`, ein `param()`-Block mit einem Typ an
  jedem Parameter, `[Parameter(Mandatory)]` und `[ValidateSet()]`/`[ValidateNotNullOrEmpty()]`, wo sie
  passen. Funktionen, die Zustand ändern, mit `SupportsShouldProcess` markieren und `-WhatIf` beachten.
- Keine Aliase in einem Skript (`ls`, `gci`, `%`, `?`, `foreach` für `ForEach-Object`, `curl`, `wget`) und
  keine Positionsparameter über den ersten hinaus; das volle Cmdlet und den vollen Parameternamen
  schreiben. `curl` und `wget` sind in 5.1 Aliase von `Invoke-WebRequest`, nicht die Programme.
- Objekte zurückgeben, keinen formatierten Text: kein `Format-Table` oder `Write-Host` in einer Funktion,
  deren Ausgabe weiterverwendet wird; `Write-Verbose` für den Fortschritt und `Write-Output` oder eine
  implizite Rückgabe für das Ergebnis verwenden.

## CR-powershell-toolchain
<!-- source: 2d9a7d4ed9ab2ca9 -->
Lint und Tests
summary: PSScriptAnalyzer für Lint, Pester 5 für Tests, oder was das Projekt eingerichtet hat

- `PSScriptAnalyzer` (`Invoke-ScriptAnalyzer -Path . -Recurse`) ist der übliche Linter des Templates; seine
  Einstellungen in einer `PSScriptAnalyzerSettings.psd1` im Projekt halten und keine Regeln pauschal
  ausschließen.
- `Pester` ist der übliche Test Runner; zuerst die installierte Hauptversion prüfen (`Get-Module Pester
  -ListAvailable`) — Pester 5 braucht `BeforeAll` für das Setup, und Code zur Discovery-Zeit unterscheidet
  sich von Code zur Laufzeit, daher laufen Tests für Pester 3/4 nicht unverändert. Mit `Invoke-Pester -CI`
  ausführen.
- In beiden Fällen ausführen, was das Projekt konfiguriert hat, und nichts ungefragt installieren
  (`R-code-tools`).

## python
<!-- source: a65faf9791aea834 -->
Coding-Regeln — Python
summary: strikte Annotationen, stdlib zuerst, Datenmodelle, Modulaufbau, Toolchain, Tests

Regeln für Python 3 mit Typannotationen, einer Vorliebe für die Standardbibliothek und automatisiertem
Linting. Gruppen-IDs (`CR-python-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe, deren Zweck
nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-python-basics
<!-- source: ce389e33915991e1 -->
Bewährte Python-Standards
summary: Annotationen, f-strings, Context Manager, Exception-Behandlung, venv, Lint

- Jede Funktionssignatur annotieren (Parameter und Rückgabewert), auch interne/private Funktionen.
- f-strings verwenden, nicht `%`-Formatierung oder `.format()`.
- `with` für alles verwenden, was geöffnet und geschlossen werden muss (Dateien, Locks, Verbindungen).
- Nie ein veränderliches Default-Argument verwenden (`def f(x: list = [])`) — als Default `None` setzen und
  im Funktionsrumpf initialisieren.
- Spezifische Exception-Typen abfangen; nie ein nacktes `except Exception` ohne erneutes Auslösen oder
  Loggen. Jeder ausgelöste oder geloggte Fehler nennt, was woran gescheitert ist, mit welchem Wert — wer
  aufruft oder das Log liest, muss die Ursache finden, ohne den Quellcode zu öffnen. Nie ein Zugangsdatum
  oder personenbezogene Daten als dieser Wert: stattdessen eine Kennung oder ein maskierter Wert
  (`R-safe-no-secret-log`).
- `is`/`is not` nur für Identitätsvergleiche verwenden (`None`, Singletons), nie für Werte.
- Ein Virtual Environment (`venv`) pro Projekt, Abhängigkeiten in einer Lockfile festgeschrieben
  (`requirements.txt`, `poetry.lock`); nie eine globale Installation von Projektabhängigkeiten.
- Lint ist der Standard des Stacks und gehört ins Projekt; ausführen, was installiert ist, nichts
  ungefragt installieren.

## CR-python-stdlib-first
<!-- source: 690cc47cc736f5d7 -->
Standardbibliothek vor einer neuen Abhängigkeit
summary: zuerst zur stdlib greifen, bevor ein Paket hinzukommt

- Die Standardbibliothek einer zusätzlichen externen Abhängigkeit vorziehen; eine hinzufügen, nur wo die
  stdlib wirklich nicht ausreicht.

## CR-python-data-models
<!-- source: e6059b6a4a744461 -->
Typisierte Daten statt loser dicts
summary: dataclasses, TypedDict oder pydantic für strukturierte Daten

- Strukturierte Daten mit `dataclasses`, `TypedDict` oder `pydantic` modellieren, nicht mit einem losen
  `dict`.

## CR-python-module-structure
<!-- source: 1892c2da9b9a4c86 -->
Ein Modul pro Verantwortung
summary: Modulgrenzen, keine zirkulären Imports

- Ein Modul pro fachlicher Verantwortung, kein Sammelmodul ohne klare Grenze.
- Zirkuläre Imports durch Korrektur der Modulgrenzen auflösen, nicht durch Umgehung mit verzögerten oder
  lokalen Imports.

## CR-python-toolchain
<!-- source: 0f86ea1fa0876228 -->
Lint- und Format-Tooling
summary: standardmäßig ruff für Lint und Formatierung, oder was das Projekt eingerichtet hat

- `ruff` für Linting und Formatierung ist die übliche Wahl des Templates; `black` bleibt in bestehenden
  Projekten eine verbreitete Alternative für die Formatierung — in beiden Fällen ausführen, was das Projekt
  tatsächlich konfiguriert hat (siehe `R-code-tools`).

## CR-python-tests
<!-- source: 3230f1b4f7a19386 -->
Unit-Tests
summary: standardmäßig pytest, oder der Test Runner, den das Projekt eingerichtet hat

- `pytest` ist die übliche Wahl des Templates, mit Fixtures statt wiederholtem Setup-Code in jedem
  Testmodul; den Test Runner verwenden, den das Projekt tatsächlich konfiguriert hat (siehe `R-code-tools`).
- Nach einem roten Lauf zuerst die zuletzt fehlgeschlagenen Tests erneut ausführen (`--lf`), dann alles. Nach N
  Fehlschlägen (`-x`, `--maxfail=N`) nur dort abbrechen, wo das Projekt es will; es verbirgt jeden weiteren
  Fehlschlag.
- Einen langen Lauf (über etwa fünf Minuten) mit `.act/scripts/watch_run.py --runner pytest` auf `-v`-Ausgabe
  beobachten, damit der erste rote Test sichtbar wird, während der Lauf weitergeht.

## react
<!-- source: c0bdebf2f0ad5ae3 -->
Coding-Regeln — React
summary: Rules of Hooks, Keys, Effekte nur zur Synchronisierung, Änderungen in React 19, Server Components, Testing Library

Regeln für React. Sie gelten zusammen mit `javascript` oder `typescript` — einen der beiden ebenfalls
ankreuzen; das Template kann „eines von beiden“ nicht als Voraussetzung ausdrücken. Versionsabhängige Punkte
nennen die Version, die sie brauchen; zuerst die installierte React-Version prüfen (`R-code-version`).
Gruppen-IDs (`CR-react-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe, deren Zweck nicht mehr
gilt, bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-react-components
<!-- source: 5add43eed48e1c2e -->
Komponenten, Hooks und Keys
summary: Rules of Hooks, reines Rendern, stabile Keys, kein aus Props kopierter State

- Hooks nur auf oberster Ebene einer Komponente oder eines eigenen Hooks aufrufen, nie in einer Bedingung,
  Schleife oder verschachtelten Funktion; die Regeln von `eslint-plugin-react-hooks` bleiben an und werden
  nicht zum Schweigen gebracht.
- Das Rendern rein halten: keine Mutation von Props oder State, kein Fetch, Timer oder `Date.now()` im
  Render-Rumpf.
- `key` ist eine stabile ID aus den Daten, nie der Array-Index bei einer Liste, die sich umordnen, ergänzen
  oder kürzen kann, und nie `Math.random()`.
- Eine Prop nicht in den State kopieren, um ihn zu „initialisieren“; die Prop verwenden oder den State
  nach oben verlagern.
- Komponenten auf Modulebene definieren, nie innerhalb einer anderen Komponente: Eine verschachtelte
  Definition mountet ihren Teilbaum bei jedem Rendern neu.
- Memoisieren (`useMemo`, `useCallback`, `memo`) nur bei einem gemessenen Problem; ist der React Compiler im
  Projekt aktiviert, vorhandene handgeschriebene Memoisierung in Ruhe lassen (die Doku des Compilers rät
  dazu) und keine neue hinzufügen; sie erst nach sorgfältigem Testen entfernen.

## CR-react-effects
<!-- source: c932f0759ef5d5e8 -->
Effekte nur zur Synchronisierung mit der Außenwelt
summary: kein abgeleiteter State in Effekten, vollständige Abhängigkeiten, Cleanup, Daten laden nach Wahl des Projekts

- Ein Effekt synchronisiert mit etwas außerhalb von React (Netzwerk, Subscription, DOM-API, Timer). Alles,
  was sich aus Props und State berechnen lässt, wird beim Rendern berechnet; die Folge eines Events gehört
  in den Handler.
- Ein `useEffect`, der nur `setState` aus anderem State aufruft, ist ein Fehler in Wartestellung: den Wert
  ableiten oder durch Ändern des `key` der Komponente zurücksetzen.
- Jeden reaktiven Wert, den der Effekt liest, als Abhängigkeit deklarieren; eine falsche Liste durch
  Umbau beheben, nie durch Entfernen der Abhängigkeit oder Abschalten der Lint-Regel.
- Für jede Subscription, jeden Timer und jede Anfrage ein Cleanup zurückgeben (`AbortController`); Effekte
  laufen in der Entwicklung unter `StrictMode` beim Mounten zweimal, und der Code muss das überstehen.
- Den Ansatz zum Laden von Daten verwenden, den das Projekt schon hat (TanStack Query, SWR,
  Framework-Loader); kein selbstgebautes `fetch` in einem Effekt, wo es einen gibt.

## CR-react-19
<!-- source: 5004c45165b5eac3 -->
Änderungen in React 19 und später
summary: ref als Prop, use, Actions, Context Provider, entfernte APIs

- Ab React 19 nimmt eine Funktionskomponente `ref` als normale Prop; `forwardRef` ist im neuen Code nicht
  nötig. Unter React 18 und früher bleibt `forwardRef`.
- `use(promise)` und `use(context)` lesen beim Rendern ein Promise oder einen Context und dürfen anders als
  andere Hooks in einer Bedingung aufgerufen werden. Das Promise kommt aus einem Cache oder einer
  Elternkomponente, nicht aus demselben Rendern.
- Formularbehandlung: eine Funktion als `<form action>`, `useActionState` (früher `useFormState`),
  `useFormStatus` (aus `react-dom`) und `useOptimistic` ersetzen handgeschriebenen Pending- und
  Fehler-State.
- In 19 entfernt, nicht schreiben: `propTypes` und `defaultProps` an Funktionskomponenten,
  `ReactDOM.render` und `hydrate` (`createRoot`/`hydrateRoot` verwenden), String-Refs, Legacy Context.
- `useEffectEvent` gibt es ab React 19.2; davor den neuesten Wert in einem Ref halten.

## CR-react-structure
<!-- source: 73e7069460bc028e -->
Server Components und Tests
summary: Server Components nur mit unterstützendem Framework, Grenze mit "use client", Testing Library nach Rolle

- Server Components, `"use server"` und `"use client"` brauchen ein Framework oder einen Bundler, der sie
  unterstützt (Next.js App Router; die Unterstützung in React Router ist noch experimentell). In einer
  schlichten Vite-Single-Page-App gibt es sie nicht; die Direktiven dort nicht hinzufügen.
- Mit Server Components ist eine Komponente standardmäßig eine Server Component: kein State, keine Effekte,
  keine Browser-APIs. `"use client"` auf das kleinste Blatt setzen, das Interaktivität braucht; Props über
  die Grenze müssen serialisierbar sein.
- Mit `@testing-library/react` und `user-event` testen: Elemente so finden, wie ein Nutzer es täte, nach
  Rolle, Label oder Text, nicht nach Klassenname oder Interna; `findBy…` den festen Wartezeiten vorziehen.
- Tests mit dem Runner ausführen, den das Projekt eingerichtet hat (Vitest oder Jest), und das Netzwerk an
  seiner Grenze mocken (`msw`), nicht die eigenen Module der Komponente.

## rust
<!-- source: c90331cc554e9e6c -->
Coding-Regeln — Rust
summary: Fehlerbehandlung, Zahlen, Ownership und unsafe, Async, Edition und Toolchain, Tests

Regeln für Rust-Projekte, die mit Cargo gebaut werden. Gruppen-IDs (`CR-rust-<name>`) sind stabil und werden
nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-rust-basics
<!-- source: 1cf141b065699913 -->
Fehlerbehandlung, Zahlen, Ownership, unsafe
summary: kein unwrap/expect in Bibliotheken, geprüfte Umwandlungen und Überläufe, kein unnötiges clone, SAFETY-Kommentare

- Bibliothekscode löst bei einem behebbaren Zustand nie einen `panic` aus: kein `unwrap()`/`expect()`, keine
  Indizierung, die bei externer Eingabe außerhalb der Grenzen liegen kann, kein `panic!` für falsche
  Argumente — `Result` zurückgeben und den Aufrufer entscheiden lassen. `unwrap()`/`expect()` sind in
  Tests, in Beispielen und in `main` bei Startfehlern erlaubt; `expect("...")` nennt dann die verletzte
  Annahme, nicht das Symptom.
- Fehler als typisierte Werte definieren: in Bibliotheken ein Fehler-`enum` (mit `thiserror`, wenn das
  Projekt es hat), `anyhow` oder `Box<dyn Error>` nur in der obersten Schicht des Binaries. Jeder Fehler
  nennt, was mit welchem Wert gescheitert ist; mit `?` weiterreichen und Kontext hinzufügen, statt die
  Ursache zu verwerfen.
- Kein `.clone()` hinzufügen, um den Borrow Checker zum Schweigen zu bringen. Zuerst Borgen versuchen
  (`&T`, `&mut T`), eine kürzere Lifetime, den Code umstrukturieren oder `Rc`/`Arc`, wo geteilter Besitz
  real ist; nur klonen, wenn ein eigener, besessener Wert gemeint ist.
- In Parametern `&str`, `&[T]` und `&Path` statt `&String`, `&Vec<T>`, `&PathBuf` nehmen.
- Jeder `unsafe`-Block trägt einen `// SAFETY:`-Kommentar, der die Invariante nennt, die ihn korrekt macht,
  und umschließt so wenig Code wie möglich; jede `unsafe fn` dokumentiert ihren Vertrag unter `# Safety`.
  Nicht zu `unsafe` greifen, um einen Compilerfehler zu umgehen.
- Ein `Result` oder einen `#[must_use]`-Wert nie ohne genannten Grund mit `let _ =` ignorieren.
- Warnungen nicht pauschal unterdrücken (`#![allow(warnings)]`); ein `#[allow(clippy::...)]` nennt die
  Lint-Regel und den Grund.
- Ein verengendes oder vorzeichenwechselndes `as` schneidet still ab oder bricht still um: `TryFrom`/
  `try_into()` verwenden und den Fehler behandeln, zum Erweitern `From`/`into()`; `as` nur bei belegtem
  Wertebereich, mit Kommentar. Die passende Clippy-Lint-Regel (`cast_possible_truncation`) steht in
  `pedantic`, `-D warnings` fängt es also nicht.
- Arithmetik auf Werten von außen (Eingaben, Dateien, Netzwerk, Größen, Offsets) behandelt Überläufe
  ausdrücklich: `checked_*` mit einem Fehler, oder `saturating_*`/`wrapping_*`, wo das gewollt ist;
  Release-Builds brechen still um, solange das Profil nicht `overflow-checks = true` setzt.

## CR-rust-async
<!-- source: f5fe52948026accd -->
Async-Code
summary: kein Blockieren in Tasks, Runtime des Projekts, abbruchsicheres select!, begrenzte Channels, async fn in Traits

- In async-Code nie einen Task blockieren: kein `std::fs`/`std::net`, kein blockierender HTTP-Client, kein
  `std::thread::sleep` und keine lange CPU-Arbeit in einer `async fn`; die async-Variante verwenden
  (`tokio::fs`, `tokio::time::sleep`) oder den Blocking-Pool (`spawn_blocking`). Kein Standard-Lint fängt das.
- Die Runtime und ihre `features` sind eine Entscheidung des Projekts: aus `Cargo.toml` lesen (`tokio`,
  `async-std`, `smol` …), für diese Runtime schreiben, keine zweite hinzufügen, kein neues Feature ungefragt
  aktivieren.
- `select!` in einer Schleife verwirft in jedem Durchlauf die Futures der Zweige, die nicht gewonnen haben:
  dort nur Futures verwenden, die als abbruchsicher dokumentiert sind, oder das Future einmal vor der
  Schleife anlegen, pinnen und per `&mut` pollen; sonst gehen halb gelesene Daten verloren.
- Channels zwischen Tasks sind begrenzt (`tokio::sync::mpsc::channel(n)`, nicht `mpsc::channel()` aus std),
  damit ein langsamer Verbraucher den Erzeuger bremst; unbegrenzt nur, wo der Erzeuger von sich aus
  begrenzt ist, mit einem Kommentar, warum.
- Ab `rust-version` 1.75 `async fn` direkt im Trait schreiben statt über `async_trait`, außer der Trait wird
  als `dyn Trait` verwendet; in einem öffentlichen Trait (dort warnt der rustc-Lint `async_fn_in_trait`) oder
  wo Aufrufer ein `Send`-Future brauchen, `fn name(&self) -> impl Future<Output = T> + Send` deklarieren.
  `async_trait` behalten, wo das Projekt es für `dyn` braucht. Unter 1.75 gilt dieser Punkt nicht
  (`R-code-version`).

## CR-rust-edition-toolchain
<!-- source: e6f9376b00cf39ce -->
Edition, Formatierung, Lint
summary: Edition und rust-version aus Cargo.toml, Lints des Projekts, zur MSRV passende Abhängigkeiten, fmt, clippy

- Die Edition (`edition = "2021"` oder `"2024"`) und die Mindestversion von Rust (`rust-version`) aus
  `Cargo.toml` lesen und Code schreiben, der unter ihnen kompiliert: Die Edition 2024 braucht Rust 1.85 oder
  neuer und ändert unter anderem die `unsafe`-Regeln für `extern`-Blöcke und den Geltungsbereich von
  Temporaries; keine Syntax und keine Bibliotheksbestandteile verwenden, die neuer sind als `rust-version`
  (`R-code-version`). Die Edition nicht ungefragt ändern.
- Mit `cargo fmt` (rustfmt) formatieren und mit `cargo clippy --all-targets -- -D warnings` linten — die
  übliche Wahl des Templates; ausführen, was das Projekt konfiguriert hat (siehe `R-code-tools`), und nichts
  ungefragt installieren.
- `Cargo.lock` für Binaries und, nach dem aktuellen Rat von Cargo, auch für Bibliotheken committen;
  Abhängigkeiten gering halten und die Standardbibliothek bevorzugen, wo sie genügt. Nur die Crate-Features
  aktivieren, die verwendet werden.
- Der Lint-Konfiguration des Projekts folgen (`[lints]`/`[workspace.lints]` in `Cargo.toml`, `clippy.toml`,
  `#![deny(...)]` auf Crate-Ebene); sie nie ungefragt lockern oder erweitern (`R-code-checks-intact`). Eine
  neue Abhängigkeit kommt in einer Version, deren eigene `rust-version` zu der des Projekts passt:
  `resolver = "3"` (Standard ab Edition 2024) wählt solche Versionen; sonst selbst prüfen, und die
  `rust-version` des Projekts nie anheben, um eine Abhängigkeit passend zu machen.

## CR-rust-tests
<!-- source: 6f119387be6a0088 -->
cargo test
summary: standardmäßig cargo test, Unit-Tests neben dem Code, Integrationstests in tests/, Doc-Tests

- `cargo test` ist der übliche Runner des Templates; den verwenden, den das Projekt eingerichtet hat (zum
  Beispiel `cargo nextest` — siehe `R-code-tools`).
- Unit-Tests in ein `#[cfg(test)] mod tests` neben den Code legen, Integrationstests in `tests/`, und
  Beispiele in Doc-Kommentaren als Doc-Tests kompilierbar halten.
- Tests nach dem erwarteten Verhalten benennen. Nie Zufall ohne festen Seed verwenden und nie mit
  `thread::sleep` warten; stattdessen auf die tatsächliche Bedingung warten.

## sql
<!-- source: ac687b8d124e59c3 -->
Coding-Regeln — SQL
summary: Abfragesicherheit, Transaktionen, Indizes, Benennung, Migrationen, MySQL/MariaDB-Fallstricke

Regeln für Schemaänderungen und Datenbankzugriff aus Anwendungscode. Gruppen-IDs (`CR-sql-<name>`) sind
stabil und werden nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird
in diesem Kopf als `retired:` aufgeführt.

## CR-sql-basics
<!-- source: ec2bffeb0b8564d9 -->
Abfragesicherheit und Schemadisziplin
summary: parametrisierte Abfragen, Transaktionen ohne Netzwerkaufrufe, UTC, Indizes, keine versteckte Logik, Locking

- Ausschließlich parametrisierte Abfragen verwenden — nie eine Abfrage bauen, indem Werte in den SQL-String
  konkateniert werden, in jeder Sprache und mit jedem Treiber.
- Im Anwendungscode nie `SELECT *`; Spalten ausdrücklich benennen, damit eine Schemaänderung sichtbar
  bricht, statt unbemerkt zu verändern, was eine Abfrage zurückgibt.
- Mehrschrittige Schreibvorgänge in einer Transaktion bündeln; Teilfehler nicht nachträglich von Hand
  abgleichen.
- Keinen Netzwerkaufruf innerhalb einer Transaktion machen, die Zeilen-Locks hält: Die Locks dauern so lange wie die
  langsamste entfernte Antwort. Externe Werte vor dem Öffnen der Transaktion auflösen (nach den Berechtigungsprüfungen),
  die Zahl der Abrufe je Request begrenzen und sie parallel ausführen; Helfer, die in der Transaktion aufgerufen werden,
  bekommen nur aufgelöste Werte. Eine wiederholte Transaktion verschlimmert es, da der Callback und jeder Aufruf darin
  erneut läuft. Im Review fragen: wo beginnt und endet die Transaktion, wie viele Aufrufe nach außen, wie lange höchstens.
- Zeitstempel in UTC speichern; erst in der Darstellungsschicht in eine Zeitzone umrechnen (auf MySQL/MariaDB `CONVERT_TZ`
  beachten, siehe `CR-sql-mariadb`).
- Jede Fremdschlüsselspalte mit einem Index versehen — ohne Index werden Joins und kaskadierende Löschungen
  mit wachsender Tabelle langsamer.
- Anwendungslogik aus Stored Procedures und Triggern heraushalten; Logik, die im Anwendungscode nicht
  sichtbar ist, lässt sich nicht reviewen.
- Eine Änderung des Spaltentyps bei einer großen Tabelle auf Lock-Verhalten und erwartete Laufzeit prüfen,
  bevor sie live ausgeführt wird.

## CR-sql-naming
<!-- source: eb7842a7f235e9c5 -->
Benennung von Bezeichnern
summary: snake_case, Tabellen im Plural, Spalten im Singular

- Tabellen und Spalten in `snake_case` benennen.
- Für Tabellennamen den Plural verwenden, für Spaltennamen den Singular.

## CR-sql-migrations
<!-- source: 59325cc8c809f3a1 -->
Migrationsdisziplin
summary: versionierte Benennung, idempotent, umkehrbar, ein Werkzeug

- Migrationen mit einer Version (laufende Nummer oder Zeitstempel) plus Beschreibung benennen; eine Datei
  pro Änderung.
- Migrationen idempotent schreiben (`IF NOT EXISTS` oder eine Existenzprüfung) — ein erneuter Lauf über
  einen bereits migrierten Stand darf nicht fehlschlagen.
- Zu jeder Migration eine Down-Migration mitliefern, wo das Migrationswerkzeug das unterstützt.
- Eine Migration, die irgendwo außerhalb der eigenen Entwicklungsdatenbank gelaufen ist, wird nie bearbeitet; eine
  Korrektur ist eine neue Migration.
- Ein Migrationswerkzeug konsequent verwenden (z. B. Flyway, Prisma Migrate, Alembic); nicht mischen.

## CR-sql-mariadb
<!-- source: f4c116a7100af904 -->
Fallstricke bei MySQL und MariaDB (InnoDB)
summary: Gap-Locks bei Bereichsschreibzugriffen, Fehler 1020 unter Snapshot-Isolation, `LOCK IN SHARE MODE` statt `FOR SHARE`, `ALTER`- und ENUM-Änderungen an versionierten Tabellen, `CONVERT_TZ` ohne Zonentabellen, Cascade plus `SET NULL` auf einer Zeile einer versionierten Tabelle, ein Dump mit Historie, geladen in 11.5 oder neuer

- InnoDB (Standard-Isolationsstufe `REPEATABLE READ`): Ein `UPDATE` oder `DELETE` über einen Bereich auf einer Tabelle,
  in die andere einfügen, nimmt Gap-Locks und kann mit einem gleichzeitigen `INSERT` in einen Deadlock laufen. Die Ids
  zuerst ohne Lock lesen, dann mit `WHERE id IN (…)` ändern. Es zeigt sich nur bei vielen Zeilen und mehreren
  gleichzeitigen Schreibenden, ein kleiner Test findet es also nicht.
- MariaDB 11.6.2 und neuer (`innodb_snapshot_isolation` ist standardmäßig an): Fehler 1020 („record has changed since
  last read“) bricht einen sperrenden Lesezugriff und ein `UPDATE`/`DELETE` einer Zeile ab, die nach dem Snapshot der
  Transaktion geändert wurde. Er bricht auch die Fremdschlüsselprüfung eines `INSERT` ab, sobald die Transaktion etwas
  ohne Lock gelesen hat und eine andere Transaktion die Elternzeile seither geändert hat, in einer beliebigen Spalte.
  1020 rollt die ganze Transaktion zurück: nur die ganze Transaktion wiederholen, mit wachsenden, zufälligen Wartezeiten,
  dann mit einem klaren Fehler aufgeben; Wirkungen außerhalb der Datenbank werden nicht zurückgerollt. Die Elternzeile
  vor dem ersten Lesen ohne Lock zu sperren (`FOR UPDATE`) vermeidet den Fremdschlüssel-Fall. Absicherung: jede
  Transaktion durch einen Retry-Helfer laufen lassen oder mit einem Markerkommentar versehen, der sagt, warum sie keinen
  braucht, und einen schnellen Unit-Test Transaktionen mit keinem von beiden finden lassen.
- MariaDB: Ein gemeinsamer Lesezugriffs-Lock heißt `LOCK IN SHARE MODE`; die MySQL-8-Form `FOR SHARE` ist dort ein
  Syntaxfehler. Das `forShare()` eines Query-Builders (etwa Kysely) erzeugt die MySQL-Form, und der Fehler zeigt sich
  erst zur Laufzeit gegen eine echte Datenbank: stattdessen die Lock-Klausel roh ans Ende der Abfrage hängen (Kysely:
  ``.modifyEnd(sql`lock in share mode`)``); MySQL 8 akzeptiert diese Form ebenfalls. `FOR UPDATE` ist in beiden gleich.
- MariaDB, systemversionierte Tabelle: Ein `ALTER TABLE`, das ihre Spalten ändert, wird standardmäßig abgelehnt.
  `system_versioning_alter_history = KEEP` für die Sitzung nur um das `ALTER` herum setzen, auf derselben Verbindung
  aus dem Pool, und in einem `finally` zurücksetzen; eine Migration beim Anwendungsstart bricht sonst jeden Start ab.
  `KEEP` lässt die Historienzeilen, wie sie sind, eine Änderung, die alten Werten widerspricht, schlägt also weiter
  fehl (der `ENUM`-Fall unten).
- MariaDB, systemversionierte Tabelle: Einen Wert aus einem `ENUM` zu entfernen schlägt bei Historienzeilen fehl,
  auch bei eben ersetzten. Den Wert im Typ lassen, die aktuellen Zeilen umziehen, den alten Wert in der Anwendung
  ablehnen und den Default mit `ALTER COLUMN … SET DEFAULT` ändern. Die Migration gegen eine Datenbank testen, die
  solche Historienzeilen hat.
- MySQL/MariaDB: `CONVERT_TZ` mit Zonennamen liefert ohne jeden Fehler `NULL`, wenn die Zeitzonentabellen nicht geladen
  sind (üblich bei verwalteten oder Container-Datenbanken). Den Offset als Zahl übergeben oder die Umrechnung im
  Anwendungscode machen.
- MariaDB, systemversionierte Tabelle: Das Löschen einer Elternzeile, deren Kindzeilen per Cascade mitgelöscht werden,
  kann, wenn das Kind zusätzlich einen Selbstbezug mit `ON DELETE SET NULL` hat, dieselbe Historienzeile doppelt
  schreiben und mit einem Duplicate-Key-Fehler scheitern (gemeldet; die betroffenen Versionen sind nicht bekannt, also
  auf der eingesetzten testen). Vermeiden: in einer Transaktion zuerst eine Anweisung, die die Kindzeilen entfernt, dann
  eine zweite, die die Elternzeile entfernt. Ein Test baut eine Kette aus mindestens zwei verknüpften Zeilen, denn eine
  einzelne Zeile löst es nicht aus.
- MariaDB, systemversionierte Tabelle: Ein Dump mit Historie aus MariaDB unter 11.5, geladen in 11.5 oder neuer
  (breiterer `TIMESTAMP`-Bereich), kann die Endmarke der aktuellen Zeilen zerstören: Jede Zeile landet in der Historie,
  und Abfragen liefern nichts, ohne einen Fehler (gemeldet 10.11 bis 13.0; hier nicht geprüft). Die Zielversion vor dem
  Laden prüfen und danach, dass jede versionierte Tabelle mit Historie aktuelle Zeilen hat.

## tailwind
<!-- source: 64187d320bfffffa -->
Coding-Regeln — Tailwind
summary: Utility-first-Styling, Design Tokens, Dark Mode, Sortierung der Klassen

Regeln für Tailwind CSS, meist innerhalb eines Frontend-Frameworks eingesetzt. Gruppen-IDs
(`CR-tailwind-<name>`) sind stabil und werden nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt,
bekommt eine neue ID und wird in diesem Kopf als `retired:` aufgeführt.

## CR-tailwind-basics
<!-- source: 71bf25ae302027e0 -->
Bewährte Tailwind-Standards
summary: Utilities im Markup, Tokens, Theme, Dark Mode, Extraktion, Tooling, Fallstricke

- Utility-Klassen direkt im Markup schreiben; keine separaten CSS-Dateien ohne konkreten Grund.
- Design Tokens (die Skala für Abstände, Farben und Radien aus der Konfiguration) statt beliebiger Werte
  verwenden — `p-[13px]` nur als dokumentierte Ausnahme.
- Theme-Änderungen (Farben, Schriften, Breakpoints) zentral in der Tailwind-Konfiguration halten, nicht über
  Dateien verstreut.
- Dark Mode über die konfigurierten Tokens/Varianten abbilden, nie über parallele hartkodierte Farbwerte.
- Eine wiederholte Klassenkombination in eine Komponente/ein Partial auslagern; nie als Textschnipsel
  herumkopieren.
- Lint-/Format-Tooling ist der Standard des Stacks und gehört ins Projekt: `prettier-plugin-tailwindcss` für
  die automatische Sortierung der Klassen (Layout, Box-Modell, Typografie, Farbe, Zustand), vom Formatter
  erzwungen statt von Hand sortiert. Ausführen, was installiert ist, nichts ungefragt installieren.
- Fallstricke:
  - `@apply` nur in Ausnahmen verwenden (z. B. Basisstile einer Drittanbieter-Komponente), nie als
    Standardweg zum Stylen.
  - Die Quellenerkennung korrekt halten — v3: die `content`-Pfade in der Konfiguration; v4 und neuer:
    automatisch, mit `@source` für Ergänzungen. Eine falsche oder fehlende Quelle lässt entweder tatsächlich
    genutzte Klassen wegfallen oder lässt ungenutzte Utility-Klassen im Build.

## typescript
<!-- source: c1dd0390eb1f8881 -->
Coding-Regeln — TypeScript
summary: Strict Mode, kein any, typisierte Fehler, Modulaufbau, Tooling

Regeln für TypeScript-Projekte im Strict Mode. Gruppen-IDs (`CR-typescript-<name>`) sind stabil und werden
nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-typescript-basics
<!-- source: 995bd336a8753935 -->
Strict Mode, Narrowing, typisierte Fehler
summary: strict, kein any, Rückgabetypen, as/!, Fehlerbehandlung, Lint

- `strict: true` in `tsconfig.json` aktivieren; nur mit einem Kommentar lockern, der den Grund nennt.
- Nie `any` verwenden — unbekannte Werte als `unknown` typisieren und vor der Verwendung eingrenzen.
- Die Grenze ziehen, wo Strenge nicht mehr hilft: Ein Typ, der tiefer verschachtelt ist als der Code, den er
  beschreibt (stark verschachtelte Generics, verkettete Conditional Types, überdehnte Mapped Types), ist
  schlechter als ein einfacherer. Auf `unknown` mit einer Prüfung an der Grenze zurückfallen oder auf ein
  schmales `interface` nur für die benutzten Felder, mit einem Kommentar, der den Grund nennt — die Ausnahme
  dient der Lesbarkeit, nicht der Bequemlichkeit, und `any` bleibt auch hier ausgeschlossen.
- Exportierten Funktionen einen expliziten Rückgabetyp geben, statt sich auf Inferenz zu verlassen.
- `as Type` nur verwenden, wenn Narrowing die Aufgabe nicht erfüllen kann, und den Grund in einem Kommentar
  nennen.
- Nie die Non-null-Assertion (`!`) verwenden — sie unterdrückt eine echte Nullability-Prüfung.
- Fehler als typisierte Error-Objekte auslösen, nie einen beliebigen Wert mit `throw` werfen; was auch immer
  geworfen, geloggt oder erneut geworfen wird, dessen Meldung nennt, was woran gescheitert ist — wer
  aufruft, muss die Ursache finden, ohne den Quellcode zu öffnen.
- Lint und Typecheck (`tsc --noEmit`) sind der Standard des Stacks und gehören ins Projekt; ausführen, was
  installiert ist, nichts ungefragt installieren.

## CR-typescript-conventions
<!-- source: 8834a2e54c129055 -->
interface, type, Generics
summary: interface für Strukturen, type für Unions, keine Enums, Generics ab der zweiten Verwendung

- `interface` für Objektstrukturen/Verträge verwenden, `type` für Unions, Intersections und abgeleitete
  Typen.
- Enums vermeiden — stattdessen `as const`-Objekte oder Union-Literaltypen verwenden.
- Ein Generic erst einführen, wenn es eine zweite konkrete Verwendung gibt; für die erste genügt ein
  konkreter Typ.

## CR-typescript-module-structure
<!-- source: 71bea2bc6f737512 -->
Zentrale Typen, explizite Exports
summary: gemeinsame Typen an einem Ort, öffentliche Exports über einen Index

- Gemeinsame Typen/Schemas an einer zentralen Stelle definieren und von dort importieren, statt sie pro
  Modul neu zu deklarieren.
- Die öffentliche API eines Moduls über einen expliziten Index bereitstellen, nicht über tiefe Importpfade
  in ein anderes Modul.

## CR-typescript-toolchain
<!-- source: 05cf1f3a8aa1903a -->
Lint- und Format-Tooling
summary: standardmäßig ESLint mit `@typescript-eslint` plus Prettier, oder was das Projekt eingerichtet hat

- ESLint mit `@typescript-eslint` und Prettier für die Formatierung sind die übliche Wahl des Templates;
  maßgeblich ist, was das Projekt tatsächlich installiert und konfiguriert hat (siehe `R-code-tools`).

## vue
<!-- source: 82101ec282385d0b -->
Coding-Regeln — Vue
summary: Composition API, typisierte Props, SFC-Reihenfolge, gemeinsamer Zustand, Tooling

requires: typescript

Regeln für Vue-3-Komponenten mit der Composition API. Gruppen-IDs (`CR-vue-<name>`) sind stabil und werden
nie neu vergeben; eine Gruppe, deren Zweck nicht mehr gilt, bekommt eine neue ID und wird in diesem Kopf als
`retired:` aufgeführt.

## CR-vue-basics
<!-- source: cea36fff796e4b43 -->
Composition API, typisierte Props, sichere Formulare
summary: script setup, typisierte Props/Emits, Konventionen, Fehlerbehandlung, Fallstricke

- In jeder Komponente `<script setup lang="ts">` verwenden; im neuen Code keine Options API.
- `defineProps<...>()` und `defineEmits<...>()` typisieren — keine losen Objekt-Props.
- Keine Geschäftslogik im `<template>` — Berechnungen in `computed` oder eine Methode verlagern.
- `ref` für primitive/atomare Werte wählen, `reactive` nur für den zusammenhängenden Zustand eines Objekts.
- Composables mit einem Namen `useX` und einem expliziten Rückgabetyp versehen, wenn er nicht trivial
  inferiert wird.
- Einen Watcher/Effect, der eine Ressource bindet (Timer, Listener), aufräumen, sobald er nicht mehr
  gebraucht wird.
- Fehler bei Aufrufen in Komponenten und Composables bewusst abfangen: dort sichtbar machen, wo das Template
  sie anzeigen kann, oder erneut werfen — nie stillschweigend verschlucken; die Meldung nennt, was woran
  gescheitert ist. `onErrorCaptured` verwenden, um den Fehler einer Kindkomponente gezielt zu behandeln,
  nicht als globales Auffangbecken.
- Lint ist der Standard des Stacks und gehört ins Projekt; ausführen, was installiert ist, nichts
  ungefragt installieren.
- Fallstricke:
  - Nie `v-if` und `v-for` am selben Element kombinieren.
  - Eine Prop nie direkt verändern — eine Änderung dem Parent über ein Event melden.
  - **Sicherheit:** Ein Formular mit `@submit.prevent` braucht zusätzlich `method="post"` am
    `<form>`-Element. Der Handler existiert erst, wenn die Hydration abgeschlossen ist; ein Absenden vor
    diesem Zeitpunkt (ein Passwortmanager, der Enter drückt, eine langsame Verbindung, ein blockiertes
    JS-Bundle) löst das native Absenden des Browsers aus. Ohne `method` ist das ein GET auf die aktuelle
    URL — ein Formular mit Zugangsdaten legt die Werte in die Adressleiste, den Browserverlauf und das
    Serverlog. Gilt für jede serverseitig gerenderte App, nicht nur für Auth-Formulare (siehe
    GHSA-gj2h-2fpw-fhv9, derselbe Fehler in `@nuxt/ui` vor 4.8.1).

## CR-vue-sfc-order
<!-- source: ef8ad68cef09f408 -->
Feste Reihenfolge der SFC-Blöcke
summary: template, script setup, style

- SFC-Blöcke in der Reihenfolge `<template>`, `<script setup>`, `<style>` anordnen.

## CR-vue-state-store
<!-- source: aae2a239ebd6cd85 -->
Store-Modul für gemeinsamen Zustand
summary: Pinia-Store statt provide/inject

- Zustand, der in der ganzen App geteilt wird, in einem eigenen Store-Modul (Pinia) halten, nicht in
  `provide`/`inject`.

## CR-vue-toolchain
<!-- source: 01c4f76f6cb4b091 -->
Lint- und Format-Tooling
summary: standardmäßig ESLint mit eslint-plugin-vue plus Prettier, oder was das Projekt eingerichtet hat

- ESLint mit `eslint-plugin-vue` und Prettier für die Formatierung sind die übliche Wahl des Templates;
  maßgeblich ist, was das Projekt tatsächlich installiert und konfiguriert hat (siehe `R-code-tools`).

## _intro
<!-- source: 2ca805618d3642f7 -->
Ein Projekt schaltet einen Satz in `docs/project/coding_rules.md` ein; Gruppen-IDs `CR-<set>-<name>` sind stabil.
