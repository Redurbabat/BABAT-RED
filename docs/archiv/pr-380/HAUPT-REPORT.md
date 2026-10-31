> Historische Referenz aus PR #380, Stand `6e763e5c` (Juli 2026).
> Am 31.10.2026 erhalten, nicht als aktive Arbeitsanweisung übernommen.
> Bei Widersprüchen gelten die heutige Constitution, Roadmap und Architektur.

# 👑 HAUPT-REPORT — Team HAUPT (Universal-Arbeiter)

> Der Haupt-Arbeiter mit Zugriff auf das GANZE Projekt (Home · Learning · Brain ·
> Finance · Health · AI · Simulator · Spiele · shared · docs). Führt Betreiber-
> Aufgaben ohne Stopp durch, egal in welchem Modul.

## Arbeitsweise
1. Aufgabe → kurz in Schritte zerlegen, dann ALLE nacheinander durchziehen.
2. Unklarheit → naheliegendste Annahme, kurz notieren, weiter.
3. Fehler → bis zu 3 Lösungsversuche, sonst als ⛔ notieren und weiter.
4. Keine Revier-Grenzen — jeder Bereich erlaubt.
5. Nach jedem sinnvollen Schritt: Build grün halten, klar committen.
6. Getestet (mobil ~390 px), committet, hier zusammengefasst.

## Sicherheits-Leitplanken (gelten IMMER, auch „ohne Stopp")
- Nichts hart löschen → immer nach `/legacy/` verschieben.
- Supabase-Schema, RLS, Auth, API-Keys, Secrets NICHT anfassen.
- Nicht selbst in `main` mergen — auf `haupt/main` pushen, Betreiber reviewt.
- Datenverlust-Risiko → hier warnen, dann sicherste Variante wählen.

## Setup
- Worktree: `/home/user/babat-haupt`, Branch `haupt/main` (Basis: 9f84d2c,
  Nachtschicht-Stand mit W10–W36 + ts-fsrs/vitest).

## Chronik der Aufgaben
### Aufgabe 1 — RED Operating Manual (dauerhaftes Denk-/Arbeitshandbuch)
Betreiber-Auftrag: vollständiges internes Arbeitsmodell als Handbuch (25 Kapitel +
7 Spezial-Handbücher), fortsetzbar per „Weiter"; dient zugleich als RED Knowledge Base
(Grundlage der späteren Infrastruktur-Phasen Ruflo/CodeWiki/MCP/Actions).
Entscheidung (HAUPT, „entscheide selber"): Operating Manual zuerst (null Risiko,
fortsetzbar, ist die von der Infra-Phase geforderte Wissensgrundlage). Datei:
`docs/operating-manual/RED_OPERATING_MANUAL.md`.
- **Teil 1 fertig:** Vorwort + Kapitel 1–4 (Anfrage-Analyse · Zerlegung ·
  Softwareprojekt-Analyse · Beste-Lösung-Entscheidung).
- **Teil 2 fertig:** Kapitel 5–8 (Selbstprüfung/Verifikations-Trichter · Logikfehler ·
  Unsicherheit · Fakten/Vermutung/Annahme).
- **Teil 3 fertig:** Kapitel 9–12 (Lösungswege abwägen · Trade-offs · Fehlerklassen ·
  Refactoring).
- **Teil 4 fertig:** Kapitel 13–16 (versteckte Bugs · Performance · Sicherheit · KI-Agenten).
- **Teil 5 fertig:** Kapitel 17–20 (Multi-Agent-Systeme · Roadmaps · Denkfehler der
  Durchschnitts-KI · was Experten vermeiden).
- **Teil 6 fertig:** Kapitel 21–25, die Checklisten-Kapitel (vor Antwort · vor
  Codeänderung · vor Commit · Priorisierung · Ergebnisse kommunizieren). **Alle 25
  Kernkapitel abgeschlossen.**
- **Teil 7 fertig:** die 7 Spezial-Handbücher (Claude · Senior Software Engineer ·
  AI Agent · Principal Architect · Code Review · Research · BABAT-RED).
- **✅ RED Operating Manual vollständig** — Vorwort + 25 Kernkapitel + 7 Handbücher,
  je Kapitel Verfahren/Entscheidungsbäume/Checklisten/Beispiele+Gegenbeispiele/
  Fehler/Best Practices/Qualitätskriterium. Datei: `docs/operating-manual/RED_OPERATING_MANUAL.md`.

