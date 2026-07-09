# BABAT RED — MASTER BLUEPRINT

> **Zweck:** Aus der großen Ideensammlung (~1000 Rohideen) ein professionelles,
> dedupliziertes, priorisiertes Produkt-Blueprint. **Kein Kopieren** — sortiert,
> bereinigt, gegen den Ist-Stand gemappt und als Roadmap organisiert.
>
> **Begleitdateien:** [FEATURE_MATRIX](BABAT_RED_FEATURE_MATRIX.md) ·
> [ROADMAP](BABAT_RED_ROADMAP.md) · [RULES](BABAT_RED_RULES.md) ·
> Obsidian-MOC: `brain/red-ecosystem/obsidian/RED Master Blueprint.md`
> Stand: 2026-07-09 · gilt zusammen mit `RED_CONSTITUTION.md` und `docs/architecture/APP_MAP.md`.

---

## 0. Leitsatz

**BABAT RED ist kein Dashboard, sondern ein digitales Betriebssystem fürs Leben.**
Nicht 50 einzelne Apps — **ein System, in dem alle Bereiche intelligent zusammenarbeiten**:
Wissen, Lernen, Gesundheit, Business, Finanzen, Kalender, Dateien, Projekte, KI, Kommunikation,
Automatisierung. Local-first, Ende-zu-Ende-verschlüsselt, **funktioniert ohne KI**,
**KI ist optional**, **Obsidian/RED Brain ist das Langzeitgedächtnis**.

## 1. Statuslegende (Ist-Stand-Mapping)

Jede kuratierte Idee ist gegen den echten Code (`app/src/apps/<domäne>/<modul>`) gemappt:

| Symbol | Bedeutung |
|---|---|
| ✅ **Vorhanden** | existiert bereits als Modul — nur pflegen/verfeinern |
| 🔧 **Ausbau** | Grundlage da, gezielt erweitern |
| 🆕 **Neu** | noch nicht gebaut — Kandidat für die Roadmap |

**Wichtigste Erkenntnis der Kuratierung:** ~70 % der Rohideen existieren bereits
(11 Domänen, ~150 Module). Der Blueprint macht das sichtbar und lenkt die Energie
auf echte Lücken statt auf Doppelbauten.

## 2. Priorität & Aufwand

- **Priorität:** `P0` MVP-Kern · `P1` nächste 6 Monate · `P2` 12 Monate · `P3` 3 J.+/Future
- **Aufwand:** `S` (< 1 Tag) · `M` (Tage) · `L` (1–2 Wochen) · `XL` (Monate/Sidecar/Server)

## 3. Attribut-Schema (Vollform in diesem Dokument, Kompaktform in der Matrix)

`Titel · Beschreibung · Nutzen · Priorität · Aufwand · Betroffene Spaces · Abhängigkeiten ·
Ohne KI möglich · KI optional · Obsidian-Link · Phase · Status`

---

# HAUPTBEREICH A — ARCHITEKTUR

**Prinzip:** Feature-basierte Domänen (`apps/<domäne>/<modul>`), Modul-Registry,
Event-Bus, austauschbare KI (Gateway), Offline-First, ≤500 Zeilen/Datei, 1 Datei = 1 Aufgabe.

### A1 — Modul-Registry & Domänen-Struktur ✅
- **Beschreibung:** Jede App ist ein Modul unter einer der 11 Domänen; Rendering über
  `registry/moduleRegistry.tsx`, Navigation über `registry/navigationRegistry`.
- **Nutzen:** Beliebig erweiterbar ohne Kern-Umbau; jedes Modul kann später eigene App werden.
- **Prio P0 · Aufwand S (Pflege) · Spaces: alle · Ohne KI: Ja · KI optional: Nein · Phase MVP**

### A2 — Event-Bus & BABAT Kernel ✅
- **Beschreibung:** `BABAT Kernel` (EventBus, Suche 2.0, Automation-Regeln, Global-Graph) +
  `apps/ai/kernel/` (Intent-Router, Context-Engine, Tool-Registry, Capability-Manifest, Security).
