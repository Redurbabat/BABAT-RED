# RED OS — Master-Architektur-Plan (2026-07-04)

> Antwort auf den Master-Prompt des Nutzers („CTO/Founder-Rolle, Personal Operating
> System, RED CEO, AI-Mitarbeiter, 100k+ Nutzer"). Dieses Dokument übersetzt die
> Vision in einen umsetzbaren, risikoarmen Plan, der die **bestehenden, eingefrorenen
> Strukturen respektiert** (CLAUDE.md §8: Spaces, Navigation, Layout bleiben).
> Es ist ein PLAN — Umsetzung erfolgt phasenweise, jede Stufe einzeln freigegeben.

---

## 1. Architecture-Review-Ergebnis (GStack-lite)

```text
VERDICT: pass-with-concerns

Scope:
- Master-Prompt (Personal OS, RED CEO, Agenten NOVA/ATLAS/…, Skalierung 100k+)
  gegen bestehende Architektur geprüft (app/, DB.redOs, eingefrorene Spaces).

Findings:
1. [hoch] Master-Prompt vs. CLAUDE.md §8 — der Prompt verlangt neue Bereichs-
   Zuschnitte („RED Core, RED Files, RED Developer, …") und neue Agenten-Namen
   (NOVA, ATLAS, FORGE …), aber Design + Space-Struktur sind vom Nutzer
   EINGEFROREN und es existieren bereits 10 Agenten (/brain/agents + data/agents.ts).
   Fix: Mapping statt Umbau (Abschnitt 3 und 5) — kein neuer Space, keine Umbenennung.
2. [hoch] „100.000+ Benutzer / Millionen Dateien" vs. localStorage-Single-Object-Store.
   Kein Blocker HEUTE (Single-User, lokal-first), aber Skalierungspfad muss jetzt
   festgelegt werden, damit Service-APIs stabil bleiben (Abschnitt 4).
3. [mittel] „RED CEO analysiert alles" vs. AGENTS.md-Datenschutzregel (sensible
   Bereiche nur nach ausdrücklicher Zustimmung). Fix: Consent-Matrix (Abschnitt 5.3).
4. [mittel] „Glassmorphism, 3D, GPU" vs. VISION.md-Designlinie (Premium, ruhig,
   kein Kitsch). Fix: Motion nur innerhalb bestehender Design-Tokens, kein Redesign.
5. [niedrig] Budget-Vorgabe (max. 20 USD/Monat, kostenlose Modelle zuerst) ist
   bereits erfüllt: Ollama + Groq/OpenRouter-Vorlagen, Vorlagen-Fallback ohne KI.

Checks run:
- Handoff-Doku gelesen (AI_START_HERE, AGENTS, CLAUDE, VISION, ROADMAP,
  RED_OS_ARCHITECTURE, RED_OS_NEXT_EXPANSION_PLAN, GSTACK_WORKFLOW, SKILL).
- Space-Registry (app/src/app/redOsSpaces.ts) und Feature-Struktur geprüft.
- Graphify-Report (Stand 0065ebb3) als Orientierung genutzt.

Nächster bester Schritt:
- Diesen Plan freigeben, dann Stufe R1 (Abschnitt 6) umsetzen.
```

---

## 2. Grundsatzentscheidung: Mapping statt Umbau

Der Master-Prompt wird NICHT durch Neuaufbau erfüllt, sondern durch **Evolution der
bestehenden React-App** (VISION.md: „Evolution statt Greenfield"). Konkret:

- Die 10 eingefrorenen Spaces SIND die „Mini-Apps" des Prompts. Es werden keine
  Spaces hinzugefügt, umbenannt oder verschoben.
- `app/src/features/<modul>/{services,components,data}` IST bereits die geforderte
  Modul-Architektur (eigene Services, Komponenten, Datenmodelle je Bereich).
- „RED Core" ist kein neuer Bereich, sondern die bestehende Verbund-Schicht:
  `app/src/app/` (Shell, Router, Command-Palette) + `app/src/database/`
  (schema.ts, store.ts) + Design-Tokens.

| Master-Prompt | Existiert bereits als | Lücke |
|---|---|---|
| RED Core | `app/src/app/` + `database/` | Event-/Query-Schicht zwischen Modulen (R2) |
| RED Learning | Space Learning (`lernen/`, `elektriker/`, `schule/`, `sprachen/`, `flashcards/`) | Inhalte + Prüfungsmodus (Expansion-Plan Phase B/C) |
| RED Brain | Space Knowledge (`wissen/`) | Export .md, Canvas, semantische Suche (später) |
| RED Finance | Space Finance (`finanzen/`) | Prognosen, Abo-Erkennung (Phase-Ausbau) |
| RED Health | Space Health (`gesundheit/`) | Health-OS-Blueprint umsetzen (eigenes Doku) |
| RED AI / CEO / Council | Space Council (`agenten/`) | CEO-Briefing + Modul-Lesezugriffe (R1) |
| RED Files | Space Documents (`dokumente/`, IndexedDB) | OCR/Scanner später |
| RED Cloud | `cloud/` (E2E-Backup) | Geräteverwaltung (Roadmap Phase 3) |
| RED Projects / Calendar / Settings | Spaces Projects, Alltag, Settings | punktuelle Vertiefung |
| RED Developer / Security | `/brain/agents` (CTO, Security) + Tresor/E2E | kein eigener Space nötig |

---

## 3. Agenten: bestehende Registry bleibt die Wahrheit

Der Prompt nennt neue Agenten (NOVA, ATLAS, FORGE, PULSE, MINT, VOLT, ECHO, ORION,
LUX, VAULT, LYRA). Es existieren bereits 10 Agenten in `/brain/agents/*.md` +
`app/src/features/agenten/data/agents.ts` mit Memory, Chat, Automationen.

**Entscheidung (Empfehlung, braucht Nutzer-Freigabe):**

- **Alternative A (empfohlen): Rollen behalten, Rufnamen ergänzen.** Die bestehenden
  Agenten (CEO, CTO, Developer, Teacher, Finance, Security, Research, Designer,
  ProjectManager, QA) erhalten optional die Rufnamen aus dem Prompt als Alias
  (CEO=„RED CEO", Developer=FORGE, Finance=MINT, Security=VAULT, Research=ORION,
  Designer=LUX, Teacher=ECHO …; VOLT = neuer, elfter Agent für den Elektriker-Bereich,
  PULSE = neuer Health-Agent sobald Health OS startet). Vorteil: kein Datenverlust
  (Chat-Verläufe hängen an Agent-IDs), rein additiv. Nachteil: zwei Namensebenen.
- **Alternative B: Harte Umbenennung auf die neuen Namen.** Vorteil: exakt wie im
  Prompt. Nachteil: bricht Chat-Verläufe/IDs in `DB.redOs.chats`, widerspricht
  „keine Daten löschen", erfordert Migration — nicht empfohlen.

## 4. Skalierungspfad Daten (100k+ Nutzer, Millionen Objekte)

Heute: Single-User, `localStorage` (`meinOrganizer_v4`) + `DB.redOs`, Dokumente in
IndexedDB, E2E-Cloud-Backup (Supabase, nur Chiffrat). Das ist für den realen
Ist-Zustand (1 Nutzer) korrekt und bleibt.

Damit spätere Skalierung KEINEN Umbau der Feature-Module erzwingt, gilt ab jetzt:

1. **Service-API ist der Vertrag.** Kein Feature liest den Store direkt außerhalb
   seiner Services. (Ist bereits Konvention — bleibt harte Regel.)
2. **Stufenplan Storage:**
   - Stufe 1 (jetzt): localStorage + IndexedDB für Blobs. Grenze ~5 MB Text.
   - Stufe 2 (bei >1000 Notizen oder spürbarer Latenz): Wissens-/Chat-Daten nach
     IndexedDB, gleiche Service-Signaturen (bereits in RED_OS_ARCHITECTURE.md §1
     vorgesehen).
   - Stufe 3 (Multi-Device echt): Supabase/Postgres pro Nutzer, weiterhin E2E —
     Entscheidung dann mit ≥2 Alternativen (z. B. CRDT-Sync vs. Last-Write-Wins).
3. **Keine vorzeitige Infrastruktur.** Kein Monorepo, kein Backend, keine neuen
   Libraries, bevor der reale Bedarf da ist (VISION.md-Regel).

## 5. RED CEO: vom Chat-Agenten zum täglichen Briefing

Der wichtigste neue Baustein aus dem Prompt, umsetzbar OHNE Strukturänderung:

### 5.1 Architektur
- Neuer Service `app/src/features/agenten/services/CeoBriefingService.ts`:
  liest über die **bestehenden Feature-Services** (nie direkt aus fremden
  Store-Teilen) Termine, Hausaufgaben/Prüfungen, Finanz-Kennzahlen, Habits,
  Lernplan-Status und erzeugt daraus ein deterministisches Tages-Briefing
  (wie AutomationService: regelbasiert, idempotent, offline-fähig).
- KI (Ollama/Groq) VERBESSERT nur die Formulierung — Mechanik funktioniert ohne KI
  (bewährtes Muster aus RED_OS_ARCHITECTURE.md §7).
- Anzeige: Briefing-Karte im bestehenden Council-Space und als Dashboard-Widget —
  beides innerhalb vorhandener Flächen, kein Nav-Umbau.

### 5.2 Delegation
- „CEO verteilt Aufgaben" nutzt die vorhandene Agent-zu-Agent-Übergabe (Stufe 2)
  plus eine kleine Task-Queue in `DB.redOs` (additives Feld, selbstheilend via `ros()`).

### 5.3 Consent-Matrix (verbindlich, aus AGENTS.md abgeleitet)
| Datenbereich | CEO-Lesezugriff |
|---|---|
| Kalender, Schule, Lernen, Ziele, Habits | ja (lokal, regelbasiert) |
| Finanzen | nur Kennzahlen/Aggregate, Opt-in-Schalter |
| Health | nur nach ausdrücklicher Zustimmung (Schalter, Standard AUS) |
| Tresor/Passwörter, Tagebuch | NIEMALS |
| Versand an Cloud-KI (Groq etc.) | nur mit explizitem Opt-in je Bereich |

## 6. Umsetzungs-Stufen (jede einzeln freigeben, testen, committen)

- **R1 — RED CEO Briefing: ✅ ERLEDIGT (2026-07-04).** Umsetzung wich bewusst vom
  ursprünglichen Entwurf ab (kein neuer CeoBriefingService — der bestehende
  `NexusService.morgenBriefing()` war bereits genau das, Regel „keine Duplikate"):
  Consent-Matrix in `DB.redOs.ceoConsent` (finanzen: Standard AN = bisheriges
  Verhalten; gesundheit: Standard AUS, Opt-in), Consent-Filter in `morgenBriefing()`
  + `verbindungen()` (gilt automatisch auch für die KI-Verdichtung, da sie nur den
  gefilterten Briefing-Text erhält), neue geteilte Karte
  `features/nexus/components/CeoBriefingCard.tsx` mit Consent-Schaltern — verwendet
  im Dashboard-Widget UND im Council-Space. Agenten-Aliase (Alternative A) waren
  bereits umgesetzt (`data/agents.ts`, stabile IDs + Rufnamen). Verifiziert per
  `tsc`, `oxlint`, Playwright (Schalter, Persistenz, beide Orte, keine Exceptions).
- **R2 — Core-Verbundschicht: ✅ ERLEDIGT (2026-07-04).** Neu `app/src/core/`:
  `consent.ts` (Consent-Matrix, aus NexusService hierher gezogen) und
  `CoreSnapshot.ts` — DIE typisierte Read-API für alles Modul-Übergreifende
  (nur Aggregate, Consent zentral angewendet: nicht freigegebene Bereiche sind
  `null`; Tresor/Tagebuch existieren in der API nicht). Konsumenten migriert:
  `TeamAnalyse.teamBefund()` (Council respektiert damit die Consent-Matrix)
  und `MemoryService.baueKontext()` — jeder Agenten-Chat erhält jetzt
  consent-gefilterte Live-Kennzahlen (`snapshotAlsText`). Verifiziert per
  `tsc`, `oxlint`, Playwright (MINT-Karte zeigt bei Freigabe-aus einen
  Hinweis statt Zahlen, CEO-Zeile ohne Bilanz, reversibel, keine Exceptions).
- **R3 — Learning-Vertiefung: ✅ Stufe 1 ERLEDIGT (2026-07-04).** Elektriker:
  Fragenpool 14 → 42 (additiver Block `EL_EXTRA_UEBUNGEN`, 2 Zusatzfragen je
  Thema), ⏱️ Blitz-Prüfung (10 Fragen, 20 s Countdown pro Frage, Zeitablauf =
  falsch), 🏋️ Formeltrainer (9 Aufgaben-Generatoren: Ohm/Leistung/Energie/
  Reihe/Parallel/Drehstrom, 1 % Toleranz, Lösungsweg, zählt auf `berechnungen`).
  Verifiziert per tsc/oxlint/Playwright.
  **Stufe 2 ERLEDIGT (2026-07-04):** 🎯 Schwachstellen-Training (falsche
  Antworten aus ALLEN Prüfungen werden protokolliert via `merkeFehler`;
  Training zieht Fragen bevorzugt aus den Fehler-Themen, freigeschaltet ab
  dem ersten Fehler) + 🃏 Karteikarten aus Themen (je Thema: 3 Frage-Karten
  + 1 Formel-Karte, Dedupe über front, landen sofort SM-2-fällig in
  `db.flashcards`). Offen aus Phase B: Note-6-Rechner pro Fach, mehr Themen
  (Messgeräte, Fehlerdiagnose, Schaltpläne), Lernplan-Integration.
- **R4 — Health OS Grundstufe:** nach `docs/RED_HEALTH_OS_BLUEPRINT.md`, ohne
  Medizinversprechen; PULSE-Agent erst danach.
- **R5 — Brain-Ausbau:** Notiz-Export (.md), Karteikarten-Vorschläge, danach
  semantische Suche (Entscheidung lokal vs. API mit Alternativen).
- **R6 — Storage-Stufe 2** (IndexedDB für Wissen/Chats), sobald Messwerte es verlangen.

Performance-Leitplanken für alle Stufen: < 100 ms Nutzeraktionen, Lazy Loading /
Code-Splitting je Space vor neuen Features prüfen, keine neuen Libraries ohne
Begründung, `prefers-reduced-motion` immer respektieren.

## 7. Was bewusst NICHT gemacht wird (ohne neuen, expliziten Auftrag)

- Keine neuen/umbenannten Spaces, kein Navigations- oder Layout-Umbau (eingefroren).
- Keine Umbenennung der bestehenden Agenten (siehe Alternative B, abgelehnt).
- Kein Backend/Monorepo/„100k-Nutzer-Infrastruktur" auf Vorrat.
- Keine 3D-/Glassmorphism-Offensive gegen die beschlossene Designlinie —
  hochwertige Motion ja, aber innerhalb des bestehenden Design-Systems.
- Kein automatischer KI-Zugriff auf Health-, Finanz-Detail-, Tresor- oder
  Tagebuchdaten.
- Vanilla-App (`/classic`) bleibt unangetastet.
