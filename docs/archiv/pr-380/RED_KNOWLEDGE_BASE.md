> Historische Referenz aus PR #380, Stand `6e763e5c` (Juli 2026).
> Am 31.10.2026 erhalten, nicht als aktive Arbeitsanweisung übernommen.
> Bei Widersprüchen gelten die heutige Constitution, Roadmap und Architektur.

# RED Knowledge Base — die eine Tür zu allem Wissen

> **Infrastruktur-Phase 2** (aus `docs/architecture/RED_INFRASTRUKTUR_PLATTFORM.md`).
> Diese Seite ist der **kuratierte Einstieg** in das gesamte RED-Wissen: Handoff-Dateien,
> das Operating Manual, Architektur- und Bereichs-Dokus, die Blaupausen, den generierten
> Code-Wiki (graphify/GitNexus) und die 10 000-Einträge-Wissensbasis-Assets. Kein neues
> Wissen — eine **Landkarte** auf das Vorhandene (Operating Manual Kap. 18: kuratieren,
> nicht doppeln).
>
> Regel: neue Doku gehört in den passenden `docs/`-Unterordner; diese Datei nur
> **verlinken**, nicht Inhalte kopieren (eine Quelle der Wahrheit).

---

## 0. Wenn du neu bist — lies in dieser Reihenfolge

1. **`AI_START_HERE.md`** — der Handoff-Einstieg.
2. **`RED_CONSTITUTION.md`** — die bindenden Engineering-Regeln (gelten für jede KI).
3. **`AGENTS.md`** + **`CLAUDE.md`** — Projekt-Gedächtnis & harte Regeln.
4. **`docs/operating-manual/RED_OPERATING_MANUAL.md`** — das Denk-/Arbeitsmodell
   (25 Kapitel + 7 Handbücher). Das **Herzstück** dieser Knowledge Base.
5. **`docs/vision/VISION.md`** + **`docs/roadmap/`** — Wohin RED langfristig will.

---

## 1. Denk- & Arbeitsmodell (das „Wie")

| Thema | Datei |
|---|---|
| Vollständiges Operating Manual (25 Kap. + 7 Handbücher) | `docs/operating-manual/RED_OPERATING_MANUAL.md` |
| Qualitäts-Gehirn (Standing Instructions) | `docs/RED_QUALITAETS_GEHIRN.md` |
| AI-Agent-Workflow | `docs/AI_AGENT_WORKFLOW.md`, `docs/RED_AI_AGENT_SYSTEM.md` |
| Agenten-Verfassung (20 Agenten, Rat, Gates) | `docs/architecture/RED_AGENTEN_VERFASSUNG.md` |
| GStack-lite Command-Routing | `docs/GSTACK_WORKFLOW.md` + `.claude/commands/` |

## 2. Architektur (das „Womit")

| Thema | Datei |
|---|---|
| Infrastruktur-Plattform (4 Phasen, ehrliche Bewertung) | `docs/architecture/RED_INFRASTRUKTUR_PLATTFORM.md` |
| RED OS Architektur / App-Landkarte | `docs/RED_OS_ARCHITECTURE.md`, `docs/architecture/APP_MAP.md` |
| RED Max Architektur (adopt/reject-Boden) | `docs/architecture/RED_MAX_ARCHITECTURE.md` |
| Architektur-Regeln / Konstitution-Audit | `docs/RED_ARCHITEKTUR_REGELN.md`, `docs/RED_AUDIT_KONSTITUTION.md` |
| MCP-Plan (M0/M1/M2, lokal, read-only) | `docs/RED_MCP_PLAN.md` |
| PWA / Service-Worker | `docs/RED_PWA.md` |

## 3. Bereichs-Wissen (das „Was")

