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

_folgt_

## Phase 3 — Entfernte Duplikate

_folgt_

## Phase 4 — Gefixte Bugs

_folgt_

## ⛔ Zur Entscheidung durch den Betreiber

_folgt_

## 🧪 Testpunkte

_folgt_
