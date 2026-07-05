# RED OS Control Center — Vision & Stufenplan

> Nutzer-Vision (2026-07-05): **„RED soll sich nicht wie eine Website anfühlen,
> sondern wie ein Betriebssystem"** — Windows + Apple Vision Pro + Tesla +
> Google Earth + JARVIS. Der Nutzer kann ALLES anpassen, nicht nur Dark Mode.
> Dieses Dokument hält die komplette Vision fest und zerlegt sie in ehrliche,
> testbare Stufen. Basis ist das bestehende `settings/redLook.ts`
> (Display-Modus, Animations-Level, 3D-Level) — es wächst zum Control Center.

## Leitplanken (CTO)

- **Eine Stufe = ein PR**, immer mit tsc/oxlint/Build/Playwright grün.
- Jeder Schalter wirkt **sofort** (data-Attribute am `<html>` + CSS/Komponenten).
- `prefers-reduced-motion` gewinnt IMMER. Performance-Modi bleiben schnell.
- Keine neuen Pakete ohne Not (Canvas 2D statt three.js, CSS statt Libs).
- Additiv: bestehende Looks/Daten werden nie zerstört; unbekannte gespeicherte
  Werte fallen auf Defaults zurück (Validierung in `readStorage`).

## Stufenplan

| Stufe | Inhalt | Status |
|---|---|---|
| **S1** | **Boot-Sequenz** (OS-Start, 1×/Session, skippable), **Dock-Navigation** (Mac/Tesla, Desktop), **Ecken-Stil** (rund/modern/eckig, systemweit) | ✅ 2026-07-05 |
| S2 | Effekt-Schalter einzeln (Hover-Lift, Glow, Parallax, Space-Signaturen, Seiten-Übergang) als Feineinstellung — UND-Verknüpfung mit dem Animations-Level | ✅ 2026-07-05 (`RedLook.effekte` + `data-fx-*`; Ripple entfällt vorerst — es gibt keinen Ripple-Effekt im System) |
| S3 | Dashboard-Widget-Editor: Widgets ein/aus, Reihenfolge (↑/↓), Breite (halb/voll) — gespeichert in `DB.redOs.dashboardWidgets` | ✅ 2026-07-05 (Drag & S/M/L bewusst vereinfacht zu ↑/↓ + halb/voll — ehrlicher, robuster) |
| S4 | Design-Presets als 1-Klick-Bundles (Apple/Tesla/Interstellar/… setzen Modus+Ecken+Anim+3D+Theme zusammen) | ✅ 2026-07-05 (vorgezogen als Stufe 2, `settings/redPresets.ts`, 12 Presets, Navigation bleibt Nutzer-Wahl) |
| S5 | Navigations-Varianten: App-Grid (Startbildschirm) ✅ 2026-07-05 (als Stufe 6, NavStil 'grid'); Mini-Sidebar + Command-Center-Ausbau | teils offen |
| S6 | Performance-Profile (Battery Saver/Balanced/High/Ultra) → mappen auf Anim/3D/Effekte | ✅ 2026-07-05 (als Stufe 5; `settings/redPerformance.ts`; FPS-Anzeige kommt mit dem Developer-Panel S10) |
| S7 | Sound-Design (aus/minimal/sci-fi, WebAudio ohne Dateien, Standard AUS, AudioContext erst nach Opt-in) | ✅ 2026-07-05 (als Stufe 9) |
| S8 | Brain-Graph-Stile: Galaxy/Kugel/Scheibe/Baum | ✅ 2026-07-05 (als Stufe 9; Atlas-Layer existieren bereits im Atlas selbst) |
| S9 | Agenten-Personalisierung (Name/Farbe/Rolle/Persönlichkeit je Agent, in `DB.redOs.agentenConfig`) | ✅ 2026-07-05 (als Stufe 8; fliesst in Council, Chat UND System-Prompts; Chat-Verläufe bleiben an stabiler ID) |
| S10 | Developer-Panel (FPS, Speicher, DB-Inspektor, KI-Anbieter-Status) | ✅ 2026-07-05 (als Stufe 7; read-only, Tresor/Tagebuch ausgeschlossen, Keys nie sichtbar) |

**🎉 Plan abgeschlossen (2026-07-05):** Alle 10 Stufen sind umgesetzt — RED OS hat Boot, 3 Navigationsarten, Ecken-Stile, 12 Presets, Widget-Editor, Animation Engine, Performance-Profile, Sound, Graph-Stile, Agenten-Personalisierung und Developer-Panel. Weiterer Ausbau (Mini-Sidebar, FPS-Graph, mehr Widgets) läuft als normale Feature-Arbeit.

## Was S1 konkret liefert

- `RedLook` erweitert um `ecken` (`rund | modern | eckig`) und `nav`
  (`sidebar | dock`) — validiert, lokal gespeichert, als `data-ecken`/`data-nav`
  am `<html>`.
- **Boot**: `RedBoot` in `RedOsShell` — Logo + Ring + „RED OS wird gestartet",
  1,9 s mit Fade, Klick überspringt, `sessionStorage`-Merker (1×/Sitzung),
  erscheint nicht bei „Animation aus"/reduced-motion.
- **Dock**: `.red-dock` fixed unten Mitte (Glas, Magnify-Hover, aktiver Punkt
  in Space-Farbe, Suche-Knopf). Nur Desktop (≥ 841 px) — Mobile behält
  Header + Bottom-Nav. Sidebar wird im Dock-Modus ausgeblendet, Inhalt volle
  Breite.
- **Ecken**: gezielte Overrides für Panels/Karten/Chips/Buttons; „modern" =
  bisheriger Look (keine Regeln nötig).

## Nicht-Ziele von S1 (bewusst)

- Keine Farb-Wähler (gibt es bereits als Farb-Themes in den Einstellungen).
- Kein echtes Raymarching/WebGL — erst wenn ein Bereich es wirklich braucht.
- Keine 100 Module auf Vorrat — Module entstehen, wenn sie Inhalt haben
  (Prinzip aus AI_STACK.md: nichts auf Vorrat installieren).
