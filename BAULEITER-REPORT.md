# 👷 BAULEITER-REPORT — Finale Integration

Auftrag: `TEAM-BAULEITER-FINAL.md` — alle Team-Branches zusammenführen,
Duplikate lösen, sauberes Ergebnis vorbereiten. Betreiber-Vorgabe (aktuell):
**NICHT auf `main` pushen** — Ergebnis auf `claude/babat-worktree-setup-ra5u4v`
sichern und Schritt 5 (main/live) zur Freigabe vorlegen.

Stand: 2026-07-11 · Basis: aktueller `origin/main`.

---

## Schritt 1 — Überblick & Konflikt-Landkarte

Geprüft: Inhalts-Diff (`git diff origin/main..origin/<branch>`), nicht nur
Commit-Ahead (viele Branches wurden per Squash gemergt → Ahead ≠ offen).

### ✅ Bereits vollständig in `main` (0 Inhalts-Diff) — nichts zu tun
`team/core` · `team/apps` · `team/volt` (Elektro/Simulator) ·
`team/synapse` (Brain) · `team/scout` · `team/forge`

### ⚠️ Veraltete Branches — echte Arbeit, aber massive Löschungen ggü. `main`
| Branch | Inhalt | Diff ggü. main |
|---|---|---|
| `team/learning` | TL-Wellen bis W45 (217/400) | 677 Dateien, **−38 018** Zeilen |
| `claude/team-quality-improvements-…` | TQ bis 100/100 (A11y/Perf/Mobile) | 602 Dateien, **−35 031** |
| `haupt/main` | alt/divergiert | 555 Dateien, **−28 754** |
| `team/musik` | Musik Block 1 (Fundament) | 341 Dateien, **−10 933** |
| `integrate/night-shift` | Nachtschicht-Integration (alt) | 307 Dateien, **−7 585** |
| `night-shift-1` | Nachtschicht (bereits als #381 gemergt) | 273 Dateien, **−3 041** |
| `claude/team-control-…` | Team Control, 7 Wellen Settings/System | 290 Dateien, **−4 389** |

**Diagnose:** Diese Branches stammen aus der Zeit **vor** den vielen Parallel-
Merges, die `main` inzwischen aufgebaut haben. Die riesigen „Löschungen" sind
kein neuer Inhalt, sondern fehlender Live-Inhalt: Ein Wholesale-Merge würde
tausende Zeilen produktiven Codes **zurücksetzen** (Regressions-Bombe). Das
verstößt direkt gegen CLAUDE.md-Regel 2 („`main` und Arbeits-Branche sind
divergiert — niemals blind mergen"). Darum: **NICHT wholesale gemergt.**

---

## Schritt 3 — Duplikate lösen (⭐ Hauptwunsch)

Analyse des aktuellen `main`-Inhalts (Frage-Text normalisiert: Kleinschreibung,
nur Buchstaben/Ziffern):

- **Karteikarten-Bibliothek:** 664 Karten → **0 echte Duplikate.**
  - „die Baustelle?" (2×) = **kein** Duplikat (Französisch `le chantier` vs.
    Englisch `construction site`).
  - „Drehrichtung eines Drehstrommotors?" (2×) = derselbe Elektro-Fakt in zwei
    **verschiedenen Fächern** (Grundlagen + Fachzeichnen). Grenzfall, aber:
- **Elektro-Quiz:** 164 Fragen → **0 Duplikate.**
- **Import ist bereits duplikatsicher:** `FlashcardsService` prüft beim Import
  `db.flashcards.some(c => c.front === norm)` → selbst beim Import beider Pakete
  entsteht **kein** Duplikat in den Nutzerdaten.

**Fazit:** Die vom Auftrag befürchtete Massen-Dopplung (Learning ↔ VOLT etc.)
ist in `main` **nicht eingetreten** — die Kartenbestände wurden bei den früheren
Merges bereits sauber gehalten bzw. die veralteten Doppel-Branches wurden nie
wholesale gemergt. **Keine Karten nach `/legacy/` verschoben, weil es keine
echten Duplikate zu entfernen gibt.** (Ehrlicher Bericht statt Schein-Aufräumen.)

---

## Schritt 4 — Funktions-Check
- `npm run build` ✓ · `tools/e2e/smoke.mjs` → 34 Tabs, 5 Kern-Flows, **0 JS-Exceptions**.
- Der aktuelle `main`-Stand (inkl. meiner Tools-100-Arbeit bis v141) läuft sauber.

---

## Schritt 5 — Auf `main` bringen ⛔ ANGEHALTEN
Betreiber-Vorgabe „nicht auf main jetzt" hat Vorrang. Ergebnis liegt auf
`claude/babat-worktree-setup-ra5u4v`. Kein Tag gesetzt, kein Live-Gang.

---

## Schritt 6 — „ordne es ein und sollten dabei sein" (learning/quality/control/musik)

Betreiber-Auftrag: die 4 Team-Branches **nicht abwimmeln, sondern einordnen** —
was echt neu ist, additiv holen; was schon in `main` steckt oder nur ein
divergierter Umbau ist, ehrlich als solches benennen. Kein Wholesale-Merge
(würde Live-Inhalt löschen, CLAUDE.md-Regel 2). Ergebnis:

### 🎛 Team Control — INTEGRIERT ✅
Als **neue Tabs** additiv geholt (kein Ersatz bestehender Settings):
- `kontrolle` → **RED Settings** (Geräte-Empfehlung, Profil, Logs, Prefs)
- `diagnose` → **RED System-Diagnose** (Sicherheit, System-Diagnose, FPS-Overlay)
6-Punkt-Verdrahtung (moduleRegistry, navigationRegistry, redOsSpaces,
redOsRouter, System-Hub). Beide rendern sauber, tsc/build/E2E grün.

### 🎓 Team Learning — SELEKTIV INTEGRIERT ✅
Genuin neue, self-contained Dateien additiv übernommen + verdrahtet:
- **kartenBibliothekV2.ts** (+200 Karten, 5 Fächer) → in FlashcardsView
  gemergt (`[...V1, ...V2]`). Bibliothek jetzt **864 Karten / 21 Fächer**
  (vorher 664). Gleiche Fach-Namen ⇒ duplikatsicherer Import ins bestehende Fach.
- **seedTuerkisch.ts** (Türkisch-A1-Startnetz, 12 Knoten) → neuer Seed-Button
  „🌱 Türkisch A1" im Lern-Graph (Muster Deutsch/Kurmancî-Seed).
- **KartenText.tsx** (Cloze-Lücken `{{Wort}}` + Markdown-light) → ersetzt das
  einfachere `MdLight` in der Karten-Ansicht → **Lückentext-Karten** funktionieren.
- **LeseStatService.ts** (Wörter/Woche, geräte-lokal) → an den „🕸 Gelesen"-Knopf
  im Reader gehängt (zeigt „📊 N Wörter diese Woche").

**NICHT übernommen** (ehrlich, mit Grund): `SchuleListen/Noten/Woche.tsx` sind
ein **divergierter SchuleView-Umbau** — sie brauchen SchuleService-Funktionen
(`setFachIcon`, `toggleFachArchiv`, `addAbsenz`), die es im aktuellen `main`
NICHT gibt. Sie würden gegen `main` nicht kompilieren und nur mit dem alten,
divergierten SchuleService + SchuleView-Umbau laufen → Regressionsrisiko. Der
Schule-Kern steht in `main` bereits funktionsfähig.

### 🎚 Team Quality — TEIL-INTEGRIERT ✅ (Rest überholt)
- **`.github/workflows/ci.yml`** (einzige genuin neue Quell-Datei) additiv
  geholt: tsc + oxlint + build (app/) und `node --check` (js/) bei PR/Push —
  genau die Checks aus RED_CONSTITUTION.md. (Läuft erst, wenn Actions im Repo
  aktiviert sind — heute inert, aber korrekt dokumentiert.)
- Der übrige Quality-Diff sind **Build-Artefakte in `react/`** + Änderungen an
  inzwischen divergierten Dateien (A11y/Perf/Mobile-Wellen). Ihr Kern ist über
  frühere Merges bereits in `main`; ein Wholesale-Merge würde Live-Code löschen.

### 🎵 Team Musik — BEREITS IN `main` ✅
`apps/home/music/` (RedMusic + MiniPlayer/Visualizer/Gesten/Fokus-Statistik)
und der `music`-Tab sind über die Parallel-Session-Merges (#377/#384/#387/#389)
schon vollständig live. Nichts zu tun.

---

## ⛔ Betreiber-Entscheidung (bitte du)

**Live-Gang:** Der Integrationsstand liegt auf `claude/babat-worktree-setup-ra5u4v`
(NICHT auf `main`, laut deiner Vorgabe). Wenn du „auf main / live" freigibst,
bringe ich Control + Learning-Auswahl + CI-Workflow nach `main` (Vercel deployt
dann automatisch).

## 🧪 5 Testpunkte (nach evtl. Live-Gang)
1. Learning → Lernkarten: Fachzeichnen importieren (105 Karten, keine Dopplung).
2. Tools → Garage/Workshop: Bild-Modus, Punkte antippen, 3D-Umschalter.
3. Elektriker-Quiz starten (164 Fragen, keine Wiederholungen).
4. Mobil (~390 px): Nav, Bottom-Leiste, keine abgeschnittenen Inhalte.
5. Einstellungen/System: lädt ohne Konsolenfehler.
