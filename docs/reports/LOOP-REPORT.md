# 🔄 LOOP-REPORT — TEAM LOOP / RED Loop OS

> Auftrag: TEAM-LOOP-OS.md (Orchestrierungs-Zentrale). Branch `claude/red-loop-os-endfxg`.
> Revier laut Auftrag war `src/loop/` + `src/apps/loop-os/` — in DIESEM Repo gilt die
> OS-Struktur (CLAUDE.md Regel 10): umgesetzt als **`app/src/apps/ai/loop/`** (ai-Domäne),
> Tab `loop` (AI Council → Autonomie → 🔄 Loop OS). Report liegt in `docs/reports/`
> (keine neuen Root-Dokus, Regel 10).

## ⚠️ WICHTIGER HINWEIS (aus dem Auftrag, bindend)

Dies ist ein Orchestrierungs-Layer für die App — er steuert Agenten **INNERHALB von
BABAT RED**. Er ersetzt nicht Claude Code als Entwicklungswerkzeug und bekommt **KEINE
unbeaufsichtigte Autonomie über das Repo oder echte Nutzerdaten**. Start immer
beobachtend (watch), Ausbau nur mit bewährter Zuverlässigkeit.

## Komponenten-Status (alle 6 aus dem Diagramm)

| # | Komponente | Status | Umsetzung |
|---|------------|--------|-----------|
| 1 | **Loop-Engine** | ✅ | `services/LoopEngineService.ts` — Plan → Handeln → Validieren → Human Gate → nächster Schritt. Harte Stopps: max. Zyklen (10, einstellbar), max. Laufzeit (15 Min), Kosten-Budget/Lauf ($0.50), Stopp nach 3 Fehlern in Folge, Queue leer = sauber fertig (erfindet NIE Aufgaben). Jeder Zyklus im Trace (Cap 200). |
| 2 | **Model Router** | ✅ | `services/LoopRouterService.ts` — regelbasiert: privat/leicht → lokal (Ollama), schwer → Cloud; manuell übersteuerbar. Lokal nicht erreichbar → sichtbarer ☁️-Fallback. Monats-Budget (RED-Ops-Tier) erschöpft → STOPP statt heimlich zahlen. **Private Aufgaben gehen NIE in die Cloud** (härter als der Fallback). Kein neuer KI-Pfad: nur eine db-Sicht mit umgeschaltetem Provider — der Aufruf läuft weiter über den EINEN Choke-Point `kiChat` (Retry + Ops-Trace gratis). |
| 3 | **Agent Registry** | ✅ | `services/LoopAgentsService.ts` — KEINE neue Registry: nutzt die bestehenden Agenten (`data/agents.ts` + Nutzer-Anpassungen). Neu ist nur die Berechtigungs-Matrix (lesen/zusammenfassen/planen/notiz): VAULT prüft nur, FORGE baut hier nicht, MINT bucht nie. Agent ohne Notiz-Recht kann kein Ergebnis persistieren. |
| 4 | **Memory** | ✅ | Kurzzeit = Lauf-Kontext im Prompt (bisherige Ergebnisse); Langzeit = bestehender `MemoryService` (`baueKontext` fließt über `baueSystemPrompt` in jeden Aufruf, `addFakt` nach Übernahme — nur Metadaten). Wissensquelle: BM25-Suche über `redOs.notizen` (Tagebuch/Tresor/Intima liegen dort NICHT). **Annahme dokumentiert:** die im Auftrag genannte „VEGA Knowledge Base (docs/knowledge-base/INDEX.json)" existiert in diesem Repo nicht (stammt aus RED Max) — angebunden ist stattdessen das echte Notiz-Wissen. |
| 5 | **Validators** | ✅ | Deterministisch VOR jeder Übernahme: leer-Check, Plausibilität (< 20 Zeichen), Duplikat-Erkennung („Schritt brachte nichts Neues"), und IMMER der bestehende **Privat-Leak-Wächter** (RED Trust `verifiziere`). Übernahme läuft komplett durch `mitVerifizierung` (Verify-Gate + Ledger). Fehlschlag → zurück in die Schleife, nach 3× → ⛔. |
| 6 | **Human Gate** | ✅ | Gate-Postfach mit Ja/Nein. Kritisches (löschen/geld/merge/schema/auth/secrets — `KRITISCH_MUSTER`) hält IMMER: kritische Schritte VOR der Ausführung, kritische Ziele bei der Übernahme. Trust-Stufen = bestehendes `berechneTier` (watch→queue→auto) je Aufgabentyp (`loop:<typ>`); neue Typen starten bei watch, nur `auto` übernimmt selbstständig, Ablehnung senkt die Quote (Tier fällt). |

**UI** (`RedLoopOs.tsx` + `components/LoopPanels.tsx`): Aufgabe eingeben → Live-Zyklen,
Queue-Ansicht, Live-Trace (Phase/Agent/Modell/Kosten), Human-Gate-Postfach,
🛑 **Not-Aus** (hält ALLE Loops sofort an, blockiert Neustarts, sichtbares Banner),
Governance-Panel (Trust-Stufen je Typ, Kosten heute/Monat aus RED Ops, Erfolgsquote,
Stopp-Regeln einstellbar). Mobile-first geprüft (390 px).

## Getestete Beispiel-Aufgabe (Block 6)

„**Fasse meine Woche zusammen**" im watch-Modus, gegen gemockte Ollama-KI:
Plan (2 Schritte) → 2× Handeln+Validieren → Ergebnis wartet am Human Gate →
Freigabe → Notiz „Loop: Fasse meine Woche zusammen" (durch das Verify-Gate) +
Trust-Ledger `loop:zusammenfassen` (1/1 ok, Tier watch) + Memory-Fakt.
Loop stoppt sauber, Trace vollständig (plan/handeln/validieren/gate).

## Sicherheits-Checks bestätigt (E2E `tools/e2e/test-loop.mjs`, 24/24 grün)

- ✅ Kein Loop ohne Stopp-Bedingung: max. Zyklen auf 1 gestellt → „Max. Iterationen erreicht (1)".
- ✅ Human Gate vor Kritischem: Plan-Schritt „Alte Notizen löschen" hält VOR der Ausführung; Nein → gestoppt, nichts ausgeführt.
- ✅ Privat-Leak-Wächter blockiert IMMER: Antwort mit `passwort:`/`api_key` → 3× abgelehnt → ⛔; Inhalt landet NIE in einer Notiz.
- ✅ Neue Aufgaben starten bei watch (Gate-Grund nennt die Stufe).
- ✅ Alles geloggt: Trace enthält Phase, Agent, Modell (💻/☁️), Kosten je Lauf.
- ✅ Not-Aus: hält an, blockiert neue Starts, lässt sich lösen.
- ✅ Nichts hart gelöscht, keine Secrets berührt, kein bestehendes Modul verändert (rein additiv; 6-Punkt-Verdrahtung + `sw.js` v150).

Zusätzlich: `tsc -b` ✅ · `oxlint` 0 Funde im Modul ✅ · `vite build` ✅ ·
Smoke-Suite 38 Tabs + 4 Flows ✅ (inkl. neuem Tab `council/loop`).

## 🧪 Testpunkte für dich (am Handy)

1. AI Council → Autonomie → 🔄 **Loop OS** öffnen (nach Deploy: Seite hart neu laden!).
2. Aufgabe „Fasse meine Woche zusammen" starten (lokale KI/Ollama oder Cloud-Key nötig) — Zyklen im Live-Trace ansehen.
3. Im ✋ Gate-Postfach den Vorschlag ansehen → „Ja, freigeben" → Notiz erscheint in Brain → Wissen (Inbox).
4. 🛑 NOT-AUS drücken → Banner erscheint, nichts startet mehr → wieder lösen.
5. Governance: Kosten/Trust-Stufen prüfen; Max. Zyklen testweise auf 1 stellen und eine Aufgabe starten → sauberer Stopp.

## Welle 2 (gleiche Session, nach dem ersten Push)

- 📋 **Werkzeug „Aufgaben"**: `ziehAktionen()` zieht deterministisch Aktions-Zeilen
  („- …", „1. …", „TODO: …", Kappe 8) aus einem FERTIGEN Lauf-Ergebnis;
  `uebernehmeAktionen()` schreibt sie als To-Dos (bestehendes `neuesTodo`/RED Fokus) —
  jede Zeile durch den Verifier (Leak-Wächter), Berechtigung `aufgabe` nötig,
  **EINE** Ledger-Buchung für die ganze Übernahme (8 Zeilen dürfen die Trust-Stufe
  nicht aufblähen), nur 1× je Lauf (`aktionenUebernommen`).
- ▶ **Queue-Abarbeitung**: „Alle offenen starten" — sequenziell (ein Loop zur Zeit),
  Gate-Halte bleiben stehen, Not-Aus bricht die Kette ab.
- 🧩 **5 Loop-Vorlagen** (`data/loopVorlagen.ts`, Muster RedMax): harmlose 1-Klick-Ziele,
  füllen nur das Feld — gestartet wird sichtbar vom Nutzer.
- 🧪 **Vitest-Unit-Tests** (`services/__tests__/LoopEngine.test.ts`, 18 Tests):
  Plan-Parsing, Kritisch-Erkennung, Validator (inkl. Leak+Duplikat), Aktions-Extraktion,
  Router-Heuristik, Berechtigungen, Stopp-Defaults. Suite gesamt 92/92 grün.
- E2E erweitert auf **30 Checks** (Aktions-Übernahme, Alle-starten); Smoke 38 Tabs grün; sw.js v151.

## Welle 3 (gleiche Session)

- ⏰ **Werkzeug „Erinnerungen"**: `ziehTermine()` zieht Aktions-Zeilen MIT
  `@YYYY-MM-DD`-Marker (dasselbe OS-Muster wie Future Memory) aus fertigen Läufen;
  `uebernehmeErinnerungen()` legt sie als einmalige Erinnerungen 09:00 an
  (bestehendes `addErinnerung`/Projects). Gleiche Governance wie beim
  Aufgaben-Werkzeug: Verifier je Zeile, Berechtigung `erinnerung`, EINE
  Ledger-Buchung, 1× je Lauf. **Saubere Trennung:** @Datum-Zeilen sind Termine
  und tauchen NICHT zusätzlich als To-Dos auf (`ziehAktionen` überspringt sie).
- 🔁 **Conductor-Anbindung**: `LoopWiederkehrend` (`loop.wiederkehrend`, Cap 12,
  UI-Panel im Loop OS) + `legeFaelligeAufgabenAn()` — der NEUE Conductor-Workflow
  `loopqueue` legt fällige wiederkehrende Aufgaben beim Tick als **„offen"** in
  die Queue. ⚠️ Bewusst NUR anlegen, NIE starten: kein heimlicher KI-Aufruf,
  keine Kosten ohne den Nutzer — gestartet wird sichtbar im Loop OS
  (▶ Start / Alle offenen starten). Dedupliziert (gleiches Ziel offen/laufend/
  am Gate → nur Stempel), respektiert Not-Aus, Tages-Stempel gegen Doppel-Ticks.
- 3 neue Vitest-Tests (ziehTermine + Trennung To-Do/Termin), Suite 95/95;
  E2E auf **37 Checks** erweitert (Erinnerungs-Übernahme, Conductor-Tick legt 1×
  offen an, 2. Tick kein Duplikat); Smoke 38 Tabs grün; sw.js v152.

## Welle 4 (gleiche Session)

- 🧠 **RED-CEO-Rat am Human Gate**: neuer Button „RED CEO: Rat einholen" an jeder
  offenen Gate-Anfrage — `holeRatFuerText()` (NEU in RedCeoService, additiv;
  wiederverwendet CEO_RAT/frageRolle/ampelAus 1:1) prüft Ziel+Vorschlag aus drei
  Blickwinkeln: 🏗️ ATLAS (Machbarkeit) · 🛡️ VAULT (Privates) · 🔭 ORION (Risiken).
  Urteile mit 🟢/🟡/🔴 am Gate (`LoopGateAnfrage.rat?`, additiv). **Rein beratend** —
  Ja/Nein bleibt beim Nutzer; nicht erreichbare Rolle → 🟡, bricht nie ab.
- 📊 **Dashboard-Widget „Loop OS"** (`WidgetId loop`, STANDARD an/halb,
  `LoopWidget` in DashboardNeueWidgets): zeigt offene Gates zuerst („N Freigaben
  warten auf dich"), sonst neueste Aufgabe + Queue-Zähler, Not-Aus-Banner;
  Leerzustand mit klarer Aktion („Ersten Loop starten"). Reine Ableitung, 1 Klick → Loop OS.
- E2E auf **42 Checks** erweitert (Rat: 3 Urteile, VAULT-STOP → 🔴, Gate bleibt
  beim Nutzer; Widget auf `#dashboard/dashboard`); Smoke 38 Tabs grün; sw.js v153.

## Welle 5 (gleiche Session)

- 📅 **Werkzeug „Kalender-Termin"** (das vierte): dieselben `@YYYY-MM-DD`-Zeilen
  können jetzt WAHLWEISE als echter Kalender-Eintrag übernommen werden
  (bestehendes `addEvent`, 09:00–10:00, Kategorie Standard, Notiz nennt den
  Loop-Auftrag) — eigener Button NEBEN dem Erinnerungs-Werkzeug, der Nutzer
  wählt, was passt (beides möglich, je 1× pro Lauf). Gleiche Governance:
  Verifier je Zeile, Berechtigung `termin`, EINE Ledger-Buchung.
- 📈 **Loop-Statistik im Governance-Panel**: `loopStatistik()` (pure, unit-getestet)
  gruppiert beendete Läufe je Aufgabentyp — Läufe, %-fertig, Ø Zyklen, Ø Kosten,
  Ø Dauer (aus gestartet/beendet abgeleitet, kein neuer Speicher).
- 2 neue Vitest-Blöcke (Statistik-Gruppierung/Sortierung/Leerfall), Suite 97/97;
  E2E auf **47 Checks** erweitert (Kalender-Eintrag mit Datum+Loop-Notiz,
  Statistik-Sektion); Smoke 38 Tabs grün; sw.js v154.

## Welle 6 (gleiche Session) — OS-Integration

- 👉 **Heute-Widget**: offene Human-Gate-Freigaben erscheinen als Warn-Zeile
  („✋ N Loop-Freigaben warten auf dich") direkt unter „Was jetzt?" — Gates sind
  Nutzer-Entscheidungen und gehören in die EINE Tages-Antwort. 1 Klick → Loop OS.
  (RED Path bewusst NICHT angefasst — das ist die reine Lern-Session.)
- 📈 **Kosten-Verlauf in RED Ops**: `kostenProTag()` (pure, unit-getestet) +
  Recharts-BarChart (REGEL 35, chartTheme) über 14 Tage; ehrlich gelabelt, dass
  das Trace-Log (Cap 100) ältere Tage unvollständig zeigen kann; Leerzustand
  mit Erklärung.
- Vitest 99/99 (2 neue kostenProTag-Tests); E2E **50 Checks** (Heute-Widget-Zeile
  bei offenem Gate, Chart-SVG in Ops); Smoke 38 Tabs grün; sw.js v155.

## Welle 7 (gleiche Session) — Qualitäts-Pass (adversariales Review, 8 Winkel)

8 unabhängige Review-Winkel über den kompletten Branch-Diff; die bestätigten
Funde wurden gefixt:

**Governance-Bugs (die wichtigsten):**
- 🐛 **Ledger-Inflation**: die Übernahme-Buttons (Aufgaben/Erinnerungen/Kalender)
  buchten je eine eigene `loop:<typ>`-Ledger-Aktion → 1 Lauf + 3 Klicks = 4
  „erfolgreiche Läufe" → `auto`-Tier nach ~3 statt 10 echten Läufen. FIX:
  Übernahmen sind Nutzer-Aktionen und buchen NICHT mehr ins Ledger (nur Trace).
- 🐛 **Gate-Umgehung über Werkzeuge**: kritische Zeilen („- Alte Dateien löschen")
  konnten als To-Do/Erinnerung/Termin materialisiert werden, ohne je ein Gate zu
  sehen. FIX: das EINE Übernahme-Skelett überspringt kritische Zeilen immer
  (Trace nennt sie). E2E beweist beides.
- 🐛 **Sammel-Typ konnte autonom werden**: `allgemein` bündelt beliebige Absichten,
  10 harmlose Läufe hätten ALLE unerkannten Aufgaben von der Gate-Pflicht befreit
  (inkl. fremdsprachig-kritischer, die KRITISCH_MUSTER nicht fängt). FIX:
  `kritisch` UND `allgemein` bleiben immer watch — autonom wird nur ein
  ERKANNTER, spezifischer Typ.
- 🐛 **Autonomie ohne Ledger**: im auto-Pfad ohne Notiz-Berechtigung wurde gar
  nicht gebucht. FIX: bucht jetzt als „nicht ok".

**Robustheit:**
- Gate-Routing hing am deutschen Anzeige-Text (`grund.startsWith("Ergebnis")`) →
  neues Feld `LoopGateAnfrage.typ: "schritt"|"ergebnis"` trägt die Steuerung.
- `leseLoop` heilt jetzt auch beim LESEN (teil-defektes `redOs.loop` konnte
  Dashboard-Widgets crashen).
- Router-Fehler (kein Cloud-Key, Ollama down, Budget) stoppen SOFORT mit dem
  echten Grund statt 3 Zyklen zu verbrennen und „3 Fehler in Folge" zu melden.
- Duplikat-Validator: Abschnitts-Gleichheit statt Substring (legitimer Teil-Text
  eines früheren Schritts scheitert nicht mehr).
- UTC→lokale Tagesgrenze in `legeFaelligeAufgabenAn` (`iso()` aus utils/date —
  bekannter Projekt-Bugklasse).
- Erreichbarkeits-Cache: negativ nur noch 10 s (frisch gestartetes Ollama wird
  schnell erkannt — wichtig bei privaten Aufgaben mit Lokal-Pflicht).

**Struktur (500-Zeilen-Regel, REGEL 33):** `LoopEngineService.ts` (595 Zeilen)
gesplittet: `LoopKernService` (State/Queue/Gate/Stopps/Validator, 311) ·
`LoopEngineService` (nur der async-Runner, 112) · `LoopWerkzeugeService`
(Übernahmen mit EINEM Skelett + Statistik + Wiederkehrend, 200) · `LoopLeser`
(29, leichter Lese-Pfad — Dashboard-Widgets ziehen den KI-Graphen nicht mehr in
den eager Chunk; Conductor lädt nur noch den leichten Werkzeug-Pfad).

**Bewusst NICHT umgesetzt** (dokumentierte Review-Funde ohne Fix): ModulKopf-
Umbau des Headers (Churn > Nutzen, später mit Design-Pass), Lauf-Kosten aus dem
Ops-Log statt eigener Schätzung (Ops-Log hat keine Lauf-Id — Schätzung ist als
solche kommentiert), BM25/SystemPrompt-Memoisierung je Zyklus (von der
KI-Latenz dominiert), gemeinsamer @Datum-Parser mit Future Memory (Kandidat
für einen eigenen kleinen Konsolidierungs-PR).

Vitest 100/100 · E2E **54 Checks** · Smoke 38 Tabs · sw.js v156.

## Welle 8 (gleiche Session) — Refactor-Verifikation + offene Review-Fixes

Ein Multi-Agent-Workflow (4 Untersuchungs-Winkel → adversariale Verifikation)
über den kompletten Branch. Ergebnis: **der Welle-7-Datei-Split ist verhaltensgleich**
(Äquivalenz-Agent fand nichts, kein Regress). 4 bestätigte Funde (alle „niedrig",
alle gefixt) + der in W7 offen gelassene @Datum-Parser:

- 🐛 **Crash-Guard `aufgabenTier`**: `leseTrust(db).aktionen[...]` crashte bei
  partiellem trust-Objekt (trust da, `.aktionen` fehlt — genau die Klasse, gegen
  die LoopLeser existiert; `vervollstaendigeInPlace` heilt nur Top-Level-Keys).
  FIX: Optional-Chaining. Unit-Test sichert es ab.
- 🐛 **Kritische Übernahme-Zeilen verschwanden still**: das Label versprach „N
  Aktionen", der Klick materialisierte aber nur die nicht-kritischen; kritische
  wurden übersprungen und der Button verschwand. FIX: das Label zählt jetzt nur
  ANWENDBARE (nicht-kritische) Zeilen, der Toast nennt die in der Notiz
  verbleibenden, der Trace zählt auch Verifier-Fehlschläge, und der irreführende
  „Gate-Pflicht"-Kommentar (es entsteht kein Gate) ist korrigiert.
- 🐛 **CEO-Rat-Button bei mehreren Gates**: nur der aktive Button war disabled →
  Klick an einem zweiten Gate verpuffte still. FIX: `disabled={!!ratLaeuft}` global.
- ⚙️ **Lokale Läufe starben am USD-Budget**: `kostenSchaetzung` rechnete Ollama
  (lokal, real 0 $) mit Cloud-Preisen und trippte `maxKostenUsd`. FIX (Option C
  aus dem Design-Agenten): Provider aus dem Router durchreichen, `ollama → 0`.
  Die exakte Buchung macht weiter kiChat→RED Ops. Option A (runId durch den
  Choke-Point) wurde als zu invasiv verworfen.
- ♻️ **@Datum-Parser konsolidiert**: eine Muster-Quelle `DATUM_MARKER_SRC` +
  `findeDatumInZeile` in `utils/date.ts`; Loop UND Future Memory ziehen daraus
  (verhaltensgleich, je eigene Flags g/nicht-g). Kein Drift mehr.

Vitest 102/102 · E2E **54 Checks** (Kosten-Check auf „lokal = 0" umgestellt) ·
Smoke 38 Tabs · alle Loop-Dateien < 500 Zeilen · sw.js v157.

## Welle 9 (gleiche Session) — Router-Sicherheitstests

Der **Model Router** trägt die sicherheitskritischste Logik des Systems, hatte
aber bisher keine direkten Tests (nur die Hilfsfunktion `istSchwereAufgabe`).
Neu: `LoopRouter.test.ts` — 13 Tests, die die Routing-Invarianten festnageln
(erste `vi.mock`-Nutzung im Projekt: die Netz-Probe `kiErreichbar` wird gemockt,
`kiConfig` bleibt echt):

- **„PRIVAT geht NIE in die Cloud"** in drei Szenarien: privat + lokal erreichbar
  → lokal (auch wenn Cloud konfiguriert); privat + lokal NICHT erreichbar → Stopp
  (kein Cloud-Ausweichen); manuell Cloud gewählt + privat → verweigert.
- **Budget-Stopp**: Monatsbudget erschöpft → BUDGET-Stopp geworfen.
- **Hand-Übersteuerung**: lokal/cloud erzwingen, inkl. Fehlerpfade (nicht
  erreichbar, kein Cloud-Anbieter).
- **Automatik**: schwer → Cloud, leicht → lokal, lokal-down → sichtbarer
  Cloud-Fallback, gar keine KI → Fehler.
- **Erreichbarkeits-Cache**: negatives Ergebnis wird nur kurz gecacht.

Reine Testdatei — keine Quelltext-Änderung, kein `react/`-Rebuild, kein SW-Bump.
Vitest **115/115** (12 Dateien) · tsc/oxlint sauber.

## Welle 10 (gleiche Session) — Engine-Kontrollfluss-Tests

Die async-Engine (`fuehreAufgabeAus`) war bisher nur per Browser-E2E gedeckt.
Dank injizierbarer `LoopDeps` (`holeDb`/`update`/`ki`) treibt `LoopEngineRunner.test.ts`
sie mit einer **In-Memory-DB** deterministisch am Unit-Level (kein Singleton-Store,
keine Fragilität, schnell). 6 Tests über den Kern-Kontrollfluss:

- Happy-Path: Plan → Handeln → schließt am Ergebnis-Gate (typ „ergebnis", watch-Tier).
- Harte Stopp-Bedingung: `maxZyklen` greift → „gestoppt".
- Router-Fehler stoppt SOFORT mit echtem Grund (0 Zyklen verbrannt) — der W7-Fix.
- Kritischer Plan-Schritt hält VOR der Ausführung am Gate (typ „schritt").
- 3 Fehler in Folge (Validator lehnt jede Antwort ab) → Status „fehler".
- Not-Aus hält den Lauf sofort an.

`kiErreichbar` + `baueSystemPrompt` gemockt (Kontrollfluss zählt, nicht der
Prompt-Inhalt). Reine Testdatei. Vitest **121/121** (13 Dateien).

## Ehrlich offen / bewusst nicht gebaut

- Kein Wall-Clock-Daemon (browser-unmöglich, tab-gebunden — gleiches Muster wie Conductor/RED MAX). Wiederkehrende Aufgaben laufen deshalb über den Conductor-Tick (App-Start 1×/Tag bzw. „Jetzt ticken") und werden dort nur ANGELEGT.
- Werkzeuge heute: Notiz · Aufgaben · Erinnerungen (alle durchs Verify-Gate + Berechtigungs-Matrix).
- Trust-Stufe `auto` greift erst nach ≥10 Läufen mit ≥90 % Quote (bestehende RED-Trust-Formel) — vorher entscheidet immer der Nutzer.
