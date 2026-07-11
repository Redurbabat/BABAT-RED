# 🚦 RED Performance-Budget

> Wächter: `npm run test:perf` (`tools/perf/perf-budget.mjs`) — läuft gegen den
> **gebauten** Stand (`react/`). Vorher `cd app && npx vite build`.
> Ergänzt die Detail-Analyse `node tools/perf/chunk-analyse.mjs`.

## Was der Wächter garantiert

1. **Kein Schwergewicht im Initial-Load.** Diese Chunks MÜSSEN lazy bleiben —
   ein versehentlicher statischer Import würde die erste Seite massiv aufblähen:
   - `maplibre-gl` (~264 kB gzip) — nur im Atlas-Kartenview
   - `recharts` / `chartTheme` (~94 kB gzip) — nur in Chart-Views (Finance/Health/Gym)
   - `kantone` (CH-Geodaten, ~32 kB gzip) — nur im Atlas
   - `ecosystem` / `lexikon` (große Datenpakete) — als Asset/lazy, nie im Initial-Chunk
2. **Initial-Gzip-Budget ≤ 300 kB.** Ist-Stand bei Einführung **~234 kB gzip**
   (16 Chunks). Der Puffer fängt normales Wachstum ab, aber ein neu eager
   geladenes Schwergewicht (sofort +90…260 kB) bricht den Lauf ab.

Exit 0 = im Budget, 1 = verletzt, 2 = Build fehlt.

## Ist-Stand (Messung bei Einführung)

Gesamt-Bundle: ~4.2 MB roh / ~1.33 MB gzip über 241 Assets — davon ist der
**Initial-Load nur ~234 kB gzip**, der große Rest lädt lazy pro Route. Die
Code-Splitting-Gesundheit ist also gut: maplibre/recharts/kantone/ecosystem/
lexikon sind alle korrekt vom kritischen Pfad abgesplittet (per Wächter fixiert).

Größte Einzel-Chunks (lazy): maplibre-gl 264 kB gz · recharts(„chartTheme") 94 kB gz
· vendor 98 kB gz · index 53 kB gz.

## Offener Optimierungs-Kandidat (bewusst NICHT unilateral umgesetzt)

Auf dem Initial-Pfad liegen zusätzlich **LernenService (~24 kB gz)** und
**LexisService (~21 kB gz)** — zusammen ~45 kB gzip (~20 % des Initial-JS). Ursache
(statische Import-Kanten, gemessen):

- `registry/navigationRegistry.ts` → `heutePlan` (LexisService) — für das
  „Heute"-Nav-Badge; wird bei **jedem** Nav-Render gerufen.
- `app/DashboardHeute.tsx` / `DashboardNeueWidgets.tsx` → `anstehendePruefungen`
  (LernenService) — für die „Heute"/Prüfungs-Widgets der Landing-Seite.
- `app/DashboardExtraWidgets.tsx` → `leseLexis` (LexisService).
- `home/lifegps/LifeGpsService.ts` + `home/discover/DiscoverService.ts` ziehen
  beide Services ebenfalls.

**Warum offen gelassen:** Diese Kanten versorgen die **Landing-Seite** (wichtigster
Screen) und liegen teils in der Learning-Domäne (dort laut Auftrag nur Bugs, keine
Umbauten). Ein Deferral (dynamische Importe + Nachladen nach First Paint) würde die
Widgets/Badges kurz leer zeigen und dann füllen — eine sichtbare Verhaltensänderung.
Das ist eine bewusste Produkt-/Architektur-Entscheidung (RED-Regel „große
Entscheidungen nie automatisch") und gehört dem Betreiber vorgelegt, nicht im
Vorbeigehen umgebaut.

**Mögliche Richtungen (falls gewünscht):**
- A) Badge-Werte + Widget-Daten nach First Paint per `await import(...)` nachladen
  (Landing rendert sofort, Zahlen erscheinen ~100 ms später). ~45 kB gz Ersparnis.
- B) Nur die wenigen genutzten Funktionen (`heutePlan`/`anstehendePruefungen`) in
  ein schlankes, tree-shakebares Teilmodul auslagern — größerer Umbau in der
  Learning-Domäne, deshalb nur mit ausdrücklicher Freigabe.
- C) So lassen: 234 kB gz Initial ist für eine reichhaltige Local-First-OS-App
  vertretbar; das Badge ist ein Kern-Motivator für tägliche Lerner.