- **Nutzen:** Module kommunizieren entkoppelt; ein Ort für übergreifende Logik.
- **Prio P0 · Aufwand M · Ohne KI: Ja · KI optional: Ja · Phase MVP**

### A3 — KI-Gateway (Anbieter austauschbar) ✅
- **Beschreibung:** Ein Choke-Point `kiChat` (Groq/OpenRouter/DeepSeek/Anthropic/Ollama);
  Ops-Trace + Kostenmessung (`ai/ops`), Trust-Verifier (`ai/trust`).
- **Nutzen:** Anbieterwechsel ohne Feature-Umbau; volle Kosten-/Sicherheitskontrolle.
- **Prio P0 · Aufwand M · Ohne KI: Ja (KI abschaltbar) · KI optional: Ja · Phase MVP**

### A4 — Feature-Flags & Animations-Engine (Stufen) 🔧
- **Beschreibung:** Zentrale Flags zum Aktivieren/Deaktivieren; Animationsstufen
  (Aus/Minimal/Standard/Premium) über `settings/redLook` + `redPerformance` (Battery→Ultra).
- **Nutzen:** „Animationen wichtig, aber einstellbar"; Performance auf schwachen Geräten.
- **Prio P1 · Aufwand M · Spaces: settings · Ohne KI: Ja · KI optional: Nein · Phase V1**

### A5 — Sidecar-Gateway (selbstgehostet) ✅
- **Beschreibung:** `apps/tools/sidecars` — RED betreibt keine Server, dockt an vom Nutzer
  gehostete Dienste an (Crawl4AI, Stirling, Browser-Use, OpenHands …) mit Token/Kill-Switch/Audit.
- **Nutzen:** Echte Server-Fähigkeiten ohne den Local-First-Boden aufzugeben.
- **Prio P1 · Aufwand L · Ohne KI: Ja · KI optional: Ja · Phase V1**

### A6 — Undo/Redo, Versionierung, Backups 🔧
- **Beschreibung:** Globale History pro Aktion, Daten-Versionen, Auto-Backup (E2E-Cloud vorhanden).
- **Nutzen:** Kein Datenverlust; Zeitreise-Grundlage.
- **Prio P1 · Aufwand L · Spaces: settings, documents · Ohne KI: Ja · KI optional: Nein · Phase V1**

> Vollständige Architektur-Ideen (35 Rohpunkte) → [Architektur-Roadmap (Obsidian)](../../brain/red-ecosystem/obsidian/RED%20Architecture%20Roadmap.md)

---

# HAUPTBEREICH B — UI/UX

**Prinzip:** Ruhig-premium, aber **einstellbar**. Ein Baukasten (`components/wow/`, `wow.css`),
keine Ad-hoc-Effekte. Mobile-first-tauglich, Accessibility ernst.

### B1 — RED-Look-System (Themes, Ecken, Nav, Effekte) ✅
- **Beschreibung:** `settings/redLook` v2 → data-Attribute am `<html>`; 12 Presets;
  Sound (Standard aus, Opt-in). Dock/Grid/Boot-Screen (`RedOsShell`).
- **Nutzen:** Ein Look-Baukasten für alle Module; jeder Nutzer stellt sich RED ein.
- **Prio P0 · Aufwand M · Spaces: settings, alle · Ohne KI: Ja · KI optional: Nein · Phase MVP**

### B2 — Dashboard-Widgets (selbstheilend) ✅
- **Beschreibung:** `app/dashboardWidgets` — 9+ Widgets (Wetter, Gewohnheiten, Ziele …),
  neue Widgets nur in STANDARD ergänzen, Rest heilt sich.
- **Nutzen:** Ein Startbildschirm, der mit dem OS wächst.
- **Prio P0 · Aufwand M · Spaces: home · Ohne KI: Ja · KI optional: Ja · Phase MVP**

