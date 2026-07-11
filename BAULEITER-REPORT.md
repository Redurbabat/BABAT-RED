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

## Schritt 7 — Gesamt-Branch-Survey („schau alle Branchen ob noch etwas gibt")

Methode: für **alle ~200 Remote-Branches** die netto-neuen Quelldateien
(`app/src/**/*.ts(x)`, `js/**/*.js`) gegen den aktuellen `main`-Dateibestand
verglichen (nicht Commit-Ahead, sondern echter Datei-Inhalt).

**Befund:**
- **~180 Branches** sind entweder schon in `main` gemergt ODER veralteter
  Vor-Umbau-Code mit `app/src/features/`-Altpfaden (die Struktur heißt heute
  `app/src/apps/<domäne>/`). Ihre „neuen" Dateien sind in Wahrheit die
  gelöschten Alt-Versionen → ein Merge würde Live-Inhalt zurücksetzen. **Nicht
  angefasst.**
- Echte, in `main` fehlende Module (0-Treffer-geprüft) stecken in **3 Branch-
  Familien**: `team/apps` (23 Module), `night-shift-1` (8 Atlas-Dateien),
  `claude/lexis-wire-batch2` (9 Lexis-Dateien).

### ✅ Integriert aus `team/apps` (5 Wellen, alle additiv, tsc/oxlint/build/smoke/Playwright grün)
| Welle | Modul | Verdrahtung |
|---|---|---|
| 1 | 🤒 Symptom-Tagebuch · 🩺 Arzttermine · 🧘 Dehnpausen-Timer | Schema `SymptomEintrag`/`ArztTermin` + Panels in GesundheitView |
| 2 | 🗂 **RED Board** (Kanban, eigener Tab) | Schema `BoardKarte` + `redOs.projektBoard` + 6-Punkt-Tab |
| 3 | ✅ Survival-Checklisten · 🔧 Auto-Service-Zeitachse | in RedSurvival / AutoView |
| 4 | 💵 Bargeld-Zähler · 📅 Jahres-Poster | in FinanzenView / RedErfolge |
| 5 | 😴 Schlaf-Score-Korrelation | in GesundheitView |

