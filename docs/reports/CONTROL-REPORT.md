# ⚙️📊 Team Control — Report

> Kontrollzentrum von BABAT RED: **Seite A — RED Settings** (professionell,
> kategorisiert, durchsuchbar) + **Seite B — RED System** (Live-Diagnose).
> Revier: `app/src/apps/settings/`. Additiv, Vanilla unangetastet, keine
> Fremdlogik umgebaut (andere Module werden nur gelesen/verlinkt).

Branch: `claude/team-control-setup-sgxn76` · sw.js **v156** · Build grün ·
`tsc -b` + `oxlint` sauber · E2E: `test-control.mjs` 50/50 + Smoke 38 Tabs grün.

> **Live-Verdrahtung (main):** Team Control ist auf `main` als Tabs **`kontrolle`**
> (Seite A) und **`diagnose`** (Seite B) im `settings`-Space integriert (die Tabs
> `settings`/`system` zeigen weiterhin die klassische Ansicht bzw. die System-Gruppe).
> Alle internen Querlinks von Team Control zeigen auf `kontrolle`/`diagnose`.

---

## Verdrahtung (Module-Registry)

| Tab | vorher | jetzt |
|-----|--------|-------|
| `settings` | WowEinstellungen | **RedSettings** (Seite A) |
| `einstellungen` | WowEinstellungen | WowEinstellungen (klassische Ansicht bleibt erreichbar) |
| `system` | LernGruppe (Modul/Leistung/Fehler/Papierkorb) | **RedSystem** (Seite B) — die 4 Werkzeuge sind als Schnell-Links eingebettet, nichts verloren |

Neue Dateien (alle unter `apps/settings/`, Regel 10 — kein neuer Top-Level-Ordner):
- `control/RedSettings.tsx` + `control/services/SettingsProfilService.ts`
- `system/RedSystem.tsx` + `system/services/SystemDiagnose.ts`

---

## ✅ SEITE A — RED Settings

**BLOCK A1 — Struktur**
- ✅ 11 Kategorien mit Icons: Darstellung · Bewegung & 3D · Barrierefreiheit · Navigation · Sprache & Region · AI & Agenten · Arbeit & Zeit · Sicherheit · Daten · Benachrichtigungen · Über
- ✅ **Live-Suche** oben — filtert sofort über Titel + Beschreibung + Stichwörter aller Einstellungen; Trefferzähler; Kategorie-Leiste blendet bei aktiver Suche aus.
- ✅ Jede Einstellung: Icon + Titel + Kurzbeschreibung + Steuerelement (Toggle/Chips/Zahlfeld). **Sofort wirksam, kein Speichern-Knopf** (nutzt EinstellungenService + redLook direkt).
- ✅ **„Auf Standard zurücksetzen"** pro Kategorie (Darstellung/Bewegung).

**BLOCK A2 — Profi-Features**
- ✅ **Profile** (1-Tap): Baustelle · Lernen · Nacht · Fokus · Kino (builtin) + eigene Profile speichern/löschen. Ein Profil bündelt Theme + RED-Look + Kern-Settings. Aktives Profil wird markiert.
- ✅ **Export/Import als JSON** (`SettingsBundle`) — Setup aufs zweite Gerät übertragen; eigene Profile werden additiv übernommen.
- ✅ **Schnell-Umschalter-Kacheln** (Dunkel · Animation · 3D · Nav · Turbo · Glas) mit AN/AUS-Status.
- ✅ Beschreibungs-Zeilen als Mini-Tooltips an jeder Einstellung.
- ➡️ Deeplinks zu Fachbereichen (KI-Anbieter, Tresor, Datenschutz, Module, Leistung, Papierkorb, klassische Ansicht).

---

## ✅ SEITE B — RED System (Live-Diagnose)