### B3 — Adaptive Oberfläche (Tageszeit/Wetter/Nutzung) 🆕
- **Beschreibung:** Hintergrund/Farben reagieren auf Tageszeit & Wetter (Daten schon da:
  open-meteo, Tag/Nacht in Realm). Nutzungshäufigkeit ordnet Module.
- **Nutzen:** Das OS „lebt", ohne aufdringlich zu sein — voll abschaltbar.
- **Prio P2 · Aufwand M · Spaces: home, settings · Ohne KI: Ja · KI optional: Nein · Phase V2**

### B4 — Accessibility & Mobile-Vollausbau 🔧
- **Beschreibung:** Tastenkürzel für alles (`settings/shortcuts` vorhanden), Kontrast/
  Reduced-Motion, Bottom-Nav (vorhanden), Widget-Startseite auf dem Handy.
- **Nutzen:** Nutzbar für alle, auf jedem Gerät.
- **Prio P1 · Aufwand M · Spaces: settings, home · Ohne KI: Ja · KI optional: Nein · Phase V1**

> UI/UX-Detailideen (Glass, 3D-Karten, Parallax, Themes-Store) → Matrix, Bereich UI/UX.

---

# HAUPTBEREICH C — RED SPACES

**Prinzip:** Jeder Lebensbereich ist ein Space; alle Spaces sind über den Global-Graph
und `[[Wikilinks]]` verbunden (RED Universe). Kanonische Space-Liste unten (dedupliziert).

### C1 — RED Universe / Verbunden ✅ (kanonisch — 3 Rohvarianten zusammengeführt)
- **Beschreibung:** Alle Daten als lebendes Netz; `brain/wissensgraph` (3D-Galaxie),
  `universe/*` (Realm, Metro, City, Earth …), `brain/nexus`, `universe/verbunden`.
  „Elektrotechnik lernen" → Lexis erkennt → Calendar plant → Recall wiederholt → Brain speichert.
- **Nutzen:** Der eigentliche USP: Bereiche verstärken sich gegenseitig, automatisch.
- **Prio P0 · Aufwand L (Pflege) · Spaces: alle · Ohne KI: Ja · KI optional: Ja · Phase MVP**

### C2 — RED CEO (Supervisor über allem) ✅
- **Beschreibung:** `ai/rat` + RED CEO Multi-Agent-Rat; plant Woche/Jahr, priorisiert,
  erkennt Konflikte, delegiert an Agenten — **beratend**, Freigabe beim Nutzer.
- **Nutzen:** Ein Kopf über der Kette; Entscheidungen mit Begründung.
- **Prio P1 · Aufwand L · Spaces: ai, home · Ohne KI: teils · KI optional: Ja · Phase V1**

### C3 — Kern-Spaces (bereits gebaut, ✅)
Home · Brain (Wissen/Twin/Memory/Nexus) · Learning (Lexis/Recall/Exam/Path/Flashcards) ·
Finance (Finanzen/Budget/InvestAI) · Health (Gesundheit/Intima/Anatomy/Survival) ·
Projects (Kalender/Ziele/Gewohnheiten/Tagebuch/Rezepte/Einkaufsliste/Kontakte/Auto/Bücher) ·
Documents (Dokumente/PDF-Tools/Datenschutz) · Universe · AI · Tools · Settings.

### C4 — Neue/auszubauende Spaces (🆕/🔧, priorisiert)
- **RED Inventar** 🆕 (`projects/inventar`) — Haushaltsinventar, Garantien, Standorte, QR. **P1·M·ohne KI.**
- **RED Mobility** 🔧 (`projects/auto` → ausbauen) — Fahrtenbuch, Service, Tankkosten, Reifen. **P2·M.**
- **RED Kitchen/Mealplan** 🔧 (`projects/rezepte` → Mahlzeitenplan+Einkauf). **P2·M·ohne KI.**
- **RED Markets** 🔧 (`finance/investai` → Watchlist/Paper-Trading/Journal). **P2·L·KI optional.**
- **RED Creator** 🆕 — Content-Kalender/Ideen/SEO-Checkliste (ohne Plattform-APIs). **P2·L.**
- **RED Business/CRM** 🆕 — Kunden/Angebote/Rechnungen/KPI. **P2·L·ohne KI.**
- **RED Mail/Browser/Community** 🆕 — **Future** (Server/Integrationen nötig). **P3·XL.**

