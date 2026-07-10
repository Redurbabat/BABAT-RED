# 🏗️ MERGE-REPORT — Integration aller Teams (`integration/merge-all`)

> Bauleiter-Lauf 2026-07-10. Basis: `origin/main` (= 92e55b16, enthält **Team Core**
> bereits). Ziel: Learning, Apps, Quality, VOLT, Scout, Forge sauber integrieren,
> Duplikate entfernen, Kaputtes fixen. **KEIN Merge in `main`** — der Betreiber
> reviewt selbst. Build muss nach jedem Schritt grün bleiben.

## Team-Landschaft (Start)

| Team | Branch | Neue Commits | Quelldateien (o. react/) | Status |
|------|--------|-------------|--------------------------|--------|
| Core | `team/core` | — | — | ✅ schon in main (Basis) |
| Learning | `team/learning` | 19 | 44 | offen |
| Apps | `team/apps` | 19 | 107 | offen |
| Quality | `claude/team-quality-improvements-la0jbr` | 10 | 51 | offen |
| Scout | `claude/team-scout-research-d8c79k` | 15 | 50 | offen |
| VOLT | `claude/team-volt-electrical-5ckxnl` | 4 | 28 | offen |
| Forge | `claude/team-forge-ideas-c8u3re` | 1 | 10 | offen |

Alle 6 offenen Teams sind **34 Commits behind main** → jeweils dieselbe Divergenz
(night-shift w22–w36 + ts-fsrs-Deps + Core-Merge) wie beim Core-Merge.

## Phase 1 — Konflikt-Landkarte (Dateien, die MEHRERE Teams anfassten)

| Datei | Teams | Art |
|-------|-------|-----|
| `app/src/registry/moduleRegistry.tsx` | quality · learning · apps · volt | Modul-Render-Registry (additiv, Union) |
| `docs/blueprint/BABAT_RED_500_IDEEN.md` | quality · learning · apps | Status-Marken (Union) |
| `app/src/registry/navigationRegistry.ts` | learning · apps · volt | Nav-Einträge (additiv) |
| `app/src/database/schema.ts` | learning · apps · volt | Schema-Felder (additiv) |
| `app/src/app/redOsSpaces.ts` | apps · volt | Space/Tab-Union |
| `app/src/app/redOsRouter.ts` | apps · volt | Route-Union |
| `tools/e2e/smoke.mjs` | apps · volt | Test-Tabs (Union) |
| `app/src/main.tsx` | quality · scout | Boot-Hooks |
| `app/src/app/RedOsShell.tsx` | quality · scout | Shell |
| `app/src/apps/settings/leistung/RedLeistung.tsx` | quality · scout | — |
| `app/src/apps/brain/wissen/components/WissenView.tsx` | quality · scout | — |
| diverse Kalender-/Finance-/Lexis-Dateien | je 2 Teams | modul-lokal |

**Merge-Regel je Zone** (Bauleiter-Vorgabe des Betreibers):
Core→Infra · Quality→shared/Styles · Learning→Learning-Modul · Apps→Health/Finance/Brain ·
VOLT→Simulator/3D/Elektro · Scout/Forge→docs. Additive Registry/Schema/Nav/Router-Dateien
werden als **Union** gelöst (kein Team verliert seine Tabs/Felder).

## Phase 2 — Merges (Reihenfolge, Ergebnis)