**BLOCK B1 — Live-Performance**
- ✅ **FPS-Zähler live** (requestAnimationFrame, 1 Wert/s) + **60-s-Sparkline** (SVG) + Ruckler/s-Zähler (Frames > 50 ms).
- ✅ **Speicher**: DB-Größe (Ampel-Balken zu ~5 MB), JS-Heap (`performance.memory`), Browser-Quota inkl. IndexedDB (`navigator.storage.estimate`), localStorage gesamt.
- ✅ **Ladezeiten** (Navigation Timing: Seite geladen, DOM bereit).
- ✅ **Netzwerk** (online/offline live via Events, Verbindungstyp + Downlink).
- ✅ **Akku** (Level + lädt/entlädt via Battery API) → Hinweis „3D reduzieren bei < 20 %".
- ✅ **Gerät** (Browser, OS, CPU-Kerne, RAM-Schätzung, Service-Worker-Status).

**BLOCK B2 — Modul-Status & Health**
- ✅ **Modul-Ampel** 🟢🟡🔴 für 8 Bereiche (Learning, Brain, Finance, Projects, Health, AI, Musik, Kalender) — grün = aktiv, gelb = leer, rot = Struktur-Problem (crash-sicher gezählt).
- ✅ **Daten-Statistik** je Bereich (Anzahl + Kurzinfo).
- ✅ **Fehler-Log**: fängt `window.onerror` + `unhandledrejection` (bestehender FehlerLogService), Liste mit Zeitstempel, **Export als JSON**, Leeren, Opt-in Konsolen-Mitschnitt.
- ✅ **Storage-Health** (DB-Ampel, Quota-Warnung im Systemcheck).

**BLOCK B3 — Aktivitäts-Monitor**
- ✅ **„Was läuft gerade"**: Musik-Track (SoundEngine live), Lern-Zyklus-Phase, Sleep-Timer, KI-Aufrufe (RED Ops), Conductor letzter Lauf + Aufgaben-Erfolg, zuletzt geöffnete Tabs.

**BLOCK B4 — Werkzeuge**
- ✅ **Ein-Klick-Systemcheck** → Bericht „X grün, Y Warnung, Z kritisch" mit Zeilen (FPS, Speicher, Fehler 24 h, Integrität, Backup-Alter, Modul-Struktur).
- ✅ **Report exportieren** (kompletter Systemzustand als JSON — für Support/Bug-Report).
- ✅ **Daten-Integritätsprüfung** (doppelte IDs, verwaiste Finanz-Buchungen, doppelte Flashcards).
- ✅ **Performance-Test** (Canvas-Zeichnungen/ms) · **Cache leeren** · **Neu laden**.
- ➡️ Schnell-Links zu Leistung, Module, Papierkorb, Einstellungen.

---

## 100 VERBESSERUNGEN — Status

Die ⭐-Prioritäten der Backlog sind mit A + B bereits abgedeckt:

| ⭐ | Punkt | Status |
|----|-------|--------|
| 1 | Live-Suche über alle Einstellungen | ✅ |
| 2 | Kategorien mit Icons | ✅ |
| 5 | Profile (Baustelle/Lernen/Nacht) | ✅ |
| 6 | Export/Import als JSON | ✅ |
| 7 | Schnell-Umschalter-Kacheln | ✅ |
| 31 | Live-FPS-Graph | ✅ |
| 32 | Speicher-Anzeige | ✅ |
| 33 | Modul-Ampel | ✅ |
| 34 | Fehler-Log exportierbar | ✅ |
| 41 | Ein-Klick-Systemcheck | ✅ |

**Welle 1** (nach A + B): #55 Health-Score 0–100 (Gauge + Auto-Check beim Öffnen) ·
#97 Historie der Systemchecks (localStorage, Kappe 30) · #56 Trend „± Punkte seit
letztem Check" + Mini-Verlauf-Sparkline · #78 Modul-Nutzungs-Statistik der Woche
(aus `tabNutzungDieseWoche`) · #91/#92 togglebares **FPS-Overlay** (app-weit, in der
RedOsShell gemountet — Muster MiniPlayer) · #9/#11 **Änderungs-Verlauf** in Seite A
(protokolliert Profile/Presets/Reset/Import/Schnell-Kacheln, „🕘 Zuletzt geändert").

**Welle 2**: #63 **Datenwachstum-Chart** (1 DB-Größen-Probe/Tag, localStorage Kappe 30,
Flächen-Kurve + KB-Delta) + #52 Leak-Hinweis bei starkem Wachstum · #79/#80 **Tages-/
Wochen-Systemreport** (Ø Health-Score heute/Woche aus der Check-Historie) · #77 **selten
genutzte Module** markieren (sichtbare Nav-Module ohne Aufruf diese Woche → „Ausblenden
verwalten") · #22 **Reset-alles** mit 2-Klick-Bestätigung in Seite A (Theme/Look/Schrift
auf Standard, Nutzerdaten unberührt).