| Bereich | Datei |
|---|---|
| RED AI (Phasenplan, Infra) | `docs/ai/RED_AI_PHASE_PLAN.md`, `docs/ai/AI_STACK.md` |
| RED Lexis (Sprach-OS) | `docs/RED_LEXIS.md`, `docs/lexis/RED_LEXIS_GRAPH.md`, `docs/lexis/RED_LEXIS_100_IMPROVEMENTS.md` |
| RED Finance | `docs/RED_FINANCE.md`, `docs/RED_FINANCE_AI.md` |
| Health OS | `docs/RED_HEALTH_OS_BLUEPRINT.md` |
| Intelligence-Suite (Twin/MemoryRank/DNA …) | `docs/RED_INTELLIGENCE.md` |
| RED Max autonom / Vision | `docs/RED_MAX_AUTONOMOUS.md`, `docs/RED_MAX_VISION.md` |
| Atlas / Realm / Wissenswelt | `docs/RED_ATLAS.md`, `docs/RED_REALM.md`, `docs/RED_WISSENSWELT.md` |
| Vault-Manager / Design-Modi / UI-Settings | `docs/RED_VAULT_MANAGER.md`, `docs/RED_DESIGN_MODES.md`, `docs/RED_UI_SETTINGS_SYSTEM.md` |
| Lexis OS / Learning-Space-Next | `docs/RED_LEXIS_OS.md`, `docs/RED_LEARNING_SPACE_NEXT.md` |

## 4. Blaupausen & Roadmap (das „Wohin")

| Thema | Datei |
|---|---|
| Master-Blueprint | `docs/blueprint/BABAT_RED_MASTER_BLUEPRINT.md` |
| Feature-Matrix (~110 IDs) | `docs/blueprint/BABAT_RED_FEATURE_MATRIX.md` |
| 500 Ideen (20 Bereiche) | `docs/blueprint/BABAT_RED_500_IDEEN.md` |
| Roadmap (MVP→10J) + Regeln | `docs/blueprint/BABAT_RED_ROADMAP.md`, `docs/blueprint/BABAT_RED_RULES.md` |
| Vision / Roadmap (Kern) | `docs/vision/VISION.md`, `docs/roadmap/ROADMAP.md` |

## 5. Generierter Code-Wiki (das „Wo im Code")

- **graphify** — Wissensgraph des Codes. Nicht eingecheckt (Artefakt, `.gitignore`).
  Erzeugen/aktualisieren: `graphify update .` → dann `graphify-out/wiki/index.md` für
  Navigation, `graphify query "<Frage>"` für gezielte Subgraphen, `graphify-out/
  GRAPH_REPORT.md` für den Architektur-Überblick. (Details: `docs/GRAPHIFY_WORKFLOW.md`.)
- **GitNexus** — indexiert als `BABAT-RED` (Symbole/Kanten/Flows). MUST-Regeln in
  CLAUDE.md/AGENTS.md gelten nur bei verfügbarem GitNexus-MCP-Server (Qualifier dort).
  Index erneuern: `node .gitnexus/run.cjs analyze`.

> **Ein Code-Wiki, nicht zwei:** graphify + GitNexus sind die generierten Quellen —
> es wird **kein zweites Wiki-Tool** danebengestellt (Operating Manual Kap. 22, eine
> Quelle). Diese Knowledge Base verlinkt nur.

## 6. Wissensbasis-Assets (die 10 000 Einträge)

- `brain/red-ecosystem/knowledge/` — 28 kuratierte Wissensbasis-Dateien (Lernkarten,
  Grammatik, Ecosystem, Wortschatz), Generator `tools/knowledge/generate-knowledge.mjs`
  (deterministisch, `manifest.json`). **NIE in die localStorage-DB importieren** —
  statisches Asset (fetch + Cache).
- Basis-Lexikon `app/public/lexikon/kurmanci.json` (~17 000 Einträge, CC-BY-SA,
  `LICENSE.md`) — ebenfalls Asset, nie in `DB.redOs.lexis`.

## 7. Testing & Qualität

| Thema | Datei |
|---|---|
| E2E-Suite (Tabs + Flows) | `docs/testing/RED_E2E.md`, `tools/e2e/smoke.mjs` |
| Unit-Tests (vitest) | `app/vitest.config.ts`, `app/src/**/__tests__/` |
| Dependencies-Report | `docs/DEPS-REPORT.md` |
| Security | `docs/security/` |

## 8. Pflege dieser Seite

Diese Knowledge Base ist eine **Landkarte** — sie altert, wenn neue Dokus entstehen,
ohne hier verlinkt zu werden. Regel: **neue Doku im passenden `docs/`-Unterordner →
hier in der richtigen Sektion verlinken** (nicht Inhalt kopieren). So bleibt sie die
eine Tür, ohne zur zweiten Quelle der Wahrheit zu werden.

