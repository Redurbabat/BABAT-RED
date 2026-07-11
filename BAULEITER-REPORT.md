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

## ⛔ Betreiber-Entscheidungen (bitte du)

1. **Veraltete Team-Branches** (learning/quality/control/musik): Wholesale-Merge
   ist ausgeschlossen (würde Live-Inhalt löschen). Optionen:
   - **A)** Als „überholt" markieren/schließen — ihr Kern ist über frühere
     Merges bereits in `main` (wahrscheinlich für die meisten Wellen).
   - **B)** Gezielt einzelne, nachweislich fehlende Wellen **cherry-picken**
     (aufwändig, jede prüfen — sag welche Themen dir wichtig sind, z. B.
     „Team Control Settings/System" oder „Musik").
   - Empfehlung: erst prüfen, ob ein Thema in `main` fehlt, bevor irgendwas
     vom alten Branch geholt wird.
2. **Live-Gang:** Soll der aktuelle Stand (deine Branch) auf `main`/Vercel?
   Dann gib „auf main / live" frei.

## 🧪 5 Testpunkte (nach evtl. Live-Gang)
1. Learning → Lernkarten: Fachzeichnen importieren (105 Karten, keine Dopplung).
2. Tools → Garage/Workshop: Bild-Modus, Punkte antippen, 3D-Umschalter.
3. Elektriker-Quiz starten (164 Fragen, keine Wiederholungen).
4. Mobil (~390 px): Nav, Bottom-Leiste, keine abgeschnittenen Inhalte.
5. Einstellungen/System: lädt ohne Konsolenfehler.