**Welle 3**: #85 **Sicherheits-Check** (Auto-Sperre · Tresor · Backup-Alter · externer
KI-Zugriff als Ampeln mit „Beheben →"-Deeplinks) · #84 **Datenschutz-Status** („nur lokal /
im Backup / immer privat" — Tresor/Tagebuch/Intima/Keys) · #58 **Externe Dienste** (konfigurierte
KI-/Sidecar-Endpunkte + no-cors-Erreichbarkeitstest, ehrlich gelabelt) · #16 **Settings-Deeplinks**
(Sprungmarke `redSettings.jumpKat` → RedSettings öffnet direkt die passende Kategorie).

**Welle 4**: #48 **Ø Umschaltzeit je Bereich** („langsamste Seite finden" — `app/tabPerf.ts`,
misst Navigation→Paint per Doppel-rAF, App-Hook in `navigate()`, warme Wechsel exakt) · #74
**Wartungs-Erinnerung** als dismissbares Banner (Backup fällig / DB kritisch → „Sichern →") ·
#99 **Onboarding-Legende** „So liest du dein System" (Ampeln/FPS/Score in Klartext, #94) ·
#100 **Support-Text kopieren** (kompakter Kurzreport in die Zwischenablage, Datei-Fallback, #81).

**Welle 5** (Seite A): #17 **Für dein Gerät empfohlen** (RAM/Kerne/Akku/reduced-motion →
Look-Vorschlag mit Begründung, 1-Tap-Übernahme; `GeraetEmpfehlung.ts`) · #19 **Barrierefreiheit-
Kategorie** (Bewegung reduzieren · Große Schrift · Glas reduzieren + reduced-motion-Status) ·
#12 **Konflikt-/Abhängigkeits-Hinweise** (3D/Animation aus → betroffene Effekte werden erklärt
& ausgegraut).

**Welle 6** (Seite A): #10 **Favoriten-Einstellungen** (Stern je Zeile → „⭐ Favoriten"-Sektion
oben, `SettingsPrefsService`) · #28 **Kategorien anordnen** (Anordnen-Modus mit ◀▶ je Chip,
Reihenfolge persistiert, „↺ Standard") · #20 **Entwickler-Bereich** (versteckt, 5× Tipp auf die
Version → Build-/Geräte-Infos + Links).

**Welle 7** (branch-only, komponenten-intern): #13 **Theme-Vorschau** (antippen zeigt das
Theme sofort, schwebende Leiste „✓ Übernehmen / ↩ Zurück" stellt das vorherige wieder her) ·
#49 **„Langsamste Seite"-Callout** über der Umschaltzeit-Liste · **Querlink-Angleichung** an die
Live-Wiring (`kontrolle`/`diagnose`), damit „Beheben →"/„Sichern →"/„System-Diagnose" korrekt landen.

**Welle 8** (branch-only, komponenten-intern): #14 **A/B-Theme-Vergleich** (⟷-Knopf in der
Vorschau-Leiste schaltet zwischen den letzten zwei Themes) · #64 **Sitzungsdauer** (seit
Seitenaufruf, via `performance.now()`) · #82 **Fehler-Häufigkeit-Trend** (7-Tage-Balken aus
dem Fehler-Log). Plus FPS-Overlay-Status im Aktivitäts-Panel.