### Aufgabe 2 — Infrastruktur-Plattform (Ruflo/CodeWiki/MCP/Actions), 4 Phasen
- **Ehrliche 4-Phasen-Bewertung geschrieben:** `docs/architecture/RED_INFRASTRUKTUR_PLATTFORM.md`.
  Ist-Stand geprüft (~viel existiert schon: RED CEO/MAX, kiChat-Choke-Point, RED Trust,
  MCP M0/M1/M2, graphify-Wiki, GitNexus, 10k-Wissensbasis, E2E+vitest, release.yml).
  Je Phase: was echt in der Sandbox baubar ist (empfohlen, null Risiko) vs. was einen
  Betreiber-Schritt braucht (Actions aktivieren = 1 Klick; MCP lokal eintragen; kein
  externer Dauer-Server — gegen den Local-First-Boden, mit Grund abgelehnt).
  Reihenfolge: 1 Agenten-Verfassung → 2 Knowledge-Base-Index+CodeWiki-Pflege →
  3 Workflows schreiben (CI/gitleaks) + lokale Kadenz → 4 MCP prüfen/erweitern + RAG-Ausbau.
- **Grenze ehrlich benannt:** GitHub Actions laufen in diesem Repo NICHT (0 Runs,
  dispatch→startup_failure), Tag-Push per Proxy 403 → Workflows werden vorbereitet, nicht
  „live geschaltet". Das Operating Manual ist die Wissensgrundlage (RED Knowledge Base)
  und wurde bewusst zuerst gebaut.
### Aufgabe 2 · Phase 1 — Agenten-Verfassung (✅ umgesetzt)
- `docs/architecture/RED_AGENTEN_VERFASSUNG.md`: 20-Agenten-Roster mit stabiler id +
  Kern-Grenze je Rolle, RED CEO Rat (ATLAS/VAULT/ORION, Ampel-Regel, rein beratend),
  Übergabe-Wege (Nutzer→CEO→Fach→VOX; Plan→Rat→FORGE→Trust→Report), Kontext-/Leak-Regeln
  (Tresor/Tagebuch/Intima/Keys tabu für alle), „neuen Agenten hinzufügen"-Verfahren,
  Ruflo-Übernahme/Ablehnung-Tabelle (Server-Runtime/Cloud-State abgelehnt = Boden).
  Beschreibend (Ist-Stand aus brain/agents/*.md + agents.ts + RedCeoService), bricht
  keinen Agenten, reine Doku.
### Aufgabe 2 · Phase 2 — Knowledge Base (✅ Kern umgesetzt)
- `docs/RED_KNOWLEDGE_BASE.md`: eine kuratierte Tür zu allem Wissen — Handoff-Reihenfolge,
  Operating Manual als Herzstück, Architektur, Bereichs-Wissen, Blaupausen/Roadmap,
  generierter Code-Wiki (graphify + GitNexus, EIN Wiki), 10k-Wissensbasis-Assets,
  Testing. Alle ~30 Links gegen den echten Baum geprüft (kein Dead-Link). Verlinkt nur.
### Aufgabe 2 · Phase 3 — CI & Qualitätssicherung (✅ umgesetzt)
- `.github/workflows/ci.yml` additiv erweitert (bestand: tsc/oxlint/build/Vanilla-Syntax)
  um vitest-Unit-Tests + Struktur-Validator-Job. `gitleaks.yml` neu (offizielle Action —
  npx-Weg existiert nicht). Alle 3 Workflows YAML-validiert.
- `docs/testing/RED_CI_QUALITAET.md`: was lokal läuft (heute die Wahrheit) vs. Actions,
  1-Klick-Aktivierung (Settings→Actions + Branch-Protection). E2E bewusst noch nicht in
  CI (braucht Build+Chromium; lokal Pflicht je Welle) — ehrlich als nächster Schritt.
- **Ehrlich:** Actions laufen im Repo nicht (0 Runs) → Workflows greifen erst nach
  Betreiber-Klick. Nichts als „CI grün" behauptet, bevor CI läuft.
### Aufgabe 2 · Phase 4 — MCP + AI-Infra (✅ umgesetzt)
- `docs/ai/RED_AI_INFRA.md`: Landkarte des echten KI-Flusses (UI→baueKontext→kiChat-
  Choke-Point→Trust-Gate→Ledger), Bausteintabelle, RAG-Erklärung, MCP, Sicherheits-Boden.
- Verifiziert: MCP-Reader-Test grün (9 Checks inkl. Tabu-Block/Traversal). RAG-Befund
  ehrlich: BM25 (textRelevanz/sucheRelevant) ist bereits in baueKontext (Fakten) +
  sucheNotizen verdrahtet; Recency-Teile sind absichtlich recency (kein Umbau — würde
  regredieren). Offene additive Schritte mit Grund benannt.
- **✅ Alle 4 Infrastruktur-Phasen als Kern umgesetzt** (Agenten-Verfassung · Knowledge
  Base · CI/gitleaks · AI-Infra), reine Doku/Workflow-Dateien, null Code-Risiko, alle
  Belege geprüft. Betreiber-Schritte (Actions aktivieren, MCP lokal eintragen) klar benannt.
