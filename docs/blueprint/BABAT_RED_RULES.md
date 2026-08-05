# BABAT RED — RULES (Produkt-Regeln des Blueprints)

> Ergänzt `RED_CONSTITUTION.md` (31+ Regeln **+ REGEL 33: die 50 Grundregeln
> und 5 Goldenen Regeln**, Nutzer-Auftrag 2026-07-09) und `CLAUDE.md`.
> Bei Kollision gewinnen Sicherheitsregeln (Tresor/Krypto/Privates) — immer.

## Die 10 Blueprint-Regeln

1. **Eine Änderung = ein Feature.** Kleine PRs, ein Thema, additiv.
2. **Keine Datei über 500 Zeilen.** Splitten statt wachsen (`ARCH-017`).
3. **Alles modular.** Neue Module NUR unter `apps/<domäne>/<modul>`, Rendering über
   die Registry (`registry/moduleRegistry.tsx`), nie neue Top-Level-Ordner.
4. **Alles funktioniert ohne KI.** Jeder Space hat einen deterministischen Kern;
   KI-Ausfall darf nie ein Feature unbrauchbar machen.
5. **KI ist optional.** KI-Funktionen sind Zusatzschicht über dem Gateway `kiChat`
   (Ops-Trace, Trust-Verifier); Privates (Tresor/Tagebuch/Intima/Keys) nie ans Modell.
6. **Obsidian/RED Brain ist das Langzeitgedächtnis.** Markdown + `[[Wikilinks]]`;
   wichtige Erkenntnisse landen als Notiz/MOC in `brain/`, nicht in Silos.
7. **Alle RED Spaces müssen verlinkt sein.** Jeder neue Space: Eintrag im
   Universum-Graph, in `spaceRegistry`, im Obsidian-Spaces-Index — keine Insel.
8. **Animationen sind wichtig, aber einstellbar.** Jede neue Motion respektiert
   `RedLook`-Effekt-Schalter und Performance-Stufen (Aus/Minimal/Standard/Premium).
9. **BABAT RED ist kein Dashboard, sondern ein digitales Betriebssystem.**
   Jede Funktion fragt: Was weiß der Rest des Systems darüber? Kontext, Historie,
   Beziehungen — oder es ist nur ein Widget.
10. **Eine visuelle Sprache für alle Agenten.** Jede neue oder angefasste UI folgt
    `docs/design/RED_VISUAL_STANDARD.md`. Das gilt ausdrücklich für Codex, Claude Code,
    Claude, Gemini, Cursor, Copilot und RED-Agenten. Dauerhafte Abweichungen werden
    zuerst im Standard dokumentiert, nicht still in einzelnen Komponenten eingeführt.

## Verdrahtungs-Checkliste für jeden neuen Space (6 Stellen)

1. `app/src/app/redOsSpaces.ts` — TabId/SpaceId + SPACES/LEGACY-Mapping
2. `app/src/registry/moduleRegistry.tsx` — Render-Thunk (lazy)
3. `app/src/registry/navigationRegistry` — Nav-Eintrag der Domäne
4. `app/src/app/redOsRouter.ts` — VALID_TABS (+ VALID_SPACES falls neue Domäne)
5. `app/src/database/schema.ts` — additiver, selbstheilender State (`xState(db)`-Muster)
6. Obsidian: `brain/red-ecosystem/obsidian/` — Space in den Index verlinken

## Verifikations-Pflicht (jede Welle)

- `npx tsc -b` = 0 Fehler · `npx oxlint .` = 0 Fehler · `npx vite build` ✓
- `node tools/validators/check-structure.mjs` grün
- Vanilla-App (`js/`, `index.html`) unberührt oder `node --check` grün + SW-Bump
- Kein Verlust von Nutzerdaten möglich (additive Schemas, self-heal)