> Alle 40+ Space-Ideen mit Attributen → Matrix, Bereich RED Spaces. Space-Verlinkung:
> `brain/red-ecosystem/obsidian/RED Spaces Index.md`.

---

# HAUPTBEREICH D — RED AI

**Prinzip:** KI ist **optional** und läuft immer durch Gateway → Verifier → Ledger.
Nichts Privates ans Modell (Tresor/Tagebuch/Intima/Keys tabu). Local-first-Boden bleibt.

### D1 — Agenten-System & Personas ✅
- **Beschreibung:** `ai/agenten` (Registry), `ai/persona`, System-Prompts je Rolle;
  Multi-Agent-Rat (RED CEO). Agent-IDs stabil, Anzeigename frei.
- **Prio P1 · Aufwand M · Ohne KI: Nein · KI optional: Ja · Phase V1**

### D2 — Memory (kurz/mittel/lang) & RAG ✅/🔧
- **Beschreibung:** `brain/memory`, MemoryRank (PageRank), Knowledge-DNA; RAG über
  eigene Notizen. Langzeit = Obsidian/RED Brain.
- **Prio P1 · Aufwand L · Ohne KI: teils · KI optional: Ja · Phase V1**

### D3 — Ops (Kosten), Trust (Verify), Conductor (Orchestrierung) ✅
- **Beschreibung:** `ai/ops` Token/Kosten, `ai/trust` Verifier+Ledger (watch→queue→auto),
  `ai/conductor` Tick fährt Automationen durchs Gate.
- **Prio P1 · Aufwand M · Ohne KI: Ja (Gate deterministisch) · KI optional: Ja · Phase V1**

### D4 — RED MAX (autonomes Dev-OS) ✅
- **Beschreibung:** `ai/redmax` — Ziel→Plan→Research→Build→Verify→Report mit Freigabe-Gates,
  RED Git (echt), RED Worker (OpenHands-Sidecar). Kein Wall-Clock-Daemon.
- **Prio P2 · Aufwand XL · Ohne KI: Nein · KI optional: Ja · Phase V2**

### D5 — Prompt-Bibliothek, Modellvergleich, Auto-Modellwahl 🔧
- **Beschreibung:** Prompt-Store, Kosten/Qualitäts-Vergleich, automatische Modellwahl je Aufgabe.
- **Prio P2 · Aufwand M · Ohne KI: Nein · KI optional: Ja · Phase V2**

> KI-Detailideen (200 Rohpunkte, Bände „KI"/„RED AI") → Matrix, Bereich RED AI.

---

# HAUPTBEREICH E — OBSIDIAN / RED BRAIN

**Prinzip:** RED Brain = **Langzeitgedächtnis aller RED-Apps**. Markdown, `[[Wikilinks]]`,
Backlinks, Tags, PARA, Graph, Daily/Weekly. Local-first, offline vollständig.

### E1 — Wissensgraph, Backlinks, MOCs ✅
- **Beschreibung:** `brain/wissen` (eigener Renderer), `brain/wissensgraph` (3D),
  automatische Themencluster, verwaiste/doppelte Notizen (`brain/luecken`).
- **Prio P0 · Aufwand M · Ohne KI: Ja · KI optional: Ja · Phase MVP**

### E2 — Intelligence-Suite (deterministisch) ✅
- **Beschreibung:** MemoryRank, Knowledge-DNA, Connection-Finder (`brain/verbindungen`),
  Missing-Knowledge, Widersprüche, Chancen, Zinseszins, Mentor, Muster, Gedankenketten,
  RED Twin (kognitiver Zwilling). **Alles ohne KI-Pflicht.**
