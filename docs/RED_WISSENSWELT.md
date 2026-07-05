# 🗺 RED Wissenswelt — das zweite Gehirn als begehbares Universum

> Stand: 2026-07-05 · PRs #134 (Welten) + #135 (Funktionen).
> Code: `app/src/features/wissensgraph/` (`UniversumGraph.ts` = Daten,
> `RedWissensGraph.tsx` = Engine + UI, `RedGargantua.tsx` = Kino-Bereich).

Die Wissenswelt zeigt ALLE Daten (Notizen, Tags, Ziele, Fächer, Karten,
Gewohnheiten, Bücher, Rezepte, Kontakte, Orte) als eine verbundene 3D-Welt —
eine Engine (Canvas 2D, kein WebGL, keine Pakete), viele umschaltbare Welten.
Ein Modus = eine Layout-Funktion (~30–60 Zeilen) + optionale Akzente.

## Die 10 Welten (`GRAPH_STILE`, localStorage `redOs.graphStil`)

| Welt | Layout |
|------|--------|
| 🌌 Galaxy | Kräfte-Layout (Federn + Abstoßung) ums schwarze Loch |
| 🪐 Kugel | Alle Einträge auf einer Fibonacci-Sphäre |
| 💿 Scheibe | Galaxy, flachgedrückt wie eine Akkretionsscheibe |
| 🌳 Baum | Hierarchie: Stamm → Hub-Äste → Blätter-Reihen |
| 🧠 Gehirn | Zwei Hemisphären, Hubs = Areale, Zentrum = Hirnstamm; kein Eintrag wechselt die Seite seines Areals |
| 🧬 DNA | Doppelhelix (2 Windungen) entlang X, Einträge alternierend auf 2 Strängen; seitliche Kamera, Auto-Rotation aus |
| ☀️ Sonnensystem | Sonne statt Schwarzloch, Hubs = Planeten auf Ringen (r = 0.45 + i·0.17), Einträge = Monde; echte Kepler-Rotation (Band-Map: innere Bahnen schneller) |
| 🕸 Spinnennetz | Flaches Netz: Hubs auf Innenring, Einträge auf 3 diskreten Ringen im Hub-Sektor |
| ⚛️ Atom | Hubs = Kern-Cluster, Einträge auf 3 gekippten, kreisenden Elektronen-Schalen |
| ⏳ Zeitachse | X = echtes Notiz-Datum (`erstellt`), eine Spur je Space; Einträge ohne Datum ehrlich per Index; Auto-Rotation aus |

Dazu die Verweis-Karte **🕳 Black Hole (Kino)** → eigener Bereich „Gargantua"
(Interstellar-Look, bleibt eigenständig).

## Farb-Paletten (`GRAPH_PALETTEN`, localStorage `redOs.graphPalette`)

🎨 Standard · 🌈 Neon · 🟩 Matrix · ⬜ Mono — färben Kanten, Partikel, Pulse,
Neuronen und Hub-Labels **live** um (per Ref, ohne Engine-Neustart).

## Funktionen (PR #135)

- **🔍 Graph-Suche** (HUD rechts): Treffer bekommen Cyan-Ring, Rest dimmt;
  Enter = Fokus-Flug zum besten Treffer (Titel-Anfang > Enthält > Grad).
- **⭐ Favoriten-Glow**: Notizen mit `favorit=true` tragen immer einen goldenen
  Glow-Ring; ⭐-Toggle dimmt alles außer Favoriten.
- **📈 Live-Statistik**: Knoten/Fasern gesamt, je Typ, Top-3-vernetzte
  Einträge, Notizen ohne Querverbindung.
- **⏳ Zeitreise**: Slider blendet Notizen nach `erstellt`-Cutoff aus — das
  Netz wächst vor deinen Augen. Ehrlich beschriftet: nur Notizen tragen Datum.
- **💥 Klick-Impuls**: jeder Fokus-Klick (und jede Suche) schickt eine
  gestaffelte Licht-Puls-Welle über die Kanten des Knotens.
- **🚀 Start im Universum**: Toggle im Control Center (Ökosystem → 🎨 Look →
  Start). `RedLook.startInWelt` — die App bootet dann direkt in der
  Wissenswelt (gewinnt beim Start bewusst gegen die zuletzt gespeicherte
  Route, weil der Router bei jeder Navigation den Hash schreibt).
- **Kamera zeitbasiert**: Fokus-Flug/Zoom lerpen fps-unabhängig
  (`1 − 0.92^(dt/16.7)`) — gleiche Flugdauer auch auf langsamen Geräten.

## Debug/Test-Handle

`window.__uniGraph` = `{ stil, kamera: { blick, ziel, zoom, fokusId },
knoten: [{ id, titel, typ, hub, favorit, sx, sy, px, py, pz }] }`
(px/py/pz = rohe Layout-Koordinaten → messbare Welt-Geometrie in E2E-Tests).

## Bewusst NICHT gebaut (ehrliche „später"-Liste)

Aus der 30-Modi-/Funktions-Vision bewusst verschoben, statt sie halbfertig
vorzutäuschen: **VR-Modus, WASD/First-Person-Flug, Musik-Reaktion,
Fraktal-Infinite-Zoom, City/Ocean/Body/Vulkan/Bibliothek-Illustrationsmodi
(bräuchten Asset-Design), echte KI-Live-Vernetzung, Mehrsprachigkeit des
Graphen, Knoten frei ziehen (kollidiert mit deterministischen Layouts).**
Kandidaten für spätere Stufen; die Modus-Registry ist dafür vorbereitet
(ein neuer Modus = ein Layout-Zweig + ein Registry-Eintrag).

## Test-Suiten (Scratchpad, Playwright headless)

- `test-welten.mjs` (26): Panel, Geometrie je Welt (DNA-Bimodalität,
  Zeitachse-Ordnung, Planeten-Ringe, Netz-Ringe, Schalen, Hemisphären-
  Invariante), Kepler-Bewegung, Persistenz, Matrix-Pixel-Check, Gargantua-Link.
- `test-weltfunktionen.mjs` (21): Suche+Flug, Kein-Treffer-Toast,
  Favoriten-Ring (Pixel), Stats-Zahlen, Zeitreise ein/aus, Impuls,
  🚀-Toggle + Reload-Start im Universum.
- Regression: test-neuronen, test-universum, test-fokus, test-gravitation,
  test-gargantua-bereich.
