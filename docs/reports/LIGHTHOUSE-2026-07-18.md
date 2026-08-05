# 🔦 Lighthouse-Lauf 2026-07-18 (500er #474)

> Lighthouse 13.4.0, headless Chromium, statischer Server gegen `react/` (Build v203),
> Standard-Mobile-Simulation (4× CPU-Drossel + langsames 4G). Absolute Zeiten sind
> dadurch bewusst pessimistisch — die RELATIONEN und Chancen zählen.

## Ergebnis

| Kategorie | Score |
|---|---|
| Performance | 37 (unter Mobil-Drossel; FCP 6,4 s · LCP 7,6 s · TBT 1,1 s) |
| **Accessibility** | **95** ✅ (bestätigt die A11y-Runden R1–R15 + Welle P5) |
| **Best Practices** | **96** ✅ |

## Chancen (aus dem Lauf)

1. **Reduce unused JavaScript — 467 KB / ~1,35 s.** Größter Posten. Der dickste
   Einzel-Hebel dieser Session ist bereits umgesetzt: die Nav-Badges luden
   LexisService+ts-fsrs+LernenService+FinanzenService statisch in den Boot-Pfad
   (~100 KB) → jetzt lazy (`registry/navigationBadges.ts`). Der verbleibende
   Rest steckt im index-Chunk (~311 KB) + Vendor (React) — weitere Splits wären
   Architektur-Arbeit (Shell-Code aufteilen), kein Quick-Win.
2. **Reduce unused CSS — 58 KB.** `index.css` ist EINE globale Datei (183 KB);
   ein Split je Domäne wäre invasiv und riskiert die Ansicht → als Vorschlag
   dokumentiert, bewusst nicht in dieser Welle.
3. **Fonts: kein Handlungsbedarf** — die App nutzt System-Fonts, kein
   render-blockierendes Google-Fonts-Laden im Build.

## Ehrliche Einordnung

- Die Sandbox-Maschine + Drossel überzeichnen die absoluten Zeiten; auf echten
  Geräten startet die App spürbar schneller (kein Netzwerk: localStorage-first).
- A11y 95 und Best Practices 96 sind das Ergebnis der systematischen
  A11y-/Audit-Wellen — der Wert dieser Arbeit ist damit extern gemessen.
- Nächste echte Performance-Hebel (Vorschläge, je eigener PR):
  a) index-Chunk weiter splitten (Shell vs. Dashboard-Route),
  b) CSS je Domäne aufteilen,
  c) `modulepreload`-Liste kuratieren (Kalender-/Gewohnheiten-Service laden früh).

## Nachtrag (gleiche Session, Welle P8 — Boot-Pfad-Diät umgesetzt)

Die „unused JavaScript"-Chance wurde direkt angegangen:
- `database/redOsState.ts` NEU: ros()/leseRedOs() aus dem großen WissenService
  extrahiert (WissenService re-exportiert — alle ~120 Importe unverändert).
  Eager-Nutzer (PaletteService, Musik-Engines, core/consent) hängen jetzt am
  Mini-Modul statt am Notizen-Service.
- App.tsx lädt CreatorService (eigenes Theme) und RegelService (Automation)
  jetzt dynamisch; die Befehlspaletten-Notiz lädt WissenService erst beim Klick.
- Messwerte: index-Chunk 311 → 237 KB (−74 KB); KalenderService,
  GewohnheitenService, HomeService und WissenService sind komplett aus der
  modulepreload-Liste verschwunden (vorher 9 Einträge, jetzt 6 kleine).