### 🚫 Aus `team/apps` bewusst NICHT integriert (mit Grund)
- **Medikamente / Blutdruck-Verlauf**: `main` hat eigene Versionen (500er #280) →
  wäre Doppel.
- **MissionenExtras** (XP-Herkunft/Quartals-Saison): braucht 7 Funktionen aus
  team/apps' **divergiertem** MissionService (Belohnungs-/Saison-Subsystem) →
  Regressionsrisiko.
- **BaustelleMaterial · IceKarte**: brauchen neue Service-Funktionen
  (`BaustelleService.material`, `NotfallService.setzeNotfallInfo`) + Schema —
  machbar, aber eigene kleine Wellen nötig.
- **InvestitionenPanel · ReiseWetter · DashboardAlltagWidgets**: machbar, aber je
  eigene Verdrahtung (Investitionen-Service / externe Wetter-API + `live`-Flag /
  Widget-Registry).

### ✅ Nachgezogen nach dem ersten Live-Gang
- **team/apps Welle 6**: 📈 Investitionen-Panel · 🧱 Baustelle-Material
  (Typ MaterialPosten + `db.baustellenMaterial`) · 🆘 ICE-Notfallkarte
  (`db.notfallInfo` + setzeNotfallInfo).
- **`claude/lexis-wire-batch2` Welle 7 — alle 9 Dateien integriert**:
  🔗 Kollokationen · 🪜 Lernpfad (`lexisNiveauLeiter`) · 🗂 Sammlungen
  (`LexisWort.sammlungen`) · 🎙 Sprechen (RecordingService + IndexedDB,
  `LexisAufnahme`) · 🎯 Ziele (`LexisZiel`) — als 5 neue Tabs in LexisView.

### ⏳ Noch offen (bewusst, braucht eigene dedizierte Welle)
- **`night-shift-1` — 8 Atlas-Dateien** (Länder-Statistik, Zeit-Quiz, Ländergrenzen,
  Hauptstadt-Wetter, Sonnenstand): brauchen **5 divergierte `WeltService`-Funktionen**
  (exportLernstand/lernStreak/weltStatistik/wochenAktiv + `punktWetter`), die es in
  `main` nicht gibt, plus Verdrahtung in den divergierten `AtlasLand` → echtes
  Regressionsrisiko, darum NICHT im Schnelldurchlauf. Bei Bedarf als eigene Welle.
- **`redai/welle38`**: Vitest-Testdateien → braucht die vitest-Dependency
  (eigener Entscheid).
- team/apps Reste (Reise-Wetter = externe API + `live`-Flag; Alltag-Widgets =
  Widget-Registry; MissionenExtras = divergierter MissionService).

---

## Schritt 8 — INTEGRATION (Prinzip „verweben statt löschen", TEAM-BAULEITER-INTEGRATION.md)

Kursänderung: **kein Auto-Merge in main** (Human Gate), alle Teams sichten,
Überschneidungen verweben, nichts verwerfen. Stand: alles auf
`claude/babat-worktree-setup-ra5u4v`, PR **#394 offen (NICHT gemergt)**.

### ✅ Verwoben/integriert auf der Branch (tsc/oxlint/build/E2E je grün)
| Team | Was | Wie verwoben |
|---|---|---|
| control | RED Settings + System-Diagnose | additive Tabs; main #390 (tabPerf/FpsOverlay) sauber dazugemergt |
| learning | +200 Karten · Türkisch-Seed · Cloze · Reader-Stats | in bestehende Views/Graph |
| quality | ci.yml | additiv |
| synapse | Brain/Graph-Pflege | via main (#388/#393) eingemergt |
| **musik** | **MEGA-500: 19 Komponenten + 21 Services** (DJ, Playlists, YouTube, BPM, Metronom, Gym, PlayerEngine, 3D-Visualizer …) | mega saß sauber auf main → music/-Ordner als **Superset** übernommen; Schema-Felder additiv verwoben (nicht wholesale, damit Board/Lexis/apps-Felder bleiben) |
| apps | RED Board (Kanban) · Gesundheit-Vorsorge (4) · Auto-Zeitachse · Bargeld · Jahres-Poster · Survival · Investitionen · Baustelle-Material · ICE-Karte | je Schema-Feld + Verdrahtung |
| apps/lexis-batch2 | 5 Lexis-Bereiche (Kollokationen/Lernpfad/Sammlungen/Sprechen/Ziele) | 5 Tabs in LexisView |
| core/volt/forge/scout(Basis) | — | bereits vollständig in main (0 Inhalts-Diff) |

**Keine echten Duplikate gefunden** → nichts nach `/legacy/` verschoben (ehrlicher
Bericht statt Schein-Aufräumen). Karten/Quiz duplikatsicher beim Import.

### ⛔ Zur Betreiber-Entscheidung (spec: „Dependency/unklar → vorlegen, nicht raten")
1. **team-scout — 4 Utils, ALLE mit neuer Dependency:**
   `sanitize.ts` (**dompurify**), `htmlZuMarkdown.ts` (**turndown**),
   `webVitals.ts` (**web-vitals**), `validate.ts` (**zod**). `sanitize` ist ein
   echter Sicherheitsgewinn (EIN Sanitizer für alle `dangerouslySetInnerHTML`-
   Pfade — KI/Crawler/Import), verlangt aber die Dependency **und** das Verweben
   in 6 divergierte Render-Dateien. RED hat bisher bewusst KEINE solchen Deps
   (eigener ZIP-Reader/BM25/Edit-Distance statt jszip/Vektor-DB). → **Deine
   Freigabe nötig:** dompurify (empfohlen, Security) · turndown/web-vitals/zod
   (optional).
2. **Atlas (night-shift-1) — 8 Dateien:** brauchen 5 divergierte
   `WeltService`-Funktionen + Verdrahtung im divergierten `AtlasLand` →
   Regressionsrisiko, eigene Welle nötig.
3. **redai/welle38:** Vitest-Testdateien → braucht die **vitest**-Dependency.
4. **team/apps-Reste:** Reise-Wetter (externe API), Alltag-Widgets (Widget-
   Registry), MissionenExtras (divergierter MissionService).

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