**Kern-Erkenntnis:** Eine 5. Linie („night-shift / TEAM FORGE", w22–w36) hat die
gleiche 500er-Liste schon direkt auf `main` gebaut. Deshalb sind **Learning und
Apps großteils REDUNDANT + inkompatibel** mit main (parallele, unterschiedliche
APIs). Um die Live-App nicht zu brechen (harte Regel 1), gilt bei Duplikaten:
**main's live-getestete Version gewinnt.** Team-Arbeit bleibt vollständig auf den
Team-Branches erhalten (kein Datenverlust) und wird unten zur Entscheidung vorgelegt.

| # | Team | Ergebnis | Konflikte | Verifikation |
|---|------|----------|-----------|--------------|
| 2a | **Quality** | ✅ **integriert** | 6 (RedLeistung, RedOsShell, WissenView, RedWissensGraph, Papierkorb, Docs) — Union/Superset | tsc·oxlint·build·Smoke ✅ |
| 2b | **Learning** | ⚠️ **deferred** (Registry/Docs union) | 16 — Learning-Modul redundant+inkompatibel (SchuleService/LexisService/LexisGraphService andere APIs); main behalten | tsc·build·Smoke ✅ |
| 2c | **Apps** | ⚠️ **deferred** (Docs union) | 23 — Finance/Health/Projects/Home redundant+inkompatibel (skips als Record, learnings, Milestone.doneAm); main behalten | tsc·build·Smoke ✅ |
| 2d | **VOLT** | ✅ **integriert** (echtes neues Modul!) | 0 Quell-Konflikte (nur react/) — additiv | tsc·oxlint·build·Smoke ✅ |
| 2e | **Scout** | ✅ **teilweise** (Tests + Rechner) | 4 — Dep-Teile deferred | tsc·oxlint·build·**40 Vitest**·Smoke ✅ |
| 2f | **Forge** | ✅ (nur Ideen-Docs, schon auf main) | 0 | tsc ✅ |

**Konkret integriert:**
- **Quality:** Startzeit-Budget-Karte (#467) + Speicher-Ampel nebeneinander · Fokus-Modus
  (#488) + preloadTab-Perf an der Nav · VorlagenGalerie-Komponente + Import-Dedup ·
  RedWissensGraph-Superset (#226 Legende/#227 Fokus-Historie/#231 Screenshot, main-Dublette
  entfernt) · PWA-Icon-Badging.
- **VOLT:** komplett neues Modul **🔌 Schalt-Sim** (`apps/learning/schaltsim`):
  SchaltEditor, FehlersucheView, SchaltSymbole, ZeichenTrainer, SchaltungDetail +
  Daten (schaltungenBasis/Gewerbe/fehlersuche) + `voltarena`. Voll verdrahtet
  (Router/Registry/Nav/Smoke).
- **Scout:** **8 Vitest-Test-Dateien / 40 Tests** (sm2, calcStreak, date, text,
  textRelevanz, wechselkurs) + Währungsrechner (WaehrungsRechner/WechselkursService).

## Phase 3 — Entfernte Duplikate

- Import-Dubletten: `exportiereNotizMd`/`inPapierkorb` (WissenView), `wuerdeZyklusErzeugen`
  (LexisGraphService), Flashcard `emoji`/`tags` + Fach `icon` (schema.ts) — je 1× behalten.
- RedWissensGraph: main's parallele `zurueck`/`historie`-Implementierung (#227/#231)
  entfernt zugunsten Quality's kohärentem Superset.
- **Keine NEUEN Duplikate durch die Integration** — weil überlappende Teams auf main's
  schon-deduplizierter Version blieben; VOLT/Scout sind additiv/nicht-überlappend.
- Vorbestehende Gleichnamigkeit (nicht durch Merge verursacht, verschiedene Domänen,
  NICHT angefasst): `parseCsv` (3×), `toggleFavorit` (3×), `toggleRegel` (3×) → Kandidaten
  für späteres Refactoring (out of scope: „Bauleiter baut kaum Neues").

## Phase 4/5 — Fixes & Konsistenz

- Kein Zwischenstand blieb kaputt: nach JEDEM Team-Merge tsc + build + Smoke grün.
- Nahtstellen geprüft: moduleRegistry (lernen/schule-Signaturen), navigationRegistry,
  schema, redOsSpaces/Router konsistent; VOLT-Tab sauber verdrahtet.
- Design/Struktur: main's konsistenter Live-Stand ist die Basis — keine Emoji/Icon-Mischung
  neu eingeschleppt, keine doppelten Tabs (Union-Regeln verhinderten das).
- UTC-Bug vermieden: bei navigationRegistry #172 die korrekte `iso()`-Version behalten
  (Learning's `toISOString`-Variante = der Audit-Bug — verworfen).

## ⛔ Zur Entscheidung durch den Betreiber

Nichts hart gelöscht — **alle Team-Zweige sind vollständig auf `origin/...` erhalten.**
Zu entscheiden:

1. **team/learning** — enthält eine parallele Learning-Neubau-Welle (Schule/Lexis/Recall/
   Flashcards) + **7 neue Dateien** (u. a. `SchuleNoten`, `KartenText`, `seedTuerkisch`,
   `LeseStatService`). Inkompatibel mit main's Live-APIs. **Frage:** portieren (welche
   Teile?) oder verwerfen? Branch: `origin/team/learning`.
2. **team/apps** — enthält **~19 NEUE Module**, die main NICHT hat und die wertvoll wirken:
   Symptom-Tagebuch, Medikamente-Karte, Blutdruck-Verlauf, Arzt-Termine, Schlaf-Korrelation,
   Board/Kanban (`RedBoard`), Survival-Checklisten, Bargeld-Zähler, Dehnpausen-Timer,
   Investitionen-Panel, ICE-Karte, Baustelle-Material, Auto-Service-Zeitachse …
   Gebaut gegen team/apps' inkompatibles Schema (skips/Record, learnings, gami.belohnungen).
   **Empfehlung:** lohnt ein gezieltes Portieren auf main's Schema (eigener Auftrag).
   Branch: `origin/team/apps`.
3. **Scout-Dependencies** — Scout's `validate.ts` (zod), `sanitize.ts` (dompurify),
   `htmlZuMarkdown.ts` (turndown, Paste-als-Markdown!), `webVitals.ts` (web-vitals),
   MemorySuche (minisearch), Bundle-Visualizer. Alle gut, aber **neue Dependencies** —
   laut RED-Regel Betreiber-Entscheid. Branch: `origin/claude/team-scout-research-d8c79k`.

## 🧪 Testpunkte (bitte im Browser prüfen)

- **Hart neu laden** (SW-Cache **v112**).
- 🔌 **Schalt-Sim** (Learning → Schalt-Sim): Editor, Fehlersuche, Zeichen-Trainer, VOLT-Arena.
- 🧠 **Wissen → Universum-Graph**: Legende-Toggle, „↩ Zurück"-Fokus-Historie, 📸 Screenshot.
- ⚙️ **Einstellungen → Leistung**: Speicher-Ampel + App-Startzeit-Karte.
- Fokus-Modus (Shell), Nav-Hover lädt Tabs vor, PWA-Icon-Badge bei fälligen Karten.
- 💱 Währungsrechner (Finance).
- Vitest: `cd app && npx vitest run` → 40 Tests grün.

## Status: ✅ Integration fertig, Build grün, **NICHT in main gemergt**

Branch: `integration/merge-all`. tsc · oxlint · `npm run build` · E2E-Smoke (34 Tabs/
5 Flows) · 40 Vitest · `npm audit` (0 Vulnerabilities) — alles grün. Der Betreiber
reviewt und entscheidet über die 3 deferred-Posten oben.