- **Prio P1 · Aufwand L · Ohne KI: Ja · KI optional: Ja · Phase V1**

### E3 — Zeitreise & Notiz-Versionen 🔧
- **Beschreibung:** `home/zeitmaschine` (Life-Replay) vorhanden; Notiz-Versionierung +
  Versionsvergleich pro Notiz ausbauen. Privat-Ausschluss (Tagebuch/Tresor/Intima).
- **Prio P1 · Aufwand M · Ohne KI: Ja · KI optional: Nein · Phase V1**

### E4 — Import: PDF/Audio/Video/Web → Notiz 🔧
- **Beschreibung:** PDF→Notiz (Stirling-Sidecar), Web→Notiz (Crawl4AI), Audio→Text (Sidecar/Whisper).
  Ohne Sidecar ehrlicher Fallback.
- **Prio P2 · Aufwand L · Ohne KI: teils · KI optional: Ja · Phase V2**

### E5 — Notiz-Ansichten (kanonisch, 30 Rohpunkte gebündelt) 🆕
- **Beschreibung:** Eine Notiz als Canvas/Tabelle/Kanban/Kalender/Galerie/Mindmap/Diagramm.
- **Nutzen:** Notizen werden zu Mini-Datenbanken — Notion-Stärke, local-first.
- **Prio P2 · Aufwand L · Spaces: brain · Ohne KI: Ja · KI optional: Nein · Phase V2**

---

# HAUPTBEREICH F — RED LEXIS

**Prinzip (Nutzer-Vorgabe):** Erst eine **exzellente Sprachlern-App ohne KI-Zwang**
(wie Anki/Duolingo/Babbel, aber mehr), **KI nur als Zusatz**. Jede Sprache = eigener
Workspace = eigenes „Sprach-Betriebssystem".

### F1 — Sprach-Workspace (kanonisch) 🔧
- **Beschreibung:** Je Sprache: Wörterbuch · Vokabeln · Grammatik · Bücher · Hörtexte ·
  Notizen · Prüfungen · Statistik · Kalender · Ziele · Fortschritt. Alles an einem Ort,
  wächst über Jahre. Basis vorhanden: `learning/lexis` (11k KU + 10k DE Basis-Lexikon).
- **Prio P0 · Aufwand L · Spaces: learning, brain, projects · Ohne KI: Ja · KI optional: Ja · Phase MVP**

### F2 — Spaced Repetition (ohne KI) ✅
- **Beschreibung:** `sm2()` (eine SR-Engine) + FSRS-4.5-light (`learning/recall`).
  Karteikarten mit Bild/Audio/Beispiel/Synonym/Antonym/Wortfamilie.
- **Prio P0 · Aufwand M · Ohne KI: Ja · KI optional: Nein · Phase MVP**

### F3 — Inhalte & Bücher-Reader (ohne KI) 🔧
- **Beschreibung:** EPUB/PDF-Reader, Klick→Wörterbuch, schwierige Wörter markieren,
  Lesefortschritt, Verständnisquiz, eigene Kurse/Lektionen/Prüfungen/Zertifikate.
- **Prio P1 · Aufwand L · Ohne KI: Ja · KI optional: Nein · Phase V1**

### F4 — Motivation & Statistik (ohne KI) 🔧
- **Beschreibung:** XP/Level/Badges/Streak/Challenges, Tages-/Wochen-/Monats-/Jahresstatistik,
  Language-Dashboard, Challenge-Builder (30/60/100 Tage), Exam-Center (Goethe/DELF/TOEFL).
- **Prio P1 · Aufwand M · Ohne KI: Ja · KI optional: Nein · Phase V1**

### F5 — Visuelle Premium-Ansichten (ohne KI) 🆕
- **Beschreibung:** Word-Galaxy (jedes Wort ein Stern), Grammar-Tree, Vocabulary-Heatmap,
  Learning-Timeline, Language-Journey (Weltkarte). Deterministisch aus vorhandenen Daten.
