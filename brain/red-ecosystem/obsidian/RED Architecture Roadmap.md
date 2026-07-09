# RED Architecture Roadmap

> Teil von [[RED Master Blueprint]] · Matrix-IDs ARCH-001..020 ·
> Technik: `docs/architecture/APP_MAP.md`, `docs/architecture/ARCHITECTURE.md`, `RED_CONSTITUTION.md`

## Ist-Architektur (Boden — nicht verhandelbar)
- **Local-first, browser-only:** Daten in `localStorage` (`meinOrganizer_v4`) + IndexedDB;
  E2E-Backup (nur Chiffrat) optional. RED betreibt keine Server.
- **11 Domänen** unter `app/src/apps/` · Rendering via `registry/moduleRegistry.tsx` ·
  Navigation via `navigationRegistry` · Routing `redOsRouter.ts`.
- **Kernel:** EventBus + Suche 2.0 + Automation-Regeln + Global-Graph (BABAT Kernel, #170)
  und `apps/ai/kernel/` (Intent-Router, Context-Engine, Tool-Registry, UntrustedContent).
- **KI-Gateway:** ein Choke-Point `kiChat` (Groq/OpenRouter/DeepSeek/Anthropic/Ollama) →
  Ops-Trace, Trust-Verifier, Conductor.
- **Sidecars:** `sidecarFetch` (Token/Timeout/Audit/Kill-Switch) für selbstgehostete Dienste.

## Ausbau-Reihenfolge
| Phase | Baustein | ID |
|---|---|---|
| V1 | Feature-Flags zentral | ARCH-007 |
| V1 | Animations-Engine-Stufen (Aus/Minimal/Standard/Premium) | ARCH-008 |
| V1 | Undo/Redo global + Papierkorb | ARCH-009/010 |
| V1 | Fehler-Log-Panel | ARCH-016 |
| V2 | Performance-Monitor je Modul | ARCH-012 |
| V2 | Hintergrund-Worker (schwere Jobs) | ARCH-013 |
| V2 | i18n (Grundlage für Lexis-Immersion) | ARCH-015 |
| Future | Plugin-API / SDK | ARCH-014 |

## Regeln (Kurzform — voll in `docs/blueprint/BABAT_RED_RULES.md`)
1 Änderung = 1 Feature · ≤500 Zeilen/Datei · Module nur unter `apps/<domäne>/<modul>` ·
additive selbstheilende Schemas (`xState(db)`-Muster) · 6-Punkt-Verdrahtung je neuem Space ·
jede Welle: tsc/oxlint/build + Struktur-Validator grün · Vanilla-App nie brechen.

## Verknüpfung
[[RED Master Blueprint]] · [[RED Ecosystem MOC]] · [[RED Spaces Index]] · [[RED Lexis Roadmap]]