**Welle 9** (branch-only, komponenten-intern): #54 **Auto-Reparatur** der Integritätsprüfung
(entfernt echte Doppel-IDs — behält den ersten — und macht verwaiste Buchungen konto-los;
Flashcard-Duplikate bleiben Hinweis-only, 2-Klick-Bestätigung) · #96/#95 **beruhigender
„Alles-ok"-Zustand** (wenn alles grün: nur Lob statt Alarm-Flut).

**Welle 10** (branch-only): #53 **Crash-Recovery-Hinweis** — Heartbeat (`app/crashWacht.ts`,
in `main.tsx` VOR dem Render, pagehide/visibility = sauberes Ende); nach unerwartetem Ende zeigt
RED System einen ruhigen Hinweis „deine Daten sind sicher (local-first)" mit Quittieren · #52
**Speicher-Leak-Frühwarnung** — markiert im Datenwachstum-Chart, wenn die letzten 3 Tagesproben
stetig steigen.

**Welle 11** (branch-only): #27 **Import-Vorschau** — eine importierte Einstellungs-JSON wird
erst als Übersicht gezeigt (Theme/Look/Schrift/Profile) und erst nach „Übernehmen" angewendet
(neue `parseBundle`-Funktion ohne Seiteneffekte) · #73 **System-Ereignis-Log** — nennenswerte
Aktionen (Systemcheck, Auto-Reparatur, Cache geleert, unerwartetes Ende) landen mit Zeit in
einem eigenen „🗒 System-Ereignisse"-Panel (`systemEreignisse.ts`, getrennt vom JS-Fehler-Log).

Zusätzlich ohne ⭐ schon erledigt: 3 (sofort-wirksam), 4 (Reset/Kategorie), 8 (Tooltips),
35 (Ladezeiten), 36 (Ruckler-Erkennung), 37 (Netzwerk-Monitor), 38 (Akku-Wächter),
39 (IndexedDB-Größe), 40 (Quota-Warnung), 42 (Daten-Integrität), 43 (Duplikat-Finder),
44 (Verwaiste-Daten), 47 (Benchmark), 55 (Health-Score kurz), 59 (Service-Worker-Status),
60 (Cache leeren), 65 (Geräte-Info), 66 („Was läuft gerade"), 67 (Timer), 68 (KI-Anfragen),
69 (Automations-Status), 70 (AI-Kosten via Ops), 71 (letzte Aktionen), 81 (Export für Support),
86–96 (schönes Dashboard, Ampel-Farben+Icons, Dark-Mode, mobil-optimiert, beruhigend/keine
Alarm-Spam). **Nächste Wellen** (3–5/Session, ⭐ zuerst): 9 (Änderungs-Verlauf), 13
(Theme-Vorschau), 16 (Setting-Deeplinks), 48 (Render-Statistik pro Modul), 55 (Health-Score
0–100 als Zahl), 79/80 (Tages-/Wochen-Report), 91/92 (FPS-Overlay-Widget).

---

## 🧪 Testpunkte

`node tools/e2e/test-control.mjs` (390-px-Viewport, gegen `react/`-Build):
1. Such-Feld vorhanden · 2. Kategorie-Leiste (10) · 3. Schnell-Kacheln (6)
4. Live-Suche filtert (Stundenlohn gefunden, Leiste weg) · 5. Schnell-Kachel schaltet Modus
6. Profil „Baustelle" → RED-Look = performance · 7. FPS-Panel · 8. Modul-Ampel (8)
9. Fehler-Log-Panel · 10. Aktivitäts-Panel · 11. Integritäts-Panel
12. Systemcheck liefert Bericht · 13. FPS misst live · 14. keine Page-Errors → **14/14 grün**.

Zusätzlich in `tools/e2e/smoke.mjs`: `settings/settings` + `settings/system` ergänzt → **37 Tabs grün**.

## ⛔ Bewusst nicht (Boden)
- Keine Fremdmodul-Logik umgebaut — Diagnose liest nur / verlinkt.
- Kein externer Dienst, keine KI-Pflicht — alles lokal gemessen.
- `performance.memory`/Battery/Network-Info sind Chromium-/geräteabhängig → sauber optional (fehlen still, kein Crash).
- Kein Auto-Merge auf `main` (Nutzer entscheidet „live").