- **Prio P2 · Aufwand M · Ohne KI: Ja · KI optional: Nein · Phase V2**

### F6 — Immersion-Mode (stufig) 🆕
- **Beschreibung:** Anteil der Oberfläche in der Zielsprache einstellbar (10→100 %):
  Kalender/Aufgaben/Buttons/Tooltips. Rein UI-Übersetzung, kein KI-Zwang.
- **Prio P2 · Aufwand L · Ohne KI: Ja · KI optional: Ja · Phase V2**

### F7 — KI-Zusatz (klar optional) 🔧
- **Beschreibung:** KI-Lehrer/Dialoge/Rollenspiele/Aussprachebewertung/Kamera-Objekte/AR.
  **Alle als KI optional markiert**, Kern läuft ohne.
- **Prio P3 · Aufwand XL (AR/Kamera) · Ohne KI: Nein · KI optional: Ja · Phase Future**

> Vollständige Lexis-Roadmap → `brain/red-ecosystem/obsidian/RED Lexis Roadmap.md`.

---

# HAUPTBEREICH G — ZUKUNFT & INNOVATION

**Prinzip:** Bewusst als **Future** markiert — nicht MVP. Vision-Anker, nicht Bauauftrag.

### G1 — Digital Twin / RED Genius ✅ (Basis) → 🔧 (Ausbau)
- **Beschreibung:** `brain/twin` + `universe/digitaltwin`; Simulation von Entscheidungen
  (`ai/simulator`, `ai/entscheidung`). „Was, wenn ich täglich 1 h lerne/investiere/kündige".
- **Prio P2 · Aufwand L · Ohne KI: teils · KI optional: Ja · Phase V2**

### G2 — Life GPS & Future 🔧
- **Beschreibung:** `home/zukunft` (Future-Memory `@YYYY-MM-DD`); Life-GPS: Ziel→Route/Etappen
  aus Zielen+Gewohnheiten+Prüfungen (deterministisch, baut auf RED Path).
- **Prio P2 · Aufwand M · Ohne KI: Ja · KI optional: Ja · Phase V2**

### G3 — Reality/AR, Voice, Robotik, Smart-Home, Wearables 🆕
- **Beschreibung:** Kamera-Objekterkennung, Sprachsteuerung (`ai/voice` Basis), AR-Overlays,
  IoT/Smart-Home, Auto-Integrationen, Vision Pro/Watch.
- **Prio P3 · Aufwand XL · Ohne KI: Nein · KI optional: Ja · Phase Future**

### G4 — Marketplace / SDK / Store / Enterprise 🆕
- **Beschreibung:** Plugin/Theme/Widget/Agent/Workflow-Store, Entwickler-SDK, API, Enterprise-Module.
- **Prio P3 · Aufwand XL · Ohne KI: Ja · KI optional: Ja · Phase Future**

---

## 4. Bereinigung — was entfernt/gebündelt wurde

- **Duplikate zusammengeführt:** „RED Universe" (721/871/921 …), Digital Twin (701/981),
  Knowledge-Graph-Engine, „alles verbunden", Immersion-Mode → je 1 kanonischer Eintrag.
- **30×-Muster gebündelt:** „Jede Notiz als X" → 1 Eintrag E5; „AI simuliert X" → G1.
- **Schwache/triviale Rohpunkte gestrichen** (reine Wortlisten ohne Feature-Gehalt).
- **MVP-unrealistisch → Future:** eigener Browser/Mail-Client, Open-World-Sprachspiel,
  AR/VR/Robotik/Smart-Home-Hardware, „Burnout Monate vorher".
- **Lexis entKI-lastigt:** KI-Ideen als optional markiert, Kern ohne KI zuerst.

## 5. Nächste Schritte
Siehe [ROADMAP](BABAT_RED_ROADMAP.md). Erste konkrete Bau-Welle: **RED Inventar** (P1),
Lexis-Statistik/Challenge-Builder (P1), Notiz-Versionen (P1).
