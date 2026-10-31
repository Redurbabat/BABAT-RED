> Historische Referenz aus PR #380, Stand `6e763e5c` (Juli 2026).
> Am 31.10.2026 erhalten, nicht als aktive Arbeitsanweisung übernommen.
> Bei Widersprüchen gelten die heutige Constitution, Roadmap und Architektur.

# RED Infrastruktur-Plattform — ehrliche 4-Phasen-Bewertung

> Betreiber-Auftrag (RED REDUR, „mache alles"): Aufbau einer AI-Engineering-
> Infrastruktur um BABAT RED — **Ruflo-Agenten, CodeWiki, GitHub Actions, MCP-Server,
> RED Knowledge Base** — plus Architektur-Bewertung. Betreiber-Empfehlung: „nicht alles
> in einer Sitzung", sondern **vier grosse Phasen**.
>
> Dieses Dokument ist die **ehrliche Machbarkeits- und Umsetzungsbewertung**. Es folgt
> dem RED Operating Manual (Kap. 8 Fakt/Vermutung/Annahme, Kap. 20 keine Fähigkeiten
> vortäuschen, Kap. 25 Grenzen benennen). Grundsatz: **was in dieser Sandbox echt
> gebaut werden kann, wird gebaut; was einen laufenden Server / externe Installation /
> aktivierte GitHub Actions braucht, wird sauber vorbereitet und dem Betreiber als
> 1-Klick-Schritt übergeben — nicht simuliert.**

---

## 0. Grundlage: was RED heute schon hat (Ist-Stand geprüft)

Kuratieren vor Bauen (Operating Manual Kap. 18): ein grosser Teil der „neuen"
Infrastruktur existiert bei RED bereits in lokal-first-Form. Vor jedem Neubau gilt der
Ist-Stand.

| Baustein | Existiert bei RED? | Wo |
|---|---|---|
| Multi-Agent-Rat (Personas, Ampel) | ✅ RED CEO | `apps/ai/redmax/services/RedCeoService.ts` |
| Agent-Registry + Personas | ✅ | `apps/ai/agenten`, `AgentConfigService`, `/brain/*.md` |
| KI-Choke-Point (Retry/Ops/Leak-Wächter) | ✅ `kiChat` | `OllamaService.ts` |
| Verifier-Gate + Trust-Ledger | ✅ RED Trust | `apps/ai/trust` |
| Orchestrator (Ziel→Plan→Build→Verify→Report) | ✅ RED MAX | `apps/ai/redmax` |
| Wissens-Vault (Markdown, [[Wikilinks]], Graph) | ✅ Wissen/PARA | `apps/brain/wissen` |
| MCP-Plan M0/M1/M2 (read-only, stdio) | ✅ umgesetzt | `docs/RED_MCP_PLAN.md`, `tools/mcp/` |
| E2E-Suite (32 Tabs + 5 Flows) | ✅ | `tools/e2e/smoke.mjs` |
| Vitest-Unit-Tests | ✅ (DEPS-Auftrag) | `app/vitest.config.ts` |
| Release-Workflow (Tag→Release) | ✅ vorbereitet | `.github/workflows/release.yml` |
| 10 000-Einträge-Wissensbasis | ✅ | `brain/red-ecosystem/knowledge/` |

**Wichtigste Rahmen-Wahrheit (Chronik, belegt):** GitHub Actions **laufen in diesem
Repo nicht** (0 Runs, `workflow_dispatch` → `startup_failure`); Tag-Push ist per Proxy
403-geblockt. Externe Binaries/Server (gitleaks, Ruflo-Runtime, CodeWiki-Host, MCP-
Server im Dauerbetrieb) lassen sich in der Agent-Sandbox nicht dauerhaft betreiben.
→ Diese Punkte werden **vorbereitet**, nicht „live geschaltet"; die Aktivierung ist ein
Betreiber-Schritt (ein Klick / eine lokale Ausführung).

---

## Phase 1 — Ruflo + Agentenstruktur

**Was Ruflo ist (Einordnung).** Ein Framework/Muster für **rollenbasierte, kooperierende
AI-Agenten** mit klaren Aufgaben, Übergaben und Gates. Kern-Idee = genau das, was das
Operating Manual Kap. 16/17 beschreibt und RED bereits in RED CEO / RED MAX / Agent-
Registry umsetzt.

**Ehrliche Lage.** RED hat die **Substanz** (Personas, Choke-Point, Verifier-Gate,
Orchestrator, Ledger) schon — was fehlt, ist eine **einheitliche, dokumentierte
Agenten-Verfassung**, die alle Agenten, ihre Grenzen, Übergaben und Gates an EINER
Stelle beschreibt (heute verstreut über RED CEO, AgentConfig, `/brain/*.md`).

**In der Sandbox echt baubar (empfohlen, null Risiko):**
1. **Agenten-Verfassung** `docs/architecture/RED_AGENTEN_VERFASSUNG.md`: je Agent
   (ATLAS/VAULT/ORION/FORGE/…) Aufgabe · Verantwortung · **harte Grenzen** · erlaubter
   Kontext (kein Privates) · Kommunikationsweg · Gate-Regeln. Direkt aus Operating
   Manual Handbuch 3 abgeleitet.
2. **Registry-Konsolidierung (additiv):** die verstreuten Persona-Definitionen auf EINE
   Quelle der Wahrheit zeigen lassen (Muster „eine Quelle" aus Kap. 22) — ohne
   bestehende Agenten zu brechen.
3. **Ruflo-Prinzip-Mapping:** eine Tabelle „Ruflo-Konzept → RED-Umsetzung / bewusst
   abgelehnt", damit klar ist, was übernommen wird und was den Local-First-Boden
   verletzt (Server-Runtime, Cloud-State → abgelehnt).

**Braucht Betreiber / Sandbox-Grenze:** eine externe Ruflo-**Runtime** als
Dauerprozess. Nicht nötig — RED betreibt Agenten kooperativ-nebenläufig im Browser über
`kiChat`; ein Server-Runner wäre gegen den Boden. → **ablehnen mit Grund**, Prinzip
übernehmen.

**Empfehlung Phase 1:** Verfassung + Mapping + Registry-Konsolidierung. Reine Doku +
additive Verdrahtung, sofort baubar, kein Risiko.

**✅ Status Phase 1 (umgesetzt):** `docs/architecture/RED_AGENTEN_VERFASSUNG.md` — führt
das 20-Agenten-Roster, die Kern-Grenze je Rolle, den RED CEO Rat (ATLAS/VAULT/ORION mit
Ampel-Regel), die Übergabe-Wege, die Kontext-/Leak-Regeln, das „neuen Agenten
hinzufügen"-Verfahren und die Ruflo-Übernahme/Ablehnung-Tabelle an EINER Stelle zusammen.
Beschreibend (Ist-Stand), bricht keinen Agenten. Die id-Stabilität + `handbuch`-Verweis
machen `brain/agents/*.md` + `agents.ts` bereits zur einen Quelle — die Verfassung ist ihr
Spiegel. (Weitere Konsolidierung im Code bleibt additiv/optional, kein Zwang.)

---

## Phase 2 — CodeWiki + RED Knowledge Base

**Was gemeint ist.** Eine navigierbare **Wissens-/Code-Dokumentation** (CodeWiki =
generierte Doku über den Code; RED Knowledge Base = das kuratierte Projektwissen).

**Ehrliche Lage.** RED hat bereits: den **graphify-Wiki** (`graphify-out/wiki/`),
**GitNexus** (20 468 Symbole / 49 061 Kanten), die **10 000-Einträge-Wissensbasis**,
und jetzt das **RED Operating Manual** (2000+ Zeilen Denk-/Arbeitsmodell). Die
Knowledge-Base-Grundlage ist also da — sie ist nur nicht an EINER Stelle
zusammengeführt/indexiert.

**In der Sandbox echt baubar (empfohlen):**
1. **Knowledge-Base-Index** `docs/RED_KNOWLEDGE_BASE.md`: eine kuratierte Startseite,
   die alle Wissensquellen verlinkt und einordnet (Handoff-Dateien, Operating Manual,
   Architektur-Dokus, graphify-Wiki, GitNexus, Wissensbasis-Assets). Eine Tür zu allem.
2. **CodeWiki über den vorhandenen Generator:** `graphify update .` +
   `graphify-out/wiki/` ist bereits ein CodeWiki. Aufgabe = es **aktuell halten**
   (nach Struktur-Änderungen regenerieren) und aus der Knowledge Base verlinken —
   statt ein zweites Wiki-Tool danebenzustellen (keine doppelte Quelle).
3. **Doku-Lücken schliessen:** wo Module keine Doku im passenden `docs/`-Unterordner
   haben, additiv ergänzen (Struktur-Regel: keine neuen Root-Dokus).

**Braucht Betreiber / Sandbox-Grenze:** ein gehosteter CodeWiki-**Dienst** (eigene
Web-App) wäre eine Plattform zum Andocken (Sidecar-Muster) — nicht nötig für den Nutzen;
der statische graphify-Wiki + Markdown-Dokus decken es lokal-first ab.

**Empfehlung Phase 2:** Knowledge-Base-Index + graphify-Wiki-Pflege + Doku-Lücken. Reine
Doku/Artefakte, kein Risiko.

**✅ Status Phase 2 (Kern umgesetzt):** `docs/RED_KNOWLEDGE_BASE.md` — die eine kuratierte
Tür: Handoff-Reihenfolge, Denk-/Arbeitsmodell (Operating Manual als Herzstück),
Architektur, Bereichs-Wissen, Blaupausen/Roadmap, generierter Code-Wiki (graphify +
GitNexus, EIN Wiki), 10k-Wissensbasis-Assets, Testing/Qualität. Alle Links gegen den
echten Baum geprüft. Verlinkt nur (keine zweite Quelle). Offen/optional: einzelne
Modul-Dokus, wo sie fehlen, additiv nachtragen und hier einhängen.

---

## Phase 3 — GitHub Actions + Tests + Qualitätssicherung

**Was gemeint ist.** Automatische Qualitäts-Checks (Build/Lint/Test/Secret-Scan) als
PR-Gate über GitHub Actions.

**Ehrliche Lage (harte Grenze, belegt).** In **diesem** Repo laufen Actions nicht
(0 Runs; `dispatch` → `startup_failure`); der bestehende `release.yml` konnte deshalb
nie feuern. Das ist eine **Repo-/Betreiber-Einstellung**, kein Code-Problem — ich kann
Workflows schreiben, aber nicht bewirken, dass sie ausgeführt werden.

**In der Sandbox echt baubar (empfohlen):**
1. **Workflow-Dateien schreiben** (deklarativ, verifizierbar per YAML-Lint):
   - `ci.yml`: `tsc -b` + `oxlint` + `vite build` + `check-structure.mjs` +
     `vitest run` + `node tools/e2e/smoke.mjs` bei PR.
   - `gitleaks.yml`: `gitleaks/gitleaks-action` als Secret-Scan (der npx-Weg existiert
     nicht — nur die Action; DEPS-Report belegt das).
   Diese Dateien sind sofort korrekt und warten nur auf aktivierte Actions.
2. **Lokale Qualitäts-Kadenz als Ersatz** (schon vorhanden, weiter pflegen): die
   E2E-Suite + vitest laufen lokal/in der Sandbox — das ist die reale Absicherung,
   solange Actions aus sind.
3. **`docs/testing/`-Eintrag:** dokumentieren, welcher Check wo läuft (lokal vs. Action)
   und was der Betreiber aktivieren muss.

**Braucht Betreiber (1-Klick):** Actions im Repo **aktivieren** (Settings → Actions),
dann greifen `ci.yml`/`gitleaks.yml`/`release.yml` automatisch. Bis dahin ist die
lokale Kadenz die Wahrheit.

**Empfehlung Phase 3:** Workflows schreiben + lokale Kadenz dokumentieren; die
Aktivierung klar als Betreiber-Schritt benennen. **Nicht** behaupten, CI „laufe" — sie
läuft erst nach dem Klick (Operating Manual Kap. 20/25).

**✅ Status Phase 3 (umgesetzt):** `ci.yml` **additiv erweitert** (bestand schon: tsc/
oxlint/build/Vanilla-Syntax) um **vitest-Unit-Tests** + **Struktur-Validator-Job**;
`gitleaks.yml` **neu** (offizielle Action, npx-Weg existiert nicht); alle drei Workflows
**YAML-validiert**. Doku `docs/testing/RED_CI_QUALITAET.md`: was lokal läuft (heute die
Wahrheit) vs. Actions, plus 1-Klick-Aktivierung (Settings → Actions + Branch-Protection).
E2E bewusst noch nicht in CI (braucht Build + Chromium; lokal Pflicht je Welle) — als
sauberer nächster Schritt benannt, nicht vorgetäuscht.

---

## Phase 4 — MCP + AI-Infrastruktur

**Was gemeint ist.** Ein **MCP-Server**, über den Claude (Claude Code / Desktop)
strukturiert auf RED-Wissen zugreift, plus die umgebende AI-Infrastruktur.

**Ehrliche Lage.** RED hat den MCP-Plan **bereits umgesetzt** (M0 aktiv, M1 Datenpaket,
M2 echter lokaler stdio-Server `tools/mcp/`, read-only, kein Netzwerk-Port) — siehe
`docs/RED_MCP_PLAN.md`. Die AI-Infrastruktur (Choke-Point, Provider-Fallback Cloud/
Ollama/Anthropic, RAG lokal per BM25, Ops-Kostentrace) existiert ebenfalls.

**In der Sandbox echt baubar (empfohlen):**
1. **MCP-Server verifizieren/erweitern (additiv):** `tools/mcp/` gegen das aktuelle
   Datenpaket testen; ggf. read-only Tools ergänzen (`red_kalender_woche`,
   `red_noten_zusammenfassung`) — streng read-only, stdio, Privat-Bereiche ausgeschlossen.
2. **AI-Infra-Landkarte** `docs/ai/RED_AI_INFRA.md`: eine Seite, die den Datenfluss
   zeigt (UI → `kiChat` → Retry/Ops/Leak-Wächter → Provider-Fallback → Verifier-Gate →
   Ledger) und wo MCP/RAG andocken. Macht die vorhandene Infra sichtbar.
3. **RAG-Ausbau (aus dem AI-Phasenplan):** `MemoryService.baueKontext` von Recency-Dump
   auf BM25-Relevanz umstellen (Muster `utils/textRelevanz.ts` existiert) — echte,
   lokal-first Verbesserung ohne neue Deps.

**Braucht Betreiber / Sandbox-Grenze:** der MCP-Server läuft **beim Nutzer lokal**
(stdio), nicht in der Agent-Sandbox als Dauerprozess. Claude Desktop/Code muss ihn in
der lokalen Konfig eintragen — ein Betreiber-Schritt. Cloud-KI-Keys bleiben lokal.

**Empfehlung Phase 4:** MCP-Server prüfen/erweitern + AI-Infra-Landkarte + RAG-Ausbau.
Aktivierung (MCP in Claude eintragen) ist Betreiber-Schritt.

**✅ Status Phase 4 (umgesetzt):** `docs/ai/RED_AI_INFRA.md` — Landkarte des echten
KI-Flusses (UI → `baueKontext` → `kiChat`-Choke-Point mit Retry/Ops/Leak/Provider-
Fallback → Trust-Gate → Ledger), Bausteintabelle, RAG-Erklärung, MCP, Sicherheits-Boden.
**Verifiziert:** MCP-Reader-Test grün (`node tools/mcp/redVaultReader.test.mjs`, 9 Checks
inkl. Tabu-Block + Traversal). **RAG-Befund (ehrlich):** BM25 (`utils/textRelevanz.ts`/
`sucheRelevant`) ist bereits in `baueKontext` (Fakten) + `WissenService.sucheNotizen`
verdrahtet; die Recency-Teile (jüngste Ereignisse/Woche) sind **absichtlich** recency,
kein zu behebender Dump — der AI-Phasenplan-Punkt „RAG statt Recency-Dump" ist damit für
Fakten/Notizen erfüllt, ein erzwungener Umbau der Recency-Teile würde regredieren. Offene
additive Schritte (Personalisierung, Tool-Calling, MCP-Tools) mit Grund benannt, nicht auf
Vorrat gebaut.

---

## Gesamt-Empfehlung & Reihenfolge

Nach Operating Manual Kap. 24 (Priorisierung: Schaden zuerst, dann Blockierer, dann
Wert/Aufwand) und Kap. 18 (Wellen, jede grün):

1. **Phase 1 (Ruflo/Agenten-Verfassung)** zuerst — reine Doku + additive Konsolidierung,
   schafft die Grundlage/Sprache für alles Weitere, null Risiko.
2. **Phase 2 (Knowledge Base + CodeWiki-Pflege)** — bündelt das vorhandene Wissen an
   EINER Tür; das Operating Manual ist ihr Herzstück.
3. **Phase 3 (Actions/Tests)** — Workflows schreiben; lokale Kadenz bleibt die Wahrheit,
   bis der Betreiber Actions aktiviert.
4. **Phase 4 (MCP/AI-Infra)** — vorhandene Infra prüfen/erweitern + sichtbar machen;
   Aktivierung lokal beim Nutzer.

**Was ich NICHT tue (mit Grund, Kap. 20):** keinen externen Server/Runtime auf Vorrat
betreiben · keine Actions „für live" erklären, bevor der Betreiber sie aktiviert · keine
neue Wissens-/Wiki-Quelle neben die vorhandene stellen (doppelte Quelle) · nichts an
Privatem/Krypto/Keys für die Infra öffnen.

**Jede Phase = eigene Wellen**, je einzeln verifiziert und auf `haupt/main` gepusht; der
Betreiber reviewt und aktiviert die externen Schalter. Die Phasen sind so geschnitten,
dass **jeder Zwischenstand nützlich und auslieferbar** ist — auch wenn eine spätere
Phase wartet.

