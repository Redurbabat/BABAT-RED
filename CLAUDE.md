# CLAUDE.md — Projekt-Gedächtnis für BABAT RED

> Diese Datei liest Claude Code beim Start **automatisch**. Sie hält fest, **was schon
> gemacht wurde** und **welche Regeln gelten**. Ergänzt `docs/architecture/ARCHITECTURE.md` (Vanilla-Schichten)
> und `app/README.md` (React-App). Bei Widerspruch gilt: diese Datei zuerst lesen, dann handeln.
> Für jede UI-Arbeit ist zusätzlich `docs/design/RED_VISUAL_STANDARD.md` verbindlich.
> Dessen aktueller Standard ersetzt ältere Aurora-, Neon- und „Maximal-Wow"-Vorgaben.

---

## 1. Das Projekt in einem Satz

BABAT RED ist ein deutschsprachiger persönlicher Allround-Organizer (Kalender, Schule,
Arbeit/Baustelle, Finanzen, Gewohnheiten, Elektriker-Lernbereich u. v. m.), lokal-first
mit Ende-zu-Ende-Verschlüsselung (Passwort-Tresor: PBKDF2 + AES-GCM), optionalem
Supabase-Cloud-Sync. Daten liegen in `localStorage` (Key `meinOrganizer_v4`).

## 2. Es gibt ZWEI parallele Apps im selben Repo

| App | Pfad live | Quelle | Status |
|-----|-----------|--------|--------|
| **Vanilla** (die echte, produktive App) | `/` | `index.html`, `js/*.js`, `sw.js`, `style.css` | Live, gepflegt, schön gestylt |
| **React-Neubau** (Parallel-Port) | `/react/` | `app/` (Vite+React+TS), Build in `react/` | Bewusst **optisch vereinfacht** — Fokus lag auf Datei-/Code-Organisation, NICHT auf dem Aussehen |

- Die **Vanilla-App auf `/` ist die echte App des Nutzers.** Sie hat Vorrang.
- Die React-App unter `/react/` ist eine parallele Neuimplementierung aller 22 Bereiche
  in sauberer `features/<modul>/{services,components,data}`-Struktur mit typisiertem
  `app/src/database/schema.ts`. Sie ersetzt die Vanilla-App NICHT.

## 3. Deployment (Vercel)

- Vercel-Projekt: **`red-bbt/babat-red`**, Produktions-Domain: **`babat-red.vercel.app`**.
- Vercel deployt **automatisch den `main`-Branch** als statische Seite (Repo-Root, kein Build-Schritt).
- Damit etwas live geht, muss es auf `main`. Der Weg: **Branch → PR → merge** (Vercel deployt dann automatisch).
- ⚠️ **Claude kann Vercel nicht selbst erreichen/testen** (Sandbox blockiert externe HTTPS).
  Nach dem Merge muss der **Nutzer im Browser prüfen**. Immer den SW-Cache-Hinweis geben (siehe unten).
- Wenn `/react/` mal nicht lädt: fast immer eine Vercel-Einstellung (Root Directory / Framework-Preset).

## 4. HARTE REGELN (immer befolgen)

0. **AI-Handoff zuerst:** Wenn eine neue KI oder neue Session an BABAT RED arbeitet,
   zuerst `AI_START_HERE.md`, **`RED_CONSTITUTION.md` (31 bindende Engineering-Regeln,
   Nutzer-Auftrag 2026-07-06 — gilt für JEDE KI)**, `AGENTS.md`, diese Datei,
   `docs/vision/VISION.md`, `docs/design/RED_VISUAL_STANDARD.md` und `docs/roadmap/ROADMAP.md` lesen. Für Health/Learning/Brain-Ausbau zusätzlich
   `docs/RED_OS_NEXT_EXPANSION_PLAN.md` und `docs/RED_HEALTH_OS_BLUEPRINT.md`.
1. **Nie die Vanilla-App kaputt machen.** Änderungen dort möglichst **additiv** und **lokal**.
   Faustregel aus docs/architecture/ARCHITECTURE.md: *Eine Änderung = eine Datei.*
2. **`main` und Arbeits-Branches sind divergiert.** Der alte Arbeits-Branch
   `claude/grade-notes-website-j0iy2z` enthält teils andere/ältere Vanilla-Stände als `main`.
   → **Niemals** diesen Branch blind nach `main` mergen (Konflikte in produktiven Dateien!).
   Stattdessen gezielt einzelne Dateien/Features **additiv** auf einen frischen Branch von `origin/main` übernehmen.
3. **Jede Änderung vor dem Merge verifizieren:**
   - JS: `node --check <datei>` (Syntax) +, wenn möglich, Render-Test via Playwright
     (Chromium `/opt/pw-browsers/chromium-*/chrome-linux/chrome`, `--no-sandbox`), Seite statisch
     ausliefern (`python3 -m http.server`), Funktionen rendern und auf Exceptions prüfen.
   - React (`app/`): `npx tsc -b` + `npx oxlint .` müssen sauber sein.
4. **Bei jeder Änderung an gecachten Dateien den Service-Worker-Cache bumpen:**
   `sw.js` → `const CACHE="babat-red-vNN"` hochzählen. Sonst sieht der Nutzer alte Dateien.
   Dem Nutzer immer sagen: **Seite hart neu laden** nach Deploy.
5. **Keine Funktionalität entfernen** — nur hinzufügen/reparieren. Externe-API-Features
   (KI, Live-Kurse, Wetter) sind hier nicht testbar → UI+Verdrahtung verifizieren, das genügt.
6. **Sicherheit:** Tresor-Krypto (PBKDF2 250 000 Iter., AES-GCM, Prüfwert `BABAT_RED_VAULT_V1`)
   nie abschwächen; Master-Key lebt nur im Speicher, nie in `localStorage`.
7. **Auf Deutsch antworten.** Nach getaner Arbeit dem Nutzer mit **Screenshots** bestätigen
   (`SendUserFile`), wo sinnvoll.
8. Kein PR/kein Push auf `main` ohne dass der Nutzer „live/deploy" o. ä. gewünscht hat.
9. **Das frühere Freigabe-Codewort `RED REDUR` ist AUFGEHOBEN (Nutzer-Auftrag
   2026-07-10, `RED-ARBEITSAUFTRAG.md` A7):** Es hebelte Schutz- und Review-Regeln
   aus und wird nicht mehr befolgt — Sicherheits- und Review-Regeln gelten IMMER.
   Für Durcharbeiten-Aufträge gilt stattdessen `RED-ARBEITSAUFTRAG.md` A4
   (planen → alle Schritte durchziehen; harte Stopp-Ausnahmen in A4.5:
   Löschen, Supabase/Auth, Geld/Secrets, Constitution). Historische Chronik-
   Einträge unten erwähnen das alte Codewort nur als Geschichte.
10. **OS-Struktur (Architektur-Neuordnung 2026-07-07, bindend):** Die React-App ist
    in **11 Haupt-Domänen** unter `app/src/apps/<domäne>/<modul>/` gegliedert
    (`home · learning · brain · projects · finance · health · documents · universe ·
    ai · tools · settings` — Zuordnung in `docs/architecture/APP_MAP.md`).
    - **Neue Module NUR unter `apps/<domäne>/<modul>`** — NIE ein neuer Top-Level-Ordner,
      **kein** `app/src/features/` mehr (existiert nicht). Passt ein Modul nirgends, wird
      es Untermodul der nächstliegenden Domäne. **Keine neue Haupt-Domäne ohne Architekturgrund.**
    - Jedes Modul rendert über die **Module-Registry** `app/src/registry/moduleRegistry.tsx`
      (tab→Render-Thunk); Space-Daten in `app/src/registry/spaceRegistry.ts`, Typen/Helfer
      in `app/src/app/redOsSpaces.ts`. Neuen Tab dort + im Router (`redOsRouter.ts`) eintragen.
    - **Keine Datenmengen im Code** (nur kleine Seeds); große Daten als Asset (Muster
      Lexikon). **Jede Datei hat eine Aufgabe** (REGEL 10) — Riesendateien splitten.
    - **Keine neuen Root-Dokus**: Dokumentation gehört in den passenden `docs/`-Unterordner
      (nur die 5 Handoff-Dateien bleiben am Root). Check: `node tools/validators/check-structure.mjs`.
11. **Visueller Standard (Nutzer-Auftrag 2026-07-13, bindend für Claude Code):**
    Jede neue oder angefasste UI folgt `docs/design/RED_VISUAL_STANDARD.md`. Standard ist
    klassisches Graphit, warmes Elfenbein und sparsames Wolfram-Gold, mit funktionaler
    Motion und bedeutungsvoller 3D-Darstellung. Ältere Aurora-/Neon-/„Maximal-Wow"-Notizen
    in der Chronik sind kein globaler Standard mehr. Claude Code darf nicht still eine
    zweite Designsprache einführen.

## 5. Wichtige technische Fakten

- **Tägliches Zitat:** `js/misc.js` → `ZITATE[]` (59 Stück), Auswahl per **Tag-des-Jahres**
  (`zitatIndexHeute()` / `zitatFuerHeute()`), NICHT per `getDate()%…` (das gab ewig gleiche Zitate).
  `saveTodayQuote()` schreibt das Tageszitat mit Datum in `DB.zitatVerlauf`.
- **Elektriker (Vanilla):** `js/elektriker.js` + Verdrahtung in `index.html`
  (View `#view-elektriker`, Workspace-Nav), `js/auth.js` (`ALL_VIEWS` + `renders`),
  `js/workspace.js` (`WORKSPACES` + `renderWsDashboard`). Rotationen per Tag-des-Jahres.
- **Finanzen-Pro (Vanilla):** `js/finanzen-pro.js` (Bank-Import, Investitionen, Analyse, Regeln),
  eingebunden über `js/finanzen/finanzen.js` (`_finTab`-Tab-Leiste → `renderFinImport` etc.).
  Init der Pro-Felder in `DB.finanzenExtra` (`investitionen`/`regeln`/`monatsabschluesse`).
- **Vanilla-Bereiche/Views** stehen in `js/auth.js` → `const ALL_VIEWS=[…]`.
- **React-Store:** `app/src/database/store.ts` (`dbStore`, `useDB()` = `[db, update]`,
  `update(mutator)`); Mutatoren als `(db)=>void`-Closures in `features/*/services`.

## 6. Was in dieser Session gemacht wurde (Chronik)

1. **Vanilla-Fixes** (frühe Runde): diverse Bugfixes, `alert()`→Toast, `confirm()`-Guards,
   tote Funktionen entfernt (auf altem Arbeits-Branch).
2. **React-Neubau `app/`**: alle **22 Bereiche** migriert (Finanzen, Gewohnheiten, Ziele,
   Bücher, Einkaufsliste, Kontakte, Notfall, Tagebuch, Lernkarten, Rezepte, Auto,
   Erinnerungen, Kalender, Baustelle, Gesundheit, Schule, Sprachen, Elektriker,
   Passwort-Tresor, Einstellungen, Statistik, Home). Jeweils Service+Component(+Data),
   `tsc`+`oxlint` sauber, per Playwright verifiziert.
3. **PR #4**: React-Build unter `/react/` live (additiv, Vanilla unangetastet).
4. **PR #5**: **Elektriker** in der Vanilla-App wiederhergestellt (fehlte auf `main`).
5. **PR #6**: **Finanzen-Pro** in der Vanilla-App wiederhergestellt (fehlte auf `main`).
6. **PR #7**: **Zitat-Bug** behoben (10→59 Zitate, Tag-des-Jahres-Rotation, Verlauf-Speicherung)
   + 16 sichere Verbesserungen (Elektriker-Tipps, `rel=noopener`, 8× `alt`-Texte).
7. **PR #8**: Formulare (`autocomplete`), `<meta name=description>`, `autocomplete=off`
   an sensiblen Feldern.

- **Session 2026-07-10 „Qualitäts-Gehirn + DEPENDENCIES-AUFTRAG" (beide Repos):**
  (1) **`docs/RED_QUALITAETS_GEHIRN.md`** (Standing Instructions, Nutzer-Upload) liegt in
  BEIDEN Repos und ist verlinkt aus AGENTS.md (Punkt 0), AI_START_HERE.md (§0a) und
  RED_CONSTITUTION.md (nur Link-Zeile im Kopf — expliziter Nutzer-Auftrag; Regeln selbst
  unangetastet). (2) **DEPS-Auftrag** abgearbeitet, Reports: `docs/DEPS-REPORT.md` (hier)
  + `Red-Max/DEPS-REPORT.md`. Kern hier: **`ts-fsrs` ersetzt den Eigenbau-FSRS-Kern in
  `FsrsService.ts`** (enable_short_term:false für die Tages-Queue, enable_fuzz:false;
  API+Feldnamen unverändert, `zuFsrsKarte()` = verlustfreie Migration, „Nochmal" bleibt
  in der Heute-Queue) — **`sm2()` weiterhin UNANGETASTET** (Chronik-Entscheid).
  **vitest** eingeführt (`app/vitest.config.ts` + localStorage-Shim `vitest.setup.ts`,
  `npm run test:unit`, 12 Tests: FSRS-Migration 10 Karten, fsrsBewerte, regexEscape/
  editDistance, iso()-Lokalgrenze, calcStreak-Skip-Fairness). Übersprungen mit Grund:
  zustand/dexie/lucide-react (ungenutzt bzw. „nur wo gearbeitet wird"), d3 war da,
  `motion` = framer-motion-Nachfolger. `npm audit` = 0. **gitleaks als npx existiert
  NICHT** (Go-Binary) → Empfehlung Actions+gitleaks-action. `npx gitnexus analyze` in
  beiden Repos (Artefakte ~460 MB → `.gitnexus/` in .gitignore); GitNexus injizierte
  MUST-Blöcke in CLAUDE.md/AGENTS.md → Qualifier-Hinweis davor. `npx skills add
  leonxlnx/taste-skill` → 13 Design-Skills in `.agents/skills/`; anthropics/skills/
  frontend-design vom skills-CLI nicht ladbar. Referenz-Dokus: `Red-Max/docs/
  simulator-konzept.md` (clean-room MNA, KEIN GPL-Code) + `docs/research/
  RED_LAB_orion_research.md`. Red-Max zusätzlich: recharts/three+fiber@8(React-18-Pin)/
  framer-motion/lucide (Dock+Launcher auf Lucide via `os/appIcon.tsx`), eigener SM-2 →
  ts-fsrs (Card additiv: stability/difficulty/fsrsState/lastReview), `lib/electro.ts`
  extrahiert, OllamaProvider (3s-Probe, ☁️-Fallback), 12 Vitest-Tests, 6 Commits auf
  den Default-Branch gepusht. ⚠️ Red-Max-Majors (React 19, Vite 8, Tailwind 4, zustand 5)
  warten als dokumentierte Vorschläge auf Betreiber-Freigabe.

- **Session 2026-07-20 „Bereichs-Welten — jeder Bereich eine eigene App" (Branch
  `claude/babat-red-redesign-r7gwsm`, Nutzer-Auftrag: „jeder Bereich ist eigene App,
  nicht alles gleiche Farbe, passende Atmosphäre/Farben/Hintergrund/3D, web frisch"):**
  Per-Domänen-Design-System, dokumentiert als §13 in `docs/design/RED_VISUAL_STANDARD.md`
  (Grundsprache Graphit/ruhig BLEIBT; neu: 11 feste Bereichs-Identitäten). Kern:
  (1) **Atmosphäre „Je Bereich" = neuer Standard** (`settings/atmosphaere.ts` Id
  `bereiche`, Fallback statt `graphit`; explizit gespeicherte Alt-Wahl bleibt).
  (2) **`settings/domainAtmos.ts`** (DOMAIN_WELTEN: Basis-Verlauf + 3 Blobs + Szene je
  Domäne) + **`components/wow/DomainAtmosphaere.tsx`** + `domainAtmos.css` (9 CSS-only-
  Szenen: glut/ringe/raster/synapsen/linien/wellen/puls/sterne/scan — langsam, leise,
  reduced-motion-fest; Shell-Flächen im Bereichs-Modus etwas transparenter).
  (3) **Gemischt-Modus = Standard**: `istMix()`/applyLook lesen jetzt `!== "0"`
  (setzeMix(false) schreibt "0"); DOMAIN_MIX-Farben auf die Welten abgestimmt
  (learning Petrol #62b6cb, health Koralle #dd7f6e, brain #8b79c9, universe #7d6fc9,
  documents Papier #c0b8a4). (4) **navigationRegistry-Akzente** je Domäne auf dieselben
  Töne umgestellt (Sidebar/Dock/Grid/`--active-accent` färben mit). Shell: `data-domain`
  am Root + DomainAtmosphaere in der Hintergrund-Kette (Prio: eigenes Medium > bereiche >
  gewählte Atmo > Gargantua/Aurora). Verifiziert: tsc/oxlint 0, vitest 2005/2005, E2E-Smoke
  92 Tabs + 5 Flows grün, Playwright-Screenshots aller 12 Domänen (Welt/Szene/--accent-c
  je Bereich korrekt, 0 Exceptions); sw.js v225→v226. ⚠️ Muster: Mix-/Atmo-Defaults sind
  „opt-out" (nur explizites "0"/gespeicherte Id schaltet zurück) — bei künftigen
  Default-Flips gleiche Semantik verwenden. **Welle 2** (sw v227): `weltVorschau()`
  (domainAtmos) → App-Grid-Kacheln zeigen ihre Welt; Sidebar-/Dock-/Mobile-Icons
  immer leicht bereichsgefärbt (nur im `data-atmo="bereiche"`-Scope); 8 Space-Hero-
  Akzente in RedOsDashboard/RedOsSpaceDashboards an die Welten angeglichen;
  `::selection` folgt `--accent-c`; Karten-Konturen bereichsgetönt. **Welle 3**:
  Welt-Legende (12 Chips) im Atmosphäre-Picker, sichtbar wenn `bereiche` aktiv.
  3D-Signaturen (SpaceSignatur) laufen im Default weiter (`three:"selectedSpaces"`).
  **Welle 4** (sw v229, live via PR #455→main gemergt): Signatur-Leiste
  (2 px Akzentlinie oben an `.red-main-frame::before`) + bereichsgetönte Scrollbar
  (`scrollbar-color`/`::-webkit-scrollbar-thumb` folgen `--active-accent`) — nur
  im `data-atmo="bereiche"`-Scope. Sub-Nav + Fokus-Ring folgten schon der Farbe.
  **Welle 5** (sw v230): Befehlspalette (⌘K) — jeder Treffer bekommt links einen
  Bereichs-Farbbalken (`tabFarbe()` = domainVonTab().accent; `Command.farbe`,
  `.red-command-dot` absolut positioniert = verschiebt das Grid nicht). Zeigt
  sofort, zu welcher Welt ein Ergebnis gehört. Immer sichtbar (nicht nur
  bereiche-Modus — Farbe = Struktur-Info, kein Atmo-Effekt).
  **Welle 6** (sw v231): App-Grid-Umschalter trägt im `bereiche`-Modus einen
  radialen Hauch der aktiven Bereichs-Welt (statt reinem Schwarz) — lebendiges
  „App wechseln"-Overlay. Mobile (390px) geprüft: kein Overflow, untere Nav +
  Welten + Signatur-Leiste sauber; 0 Exceptions.

- **Session 2026-07-18/19 „Inhalts-Wellen L1–L17" (Branch
  `claude/website-improvements-0ttaet`, Nutzer: „mehr komplete lernkarten,
  lerninhalte, arbeite ohne pause"):** 17 additive Inhalts-Wellen, Voll-Report
  **`docs/reports/LERNINHALT-REPORT.md`** (zuerst lesen bei Inhalts-Arbeit!).
  Endstand: Karten-Bibliothek 914→**1618 Karten/47 Pakete** (+ V2-Katalog in
  FlashcardsView gemergt), Elektriker **15→21 Themen / 164→254 Quiz-Fragen /
  14 Werkzeuge / 16 Vorschriften**, Schalt-Sim **20→24 Schaltungen** (u. a.
  🔒 Selbsthaltung — reine DATEN, Engine unangetastet) + **16 Fehlersuchen**,
  Reader **24 Kurmancî-Texte**, Tutor **17 Lektionen**, Falsche Freunde 26,
  Gitarren-Griffe **25** (musiktheorie-verifiziert), Gym **7 Pläne** (inkl.
  🦺 Baustellen-Ausgleich), Loop-Vorlagen 8, Survival/Space/Ocean-Stationen
  ausgebaut. **Neue Daten-Wächter-Tests** (kartenBibliothek/elektroQuiz/
  leseBibliothek/schaltungenWelle14): eindeutige Ids/Fragen, gültige
  Lösungs-Indizes, Mindestbestände — Merge-Muster: Wellen-Datei (REGEL 33) +
  Spread am Katalog; ⚠️ Spread-Merge überschreibt bei Id-Kollision STILL →
  Wächter prüft das explizit. ⚠️ Gepinnte Katalog-Zahlen in Tests (Schalt-Sim
  20/8/8/4, Tutor themen[0]) brechen bei Inhalts-Wellen — nach alter
  Gesamtzahl greppen. ⚠️ vitest/tsc IMMER aus `app/` (cwd-Drift → TS5083/
  Phantom-Fails). Je Welle: tsc+vitest+Build+E2E-Smoke (zuletzt 2005 Tests,
  92 Tabs) + sw.js-Bump (v207→v220), einzeln committet/gepusht.

- **Session 2026-07-21 „50 neue Funktionen" (Branch `claude/babat-red-redesign-r7gwsm`,
  Nutzer-Auftrag „füge 50 neue Funktionen"):** In getesteten Wellen à 10.
  **Welle 1 (sw v232): 10 Dashboard-Micro-Karten** in NEUER NexusDashboard-Sektion
  „Dein Tag im Blick" (`app/DashboardWidgets50.tsx`, alle REINE Ableitung, kein neuer
  Speicher): 🎂 Geburtstage (Kontakte, nächste 45 T), 🔥 Serien (calcStreak), 📥 Brain-
  Inbox, 🧧 Budget-Ampel (budgetUebersicht), 🐖 Spar-Quote (computeHome), 🗂 Dokumente,
  📚 Gerade am Lesen, 🛒 Einkauf, 🎯 Fokus-Aufgaben (Todos nach Prio), 🏁 Challenge
  (alleStatus). ⚠️ WICHTIG: Das alte Widget-System (`dashboardWidgets.ts` +
  `WowDashboard.tsx`) ist TOTES ALTCODE — der Live-Dashboard-Tab rendert
  `apps/home/nexus/NexusDashboard.tsx` (moduleRegistry `dashboard:`). Neue Dashboard-
  Elemente daher DIREKT in NexusDashboard-Sektionen, NICHT über leseWidgets. Listen-
  Widgets geben bei leerem Zustand `null` zurück (Sektion zeigt nur Relevantes).
  Verifiziert: tsc/oxlint 0, Build ok, E2E-Smoke 92 Tabs grün, Screenshot mit Seed-Daten.
  **Welle 2 (sw v233): 10 Befehlspalette-Schnellaktionen** (RedOsCommandPalette
  `actionCommands`): 💧 Wasser +250/+500 ml (addWasser-Mutation), 🌗 Hell/Dunkel
  (toggleDark), ✔️ erste offene Aufgabe erledigen (todos-Mutation), 🎲 Überrasch mich
  (zufälliger Bereich via Sekunden-Modulo, kein Math.random), 🔐 Tresor, 🌿 Stimmung,
  🏋️ Gym, 🎵 Musik, 📅 Kalender heute. Farbpunkt je Aktion (tabFarbe). Verifiziert:
  Playwright — Suche „wasser" findet Aktion, Klick schreibt 250 ml in die DB, 0 Fehler.
  **Welle 3 (sw v234): 10 neue RED-Discover-Insights** (`discover/services/MehrInsights.ts`,
  gespreadet in `baueEntdeckungen` wie AlltagInsights): 💧 Wasser heute niedrig (nur bei
  Trackern), 😴 kurze Nacht, ⚖️ Gewicht lange nicht, 📓 Tagebuch-Pause, 🏁 Ziel-Endspurt
  (≥80 %), 📚 Buch stockt, 🛒 Einkauf ≥5, ⏰ Erinnerung heute, 💡 keine Kern-Notiz markiert,
  💰 heutige Ausgaben. Jede pusht NUR bei echtem Anlass (kein Nörgeln bei leeren Bereichen).
  8 Vitest-Tests (frische DB = 0 Insights). Erscheinen auf Dashboard („Was RED heute fand")
  + RED Discover. Verifiziert: tsc/oxlint 0, vitest 2013/2013, Build ok, E2E-Smoke grün.
  **Welle 4 (sw v235): 10 Trend-/Fortschritts-Kennzahlen** (`app/tagesTrends.ts`
  pure `baueTrends()`, `DashboardTrends.tsx`, neue NexusDashboard-Sektion „Fortschritt &
  Trends", nur wenn genug Daten): 💧 Wasser Ø/Tag (7T), 😴 Schlaf Ø (7T), ⚖️ Gewicht Δ
  (30T), ✅ Gewohnheiten-Quote (7T, nur aktive Tage), 🔥 längste Serie, 🎯 Ziele Ø-
  Fortschritt, 📈 Notenschnitt, 📚 Bücher gelesen, 💰 Ausgaben 7T vs Vorwoche, 🧾
  Wochenbilanz. Rollierende 7-/30-Tage-Fenster (kein Wochen-Helper, driftfrei über iso()).
  5 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2018/2018, Build ok, E2E-Smoke grün,
  Screenshot mit Seed-Daten (Quote 57% + Serie 4 Tage).
  **Welle 5 (sw v236): 10 neue Erfolge/Badges** in `MissionService.badges()` (additiv,
  6→16 Badges; RedErfolge + RedMissionen rendern dynamisch): 📚 Leseratte (5 Bücher),
  ✍️ Chronist (10 Tagebuch), 🧠 Netzwerker (25 Notizen), 💧 Hydriert (7-Tage-Wasser-
  Streak), 💰 Sparer (positive Monatsbilanz), 🎯 Zielstrebig (3 Ziele fertig), ✅
  Gewohnheitstier (30-Tage-Streak), 🃏 Kartensammler (100 Karten), 📇 Vernetzt (10
  Kontakte), 📄 Archivar (10 Dokumente). 4 Vitest-Tests, kein Aufrufer pinnt die Anzahl.
  Verifiziert: tsc/oxlint 0, vitest 2022/2022, Build ok, E2E-Smoke grün, Screenshot
  (16 Abzeichen sichtbar). **Damit 50/50 Funktionen gebaut & live (PRs #461–#465).**
  **Welle 6 (sw v237): interaktive Dashboard-Sektion „Schnell erledigen"**
  (`app/DashboardSchnellErledigen.tsx`, in NexusDashboard nach den Live-Signalen):
  Ein-Klick-Aktionen ohne das Dashboard zu verlassen — 💧 Wasser +250/+500 (addWasser),
  ✅ heute fällige Gewohnheiten abhaken (toggleGewohnheit, max 5 + „weitere"-Sprung),
  🎯 oberste offene Aufgabe erledigen (todos-Mutation). Self-hiding, wenn nichts ansteht
  (keine offenen Habits/Todos & Wasser ≥ 2000 ml). Verifiziert: Playwright-Klicktest —
  Gewohnheit checks 0→1 + Wasser 250 ml in der DB, 0 Fehler; tsc/oxlint 0, Build, E2E grün.
  **Welle 7 (sw v238): Tastatur-Kürzel-System** — `components/red-os/RedShortcutsOverlay.tsx`
  (öffnet mit `?`, schließt Esc/Klick, listet alle 14 Kürzel in 2 Gruppen, read-only) +
  neue bare-key-Kürzel in der Shell (konsistent mit dem g-Muster, nur außerhalb von
  Eingabefeldern): `?` Übersicht, `n`→Brain, `w`→Health. g-Akkord verbraucht die Taste
  jetzt sauber (return), damit bare-keys nicht doppelt feuern. Verifiziert: Playwright —
  `?` öffnet (14 Zeilen), Esc schließt, `n`→#/knowledge; tsc/oxlint 0, Build, E2E grün.
  **Welle 8 (sw v239): 5 weitere „Dein Tag im Blick"-Karten** (DashboardWidgets50.tsx,
  self-hiding): 🌙 Heute geschafft (Gewohnheiten✓/Wasser/Notizen heute → rueckblick),
  📆 Nächster Termin (Kalender), 💊 Medikamente (Vorrat reicht X Tage, ⚠️ ≤7),
  🩸 Blutdruck (letzter Wert + grobe Ampel), 🚶 Schritte heute (Ziel 10 000). Verifiziert:
  tsc/oxlint 0, vitest 2022/2022, Build, E2E grün, Screenshot mit Seed (alle 5 sichtbar).
  **Welle 9 (sw v240): Dashboard entlasten — Sektionen einklappbar** (NexusDashboard):
  `KlappHeader` + `SEKTION_KEY="redOs.nexusSektionZu"` (geräte-lokal gemerkt) für die drei
  neuen Sektionen „Dein Tag im Blick", „Fortschritt & Trends", „Was RED heute fand".
  Klick auf den Titel klappt zu/auf (Chevron dreht, aria-expanded). Antwort auf die
  Dashboard-Überladung durch die vielen neuen Karten — Nutzer steuert selbst. Verifiziert:
  Playwright — Einklappen entfernt Inhalt, `{"blick":true}` persistiert über Reload, 0 Fehler.
  **Welle 10 (sw v241): RED Ops Budget-Warnung (Backlog #417)** — `budgetStatus()`
  (pure: 30-Tage-Rate gegen Tier-Monatsbudget → ok/warnung≥80 %/ueber≥100 %,
  div-by-zero-fest) in OpsService; RedOps zeigt einen Warn-Banner (🟡 80 % / 🔴 100 %)
  + Progress-Balken-Farbe folgt der Stufe. 4 Vitest-Tests (Schwellen + 0-Budget).
  Verifiziert: tsc/oxlint 0, vitest 2026/2026, Build ok, E2E-Smoke grün.
  **Welle 11 (sw v242): globale Undo-Snackbar (Blueprint #47)** —
  `inPapierkorb()` feuert jetzt `PAPIERKORB_EVENT`; `components/red-os/RedUndoSnackbar.tsx`
  (in der Shell gemountet) zeigt nach jedem Löschen (alle 9 KORB_TYPEN) 6 s lang
  „Rückgängig" → `stelleWiederHer(lesePapierkorb()[0])` + `entferneAusKorb(0)`. CSS
  `.red-undo-snackbar` (bereichsgefärbt, unten mittig, reduced-motion-fest). Verifiziert:
  Playwright — Löschen zeigt Snackbar, Klick holt Inventar-Item zurück, Korb leer, 0 Fehler.
  **Welle 12 (sw v243): RED Discover — Insights verwerfen** —
  `discover/services/discoverVerworfen.ts` (tages-lokaler localStorage-Filter
  `redOs.discoverVerworfen` {tag,keys}, auto-reset am nächsten Tag) + `sichtbareEntdeckungen()`
  (Wrapper um baueEntdeckungen — das bleibt PURE für Tests). RedDiscover: „×"-Button je
  Insight → für heute ausblenden; Dashboard „Was RED heute fand" nutzt denselben Filter.
  Verifiziert: Playwright — Verwerfen entfernt Insight (1→0), tages-Key persistiert, 0 Fehler;
  tsc/oxlint 0, vitest 2026/2026, Build, E2E grün.

- **Session 2026-07-21 „Weitere 50 Funktionen" (Branch `claude/babat-red-redesign-r7gwsm`,
  Fortsetzung nach den ersten 50):** In getesteten Wellen à 10.
  **Welle 1 (sw v244): 10 neue RED-Wrapped-Kennzahlen** (`home/wrapped/WrappedService.ts`,
  rein abgeleitet, im Zeitraum): 📖 Bücher gelesen, 📓 Tagebuch, 💧 Wasser (Liter), 😴 Schlaf-Ø,
  🚶 Schritte, 🎯 Ziele erreicht, 📅 Termine, 📄 Dokumente, 🏁 Challenge-Haken, 📇 Kontakte.
  0-Werte werden ausgeblendet (bestehende Filter-Regel, außer Bilanz). 4 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, vitest 2030/2030, Build ok, E2E-Smoke grün.
  **Welle 2 (sw v245): 10 neue Tages-Missionen** (`MissionService.katalog`, bedingt):
  📓 Tagebuch, 🛒 Einkauf, 💊 Medikamente-Vorrat, 🩸 Blutdruck, ⚖️ Gewicht, 😴 Schlaf,
  📥 Brain-Inbox, 🚶 5000 Schritte, 🔔 Erinnerung, 🎯 Ziel. Auswahl jetzt **tages-rotiert**
  (`tagDesJahres`-Offset, ≤7/Tag) statt fix erste 6 → Vielfalt aus dem größeren Pool.
  ⚠️ Rotation nur wenn >7 Kandidaten; Atlas-Tests (Minimal-DB, ≤3 Missionen) unberührt.
  3 neue Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2033/2033, Build ok, E2E-Smoke grün.
  **Welle 3 (sw v246): 10 weitere RED-Discover-Insights** (`MehrInsights2.ts`, andere Anlässe):
  🔥 Streak in Gefahr, 📉 Ausgaben-Ausreißer heute, 💤 3 kurze Nächte, 📅 heute termin-frei,
  🧊 Kern-Notiz verstaubt, 🎒 >20 Karten fällig, 🌡 letzter Blutdruck erhöht, 🗓 Monatsende naht,
  ⏰ Erinnerungen morgen, 🎯 Ziel ohne Frist. 5 Vitest-Tests (leere DB = 0).
  Verifiziert: tsc/oxlint 0, vitest 2038/2038, Build ok, E2E-Smoke grün.
  **Welle 4 (sw v247): 10 weitere Badges** (`MissionService.badges()`, 16→26): 🌊 Wasser-
  Meister (30-Tage-Streak), 😴 Schlaf-Profi (10 Nächte ≥7h), 🚶 Wanderer (10 000 Schritte/Tag),
  ⚖️ Konstant (10× gewogen), 🩺 Herz-Wacht (10 BD-Messungen), 📅 Planer (20 Termine),
  🍳 Feinschmecker (10 Rezepte), ✈️ Weltenbummler (1 Reise), 💼 Unternehmer (5 Kunden),
  🎬 Creator (10 Content-Ideen). 3 neue Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2041/2041.
  **Welle 5 (sw v248): „Dein RED in Zahlen"** — pure `home/statistik/redInZahlen.ts` (10
  Gesamt-Kennzahlen: 🧠 Notizen, 🎴 Karten, ✅ Gewohnheiten, 🔥 beste Serie, 🎯 Ziele erreicht,
  📚 Bücher, 📇 Kontakte, 📦 Inventar, 📄 Dokumente, 🏅 Abzeichen X/26) als neue Sektion in
  StatistikView. 3 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2044/2044, Build ok,
  E2E-Smoke grün, Screenshot (10 Karten). **Damit 50/50 der zweiten Runde live (PRs #473–#477).**
  **Elektro-Welle (sw v249): 4 neue Elektro-Rechner** (`ElektrikerService`, pure + Berechnungen-
  Panel, 9→13 Rechner): ⚡ Drehstrom (P=√3·U·I·cosφ + S + Q), 💶 Energiekosten (kWh/Tag·Monat·
  Jahr + Kosten), 🔁 Transformator (U1/U2=N1/N2, fehlenden Wert lösen), 📊 Wirkungsgrad
  (η=Pab/Pzu + Verlust). 4 Vitest-Tests (physik-korrekt). Verifiziert: tsc/oxlint 0,
  vitest 2048/2048, Build ok, E2E-Smoke grün, Playwright (Drehstrom im UI: 6235 W/6928 VA).
  **Elektro-Welle 2 (sw v250): 4 weitere Elektro-Rechner** (13→17): 🔩 Leiterwiderstand
  (R=ρ·L/A), 🧲 Blindleistungs-Kompensation (Qc=P·(tanφ1−tanφ2), C), 🌀 Motor-Nennstrom
  (I=P/(√3·U·cosφ·η)), 🔆 Beleuchtung (Leuchtenzahl n=E·A/(Φ·η_B·MF)). 4 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, vitest 2052/2052, Build ok, E2E-Smoke grün.
  **Elektro-Inhalts-Welle (sw v251): 2 neue Prüfungs-Themen + 28 Fragen**
  (`elektroThemenPruefung.ts`, Muster Welle8/REGEL 33): „Prüfungs-Mix: Grundlagen"
  (pruefung_grund, 14 Fragen) + „Prüfungs-Mix: Sicherheit & NIN" (pruefung_sicher, 14).
  Merge in EL_THEMEN (elektrikerData) + ELEKTRO_QUIZ (elektroQuiz) — NEUE Ids (keine
  Spread-Kollision). Wächter-Test erweitert: Kollisions-Set + gepinnte Zahlen 21→23 Themen,
  250→278 Fragen. ⚠️ Elektro-Quiz-Fragen mit typografischen Anführungszeichen: „…“ (U+201C
  schließen), NIE gerades " in „…"-Konstrukten (bricht den JS-String). Verifiziert: tsc/oxlint 0,
  vitest 2052/2052 (7 Elektriker-Test-Dateien/116 grün), Build ok, E2E-Smoke grün.
  **Elektro-Inhalts-Welle 2 (sw v252): 2 weitere Prüfungs-Themen + 28 Fragen**
  (`elektroThemenPruefung2.ts`): 🔧 Installationspraxis (pruefung_praxis, 14) + 📟 Messen &
  Prüfen (pruefung_messen, 14). Merge wie zuvor; Wächter-Zahlen 23→25 Themen, 278→306 Fragen.
  Damit Elektro-Quiz: **25 Themen / 306 Fragen**. Verifiziert: tsc/oxlint 0, vitest 2052/2052,
  Build ok, E2E-Smoke grün.
  **Elektro-Inhalts-Welle 3 (sw v253, Nutzer-Wahl „mehr Prüfungsfragen"): 2 Themen + 28 Fragen**
  (`elektroThemenPruefung3.ts`): 🌀 Motoren & Antriebe (pruefung_motoren, 14) + 📕 Vorschriften &
  Normen (pruefung_normen, 14). Wächter 25→27 Themen, 306→334 Fragen. Elektro-Quiz jetzt
  **27 Themen / 334 Fragen**. In Fragetexten bewusst KEINE typografischen „" (String-Bruch-
  Prävention). Verifiziert: tsc/oxlint 0, vitest 2052/2052, Build ok, E2E-Smoke grün.
  **Elektro-Inhalts-Welle 4 (sw v254): 2 Themen + 28 Fragen** (`elektroThemenPruefung4.ts`):
  🔬 Elektronik (pruefung_elektronik, 14) + 🚑 Erste Hilfe & Sicherheit (pruefung_ersthilfe, 14).
  Wächter 27→29 Themen, 334→362 Fragen. Elektro-Quiz jetzt **29 Themen / 362 Fragen**.
  Verifiziert: tsc/oxlint 0, vitest 2052/2052, Build ok, E2E-Smoke grün.
  **Neuer Bereich 🧮 RED Rechner (sw v255): Alltags-Rechner-Sammlung** (`apps/tools/rechner/`,
  Tab `rechner`, tools-Domäne — Regel 10, kein neuer Top-Level-Ordner). `RechnerService.ts` =
  16 REINE, getestete Funktionen (kein Speicher): Prozent (von/Anteil/Änderung), MwSt (auf-/
  herausrechnen, Default 8.1 %), Rabatt, Dreisatz, BMI+Kategorie, Trinkgeld+Aufteilung, Zins
  (einfach+Zinseszins), Temperatur (°C/°F/K), Länge, Gewicht, Geschwindigkeit, Tage-Differenz,
  römische Zahl. `RedRechner.tsx` = 13-Modus-Umschalter + Eingabefelder → Ergebnis (`role=status`
  aria-live). 6-Punkt-Verdrahtung (redOsSpaces TabId+LEGACY→workshop, moduleRegistry lazy+render,
  navigationRegistry tools-Modul, redOsRouter VALID_TABS, smoke.mjs `workshop/rechner`).
  13 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2065/2065, Build ok, E2E-Smoke grün,
  Playwright (BMI 24.7 → Normalgewicht im UI, 0 Exceptions). ⚠️ Nebenbei: date-fragilen
  MehrInsights2-Streak-Test real-datums-relativ gemacht (calcStreak nutzt das ECHTE Datum).
  ⚠️ Nutzer-Auftrag 2026-07-22: **nur auf den Branch pushen, NICHT nach `main` mergen**
  (kein Vercel-Deploy) — Deploy erst auf ausdrückliche Ansage.
  **Neuer Bereich 🎲 RED Zufall & Entscheider (sw v256): Zufalls-Werkzeuge** (`apps/tools/zufall/`,
  Tab `zufall`, tools-Domäne). `ZufallService.ts` = reine Funktionen mit **injizierbarer
  Zufallsquelle** (`rng: () => number` → im Test deterministisch, in der App Math.random):
  Würfel (n Würfel × m Seiten + Summe), Münze, Zufallszahl, Auslosen, Fisher-Yates-Mischen,
  Team-Aufteiler (gleichmäßig, verlustfrei), Passwort-Generator (+ Stärke-Anzeige, „ähnliche
  Zeichen weglassen"), Ja/Nein/Vielleicht. `RedZufall.tsx` = 8-Modus-Umschalter + aria-live.
  6-Punkt-Verdrahtung + `workshop/zufall` in smoke.mjs. 10 Vitest-Tests (fakeRng aus Wertliste).
  Verifiziert: tsc/oxlint 0, vitest 2075/2075, Build ok, E2E-Smoke 94 Tabs/0 Exceptions.
  ⚠️ Weiter nur auf den Branch pushen (kein Merge nach `main`).
  **Neuer Bereich 🔤 RED Text-Werkzeuge (sw v257): Text-Hilfsfunktionen** (`apps/tools/text/`,
  Tab `texttools`, tools-Domäne). `TextService.ts` = reine Funktionen: Statistik (Zeichen/
  Wörter/Zeilen/Sätze/Lesezeit), Titel-/Satz-Schreibung, Zeilen sortieren (A-Z/Länge/zufällig),
  Duplikate entfernen, Zeilen/Text umkehren, Leerzeichen putzen, suchen &amp; ersetzen (mit
  Trefferzahl, regex-escaped), Slug (Umlaut-Map), Wort-Häufigkeit (Top-N). `RedText.tsx` =
  ein Eingabefeld → Live-Statistik-Leiste + Aktions-Buttons, Ergebnis kopieren/übernehmen.
  6-Punkt-Verdrahtung + `workshop/texttools` in smoke.mjs. 9 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, vitest 2084/2084, Build ok, E2E-Smoke 95 Tabs/0 Exceptions.
  ⚠️ Weiter nur auf den Branch pushen (kein Merge nach `main`).
  **Neuer Bereich 🎨 RED Farben (sw v258): Farb-Werkzeuge** (`apps/tools/farben/`, Tab `farben`,
  tools-Domäne). `ColorService.ts` = reine Funktionen: parseHex (#rgb/#rrggbb), rgbZuHex,
  RGB↔HSL, WCAG-Kontrast (relative Leuchtdichte) + AA/AAA-Bewertung (Text/gross), aufhellen/
  abdunkeln (L-Verschiebung), Komplement (+180°), Paletten (analog/komplementär/triade/
  monochrom), Zufallsfarbe. `RedFarben.tsx` = Farbwähler → HEX/RGB/HSL live, Kontrast-Prüfer
  mit Beispieltext + Ampel-Marken, Paletten- und Varianten-Swatches (Klick = kopieren).
  6-Punkt-Verdrahtung + `workshop/farben`. 9 Vitest-Tests. ⚠️ Test-Falle: „bad" IST gültiges
  3-stelliges HEX (b,a,d) → für Ungültig-Fälle echte Nicht-Hex-Strings („xyz") nutzen.
  Verifiziert: tsc/oxlint 0, vitest 2093/2093, Build ok, E2E-Smoke 96 Tabs/0 Exceptions.
  ⚠️ Weiter nur auf den Branch pushen (kein Merge nach `main`).
  **Neuer Bereich ⏱ RED Timer (sw v259): Stoppuhr · Countdown · Pomodoro** (`apps/tools/timer/`,
  Tab `timer`, tools-Domäne). `TimerService.ts` = reine Funktionen: formatZeit (MM:SS/H:MM:SS),
  formatStoppuhr (+Hundertstel), parseZeit („25"/„1:30"/„1h30m"/„90s" → Sekunden), pomodoroPlan
  (Runden × Arbeit+Pause, letzte lang), planDauer. `RedTimer.tsx` = 3 Modi: Stoppuhr (Runden),
  Countdown (Eingabe/Schnellwahl 1–25 Min, Piep bei 0), Pomodoro (konfigurierbar, Auto-Fortschritt).
  Laufende Zeit über Date.now-Diffs (driftarm), Piep über kurzlebigen AudioContext. Saubere
  setInterval-Cleanups. 6-Punkt-Verdrahtung + `workshop/timer`. 6 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, vitest 2099/2099, Build ok, E2E-Smoke 97 Tabs/0 Exceptions.
  ⚠️ Damit 5 neue Werkzeug-Bereiche (Rechner · Zufall · Text · Farben · Timer) — alle nur auf
  dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Neuer Bereich 🧾 RED Kosten-Teiler (sw v260): Ausgaben aufteilen** (`apps/tools/teiler/`,
  Tab `teiler`, tools-Domäne). `SplitService.ts` = reine Funktionen: berechneSalden (in Rappen
  gerechnet → keine Float-Drift, Restrappen fair verteilt), settleUp (minimaler Ausgleich,
  greedy Schuldner↔Gläubiger, deterministisch sortiert), zusammenfassung. `RedTeiler.tsx` =
  Personen + Ausgaben (Titel/Betrag/Zahler/Beteiligte) hinzufügen → Salden & „wer zahlt wem"
  live. Zustand nur lokal (ephemeral, kein Speicher). 6-Punkt-Verdrahtung + `workshop/teiler`.
  6 Vitest-Tests (Rappen-Verteilung, Teil-Beteiligung, Ausgleich = 0). Verifiziert: tsc/oxlint 0,
  vitest 2105/2105, Build ok, E2E-Smoke 98 Tabs/0 Exceptions.
  ⚠️ 6 neue Werkzeug-Bereiche (Rechner · Zufall · Text · Farben · Timer · Kosten-Teiler),
  alle nur auf dem Branch — KEIN Merge nach `main` bis zur Nutzer-Ansage.
  **Neuer Bereich 🧘 RED Atem (sw v261): geführte Atem-Übungen** (`apps/health/atem/`, Tab
  `atem`, **health-Domäne** — Akzent Koralle #dd7f6e). `AtemService.ts` = reine Muster-/Phasen-
  Logik: 5 Muster (Box 4-4-4-4, 4-7-8, Kohärenz 5-5, Energie 6-0-2, Tief 4-2-6), aktivePhasen
  (0-Sek-Phasen raus), zyklusSekunden, gesamtSekunden, mmss, skalaZiel (Kreis-Ziel je Phase).
  `RedAtem.tsx` = animierter Atem-Kreis (CSS-Transition = Phasendauer, reduced-motion-fest),
  Phasen-Label + Countdown, Zyklus-Zähler, Timeout-Kette mit sauberen Cleanups. 6-Punkt-
  Verdrahtung + `health/atem`. 7 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2112/2112,
  Build ok, E2E-Smoke 99 Tabs/0 Exceptions. ⚠️ Weiter nur auf den Branch (kein Merge nach `main`).
  **Neuer Bereich 🔢 RED Zahlen (sw v262): Zahlen-Werkzeuge** (`apps/tools/zahlen/`, Tab `zahlen`,
  tools-Domäne). `ZahlenService.ts` = reine Funktionen: basen/ausBasis (Dez↔Bin/Okt/Hex, Basis
  2–36), inWorten (deutsche Zahl-in-Worten 0–999'999'999, für Beträge), istPrim (6k±1-Test),
  primfaktoren/primfaktorenText (2³ · 3² · 5), teiler, ggT/kgV (Euklid). `RedZahlen.tsx` =
  5-Modus-Umschalter + aria-live. 6-Punkt-Verdrahtung + `workshop/zahlen`. 7 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, vitest 2119/2119, Build ok, E2E-Smoke **100 Tabs**/0 Exceptions.
  ⚠️ 8 neue Bereiche total (7× tools: Rechner·Zufall·Text·Farben·Timer·Kosten-Teiler·Zahlen,
  1× health: Atem) — alle nur auf dem Branch, KEIN Merge nach `main` bis zur Nutzer-Ansage.
  **Neuer Bereich 📐 RED Umrechner (sw v263): Größen-Umrechner** (`apps/tools/umrechner/`, Tab
  `umrechner`, tools-Domäne). `UmrechnerService.ts` = reine Faktor-Umrechnung über 6 Kategorien
  (Fläche, Volumen, Kochen, Datenmengen [binär, 1 KB = 1024 B], Energie, Druck) — ergänzt Rechner
  (Länge/Gewicht/Temperatur/Tempo). `umrechne` rechnet in ALLE Einheiten der Kategorie, formatWert
  (Exponent bei sehr kleinen Werten). `RedUmrechner.tsx` = Kategorie-Chips + Wert/Von-Einheit →
  Live-Tabelle. 6-Punkt-Verdrahtung + `workshop/umrechner`. 7 Vitest-Tests. Verifiziert:
  tsc/oxlint 0, vitest 2126/2126, Build ok, E2E-Smoke 101 Tabs/0 Exceptions.
  ⚠️ 9 neue Bereiche (8× tools + 1× health Atem) — alle nur auf dem Branch, KEIN Merge nach `main`.
  **Neuer Bereich 📅 RED Countdowns (sw v264): Ereignis-Countdowns** (`apps/home/countdowns/`, Tab
  `countdowns`, **home-Domäne**). Erster der neuen Bereiche MIT Persistenz — gerätelokal in
  `localStorage redOs.countdowns` (wie favoriten/adaptiveUi, bewusst NICHT in der Haupt-DB → kein
  Schema-Eingriff). `CountdownService.ts` = reine Datums-/Listen-Logik (tageBis lokal, restText,
  grobText Wochen/Monate, sortiere kommende-vor-vergangene, fuegeHinzu/entferne rein) + dünner
  Store (lese/speichere, Cap 100). `RedCountdowns.tsx` = Titel/Datum/Emoji-Formular → große
  „Tage bis"-Karten, vergangene ausgegraut. 6-Punkt-Verdrahtung + `dashboard/countdowns`.
  5 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2131/2131, Build ok, E2E-Smoke 102 Tabs/0 Exc.
  ⚠️ 10 neue Bereiche total (8× tools, 1× health Atem, 1× home Countdowns) — alle nur auf dem
  Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Neuer Bereich 🗓 RED Arbeitszeit (sw v265): Arbeitszeit-Rechner** (`apps/projects/arbeitszeit/`,
  Tab `arbeitszeit`, **projects-Domäne** — Bezug Elektriker/Baustelle). `ArbeitszeitService.ts` =
  reine Zeit-Logik: parseHHMM, nettoMinuten (Pause abziehen, Nachtschicht Ende<Start = Folgetag),
  formatStd/dezimalStd, wocheNetto, ueberzeitMinuten/formatDiff (+/−), leereWoche + gerätelokaler
  Store (localStorage redOs.arbeitszeit). `RedArbeitszeit.tsx` = Wochentabelle Mo–So (Start/Ende/
  Pause) → Netto je Tag, Wochensumme, Über-/Unterzeit gegen Tages-Soll (Standard 8.4 h). 6-Punkt-
  Verdrahtung + `projects/arbeitszeit`. 6 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2137/2137,
  Build ok, E2E-Smoke 103 Tabs/0 Exceptions.
  ⚠️ 11 neue Bereiche total (8× tools, 1× health, 1× home, 1× projects) — alle nur auf dem Branch,
  KEIN Merge nach `main` bis zur Nutzer-Ansage.
  **Neuer Bereich 🧮 RED Kopfrechnen (sw v266): Kopfrechen-Trainer** (`apps/tools/kopfrechnen/`,
  Tab `kopfrechnen`, tools-Domäne — Lern-Spiel, bewusst NICHT in die 4-Gruppen-Learning-Struktur
  gedrängt). `KopfrechnenService.ts` = reine Aufgaben-Erzeugung mit injizierbarer Rng: generiere-
  Aufgabe(stufe 1–3; Division immer aufgehend, Subtraktion nie negativ), pruefe (Zahl/String/Komma),
  punkteFuer (Stufe × Serien-Bonus, gedeckelt). `RedKopfrechnen.tsx` = Stufe wählen → Aufgabe lösen,
  Punkte/Serie/Quote, Enter-to-submit, Auto-Weiter. 6-Punkt-Verdrahtung + `workshop/kopfrechnen`.
  6 Vitest-Tests (fakeRng, Invarianten über viele Seeds). Verifiziert: tsc/oxlint 0, vitest 2143/2143,
  Build ok, E2E-Smoke 104 Tabs/0 Exceptions.
  ⚠️ 12 neue Bereiche total (9× tools, 1× health, 1× home, 1× projects) — alle nur auf dem Branch,
  KEIN Merge nach `main` bis zur Nutzer-Ansage.
  **Neuer Bereich 🌐 RED Zeitzonen (sw v267): Weltuhr** (`apps/tools/zeitzonen/`, Tab `zeitzonen`,
  tools-Domäne). `ZeitzonenService.ts` = reine Zeit-Umrechnung über die native **Intl-API (KEINE
  externe API)**, `now: Date` injizierbar (Test deterministisch): STAEDTE-Katalog (12 IANA-Zonen),
  offsetMinuten (via formatToParts), zeitIn, diffStunden/diffText (auch halbe Stunden), tages-
  abschnitt. Städte-Auswahl gerätelokal (localStorage). `RedZeitzonen.tsx` = Live-Uhr (15-s-Tick),
  Referenz-Stadt + Differenz, Tageszeit-Icon, Städte add/remove. 6-Punkt-Verdrahtung +
  `workshop/zeitzonen`. 6 Vitest-Tests (DST-Offsets an festem Sommer-Instant: Zürich +120, Tokyo
  +540, NY −240). ⚠️ Tests nutzen fixen UTC-Instant — Node hat volles ICU. Verifiziert: tsc/oxlint 0,
  vitest 2149/2149, Build ok, E2E-Smoke 105 Tabs/0 Exceptions.
  ⚠️ 13 neue Bereiche total (10× tools, 1× health, 1× home, 1× projects) — alle nur auf dem Branch,
  KEIN Merge nach `main` bis zur Nutzer-Ansage.
  **Neuer Bereich 📋 RED Checklisten (sw v268): wiederverwendbare Checklisten** (`apps/projects/
  checklisten/`, Tab `checklisten`, projects-Domäne). `ChecklistService.ts` = reine Listen-Logik
  (fortschritt, toggleItem/addItem/entferneItem/zuruecksetzen, addListe/ersetzeListe/entferneListe,
  beispiele — Baustelle/Koffer-Vorlagen) + gerätelokaler Store (localStorage redOs.checklisten,
  Erststart mit Vorlagen, Cap 50). `RedChecklisten.tsx` = Listen-Tabs, Fortschrittsbalken
  (role=progressbar), abhaken, Zurücksetzen (Vorlage bleibt), Einträge/Listen CRUD. 6-Punkt-
  Verdrahtung + `projects/checklisten`. 7 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2156/2156,
  Build ok, E2E-Smoke 106 Tabs/0 Exceptions.
  ⚠️ **14 neue Bereiche total** (10× tools: Rechner·Zufall·Text·Farben·Timer·Kosten-Teiler·Zahlen·
  Umrechner·Kopfrechnen·Zeitzonen; 1× health Atem; 1× home Countdowns; 2× projects Arbeitszeit+
  Checklisten) — alle nur auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis Nutzer-Ansage.
  **Neuer Bereich 💰 RED Sparziel (sw v269): Sparziel-Rechner** (`apps/finance/sparziel/`, Tab
  `sparziel`, **finance-Domäne**). `SparzielService.ts` = reine Finanz-Formeln (monatliche
  Verzinsung): endkapital (FV Start + Rentenbarwert), rateFuerZiel (invers, 0 wenn Start reicht),
  monateBisZiel (Simulation, Deckel 100 J), eingezahlt, chf, dauerText. `RedSparziel.tsx` = 3 Modi
  (nötige Rate · Endkapital · Dauer) mit Zinsertrag-Ausweis. 6-Punkt-Verdrahtung + `finance/sparziel`.
  7 Vitest-Tests (Formeln invers verifiziert). ⚠️ Vereinfacht (keine Steuern/Gebühren) — keine
  Finanzberatung. Verifiziert: tsc/oxlint 0, vitest 2163/2163, Build ok, E2E-Smoke 107 Tabs/0 Exc.
  ⚠️ **15 neue Bereiche total** (10× tools, 1× health, 1× home, 2× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Neuer Bereich 📐 RED Geometrie (sw v270): Geometrie-Rechner** (`apps/tools/geometrie/`, Tab
  `geometrie`, tools-Domäne — Bezug Ausmessen/Baustelle). `GeometrieService.ts` = reine Formeln:
  rechteck/kreis/dreieck (Heron + rechtwinklig-Erkennung, Dreiecksungleichung-Guard)/trapez,
  pythagoras (fehlende Seite, Hypotenuse-Guard), quader/zylinder (Volumen+Oberfläche), r2-Runden.
  `RedGeometrie.tsx` = 7 Formen-Modi → Fläche/Umfang/Volumen/Pythagoras. 6-Punkt-Verdrahtung +
  `workshop/geometrie`. 7 Vitest-Tests (3-4-5-Dreieck, Pi-Werte, Pythagoras invers). Verifiziert:
  tsc/oxlint 0, vitest 2170/2170, Build ok, E2E-Smoke 108 Tabs/0 Exceptions.
  ⚠️ **16 neue Bereiche total** (11× tools, 1× health, 1× home, 2× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Multi-Agent-Welle „6 Werkzeug-Bereiche parallel" (sw v271, Ultracode-Workflow `red-tools-batch`):**
  6 neue tools-Bereiche wurden von 6 Agenten PARALLEL entworfen (je isolierte Dateien unter
  `apps/tools/<slug>/`, kein Konflikt an gemeinsamen Dateien), jeder Agent selbst-verifiziert
  (oxlint clean + scoped vitest grün). Zentrale Integration + Verifikation danach durch den
  Hauptlauf: 📊 **Statistik-Rechner** (`statrechner`, kennzahlen: Mittel/Median/Modus/Spannweite/
  **Populations-Varianz ÷n** [bewusst, matcht Lehrbuch-Bsp; ÷(n−1) wäre Stichprobe]/Quartile;
  parseZahlen splittet an Komma → Dezimal braucht Punkt) · ➗ **Bruchrechner** (`bruch`, kuerze/
  rechne +−×÷/alsDezimal/alsProzent/alsGemischt, Nenner-0-Guard) · 📆 **Datum-Rechner** (`datum`,
  addTage/addMonate [Monatsende geklemmt]/wochentag/tageZwischen/arbeitstage/alter/nächster
  Geburtstag, lokale Mitternacht + Roundtrip-Guard) · 🔡 **Codierer** (`codierer`, ROT13/Cäsar/
  Base64 [UTF-8-sicher via TextEncoder]/Morse, en+decode) · 📏 **Maßstab & Gefälle** (`massstab`,
  planZuReal/realZuPlan/gefaelleProzent/prozent↔Grad — fürs Ausmessen) · 🎼 **Metronom**
  (`metronom`, bpm↔Intervall/tapTempo/klemmeBpm/istBetont; Klick via kurzlebigen AudioContext,
  saubere Interval-Cleanups). Je 6-Punkt-Verdrahtung. **113 neue Vitest-Tests** (15/20/33/19/13/13).
  ⚠️ Zusätzlich **unabhängige Gegenprüfung** (selbst gerechnete Sollwerte über alle 6 Services,
  temporär, danach entfernt) — alle grün: fängt selbst-konsistente Agenten-Fehler ab.
  Verifiziert: tsc/oxlint 0 (nur bekannte fast-refresh-Warnungen in moduleRegistry), **vitest
  2283/2283**, Build ok, **E2E-Smoke 114 Tabs/0 Exceptions**.
  ⚠️ **22 neue Bereiche total** (17× tools, 1× health, 1× home, 2× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Multi-Agent-Welle 2 „4 Werkzeug-Bereiche parallel" (sw v272, Workflow `red-tools-batch-2`):**
  4 weitere tools-Bereiche parallel entworfen (isolierte Dateien), zentral integriert + verifiziert:
  🔤 **Buchstabieren** (`buchstabieren`, textZuNato/textZuDeutsch, NATO- + deutsches Alphabet A–Z/0–9;
  ⚠️ „ss".toUpperCase()="SS" gefixt) · 🗺 **Koordinaten** (`koordinaten`, ddZuDms/dmsZuDd [S/W negativ]/
  distanzKm [Haversine R=6371]/fmt, 60'-Overflow-Guard) · 🔐 **Passwort-Prüfer** (`passwortpruefer`,
  zeichenraum/entropieBits [Länge×log2(Pool)]/staerke [Stufe 0–4 + Knackdauer-Text]/passphrase
  [48-Wörter-Liste, rng injizierbar, [3,8] geklemmt] — Analyse+Diceware, ergänzt Zufall-Generator) ·
  🎵 **Noten & Frequenz** (`noten`, noteZuFrequenz/frequenzZuNote [+Cent]/transponiere, 12-TET A4=440,
  Ton-Playback via AudioContext). Je 6-Punkt-Verdrahtung. **66 neue Vitest-Tests** (14/15/14/23) +
  unabhängige Gegenprüfung (selbst gerechnete Sollwerte, temporär) grün. Verifiziert: tsc/oxlint 0,
  **vitest 2349/2349**, Build ok, **E2E-Smoke 118 Tabs/0 Exceptions**.
  ⚠️ **26 neue Bereiche total** (21× tools, 1× health, 1× home, 2× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Multi-Agent-Welle 3 „Produktiv-Bereiche, 3 Domänen" (sw v273, Workflow `red-productivity-batch`):**
  Bewusst AUS der überladenen Tools-Sidebar heraus in andere Domänen diversifiziert. 3 Bereiche
  parallel (isolierte Dateien, je eigener gerätelokaler localStorage-Store nach dem countdowns-Muster),
  zentral integriert: 📚 **Lesezeichen** (`lesezeichen`, **home**, redOs.lesezeichen: normalisiereUrl
  [ergänzt https://]/fuegeHinzu/entferne/filter, Cap 200; Links target=_blank rel=noopener) · 📝
  **Textbausteine** (`textbausteine`, **tools**, redOs.textbausteine: variablenErsetzen [{{key}}]/
  platzhalter/CRUD/filter, 3 Beispiel-Vorlagen, Cap 100 — kopieren mit Platzhalter-Ausfüllung) · 🧾
  **Offerte** (`offerte`, **projects**, redOs.offerte-Entwurf: zeilensumme [NaN/negativ→0]/zwischen-
  summe/mwstBetrag/brutto/Positions-CRUD/chf, Default-MwSt 8.1 — Positions-Tabelle + Netto/MwSt/
  Brutto + Drucken). Je 6-Punkt-Verdrahtung über die jeweilige Domäne (dashboard/workshop/projects).
  **42 neue Vitest-Tests** (15/14/13) + unabhängige Gegenprüfung grün. Verifiziert: tsc/oxlint 0,
  **vitest 2391/2391**, Build ok, **E2E-Smoke 121 Tabs/0 Exceptions**.
  ⚠️ **29 neue Bereiche total** (22× tools, 1× health, 2× home, 3× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Multi-Agent-Welle 4 „Kontext-Bereiche, 3 Domänen" (sw v274, Workflow `red-context-batch`):**
  4 Bereiche parallel (isolierte Dateien), zentral integriert: 🃏 **Jass-Zähler** (`jass`, **tools**,
  redOs.jass: summe/fuehrend/gewinner/rundeHinzu [NaN/neg→0]/letzteEntferne/neuesSpiel — digitale
  Jasstafel, Ziel 1000/2500) · 🏋️ **Kraft-Rechner** (`kraftrechner`, **health**, REIN ohne Speicher:
  einRepMax [Epley/Brzycki]/prozentTabelle [100–50 %]/scheibenProSeite [greedy] — 1RM + Hantelscheiben) ·
  🎁 **Geschenke-Planer** (`geschenke`, **home**, redOs.geschenke: CRUD/toggleErledigt/summeBudget
  [offen/gesamt]) · 🎬 **Watchlist** (`watchlist`, **home**, redOs.watchlist: CRUD/setzeStatus/
  setzeBewertung [0–5 geklemmt]/filter — Filme & Serien). Je 6-Punkt-Verdrahtung über die jeweilige
  Domäne. **48 neue Vitest-Tests** (13/17/6/12) + unabhängige Gegenprüfung grün. Verifiziert:
  tsc/oxlint 0, **vitest 2439/2439**, Build ok, **E2E-Smoke 125 Tabs/0 Exceptions**.
  ⚠️ **33 neue Bereiche total** (23× tools, 2× health, 4× home, 3× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Aufräum-Bereich 🧰 RED Werkzeugkasten (sw v275): kategorisierte Werkzeug-Übersicht**
  (`apps/tools/werkzeugkasten/`, Tab `werkzeugkasten`, tools-Domäne — Antwort auf die durch die
  vielen neuen Werkzeuge lang gewordene Sidebar). `data/werkzeuge.ts` = kuratierte Kategorisierung
  aller 23 Alltags-Werkzeuge in 7 Kategorien (Rechnen · Umrechnen & Messen · Zeit & Datum · Text &
  Code · Zufall, Geld & Spiele · Musik & Kreativ · Sicherheit) mit Icon/Label/Beschreibung.
  `RedWerkzeugkasten.tsx` = Suchfeld + kategorisierte Kachel-Sektionen; Klick auf eine Kachel
  navigiert über den Render-Context (`onNavigate=c.navigate`, Fallback location.hash). Nav-Eintrag
  prominent nach „RED Code". 3 Vitest-Tests (Katalog-Integrität: eindeutige Tabs, vollständige
  Felder). Verifiziert: tsc/oxlint 0, vitest 2442/2442, Build ok, E2E-Smoke 126 Tabs/0 Exceptions;
  Playwright-Klicktest (Kachel „Jass-Zähler" → #/workshop/jass → Jass rendert). ⚠️ Muster: Render-
  Thunks bekommen `(c)` mit `c.navigate/c.showToast/c.changeSpace` — für Bereiche mit interner
  Navigation nutzen (nicht location.hash hart verdrahten).
  ⚠️ **34 neue Bereiche total** (24× tools, 2× health, 4× home, 3× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  **Multi-Agent-Welle 5 „Nützliche Bereiche, 3 Domänen" (sw v276, Workflow `red-useful-batch`):**
  5 Bereiche parallel, zentral integriert: 🔢 **IBAN-Prüfer** (`iban`, **tools**, REIN: mod-97
  iterativ/formatiere/land — CH/DE verifiziert) · 🍺 **Promille-Rechner** (`promille`, **health**,
  REIN: Widmark alkoholGramm/promille/promilleNach [0.15‰/h]/abbauZeit — mit klarem „nur informativ,
  nicht fürs Fahren"-Hinweis) · 📅 **Feiertage** (`feiertage`, **home**, REIN: ostern [Meeus] +
  Schweizer Feste/bewegliche — 2026/2024 verifiziert) · 🌙 **Schlafrechner** (`schlafrechner`,
  **health**, REIN: 90-Min-Zyklen, weckzeiten/schlafenGehen) · 🎯 **Dart-Zähler** (`dart`, **tools**,
  redOs.dart: neuesSpiel/istBust/wirf/gewinner/checkoutMoeglich — X01 301/501). Je 6-Punkt-
  Verdrahtung; iban+dart auch in den Werkzeugkasten-Katalog aufgenommen. **87 neue Vitest-Tests**
  (19/20/12/16/20) + unabhängige Gegenprüfung grün. Verifiziert: tsc/oxlint 0, **vitest 2529/2529**,
  Build ok, **E2E-Smoke 131 Tabs/0 Exceptions**.
  ⚠️ **39 neue Bereiche total** (26× tools, 4× health, 5× home, 3× projects, 1× finance) — alle nur
  auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy) bis zur Nutzer-Ansage.
  ⚠️ **Nutzer-Auftrag 2026-07-22: „mache alle RED intelligenter wie ein Mitarbeiter"** — nächste
  Richtung: Intelligenz-Schicht, die über ALLE (auch neue) Bereiche wahrnimmt und proaktiv wie ein
  Kollege hilft (aufbauend auf Discover/Twin/Reasoning, rein lokal/deterministisch, KI optional).
  **Neuer Bereich 🤝 RED Mitarbeiter (sw v277, Intelligenz-Schicht Schritt 1):** (`apps/home/
  mitarbeiter/`, Tab `mitarbeiter`, **home-Domäne**, prominent direkt nach Dashboard). RED als
  mitdenkender Kollege: **verbindet die BESTEHENDE Insight-Engine (`sichtbareEntdeckungen`) mit neuen
  Signalen aus den NEUEN Bereichen** (nichts gedoppelt) → EIN priorisiertes Briefing „Jetzt dran /
  Im Blick" mit Ein-Klick-Sprung. `MitarbeiterService.ts` = reine Signal-Funktionen im geteilten
  `Entdeckung`-Typ: countdownSignale (0–7 T), arbeitszeitSignal (±1 h Über-/Unterzeit), geschenke-
  Signal (offen + Budget), watchlistSignal (≥5 geplant), feiertagSignal (≤21 T), sortiereLage,
  begruessung. `RedMitarbeiter.tsx` = liest die neuen Stores (lese()) + `sichtbareEntdeckungen(db)`,
  mischt+sortiert, rendert klickbare Zeilen (onNavigate=c.navigate → richtiger Bereich). Privat-
  Ausschluss geerbt (Discover meidet Tagebuch/Tresor/Intima). 6-Punkt-Verdrahtung + `dashboard/
  mitarbeiter`. 7 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2536/2536, Build ok, E2E-Smoke
  **132 Tabs**/0 Exceptions, Playwright (Briefing mit 5 Signalen aus Countdowns/Feiertage/Geschenke/
  Watchlist; Klick „Nationalfeiertag" → #/dashboard/feiertage). ⚠️ **40 neue Bereiche total** —
  alle nur auf dem Branch, KEIN Merge nach `main` bis Nutzer-Ansage.
  **Intelligenz-Schicht Schritt 2 „Wahrnehmung durchdringt die ganze App" (sw v278):** Die neuen
  Bereichs-Signale fließen jetzt ÜBERALL ein, wo RED schon Insights zeigt — nicht nur im Mitarbeiter-
  Hub. Neue Glue-Datei `discover/services/BereichsSignale.ts` (`neueBereichsSignale(heute)`) liest die
  gerätelokalen Stores (Countdowns/Arbeitszeit/Geschenke/Watchlist) + Feiertage und macht daraus
  `Entdeckung`-Signale über die REINEN MitarbeiterService-Funktionen. `sichtbareEntdeckungen` (die
  bewusste localStorage-Glue-Schicht — `baueEntdeckungen` bleibt PURE) spread't sie ein, verwerfbar +
  nach Prio sortiert. Dadurch erscheinen sie automatisch in **RED Discover**, **Dashboard „Was RED
  heute fand"** UND **RED Mitarbeiter** (der jetzt nur noch `sichtbareEntdeckungen` nutzt — keine
  Doppel-Merge mehr). ⚠️ Verifiziert per Playwright: gesetzter Countdown erscheint in Discover UND
  Dashboard; Feiertag-Signal ebenso. 3 neue Wächter-Tests (BereichsSignale.test.ts). tsc/oxlint 0,
  vitest 2539/2539, Build ok, E2E 132 Tabs/0 Exceptions.
  **Intelligenz-Schicht Schritt 3 „RED fragen" (sw v279):** Optionale KI-Veredelung im Mitarbeiter —
  Button „🤖 RED nach dem Tag fragen" schickt NUR die (bereits nicht-privaten) Signal-Titel als
  Kurz-Prompt an `ollamaEinzelAnfrage` (→ kiChat-Choke-Point, Ops-Trace greift) und zeigt eine
  freundliche 2–3-Satz-Kollegen-Zusammenfassung + EINEN Vorschlag. Ehrlicher Fallback ohne KI
  („richte im RED-AI-Panel einen Anbieter ein — Übersicht funktioniert auch ganz ohne KI"). KI selbst
  ist hier nicht testbar → UI+Verdrahtung+Fallback verifiziert (Playwright: Button da, Klick ohne KI
  zeigt Fallback, 0 Fehler). tsc/oxlint 0, Build ok, E2E 132 Tabs/0 Exceptions.
  **Intelligenz-Schicht Schritt 4 „Mehr Wahrnehmung + Kollegen-Denken" (sw v280):** 3 neue reine
  MitarbeiterService-Funktionen, in BereichsSignale eingespeist (→ erscheinen überall): `offerteSignal`
  (Entwurf mit Positionen → „Offerte … bereit, Brutto CHF …"), `checklistenSignal` (am weitesten
  fortgeschrittene ANGEFANGENE Liste → „… zu N%"), und — das eigentliche Kollegen-Denken —
  `verbindungsSignale`: **verknüpft Bereiche**, indem es offene Geschenkideen mit einem passenden
  anstehenden Countdown (Namens-Match, ≤30 T) zu EINEM handlungsstarken Signal verbindet
  („Anna: Geburtstag in 3 Tagen — Du hast schon eine Idee: Buch", prio hoch bei ≤3 T). 3 neue Vitest-
  Tests. Verifiziert: tsc/oxlint 0, vitest 2542/2542, Build, E2E 132 Tabs/0 Exceptions, Playwright
  (Geschenk „Anna" + Countdown „Geburtstag Anna" → Kombi-Signal mit Idee im Mitarbeiter).
  **Intelligenz-Schicht Schritt 5 „Lücken bemerken" (sw v281):** `geschenkLueckenSignale` (rein,
  in BereichsSignale) — naht ein Anlass-Countdown (Regex geburtstag/jubil/hochzeit/jahrestag/🎂🎉💍,
  ≤14 T) OHNE passende offene Geschenkidee → proaktiver Vorschlag „… — noch keine Geschenkidee, jetzt
  planen?" (zielTab geschenke). Komplementär zu verbindungsSignale (feuert wenn Idee da ist), kein
  Doppel-Signal. 1 neuer Vitest-Test. Verifiziert: tsc/oxlint 0, vitest 2543/2543, Build, E2E 132/0.
  **Intelligenz-Schicht Schritt 6 „RED tippt von überall auf die Schulter" (sw v282):** Der „RED
  Mitarbeiter"-Nav-Eintrag bekommt ein **Live-Badge** mit der Anzahl dringender Signale (prio ≤ 2) —
  `dringendeSignale(db)` in `navigationBadges.ts` (dem lazy-Chunk, damit DiscoverService NICHT in den
  Boot-Chunk zieht — Muster heutePlan/budgetUebersicht), verdrahtet über `badgeFns` wie die 4
  bestehenden Badges. So ist RED-Dringlichkeit von überall in der Nav sichtbar (= Website
  intelligenter). ⚠️ Badge-Logik per Temp-Test verifiziert (2 heutige Countdowns → Badge ≥ 2),
  Rendering = bewährtes Badge-Muster. tsc/oxlint 0 (nur bekannte fast-refresh-Warnungen), Build,
  E2E 132/0. Damit „RED als Mitarbeiter": 6 Schritte (Hub · Durchdringung · KI-fragen · Kollegen-
  Denken/Verbindungen · Lücken · Nav-Badge).
  **Intelligenz-Schicht Schritt 7 „RED in der Befehlspalette" (sw v283):** ⌘K bietet jetzt ganz oben
  „RED empfiehlt"-Einträge — die Top-6 Tages-Signale (aus `sichtbareEntdeckungen`) direkt anspringbar,
  von überall auffindbar. ⚠️ WICHTIG: DiscoverService NICHT statisch in die Palette importieren — das
  blähte den Boot-Chunk um +88 kB/+28 kB gzip (ts-fsrs/Lexis/Finance). Stattdessen **lazy** per
  `import()` in einem `open`-Effekt in State `redSignals` geladen (Muster navigationBadges); Boot-Chunk
  bleibt bei ~275 kB. Verifiziert: tsc/oxlint 0, Build (index 274→275 kB, nicht 363), E2E 132 Tabs/0,
  Playwright (⌘K zeigt „RED empfiehlt · Kundentermin"). Damit 7 Intelligenz-Schritte.
  **Intelligenz-Schicht Schritt 8 „Zeit-sensible Sidebar" (sw v284):** Der zeit-kritische **Countdowns**-
  Nav-Eintrag bekommt ein Badge mit der Anzahl bald fälliger Ereignisse (≤7 T) — `countdownsBald()` im
  lazy Badge-Chunk (CountdownService ist leicht → kein Boot-Bloat, Chunk bleibt 275 kB), verdrahtet über
  `badgeFns`. Zero-arg-Badge `() => badgeFns.countdownsBald?.()` ist gegen `(db)=>number` zuweisbar
  (Kontravarianz). 2 Vitest-Tests (countdownsBald zählt nur [0,7] T). Verifiziert: tsc/oxlint 0, Build,
  E2E 132/0.
  **Intelligenz-Schicht Schritt 9 „Intelligenz IM Bereich" (sw v285):** Nicht nur der zentrale Hub —
  der **Geschenke-Bereich selbst** zeigt jetzt neben jeder Person den passenden anstehenden Countdown
  („🎂 Geburtstag Anna in 3 Tagen", Namens-Match ≤30 T, reiner Helfer `passenderCountdown`). Verbindet
  Geschenke ↔ Countdowns direkt dort, wo man plant (= die Website selbst denkt mit). Verifiziert:
  tsc/oxlint 0, Build, E2E 132/0, Playwright (Hinweis erscheint bei Annas Geschenk).
  **Intelligenz-Schicht Schritt 10 „Zwei-Wege-Verbindung" (sw v286):** Umkehrung von Schritt 9 — der
  **Countdowns-Bereich** zeigt bei jedem Anlass den Geschenk-Status: passende offene Idee („🎁 Idee:
  Kochbuch", Namens-Match) ODER bei Anlass-Countdown (geburtstag/jubil/hochzeit/🎂🎉💍, ≤30 T) ohne Idee
  „🎁 Noch keine Geschenkidee" (reiner Helfer `geschenkHinweis`). Damit denken beide Bereiche in beide
  Richtungen mit. Verifiziert: tsc/oxlint 0, Build, E2E 132/0, Playwright (Anna→Idee, Ben→Lücke).
  **Intelligenz-Schicht Schritt 11 „Watchlist-Vorschlag" (sw v287):** `zufallsVorschlag(list, rng)`
  (rein, rng injizierbar) + Button „🎲 RED sucht dir was aus" in RedWatchlist → picks einen zufälligen
  GEPLANTEN Titel („Heute Abend: …"), nur sichtbar wenn geplante Titel da sind. 2 Vitest-Tests.
  Verifiziert: tsc/oxlint 0, Build, E2E 132/0, Playwright (Klick zeigt Vorschlag).
  **Offerte-Ausbau „Als Text kopieren" (sw v288):** `alsText(entwurf)` (rein) formatiert die Offerte
  als reinen Text (Titel/Kunde/Positionen/Netto/MwSt/Total) + Button „📋 Als Text kopieren"
  (navigator.clipboard) neben „Drucken" — zum Versenden per Mail/WhatsApp. 2 Vitest-Tests (Total
  216.20 bei 200 + 8.1 %). Verifiziert: tsc/oxlint 0, Build, E2E 132/0.
  **Neuer Bereich 🎬 RED Kino (sw v289): Film- & Serien-Sammlung + Bestenliste** (`apps/home/kino/`,
  Tab `kino`, **home-Domäne** — Nutzer-Auftrag „nue red für filmen … die besten 1000 filmen, serien
  usw"). Gerätelokaler Store `redOs.kino` (Cap 2000). `KinoService.ts` = reine Logik: fuegeHinzu
  (klemmt Bewertung 0–10, trimmt, leerer Titel = no-op, neueste zuerst), entferne/aktualisiere/
  setzeBewertung/setzeStatus, filter (typ/status/genre/suche), sortiere (bewertung/jahr/titel/neu),
  genresAus, statistik (Filme/Serien/gesehen/geplant/Ø-Bewertung/Top-Genre/beste 3), schonInSammlung
  (Titel+Jahr, für Katalog-Übernahme). `data/filmKatalog.ts` = **185 kuratierte gefeierte Titel**
  (Filme + ≥20 Serien, deutsch-gängige Namen, ehrlich als „kuratierte Auswahl, kein vollständiges
  Verzeichnis" gelabelt — 1000 aus dem Gedächtnis wäre erfunden gewesen; Nutzer kann unbegrenzt
  eigene ergänzen). `RedKino.tsx` = 2 Ansichten: **Meine Sammlung** (Statistik-Leiste, Eintrag-
  Formular mit Genre-Datalist, Filter-Chips/Suche/Sortierung, inline Bewertung/Status-Toggle/Löschen)
  + **Bestenliste** (Katalog stöbern, Filter, „+ Liste"-Button je Titel → als „geplant" übernehmen,
  „✓ drin" wenn schon vorhanden). 6-Punkt-Verdrahtung + `dashboard/kino` in smoke.mjs. Nav-Icon 🎞
  (🎬 gehört der bestehenden einfacheren Watchlist, die additiv bleibt). 9 Vitest-Tests (Logik +
  Katalog-Wächter: ≥150 Einträge, keine Titel+Jahr-Duplikate, gültige Felder, ≥20 Serien).
  Verifiziert: tsc/oxlint 0, vitest 9/9, Build ok, **E2E-Smoke 133 Tabs/0 Exceptions**, Playwright
  (H1 rendert, 185 Katalog-Titel, „+ Liste" schreibt in den Store, Sammlung zeigt den Eintrag).
  ⚠️ **41 neue Bereiche total** — alle nur auf dem Branch, KEIN Merge nach `main` (kein Vercel-Deploy)
  bis zur Nutzer-Ansage.
  **RED Kino intelligent-vernetzt (sw v290):** (1) `kinoSignal(list)` (rein, in MitarbeiterService —
  Muster watchlistSignal) → ab ≥5 geplanten Filmen „N Filme auf deiner Merkliste — Lust auf einen
  Filmabend?" (zielTab kino), in `BereichsSignale` eingespeist → erscheint automatisch in **RED
  Discover**, **Dashboard „Was RED heute fand"** UND **RED Mitarbeiter**. (2) `zufallsVorschlag(list,
  rng)` (rein, rng injizierbar) + Button „🎲 RED sucht dir was aus" in der Sammlung → pickt einen
  zufälligen GEPLANTEN Titel („🍿 Heute Abend: …"), nur sichtbar wenn geplante da sind. 3 neue
  Vitest-Tests (kinoSignal-Schwelle + zufallsVorschlag deterministisch). Verifiziert: tsc/oxlint 0,
  vitest (kino 11 + mitarbeiter 11 + discover 30) grün, Build ok, E2E 133 Tabs/0 Exceptions.
  **RED Kino „nach Regisseur" (sw v291, Nutzer-Wunsch „nach resichor"):** additives `regie`-Feld
  (Regisseur:in) an Film/FilmEingabe + Store-Reader; Erfassung im Formular, Anzeige in der Liste
  (🎬 Name), Suche schließt Regie ein, neuer Sort-Modus „Regie" (leere Regie ans Ende via ￿), und
  `statistik.topRegie` (Top-Regisseur, Helfer `topAus` — dedupliziert mit topGenre) in der Statistik-
  Leiste. 1 neuer Vitest-Test (topRegie + Sort + Suche). Verifiziert: tsc/oxlint 0, vitest 12/12
  (kino), Build ok, E2E 133 Tabs/0 Exceptions, Playwright (Regie „Christopher Nolan" gespeichert +
  in Liste + Top-Regie sichtbar, 0 Fehler).
  **RED Kino Katalog mit Regie (sw v292):** `KatalogFilm.regie?` optional ergänzt; **170 der 185
  Katalog-Titel mit kanonisch-sicherer Regie/Creator-Angabe backfilled** (Backfill-Skript mit
  kuratierter titel→regie-Map, nur zweifelsfrei bekannte Zuordnungen — Klassiker/Oscar-Regie,
  Serien = Creator). Bestenliste zeigt „· 🎬 Regie" und die Suche matcht jetzt auch auf Regisseur
  („Regie durchsuchbar"); „+ Liste" trägt die Regie in die Sammlung. 1 neuer Wächter-Test
  (≥100 Titel mit Regie, keine leere Regie wenn gesetzt). Verifiziert: tsc/oxlint 0, vitest 13/13
  (kino), Build ok, E2E 133 Tabs/0 Exceptions. ⚠️ Damit „die besten … nach Regisseur" auch im Katalog.
  **RED Kino im Dashboard (sw v293):** neues `KinoWidget` in „Dein Tag im Blick" (DashboardWidgets50,
  nach LeseWidget) — zeigt bis zu 3 GEPLANTE Filme/Serien aus dem Kino-Store („🍿 Titel · Jahr · Genre ·
  🎬 Regie"), Klick springt nach `kino`; self-hiding wenn nichts geplant. Liest den localStorage-Store
  (`leseKino()`), `useDB()` nur für Re-Render-Kopplung. Verifiziert: tsc/oxlint 0, Build ok, E2E 133
  Tabs/0 Exceptions, Playwright (geplanter „Dune" erscheint als Filmabend-Idee auf dem Dashboard).
  **RED Kino „Regisseure"-Ansicht (sw v294):** dritte Ansicht neben Sammlung/Bestenliste — reine
  `katalogNachRegisseur()` (filmKatalog) gruppiert die Katalog-Titel mit Regie nach Regisseur:in,
  sortiert nach Anzahl (Mehrfach-Regie oben), Filme je Gruppe nach Jahr. UI: Suchfeld (Regisseur),
  je Gruppe Kopf „🎬 Name · N Titel" + Titelliste mit „+ Liste". 1 neuer Vitest-Test (Gruppierung +
  Sortier-Invarianten). Verifiziert: tsc/oxlint 0, vitest 14/14 (kino), Build ok, E2E 133 Tabs/0
  Exceptions, Playwright (102 Regie-Gruppen, Suche „Nolan" → 1 Gruppe, 0 Fehler). Damit „die besten
  … nach Regisseur" vollständig browsebar.
  **RED Kino Export/Import (sw v295):** reine `exportiere(list)` (`{typ:"red-kino",version:1,filme}`)
  + `importiere(list, roh, mkId)` (nimmt Objekt-mit-`filme` ODER blankes Array, überspringt Dubletten
  via schonInSammlung, robust gegen Müll-Einträge, frische Ids) — Backup/Portabilität der wachsenden
  Sammlung über `ladeJsonHerunter`/`liesDateiAlsText` (App-Muster portabel.ts). UI: ⬇ Export / ⬆ Import
  (versteckter File-Input) + Status-Meldung in der Sammlung. 1 neuer Vitest-Test (Roundtrip, Dubletten,
  Müll-robust). Verifiziert: tsc/oxlint 0, vitest 14/14 (kino), Build ok, E2E 133 Tabs/0 Exceptions.
  **RED Kino ↔ RED Wrapped (sw v296):** Filme fließen in den Jahresrückblick — neue reine
  `zaehleKinoGesehen(filme, zeitraum, heute)` in WrappedService („alles" zählt alle gesehenen, sonst
  nur mit gesehenAm im Zeitraum) + Karte „🎬 Filme & Serien gesehen" (0 wird wie üblich ausgeblendet).
  `baueWrapped` liest den Kino-Store via `leseKino()` — Muster localStorage-Glue, reine Helfer-Funktion
  bleibt testbar. 1 neuer Vitest-Test. „wiederverwenden vor neu": neue Bereiche in bestehende Cross-
  Features einspeisen statt doppeln. Verifiziert: tsc/oxlint 0, vitest 5/5 (wrapped), Build ok, E2E 133/0.
  **RED Kino in der globalen Suche (sw v297):** MemTyp `film` + MEM_LABEL „Filme"; `alle(db)` in
  MemorySucheService pusht die Kino-Filme (Titel/Genre/Regie/Notiz durchsuchbar, zielTab `kino`,
  📺/🎬-Icon) aus dem localStorage-Store (`leseKino()`) → RED Memory findet jetzt auch Filme, Filter-
  Chip „Filme" erscheint automatisch (RedMemory iteriert MEM_LABEL, zeigt nur Typen mit Treffern).
  ⚠️ Privat-Leak-Wächter unberührt (Tresor/Tagebuch weiter tabu; gesamtDurchsucht-Test grün, weil
  Test-localStorage leer). 1 neuer Vitest-Test (seedet Store, sucht „nolan", räumt auf). Verifiziert:
  tsc/oxlint 0, vitest 14/14 (memory), Build ok, E2E 133 Tabs/0 Exceptions.

- **Session 2026-07-23 „Fokus-Profil" (Instagram-artiges Profil-Umschalten, Branch
  `claude/babat-red-redesign-r7gwsm` frisch von origin/main nach dem v297-Merge):** Nutzer-Auftrag
  „wie Instagram: Doppel-Tipp/langes Halten aufs Profil → eigener Bereich mit NUR Kalender, Notizen,
  Lernen, Gym; wie neuer Account, selbe Daten; andere komplett nicht sehen; zurück nur übers Profil."
  Umgesetzt als **Anzeige-Modus** (kein zweiter Datenbestand), sw v298:
  - **`settings/fokusProfil.ts`** (Muster redSound.ts: Store + `useSyncExternalStore`, gerätelokal
    `redOs.fokusProfil` „1"/„0", überlebt Reloads): `PROFIL_ITEMS` = 4 Bereiche (kalender/notizen/
    **learning** [Nutzer-Wahl „Lernen"=Übersicht]/gym), `imProfil()`, `get/set/toggle/useFokusProfil`.
  - **Geste am `button.red-profile-button`** (EIN Element Desktop+Mobile): `profilKlick` disambiguiert
    Einzel-Tipp (Popover, 240 ms Delay) vs. Doppel-Tipp (umschalten) selbst — **KEIN `onDoubleClick`**
    (feuerte sonst zusätzlich → Doppel-Toggle-Bug, gefixt); Long-Press via Pointer-Timer 500 ms.
    `wechsleProfil()` toggelt + navigiert (an→kalender, aus→dashboard).
  - **Flache 4-Punkte-Navigation** im Fokus-Profil an allen 4 DOMAINS-Renderstellen der Shell
    (Sidebar-Space-Nav, App-Grid, Dock, Mobile-Nav) → `PROFIL_ITEMS` statt Domänen; **Modul-Sub-Nav
    (RedSectionNavigation) ausgeblendet**; Root trägt `data-fokus-profil="1"`.
  - **Strenger Inhalts-Wächter** in `App.tsx`: `erzwingeProfil(tab)` biegt in `navigate()`, Boot-Init
    UND `hashchange` jeden Nicht-Whitelist-Tab auf `kalender` um → andere Bereiche auch via ⌘K/Deep-Link
    NICHT erreichbar (Playwright: `#/finance/finance` → `#/projects/kalender`).
  - **Profil-Menü** (RedProfilePopover): Knopf „🎯 Fokus-Profil" / „⬅ Alle Bereiche" + im Fokus
    **Settings/Tresor ausgeblendet** (streng, Nutzer-Wahl). Avatar zeigt 🎯 + „Fokus-Profil".
  4 Vitest-Tests (Store). Verifiziert: tsc/oxlint 0, Build ok, E2E 133 Tabs/0 Exceptions, Playwright
  (Doppelklick→4 Einträge, Long-Press mobil→4, kein 390px-Overflow, Deep-Link-Wächter, Settings/Tresor
  im Fokus weg, Zurückschalten stellt 12 Einträge her, 0 Exceptions). ⚠️ Nur auf den Branch — KEIN
  Merge nach `main` bis zur Nutzer-Ansage „live/deploy". (Gemergt via PR #485, deployt.)

- **Session 2026-07-23 „App-Modus — jeder Bereich als eigene App" (ersetzt Fokus-Profil v298, sw v299):**
  Nutzer: „nicht so — jeder Bereich wie eine selbständige App; über Profil zu einem Bereich → nur den
  sehen; gut aussehend für PC + iPhone; für Kalender/Notizen/Lernen/Gym UND alle Bereiche; der jetzige
  ‚alles zusammen'-Modus bleibt." Umgebaut (Nutzer-Wahl: **jeder Bereich als App**, **nur Profil-Punkt**):
  - **`settings/appModus.ts`** (ersetzt fokusProfil.ts; Muster redSound.ts): Wert `AktiveApp = "alle" |
    TabId` (Default „alle" = Vollmodus), `APP_FAVORITEN` (Kalender/Notizen/Lernen[learning]/Gym),
    `getAktiveApp/setAktiveApp/useAktiveApp`, `imAppModus()`, gerätelokal `redOs.appModus`.
  - **`components/red-os/RedAppSwitcher.tsx`** — Instagram-artiger Umschalter-Sheet: „Deine Apps" (4
    Favoriten) · „Alle Bereiche" (Vollmodus) · „Jeder Bereich als App" (alle 12 Domänen via `domainHome`)
    · Fuß Profil/Theme/Einstellungen. Responsive (Desktop-Karte / Mobile-Bottom-Sheet), `.red-app-switcher`.
  - **Shell**: v298-Flach-Nav **zurückgebaut** (Vollmodus wieder normal). `useAktiveApp` → im App-Modus
    Root `data-app-modus="1"`; **Profil-Knopf öffnet jetzt den Switcher** (Gesten-Disambiguierung raus);
    im App-Modus nur ein fester **`.red-app-dot`** (Profil-Punkt) → Switcher. `waehleApp(app)` = setAktiveApp
    + navigate.
  - **Wächter** `App.tsx` `erzwingeApp(tab)`: **Domänen-Lock** (bereichsinterne Views bleiben nutzbar,
    andere Bereiche via ⌘K/Deep-Link/navigate NICHT) — Playwright: `#/finance/finance` im Kalender-App
    → `#/projects/kalender`.
  - **CSS** (index.css): `[data-app-modus]` blendet **alle** Chrome aus (Sidebar/Topbar/Sub-Nav/Dock/
    Grid/Mobile-Nav). ⚠️ **2 Layout-Fallen gefixt**: Sidebar `display:none` → Haupt-Frame landet in der
    schmalen Grid-Spalte → `.red-os-shell[data-app-modus]{grid-template-columns:minmax(0,1fr)!important}`;
    ebenso `.red-workspace` einspaltig `!important` (sonst Inhalt in Ex-Sub-Nav-Spalte). `!important` nötig
    gegen die spezifischen V2-Regeln (232/216px). Content dann 1100px zentriert (Desktop) / 390px (Mobile).
  - **RedProfilePopover**: v298-Umschalt-Prop entfernt (wieder schlicht; wird aus dem Switcher geöffnet).
  4 Vitest-Tests (appModus). Verifiziert: tsc/oxlint 0, Build ok, E2E 133 Tabs/0 Exceptions, Playwright
  (Vollmodus 12 Nav; Switcher 17 Kacheln; Kalender-App = nur Kalender + Punkt, Sidebar/Sub-Nav weg;
  Deep-Link-Wächter; jede Domäne als App; „Alle Bereiche" zurück; Desktop 1100px + Mobile 390px kein
  Overflow, 0 Exceptions) + Screenshots. ⚠️ Nur auf den Branch bis Nutzer-Ansage „main puschen".
  (Gemergt via PR #486, deployt.)
  **App-Umschalter „wirklich jeder Bereich" (sw v300):** Nutzer „jetzt weiter für jeder bereich die
  eine app werden kann". `RedAppSwitcher` erweitert (nur UI, kein Store/Guard-Umbau): **Suchfeld**
  (Filter wie Befehlspalette, lowercase-includes) + **alle sichtbaren Module** (`DOMAINS.flatMap` mit
  `!versteckt` → ~106 Bereiche) **nach Domäne gruppiert** (je Kopf `RedDomainIcon`+shortLabel), Icons
  via `RedModuleIcon` (Lucide, Domänen-Fallback). „Deine Apps"+„Alle Bereiche" oben als Schnellwahl
  (nur ohne Suche); Suche → flaches Trefferraster + Leerzustand. `AktiveApp` akzeptierte bereits jeden
  Tab → kein Store/Wächter-Umbau (Domänen-Lock „Bereich + verwandte Ansichten" bleibt, Nutzer-Wahl).
  CSS: `.red-app-switcher-search`/`-group`/`-leer`. Verifiziert: tsc/oxlint 0, Build ok, E2E 133 Tabs/
  0 Exceptions, Playwright (Suchfeld; 12 Gruppen/109 Kacheln; Suche „kino"→RED Kino als App
  `#/dashboard/kino`; „rechner"→8 Treffer; zurück „Alle Bereiche"; Mobile kein Overflow, 0 Exceptions)
  + Screenshot. ⚠️ Nur auf den Branch bis Nutzer-Ansage „main puschen". (Gemergt via PR #486? nein —
    v300 wurde nicht separat gemergt; v300+v301 gehen zusammen live bei der nächsten „main"-Ansage.)
  **App-Favoriten selbst wählen (sw v301):** „Deine Apps" im Umschalter ist jetzt vom Nutzer bestimmbar.
  Neuer Store `settings/appFavoriten.ts` (Muster redSound: `redOs.appFavoriten` TabId[], Standard = die 4
  aus APP_FAVORITEN, Cap 12, `get/istAppFavorit/toggleAppFavorit/useAppFavoriten`). Im `RedAppSwitcher`
  hat jede Kachel einen **Stern** (`.red-app-star`, Hover-eingeblendet, bei Favorit gold/immer sichtbar) →
  anheften/lösen ohne die App zu öffnen (stopPropagation); „Deine Apps" rendert dynamisch aus dem Store.
  ⚠️ **Favoriten-Auflösung über VOLL-Lookup** (META aus ALLEN Modulen inkl. `versteckt`) — sonst fallen
  die versteckten Standard-Favoriten `gym`/`learning` raus; die browsbaren Gruppen bleiben `!versteckt`.
  Freundlichere Labels für die 4 Standards (`FAV_LABEL`: Kalender/Notizen/Lernen/Gym statt Cockpit/
  Übersicht). ⚠️ Typo-Falle: `„Deine Apps"` in doppelt-quotierten JSX-Strings bricht (gerades " schließt)
  → single-quote. 3 Vitest-Tests (appFavoriten). Verifiziert: tsc/oxlint 0, Build ok, E2E 133 Tabs/0
  Exceptions, Playwright (Start 4; Kino anheften→5; Gym lösen→4 + persistiert nach Reload; Labels
  Kalender/Notizen/Lernen/Gym; 0 Fehler) + Screenshot. ⚠️ Nur auf den Branch bis „main puschen".
  **App-Umschalter „Zuletzt genutzt" (sw v302):** neuer Store `settings/appVerlauf.ts`
  (`redOs.appVerlauf` TabId[], neueste zuerst, dedupliziert, Cap 8; `merkeApp/getAppVerlauf/
  useAppVerlauf`). Shell `waehleApp` ruft `merkeApp(app)` bei jedem App-Öffnen (nicht „alle"). Im
  `RedAppSwitcher` neue Sektion „Zuletzt genutzt" (nur ohne Suche, self-hiding) — zeigt zuletzt
  geöffnete Apps, die NICHT schon in „Deine Apps" sind (kein Doppel), max 6, via META-Lookup + kachel().
  2 Vitest-Tests. Verifiziert: tsc/oxlint 0, vitest 2/2, Build ok, E2E 133 Tabs/0 Exceptions, Playwright
  (Kino als App → Verlauf `["kino"]` → Sektion „Zuletzt genutzt" mit RED Kino, 0 Fehler).
  ⚠️ Nur auf den Branch bis „main puschen" (v300–v302 gehen zusammen live).
  **Kürzel „g a" → App-Umschalter (sw v303):** neuer, EINMALIG (deps []) registrierter keydown-Listener
  in RedOsShell öffnet den Switcher. ⚠️ WICHTIGE LEHRE: der bestehende Nav-g-Akkord in RedOsShell wird
  bei JEDEM Render neu registriert (dep `onNavigate` = neue Fn je App-Render) → sein transientes
  `gGedrueckt` resettet; `g d/l/f/…` funktionieren nur, weil `GlobalShortcuts` (eigener []-Listener +
  navRef) sie separat behandelt. Neue g-Kürzel daher NICHT in den Shell-Nav-Akkord hängen — eigenen
  []-Listener mit lokalem gTime nutzen. Overlay-Eintrag „g a" in RedShortcutsOverlay. Verifiziert:
  tsc/oxlint 0, Build ok, E2E 133 Tabs/0 Exceptions, Playwright (g a öffnet; Overlay-Klick schließt;
  g a auch nach Kalender-Nav; 0 Fehler). ⚠️ Nur auf den Branch bis „main puschen".

- **Session 2026-07-24 „Ernährungsplan (4000-kcal-Meal-Prep aus Excel)":** Nutzer lud einen Excel-
  Mahlzeitenplan hoch (4000 kcal · 14-Tage-Zyklus · 23.07.–31.12.2026 · 18 Rezepte · 2 Wochen-Einkaufs-
  listen · Meal-Prep · Quellen) und wollte ihn „gut" in die Website — mit „Heute"-Sofortansicht,
  Kalender-Eintrag und Einkaufsliste. Neuer Bereich 🍽 **Ernährungsplan** (`apps/health/ernaehrung/`,
  Tab `ernaehrung`, **health-Domäne**, sw v305):
  - `data/ernaehrungsplan.ts` — Plan-Daten **programmatisch aus dem Excel generiert** (openpyxl→JSON→TS,
    keine Abtippfehler): REZEPTE(18), ZYKLUS(14 Tage × 4 Mahlzeiten + Makro-Finisher, Makros/Prep/
    Gemüse-Fokus/Tagessumme), EINKAUF_A/B(40/37), MEAL_PREP(5), QUELLEN(5), PLAN_META.
  - `services/ErnaehrungService.ts` — reine Logik: `zyklusTag` (Datum→1-14, `((diff mod 14)+1)` ab
    23.07), tagFuer/wocheAb/alleTageBisEnde/tageBisEnde, `einkaufFuer` (Woche A=Tag 1-7 / B=8-14), dfmt +
    gerätelokaler Einkaufs-Häkchen-Store (`redOs.ernaehrungEinkauf`).
  - `services/ErnaehrungBridge.ts` — deduplizierende Mutatoren (schreiben in Nutzer-DB beim Klick):
    `mahlzeitenInKalender` (Kalender-Events stabile Id `mahlzeit_<datum>` → kein Doppel, eigene
    Kategorie „🍽 Ernährung", bleiben normal editier-/löschbar), `einkaufAufListe` (dedup by name →
    db.einkaufsliste), `rezepteUebernehmen` (18 → db.rezepte). ⚠️ Feld-Namen: KalenderEvent `title/
    catId`, EinkaufItem `menge/kat/done`, Rezept `kat/port/zeit/zutaten(freetext)`.
  - `RedErnaehrung.tsx` — 6 Ansichten, Standard **Heute** (was jetzt zu tun ist): Datum + Zyklustag +
    Makro-Balken gg. Ziele, 5 Mahlzeit-Karten (Zutaten/Makros/Prep), Gemüse-Fokus, Meal-Prep-Hinweis
    an So/Mi, Übernahme-Buttons. Dazu Woche · Alle Tage (bis 31.12.) · Rezepte · Einkauf (Häkchen +
    Übernahme) · Meal Prep + Quellen. Props `{showToast,onNavigate}` + `useDB()`.
  6-Punkt-Verdrahtung. 12 Vitest-Tests (8 Service: Zyklus/Datum/Makro-Guard 14×~4000 kcal; 4 Bridge:
  Einkauf-Dedup/Menge-Refresh/Kalender-Notiz). ⚠️ **Unabhängige Gegenprüfung direkt aus dem Excel**
  (14 Tage je 4 Hauptmahlzeiten & 3900–4100 kcal; Zyklus 23.07=1/24.07=2/06.08=1; 162 Tage bis 31.12).
  **Adversariale Review-Welle** (14 Agenten, correctness/a11y/integration + Verify) → 4 bestätigte Funde
  behoben: (1) Einkauf-Häkchen jetzt **wochen-spezifisch** (Key `${woche}:${name}` — Woche A/B teilten
  fast alle Zutatennamen, geteiltes Häkchen war ein echter Bug), (2) `einkaufAufListe` **frischt Mengen
  eigener (offener) Plan-Einträge auf die aktive Woche auf** statt sie still zu verwerfen (Woche A→B mit
  anderen 7-Tage-Mengen; Nutzer-Einträge/erledigte NIE überschrieben; Toast nennt neu + aktualisiert),
  (3) `aria-pressed` an Woche-A/B-Umschaltern, (4) „Alle Tage" markiert Heute jetzt mit **HEUTE-Label**
  statt nur Gold-Kontur (WCAG 1.4.1). Verifiziert: tsc/oxlint 0, vitest 12/12, Build ok, E2E 134 Tabs/
  0 Exceptions, Playwright (Heute-Karten+Makros; „Woche in Kalender" → 7 Termine; „Wochen-Einkauf" →
  40 Zutaten; Häkchen-Isolation A/B; Menge-Refresh Bananen 1950→1450 g; HEUTE-Marker; Desktop+390px
  kein Overflow) + Screenshots. ⚠️ Nur auf den Branch bis „main puschen".

- **Session 2026-07-24 „RED Fitness — natives Fitness-/Ernährungs-/Trainings-Modul" (Branch
  `feature/red-fitness`, Nutzer-Auftrag „RED Fitness", großer strukturierter Codex-Prompt):** Neues
  natives Modul `app/src/apps/health/fitness/` (health-Domäne, EIN Tab `fitness`), phasenweise nach
  Auftrag §42. Doku vollständig unter **`docs/fitness/`** (PRODUCT-SPEC · ARCHITECTURE · DATA-MODEL ·
  INTEGRATIONS · IMPORT-SPEC · PRIVACY-SECURITY · IMPLEMENTATION-PLAN · TEST-PLAN) + Root
  **`TASKS-FITNESS.md`** (Fortschritts-Checkliste, in check-structure-Allowlist). ⚠️ Der Branch
  zweigt von `claude/babat-red-redesign-r7gwsm` ab (enthält den Ernährungsplan-Seed).
  **Phase 0** (multi-agent Audit 12 Spuren + 9 Doks, adversarial reviewed): Datenort-Entscheid
  `db.redOs.fitness.*` (selbstheilend, backup-/migrations-fähig, automatisch Datenpaket-tabu),
  Adapter statt Duplikat für Gewicht/Wasser/Schlaf/Blutdruck/Schritte (`db.gesundheit` bleibt
  Quelle der Wahrheit), Consent-Klasse `health` (kein neuer Enum), EIN Tab + interner View-Umschalter.
  **Phase 1 (Datenmodell + Migration):** `models/fitness.ts` (Entitäts-Typen + Teilbaum `FitnessState`),
  `schema.ts` `RedOs.fitness?` additiv (**type-only Import** → keine Kern↔Feature-Laufzeitkopplung),
  `services/FitnessState.ts` (rein-deterministischer Default mit Seed-Ziel 4000/200/125/518,75 +
  Fettband 120–130; `fitnessState(db)` in-place über `ros`; **seiteneffektfreies** `leseFitness`;
  härtet korrupte Backups), `FitnessGesundheitAdapter.ts`, `calculations/FitnessMakroService.ts`
  (kanonisch `P·4+KH·4+F·9`, driftfreie Summe) + `FitnessMengenService.ts` (Verpackungsrundung +
  Einheiten), `validation/fitnessSchemas.ts` (Zod-Rand + defensiver Sanitizer). Keine echte Migration
  nötig (selbstheilend, `CURRENT_DB_VERSION` bleibt 1). Adversariale Review → 3 echte Bugs gefixt
  (Lese-Seiteneffekt in `leseFitness`, Feldverlust im Sanitizer, ISO-Regex ohne Kalenderprüfung).
  33 Tests, tsc/oxlint 0, Regression 2620/2620, react/ unverändert (kein UI/Bundle-Impact → kein
  sw-Bump). **Phase 2 (Navigation + Shell):** `RedFitness.tsx` (10-Ansichten-Hub, Heute = Ist/Ziel-
  Makrobalken + Wasser/Gewicht aus Adapter; übrige Ansichten rahmen/verlinken Ernährungsplan/Körper/
  Gym — kein Doppel), volle 6-Punkt-Verdrahtung (`fitness`-Tab), Ansicht in `redOs.fitnessAnsicht`
  gemerkt. ⚠️ **React-SW ist `app/public/sw.js`** (SHELL/ASSETS, Scope `/react/`, in main.tsx
  registriert) — DAS wird bei React-UI-Änderungen gebumpt (v49→v50), NICHT die Root-Vanilla-`sw.js`.
  Verifiziert: E2E-Smoke **135 Tabs**/0 Exceptions, Playwright (`data-domain=health`, 4 Balken,
  Persistenz, Mobile 390px 0px Overflow). ⚠️ **PDF mit 8 High-Protein-Rezepten kam NICHT in der
  Sandbox an** (nur die xlsx) — für Import (Phase 4) nötig. Nur auf dem Branch, KEIN Merge nach `main`.

- **Sprachen „KI-Schreiben"** (`renderSpWriting`) fehlt auf `main` (nur alter Arbeits-Branch) —
  vom Nutzer NICHT zur Wiederherstellung ausgewählt. Hängt an externer KI-API.

## 8. Vision & Design-Richtung (Chronik und aktueller Standard)

- **AKTUELL UND BINDEND SEIT 2026-07-13:** `docs/design/RED_VISUAL_STANDARD.md`.
  Dieser Standard gilt für alle KI-Agenten und hat Vorrang vor älteren Einträgen in
  dieser Chronik. Grundsprache: klassisches Graphit, warmes Elfenbein, sparsames Gold,
  klare Hierarchie, funktionale Motion und 3D mit echtem Informationswert.

- **Ausnahme 2026-07-04 (ausdrücklicher Nutzer-Auftrag):** Neuer Space **RED Atlas**
  (`app/src/features/atlas/`, Karte/ÖV/Routen/Orte, Doku: `docs/RED_ATLAS.md`).
  Die Einfrierung unten gilt unverändert für alle bestehenden Spaces.
- **HISTORISCHER PILOT (Nutzer-Entscheid 2026-07-04): „Maximal-Wow" 3D.**
  Die frühere Einfrierung vom 2026-07-03 ist **AUFGEHOBEN**. Neues Ziel: das premium
  **Wow-3D-Design** (Aurora-Hintergrund, Glas, Tiefe, Glow, Tilt), zuerst als Pilot in
  `WowDashboard.tsx` + `WowEinstellungen.tsx` (PR #73). **Wiederverwendbarer Baukasten:**
  `app/src/components/wow/` (`AuroraBackground`, `TiltCard`, `WowBits` = `Toggle`/`WowSection`/
  `WowRow`/`GlowRing`) + `app/src/wow.css` (Klassen `wow-scene`, `wow-hero`, `wow-card`,
  `wow-chip`, `wow-btn`, `wow-grid`, `wow-space-card` …). Weitere Views schrittweise in diesen
  Look bringen — mit diesem Baukasten, nicht mit eigenen Ad-hoc-Effekten. Struktur (Spaces/
  Navigation) bleibt bestehen; Bereiche dürfen jetzt aber premium überarbeitet werden.
  Dieser Pilot bleibt als Technik- und Chronikreferenz erhalten, definiert seit
  2026-07-13 aber nicht mehr die globale visuelle Baseline.
- **⚠️ Zwei-Sessions-Koordination:** Es laufen zeitweise ZWEI Claude-Sessions parallel auf
  `main`. Das teilt den gebauten `react/`-Ordner → Merge-Konflikte. Regel: Vor JEDEM Feature
  `git fetch origin main` + Branch von `origin/main`; nach Konflikten Quellcode übernehmen und
  `react/` frisch bauen. Lanes trennen (diese Session zuletzt: Knowledge/Learning/Alltag).
- **KI funktioniert live:** Cloud-Anbieter-Vorlagen im RED-AI-Panel (Standard **Groq**,
  kostenlos, browser-/CORS-freundlich; dazu OpenRouter/DeepSeek/ChatLLM/manuell). Nutzer
  trägt nur den API-Key ein (nur lokal gespeichert). Ollama lokal via Bridge bleibt Option.
- **`/` leitet auf `/react/` um** (vercel.json + sw.js, aktuell **v48** + manifest start_url): die
  RED-OS-App ist die Haupt-App; alte Vanilla-App als Backup unter `/index.html` bzw. `/classic`.
- **Session 2026-07-05 „RED OS" (PRs #112–#130, 19 Merges):** Nutzer-Vision
  „RED soll sich wie ein Betriebssystem anfühlen" komplett umgesetzt — Stufenplan
  + Status in `docs/RED_OS_CONTROL_CENTER.md` (ALLE 10 Stufen ✅).
  **Kernsysteme (wiederverwenden, nicht doppeln):**
  - `settings/redLook.ts` v2: `RedLook` = mode/anim/three/**ecken**/**nav**/
    **effekte{hover,glow,parallax,partikel,uebergang}** → data-Attribute am `<html>`
    (`data-ecken`, `data-nav`, `data-fx-*`). Helfer: `tiltErlaubt/gargantuaAn/
    parallaxAn/signaturAn`. Dazu `settings/redPresets.ts` (12 1-Klick-Bundles,
    setzen nie `nav`), `settings/redPerformance.ts` (Battery→Ultra),
    `settings/redSound.ts` (Standard AUS, AudioContext erst nach Opt-in).
  - Shell (`RedOsShell`): Boot-Screen (1×/Session via sessionStorage `redOs.booted`),
    Dock (`nav:"dock"`), App-Grid (`nav:"grid"`), Space-Wechsel-Sound über `wechsel()`.
  - Dashboard: Widget-Editor `app/dashboardWidgets.ts` (`DB.redOs.dashboardWidgets`,
    selbstheilend — neue Widgets NUR in STANDARD ergänzen, Rest passiert allein);
    9 Widgets inkl. 🌦 Wetter (open-meteo wenn Atlas-📡 an, sonst „Demo"-Label),
    ✅ Gewohnheiten (abhakbar), 🎯 Ziele (`app/DashboardExtraWidgets.tsx`).
  - **Universum-Graph** (`features/wissensgraph/UniversumGraph.ts` + `RedWissensGraph.tsx`):
    ALLE Daten als 3D-Galaxie (Canvas 2D, kein three.js) — schwarzes Loch als
    Zentrum, Licht-Pulse auf Kanten, Orbital-Drift, Fokus-Flug (1. Klick Kamera,
    2. Klick öffnet Bereich), 4 Stile (Galaxy/Kugel/Scheibe/Baum, localStorage
    `redOs.graphStil`), Debug `window.__uniGraph`. `verwandteAusAnderenBereichen()`
    speist das „Verwandt"-Panel in Notizen (EINE Quelle der Wahrheit!).
  - Wow-Ebenen (`wow.css`, `components/wow/`): Gargantua, SpaceSignatur (partikel/
    netz/puls/blitz/orbit — Mapping `SIGNATUR_ART` in `redOsSpaces.ts`),
    ParallaxTiefe (`--tiefe-x/y`), MiniUniversum (Dashboard), SpaceHintergrund +
    `settings/spaceMedia.ts` (eigene Bild/Video-BGs, NUR IndexedDB `redOsMedienBg`).
    Nolan = Filmkorn+Vignette, Cyber = Scanlines+Neon (CSS-only).
  - Learning: **Karten-Bibliothek** `features/flashcards/data/kartenBibliothek.ts`
    (505 Karten, 11 Fächer, CH-Kontext/NIN/ABU); Import additiv + duplikatsicher
    (`importiereKartenPaket`), Fach-Filter-Chips in der FlashcardsView.
  - Agenten: `AgentConfigService` (`DB.redOs.agentenConfig` — Name/Farbe/Rolle/Stil
    je Agent, fliesst bis in die System-Prompts; Chats bleiben an stabiler ID).
  - Atlas: Licht-Fluss-Layer `linien-licht` (Dash-Animation, 90 ms) in AtlasMapLibre.
  - Fixes: **Mobile-Layout** (`.red-main-frame { grid-template-columns: minmax(0,1fr) }`
    — vorher war Inhalt auf dem Handy rechts abgeschnitten), Ziele-Crash
    (`z.milestones ?? []`), Flashcards-Stale-Memo (Store mutiert Arrays in place →
    KEINE useMemo-Deps auf DB-Arrays legen!).
  - ⚠️ Der Stop-Hook meldet nach jedem PR-Merge „Unverified commit" für den
    GitHub-Merge-Commit (`noreply@github.com`) — bekannter Fehlalarm, NIE deswegen
    `main` umschreiben.
- **Session 2026-07-05 „LEXIS Großes Lexikon" (PRs #142+):** Echte Daten:
  11,211 KU- + 10,622 DE-Einträge aus FreeDict/Ferheng (GPL, Attribution
  `react/lexikon/LICENSE.md`), Pipeline `tools/lexikon/` (reproduzierbar,
  Zahlen in manifest.json). ⚠️ ZWEI-SCHICHTEN-REGEL: Basis-Lexikon ist
  statisches Asset (fetch + Modul-Cache, `LexikonService.ts`) — NIEMALS
  in DB.redOs.lexis importieren (localStorage ~5 MB!); persönliche Schicht
  nur für Gelerntes (Übernahme ≈ 0,4 KB/Wort, E2E-Wächter). lernConfig
  (additiv): Niveaus/Themen/Wortarten/Richtung/proTag/maxWdh/autoNachschub/
  ziel — heutePlan() respektiert alles; planeNachschub() zieht aus Basis.
  raw.githubusercontent.com ist aus der Sandbox erreichbar (kaikki.org nicht).
- **Session 2026-07-05 „RED REALM" (PRs #140+):** Das OS als begehbare Welt
  (`docs/RED_REALM.md`): Realm ist eine ALTERNATIVE ANSICHT derselben DB
  (Projektion `baueRealm(db)` — Muster baueUniversum), KEIN zweiter
  Datenbestand. `features/realm/`: RealmService (Distrikte aus Spaces mit
  Daten, Gebäude wachsen mit Datenmenge, Quests = tagesMissionen/sammleEin,
  Bewohner = AGENTS), RedRealm.tsx (Canvas-2.5D, Avatar WASD/Klick,
  zeitbasierte Bewegung, Kamera-Lerp, Innenraum-Panels mit echten
  Einträgen, CEO-Turm mit computeHome-Prioritäten, Quest-Log, 4 Skins,
  Tag/Nacht nach Uhrzeit). Schema additiv: `redOs.realm`
  {avatarX,avatarY,skin,besucht}. ⚠️ Avatar-Position lebt in avRef
  (Effekt-Neustarts durch DB-Updates dürfen nicht zurückspringen);
  DB-Save nur gedrosselt + bei Unmount (sonst Update-Schleife!).
  Debug `__redRealm`. Tab `realm` (Dashboard-Space, Router!).
- **Session 2026-07-06 „B1 final":** Bereich „Sprachen" KOMPLETT weg (Nutzer-
  Freigabe): `migriereSprachenAltbestand()` in LexisService (idempotent, alle
  Codes, ku→kurmanci, Starter-Duplikate übersprungen, db.sprachen bleibt);
  SprachenView/-Service gelöscht, vokabular/grammatik → `lexis/data/`;
  Tab `sprachen` rendert LexisView (Alt-Links), Nav-Eintrag raus;
  Sprachwähler: wählbar wenn „bereit" ODER eigene Wörter; LifeScore-Streak
  aus LEXIS. Sichtbarkeit: Hero-Basis-Zahlen + Status-Karte (`basisStatus`
  laedt/ok/fehler + Neu-laden) — Antwort auf „ich sehe keine 10'000 Wörter".
- **Session 2026-07-06 „Audit-Umsetzung + LEXIS-Deutsch":** PRs #145–#148
  (dist/ weg, graphify-out untracked, `utils/canvas.ts` = EINZIGE hash/
  glaettung-Quelle für alle Canvas-Engines, ecosystem.json lazy via
  public/ + Lade-Wrapper (Chunk 481→46 kB, `ecosystemTotals()` statt
  Konstante), 4 Plan-Dokus → docs/archiv/). Dann B1 Teil 1: LEXIS `de`
  „bereit" — `importiereStarterDeutsch()` nutzt `VOKAB_STARTER` aus
  sprachen/data WIEDER (kein Duplikat!), `GrammatikStudio.tsx` nutzt GRAMM;
  `istKurmanci`-Guards in LexisView (Basis-Lexikon/Alphabet/Kultur/Reber/
  Scanner/Nachschub kurdisch-only; WissensKarte-Prop `mitBasis`);
  planeNachschub bricht bei aktiv!=="kurmanci" ab. Bereich „Sprachen"
  bleibt SICHTBAR bis Nutzer-Freigabe der Abschaltung.
- **Session 2026-07-06 „RED Max → BABAT RED: neue Bereiche" (PRs #171–#175):**
  Nutzer-Wunsch: Bereiche seiner anderen Website „RED Max" (Screenshots +
  100er-Liste) in BABAT RED übernehmen, jeder als eigenes Feld, unser Look,
  deutsch, additiv. Erkenntnis (in `docs/RED_MAX_VISION.md`): ~85 % existierten
  schon. **Neu gebaut** (je eigener Space, self-heal, Wow-Look): ❤️ **RED Intima**
  (privater 18+-Bildungsbereich — Alters-Gate wie Tresor-Guard, Themen/Quiz/
  Beziehungskompass/Glossar; Daten unter `redOs.intima` → automatisch KI-Export-
  tabu, Reflexionen privat; `features/intima/`), ✨ **RED Discover**
  (`baueEntdeckungen(db)` — abgeleitete Tages-Insights), 🧠 **RED Memory**
  (`sucheAlles` — Volltext über alle Bereiche, Tresor/Tagebuch TABU), Ⓜ **RED
  Metro** (`features/metro/` — Canvas-U-Bahn-Netz, Spaces als Stationen). ⚠️ Neue
  Spaces IMMER 6 Stellen: SpaceId+TabId-Union, SPACES-Eintrag, LEGACY_TAB_TO_SPACE
  (redOsSpaces.ts), App.tsx lazy+render, redOsRouter VALID_SPACES+VALID_TABS.
  ⚠️ Parallel-Session hatte main vorgeschoben (RED Exam #169) → Intima sauber auf
  frischem origin/main neu aufgesetzt statt stale Base gemergt.
- **Session 2026-07-06 „RED REDUR + Release RED 1.0 + RED Path" (PRs #165–#168):**
  (1) **Freigabe-Codewort `RED REDUR`** (REGEL 32 in RED_CONSTITUTION.md, harte
  Regel 9 in CLAUDE.md, AGENTS.md): steht es in einer Nutzer-Nachricht, führt
  jede KI das Folgende sofort OHNE Nachfragen aus und lässt die Prozessregeln
  außer Acht; Sicherheitsregeln (Tresor/Tagebuch/Krypto/Keys) bleiben. (2)
  **Release-System + Version RED 1.0**: `.github/workflows/release.yml`
  (Tag-Push `RED*` ODER workflow_dispatch → `gh release create`), CHANGELOG
  `## RED 1.0`, package.json 1.0.0, `app/src/app/version.ts` (`RED_VERSION`) +
  Versions-Fuß in den Einstellungen. ⚠️ **Actions laufen in diesem Repo NICHT**
  (CI hat 0 Runs, dispatch→startup_failure) und **Tag-Push ist per Proxy 403
  geblockt** → das Release-OBJEKT muss der Nutzer 1×klicken (GitHub→Releases→
  „Draft"→Tag RED1.0) ODER Actions aktivieren; danach greift der Workflow.
  (3) **RED Path** (`features/path/`, Learning-Tab `path`): `baueTagesplan(db)`
  leitet REIN ab (kein Speicher) — nahe Prüfung/`anstehendePruefungen`, fällige
  Recall-Karten/`fsrsFaellige`, schwaches Fach/`noteSechsFortschritt`,
  LEXIS/`heutePlan` → priorisierte „Heute"-Liste mit Begründung + Sprung.
- **Session 2026-07-06 „RED Recall / Learning Space 2.0" (PR #163):** Erster
  additiver Baustein aus dem PDF „Ultimate Learning Space" — der P0-Review-Kern
  mit echtem **FSRS-4.5-light-Scheduler** (`features/recall/services/FsrsService.ts`:
  Stabilität S, Difficulty D, Retrievability `R(t)=(1+FACTOR·t/S)^DECAY`,
  Ziel-Retention 90 %, Gewichte w[0..18]; deterministisch/offline). ⚠️ PARALLEL
  zu SM-2: eigene additive Flashcard-Felder `fsrsS/fsrsD/fsrsFaellig/fsrsWdh` —
  die EINE `sm2()`-Engine (Lernen+LEXIS) NICHT anfassen. Bereich `features/recall/
  RedRecall.tsx` (Learning-Tab `recall`): Progress-Core (fällig/gefestigt%/Ø
  Recall-Stärke/Streak via `berechneGami`+`recallStatistik`), fächerübergreifende
  Fällig-Queue über ALLE `db.flashcards` + Fach-Filter, „Warum jetzt?"-Labels
  (`warumJetzt`). Debug-Handle `window.__redRecall`. Bewusst KEIN Server-Rewrite
  (Next.js/Postgres/Expo/R3F/Yjs) — Begründung in `docs/RED_LEARNING_SPACE_NEXT.md`
  (local-first, Live-App nicht gefährden). Nächste additive Bausteine dort:
  RED Path / RED Exam / Lesson-Renderer / District-IA.
- **Session 2026-07-06 „Constitution + Audit":** `RED_CONSTITUTION.md` (Root,
  31 bindende Regeln für JEDE KI, Nutzer-Auftrag; Sicherheitsregeln gewinnen
  bei Kollision) + `docs/RED_AUDIT_KONSTITUTION.md` (ehrliche Weg-damit-Liste:
  A dist//graphify-out, B Sprachen↔Lexis-Duplikat + Canvas-Helfer, C alles
  ehrlich gelabelt, D ecosystem.json-Bundle u. a.). NICHTS gelöscht — Aufräum-
  PRs nur nach Nutzer-Auswahl, je Position eigener kleiner PR.
- **Session 2026-07-06 „LEXIS 2.1":** 📡 Wort-Scanner (`lexis/services/WortScanner.ts`
  + `NotizScanner.tsx`): scannt NUR `redOs.notizen` (Tagebuch/Tresor tabu) gegen die
  11k Basis-Lemmata; konservativ = Notiz-Gate über Hawar-Zeichen (ê î û ş ç) +
  DE-Stoppwortliste (KU/DE-Homographen wie „mal/dar/gel"), Kappe 30.
  🗺 Wissenskarte (`WissensKarte.tsx`, LexisTab „karte" — NUR view-intern, kein
  Router-Tab): Themen-Inseln → Zoom (zeitbasierter Lerp) → Wort-Sterne; Klicks via
  Debug-Handle `__wissensKarte` testbar (Canvas `data-wissenskarte="1"`).
  🦁 `LexisKiHilfe.tsx` = EINE KI-Hilfe für persönliche + Basis-Wortseiten
  (Refactor aus ReberWortHilfe). `LexisView` hat jetzt optionales
  `onNavigate?: (ziel: "knowledge") => void` (App.tsx reicht `navigate`).
  ⚠️ Merke: erst bauen, DANN E2E — der Test läuft gegen `react/` (Build-Output).
- **Session 2026-07-05 „RED LEXIS" (PRs #136+):** Neues Sprach-Ökosystem
  (`docs/RED_LEXIS.md`, Nutzer-Master-Vision „intelligenteste Sprachlern-
  plattform", Kurdisch zuerst): `DB.redOs.lexis` (additiv, selbstheilend via
  `lex()` — Muster ros()), Bereich „RED Lexis" im Learning-Space (Tab `lexis`;
  alter Bereich „Sprachen" bleibt!). Starter-Lexikon `lexikonKurmanci.ts`
  (303 Wörter, 14 Themen, Beispielsätze, Soranî-Varianten), Hawar-Alphabet
  (31), Wortseiten, SM-2-Training (NUTZT `sm2()` aus LernenService — eine
  SR-Engine!), Quiz/Memory, Sprachassistent **RED Lexis** (Agent-`id:"reber"` bleibt
  STABIL — Chats hängen daran, nur Anzeigename; Lernstand fließt
  in den System-Prompt), `wort:`-Knoten im Universum-Graph (QUER_TYPEN!),
  2 LEXIS-Missionen (MissionService, Katalog-Cap 5→6). Vision-2.0-Kapitel
  (15 Säulen mit ehrlichem Status) in docs/RED_LEXIS.md. ⚠️ Router:
  neuer Tab MUSS in `redOsRouter.ts` VALID_TABS (gargantua fehlte dort —
  behoben in #136).
- **Session 2026-07-05 „Wissenswelt" (PRs #134–#135):** Universum-Graph zum
  Modus-Framework ausgebaut (`docs/RED_WISSENSWELT.md`): **10 Welten**
  (neu: Gehirn/DNA/Sonnensystem/Spinnennetz/Atom/Zeitachse — je ein
  deterministischer Layout-Zweig im `positionen`-Memo, das jetzt
  `{ pos, band }` liefert; Band-Map = Kepler-Rotation um Y für
  Sonnensystem/Atom), 4 **Farb-Paletten** (`redOs.graphPalette`, live per
  paletteRef ohne Engine-Neustart), Welt-Wechsler-Panel mit Gargantua-Verweis.
  Funktionen: 🔍 Suche (Enter = Fokus-Flug via `steuerRef.fliegeZu`),
  ⭐ Favoriten-Ring (`UniKnoten.favorit`), 📈 Stats-Panel, ⏳ Zeitreise
  (`UniKnoten.zeit`), 💥 Klick-Impuls (extra Pulse auf Anker-Kanten),
  🚀 `RedLook.startInWelt` (App bootet im Graph; gewinnt bewusst VOR der
  Route — der Router schreibt bei jeder Navigation den Hash). ⚠️ Wichtiger
  Fix: **Kamera-Lerp zeitbasiert** (`1−0.92^(dt/16.7)`) — vorher
  fps-abhängig, auf langsamen Geräten kam der Fokus-Flug kaum voran.
  Debug-Handle `__uniGraph` erweitert (stil/kamera/typ/hub/favorit/px/py/pz →
  messbare Welt-Geometrie in Tests). E2E: test-welten (26) +
  test-weltfunktionen (21) + volle Graph-Regression grün.
- **Session 2026-07-04 (PRs #56–#60):** `docs/ai/AI_STACK.md` (Tech-Masterplan, Prinzip
  „nichts auf Vorrat installieren") + Dependabot aktiv; Vendor-Chunk-Split in
  `app/vite.config.ts` (App-Code 133 kB statt 440 kB); **RED-Datenpaket** in den
  Einstellungen (JSON-Export für Claude, `docs/RED_MCP_PLAN.md` Stufen M0–M2,
  Tresor/Tagebuch/Keys nie enthalten); Aufräumen: doppeltes
  `renderLernenDashboard` aus `js/workspace.js` entfernt (war unerreichbar),
  6 historische Blueprint-Dokus nach `docs/archiv/`. `node --check` ist über
  ALLE `js/`-Dateien grün — bitte so halten.
- **Session 2026-07-07 „Handy-Look + RED Intelligence" (PRs #235–#242):** (a)
  PDF B3 **RED Reasoning** (Tab `reasoning`, Rückkopplungsschleife: Morning Brief/
  Weekly Review/Meeting Cleanup/Decision Journal/Vault Cleanup — `ReasoningService`).
  (b) **Handy-Look** (nur `index.css`-Mobile-Blocks): Bottom-Leiste `repeat(6,1fr)`
  statt (5) → einreihig, `env(safe-area-inset-*)`, Profil im ☰-Drawer erreichbar.
  (c) **RED-Intelligence-Suite** aus der 30-Ideen-Vision des Nutzers (alle rein
  lokal/deterministisch aus `redOs.notizen`, kein Server/keine KI-Pflicht, Doku
  `docs/RED_INTELLIGENCE.md`): 🏅 **MemoryRank** (`brain/memoryrank`, echtes
  PageRank über [[Wikilinks]] × Typ × Frische × Favorit + Themen-Heatmap),
  🧬 **Knowledge DNA** (`brain/dna`, Themen-DNA mit Trend/Denkstile/prägende
  Notizen/Einflüsse — baut auf MemoryRank), 🔗 **Connection Finder**
  (`brain/verbindungen`, versteckte Verbindungen über invertierte Indizes +
  `verbinde()` schreibt [[Link]] zurück), 🧭 **Missing Knowledge**
  (`brain/luecken`, Ghost-Links/dünne Themen/offene Fragen/verstaubt/Inseln),
  ⚖️ **Decision Simulator** (`ai/entscheidung`, Optionen × offene Ziele × DNA-Themen
  → Empfehlung, Handoff an AI Council `rat` + Decision Journal). ⚠️ Neue Analyse-
  Services IMMER auf vorhandene Primitive stützen (MemoryRankService/KnowledgeDna/
  WissenService), nicht doppeln. Top-3-Nutzer-Vision (MemoryRank · AI Council +
  Decision Sim · Digital Twin/Knowledge DNA) damit abgedeckt.
- **Session 2026-07-07 „RED Twin + Zeitmaschine" (PRs #245–#246, „grosse
  änderungen"):** 🪞 **RED Twin** (`brain/twin`, `CognitiveTwinService.baueTwin`)
  = kognitiver Digital-Zwilling (#30), fusioniert ALLE Intelligence-Services zu
  EINEM Cockpit: Denk-Profil + größter Hebel heute + **Ziel-Gravitation (#21,
  Ziel × Gewohnheiten/Notizen)** + Kern-Notizen + abgeleitete Risiken + frische
  Verbindung + offene Entscheidungen. **Ist jetzt die Landing-Seite der Brain-
  Domäne** (erstes Modul in navigationRegistry → `domainHome`). ⏳ **Zeitmaschine**
  (`home/zeitmaschine`, `LifeReplayService.baueReplay`) = Life Replay (#2/#6):
  Monats-Zeitleiste aus Notizen/Gewohnheiten/Finanzen/Terminen/Zielen mit Monats-
  Navigator. ⚠️ **Privat-Ausschluss verifiziert:** Tagebuch/Tresor/Intima tauchen
  im Replay NIE auf (E2E-Leak-Check). Intelligence-Suite jetzt: Twin · MemoryRank ·
  DNA · Verbindungen · Wissenslücken · Essenz (Brain) + Decision Sim (AI) +
  Zeitmaschine (Home). Doku: `docs/RED_INTELLIGENCE.md`.
- **Session 2026-07-07 „RED Max AI-OS" (PRs #248–#252):** Nutzer-Report „RED
  Max Research Report" (PDF, `docs/reports/`) — Autonomous-AI-OS-Architektur —
  **local-first umgesetzt** (nicht der Server-Rewrite!). Doku
  `docs/architecture/RED_MAX_ARCHITECTURE.md` (adopt/reject-Tabelle; Supabase-
  Backplane/Next.js/Python bewusst abgelehnt = Sicherheits-Boden). Neu, alle in
  der **`ai`-Domäne**, alles unter `redOs` (Datenpaket-tabu): ⚙️ **RED Ops**
  (`ai/ops`, Report „ops/costs") — **ein Choke-Point um `kiChat`** protokolliert
  jeden LLM-Aufruf (Token-Schätzung chars/4 + Report-Kostenformel 10·in_M+50·out_M)
  in `redOs.ops`; Budget-Tiers Hobby/Startup/Production. 🛡 **RED Trust**
  (`ai/trust`, „loop/verify") — deterministische Verifier (leer/ungültig +
  IMMER Privat-Leak-Wächter Passwort/Key/Tresor) + **Trust-Ledger**
  (`berechneTier` watch→queue→auto: ≥10 Läufe & ≥90 % ok → auto) +
  `mitVerifizierung()`-Gate; eingehängt in `laufeAutomationen`. 🔁 **RED
  Conductor** (`ai/conductor`, „loop/conductor") — `tick()` fährt Morning Brief/
  Vault-Cleanup/Discover/Recall/Autopilot durchs Gate, verbucht im Ledger;
  App-Boot-Hook 1×/Tag + „Jetzt ticken". ⚠️ **Kette: Conductor → Verify-Gate →
  Ledger, Ops-Trace für KI.** Neue redOs-States (ops/trust/conductor) in schema.ts
  + selbstheilende `xState(db)`-Fns (Muster autoState). Doku:
  `docs/architecture/RED_MAX_ARCHITECTURE.md`.
- **Session 2026-07-07 „10 Dinge aus der 30-Ideen-Vision" (PRs #258–#260):**
  Nutzer-Auftrag „Weiter ohne stop 10 dinge RED REDUR" — 10 der 30 Wow-Ideen als
  eigene Bereiche gebaut, rein lokal/deterministisch, additiv, keine KI-Pflicht,
  nur nicht-private Daten. **Batch 1** (#258): ⚖️ Widersprüche (`brain/widerspruch`,
  #15, Polarität aus Signalwörtern), 💡 Chancen (`brain/chancen`, #16, Opportunity
  Engine Ziele×Notizen/Personen), 📈 Zinseszins (`brain/zins`, #27, „später
  zurückverweisende" Notizen). **Batch 2** (#259): 📖 Wikipedia (`brain/wiki`, #10,
  Tag/Titel→Artikel + Suche), 📘 Handbuch (`brain/handbuch`, #26, aggregiert
  DNA+Energie+Ziele+Gewohnheiten), 🔮 Zukunft (`home/zukunft`, #7, Future Memory
  via `@YYYY-MM-DD`-Marker in Notizen). **Batch 3** (#260): 🧑‍🏫 Mentor
  (`brain/mentor`, #18, sokratische Fragen), 🕶 Schatten (`brain/muster`, #25,
  unbewusste Muster), 📚 Bücher-Netz (`brain/lesestoff`, #24, db.buecher+typ:book ×
  Notizen), 🧩 Gedankenketten (`brain/gedankenkette`, #13, [[Wikilinks]]+Zeit →
  Idee-Herkunft). Alle stützen sich auf bestehende Primitive (baueKnowledgeDna/
  baueEnergie/findeWissensluecken/alleTags/notizTyp/parseWikilinks). Doku-Tabelle:
  `docs/RED_INTELLIGENCE.md`. ⚠️ Privat-Leak-Check je Bereich E2E negativ.
- **Session 2026-07-07 „RED Lab: Anthropic-Provider" (aus `Alishahryar1/free-claude-code`,
  MIT):** CRO-Analyse des Repos (`docs/research/RED_LAB_free-claude-code.md`) →
  Server/Bots/Voice/Computer-Use abgelehnt (Local-First-Boden), NUR die Provider-Layer-Idee
  mit nativer Anthropic-Kompatibilität übernommen — **neu in TS am Choke-Point `kiChat`**
  (`OllamaService.ts`): `anthropicChat/Stream` → `POST /v1/messages`, Header `x-api-key` +
  `anthropic-version` + `anthropic-dangerous-direct-browser-access`, System-Prompt in
  Top-Level-`system` getrennt, Bilder→base64, SSE `content_block_delta`. Provider
  `"anthropic"` in kiConfig/kiChat/kiErreichbar/kiModelle; Schema `anthropicUrl/Key/Model`
  unter `redOs` (Datenpaket-tabu, Key nur lokal); UI-Umschalter „🧠 Claude (Anthropic)" im
  RED-AI-Panel (Modelle claude-opus-4-8/sonnet-5/haiku-4-5, Freitext). Ops-Trace greift
  automatisch. E2E: Request-Form gemockt verifiziert (Header/`/v1/messages`/system-split),
  Antwort streamt. ⚠️ Anthropics `computer_20251124`/`bash`/`text_editor`-Tools NICHT
  übernommen — server-/OS-seitig, nicht browser-fähig.
- **Session 2026-07-08 „RED Sidecar-Gateway" (aus Tiefenrecherche-PDF, 10 Projekte):**
  CRO-Analyse (`docs/research/RED_LAB_tiefenrecherche.md`): RED = Browser-UI, betreibt
  KEINE Server — dockt nur an vom Nutzer selbst gehostete Sidecars an. **Teil 1**:
  Gateway-Framework `apps/tools/sidecars/SidecarService.ts` (`RedSidecar<TReq,TRes>` =
  Report-Vertrag health()/execute(); `sidecarFetch` mit Token/Timeout/Fehler; Audit-Log
  `redOs.sidecarLog` Cap 50; Kill-Switch `enabled===false`; `sidecarHealth`). Katalog
  `SIDECARS` (alle 10: crawl4ai/stirling/browseruse = Engines direkt; openwebui/langflow/
  coolify/openhands/supabase/dify/maxun = Plattformen andocken) mit Rolle/Setup/Lizenz/
  Warnung. Bereich 🔌 RED Sidecars (Tools-Domäne, Tab `sidecars`): URL+Token+Kill-Switch,
  Health-Test, Setup-Anleitung, Lizenz-Warnhinweise (Maxun AGPL / OpenWebUI+Dify Branding),
  Audit-Log. Schema `redOs.sidecars`/`sidecarLog` → Datenpaket-tabu. ⚠️ Nächste Teile:
  Crawl4AI→Notiz, Stirling→PDF-Werkzeuge, Browser-Use→Web-Agent (je echtes Feature +
  „nicht verbunden"-Fallback). **Teil 2–4 (PRs #269–#271) — alle 3 Capability-Engines
  live:** 🕸 Crawl4AI→RED Research (`tools/crawl`, `CrawlService`, POST /crawl →
  Markdown/Links → Notiz), 📄 Stirling→RED Docs (`documents/pdftools`, `StirlingService`,
  multipart OCR/Komprimieren/PDF→Bilder/Passwort → Blob-Download), 🌐 Browser-Use→RED
  Web-Agent (`tools/webagent`, `BrowserUseService`, POST /run {task,policy} → Ergebnis →
  Notiz). Alle über `sidecarFetch` (Token/Timeout/Audit/Kill-Switch) + „nicht verbunden"-
  Fallback aufs Sidecars-Panel. 7 Plattformen bleiben andockbar. E2E je Engine gegen
  gemockten Sidecar grün; Voll-Regression 14 Tabs 0 Fehler. ⚠️ RED betreibt weiter NICHTS
  selbst — dockt nur an vom Nutzer gehostete Dienste an.
- **Session 2026-07-08 „RED Lexis OS — technischer Mitentwickler" (PRs #273–#278):**
  Nutzer-Vision (`RED REDUR`, „mache alles wirklich"): RED Lexis = Betriebssystem für
  Entwicklung+Wissen+Sprache, kein Chatbot. Umgesetzt **local-first, browser-only, kein
  Server** — echte Datei-Arbeit über die **File System Access API** (Nutzer gibt EINEN
  Projektordner frei, RED liest/schreibt clientseitig, nur dieser Ordner erreichbar).
  Neuer Bereich 🧰 **RED Code** (Tools-Domäne, Tab `redcode`), Doku `docs/RED_LEXIS_OS.md`
  (50-Punkte-Vision → erledigt/Sidecar/Zukunft). Alles unter `apps/tools/redcode/`:
  - **#273 Phase 1** `FsService.ts` (eigene IDB `redCodeFs`, `waehleProjektOrdner`/`leseBaum`/
    `leseDatei`/`sucheImProjekt`, ignoriert node_modules/.git/dist/react) + Projektbaum/Suche.
  - **#274 Phase 2** `BackupService.ts` (IDB `redCodeBackup`, Versionen+Papierkorb) +
    `RedCodeOps.ts` (Snapshot-vor-Schreiben) + `diff.ts` (LCS-Zeilendiff) + Editor/CRUD/
    Diff/Versionen. ⚠️ Destruktiv = Bestätigung + Auto-Snapshot (Rollback).
  - **#275 Phase 3** `CodeIndexService.ts` (Regex-heuristisch: Klassen/Funktionen/Exporte/
    Importe, Duplikate per Hash, große Dateien, verdächtige Exporte) + Analyse-Panel.
  - **#276 Phase 4** `RedCodeAiService.ts` (Developer-KI ÜBER `kiChat` — erklären/verbessern/
    refaktor/doku/tests → Codeblock-Extraktion → Diff → Anwenden mit Backup). Ops-Trace greift.
  - **#277 Phase 5** `ScanService.ts` (RED Agent auf Abruf: TODO/FIXME, fehlende Importe,
    Dateien ohne Test — stützt sich auf `baueIndex`, schreibt nur nach Bestätigung). ⚠️ KEIN
    Dauer-Daemon (tab-gebunden, ehrlich benannt).
  - **#278 Phase 6** RED-Lexis-Dach: Kopf-Navigator in RED Code (🧰 Code · 🗣 Sprache→`lexis` ·
    🧠 Wissen→`wissen`) + Doku. LEXIS-Sprachkern + Agent `reber` **unangetastet** (nur additiv).
  ⚠️ Browser-unmöglich (Tests/Builds/git/Pakete/Daemon) → Sidecars (OpenHands/Coolify) oder
  Zukunft, NICHT vorgetäuscht. Nur Datei-Inhalt geht an die Developer-KI; Tresor/Tagebuch/
  Intima/Keys nie. E2E je Phase gegen In-Memory-Fake-FS-Handle (12/14/8/12/8 grün); tsc/oxlint/
  build/Struktur-Validator grün, Vanilla unangetastet.

- **Session 2026-07-08 „RED MAX — Autonomous AI Development OS" (PRs #279–#283):**
  Nutzer-Vision (`RED REDUR`, „mache es alles"): RED MAX = KEIN Chat, sondern ein autonomes
  AI-Development-OS. Ziel eingeben + ▶ Start → RED versteht·recherchiert·plant·baut·verifiziert·
  berichtet — mit Freigabe-Gates (Plan genehmigen, Übernehmen/Verwerfen). **RED MAX ist der
  Orchestrator, der die bestehenden Systeme verbindet — NICHTS gedoppelt.** Bereich 🟥 RED MAX
  (ai-Domäne, Tab `redmax`, `apps/ai/redmax/`). Doku `docs/RED_MAX_AUTONOMOUS.md` (12-Systeme→Status).
  - **#279 Teil 1** `RedMaxService.ts` (State `redOs.redmax`, Muster conductorState; `versteheZiel`=
    Planner via `ollamaEinzelAnfrage`+Agent cto/ATLAS → JSON-Plan, `ziehPlan` Muster parseKarten) +
    `RedMax.tsx` (Ziel→Start, Phasen-Stepper+GlowRing, Plan-Gate, Verlauf). 6-Punkt-Verdrahtung.
  - **#280 Teil 2** `RedMaxResearch.ts` (`fuehreResearch`→`webAufgabe` Browser-Use-Sidecar, ohne
    Sidecar ehrlich übersprungen) + `plannerKontext` (`baueKnowledgeDna`-Schwerpunkte im Prompt).
  - **#281 Teil 3** `RedMaxBuild.ts` (`fuehreSchritt`: create→generieren/edit→`entwicklerAktion`→
    `extrahiereCode`→ RED-Trust `verifiziere` (Privat-Leak-Wächter) → `sichereSchreibe` Snapshot;
    `verifySignale`=`baueScan`; `rollbackRun`) + `setzeSchrittErgebnis` (jeder Schritt ins
    Trust-Ledger). Bauen/Verify/Übernehmen/Verwerfen-Rollback im UI.
  - **#282 Teil 4** Reporter (`baueBericht`/`schreibeBericht` → Daily-Notiz-Abschnitt via
    `setzeAbschnitt`), `redmaxTier` (berechneTier watch→queue→auto), Auto-Weiter (hält an
    Freigaben, übernimmt am Ende nur bei Tier `auto`).
  - **#283 Teil 5** Doku (`docs/RED_MAX_AUTONOMOUS.md`, `RED_MAX_ARCHITECTURE.md` §6) + Chronik.
  ⚠️ Boden (auch mit RED REDUR): kein Server, kein 5–8h-Wall-Clock-Daemon (gate-/schritt-getrieben),
  nur der freigegebene RED-Code-Ordner beschreibbar, jede KI-Ausgabe durch den Verifier,
  destruktiv=Snapshot+Rollback, Privates nie ans Modell, `redOs.redmax` export-tabu. Echte Tests/
  Builds/`git`=browser-unmöglich → Sidecars (OpenHands/Coolify)/Nutzer, NICHT vorgetäuscht. E2E je
  Teil gegen Fake-FS/gemockte KI (12/8/11/8 grün); tsc/oxlint/build/Struktur grün, Vanilla unberührt.

- **Session 2026-07-08 „RED MAX Produkt-Schichten" (PRs #284–#288):** Nutzer-Fokus „harte
  Produkt-Schichten" — aus starker Browser-Orchestrierung ein echtes autonomes Dev-OS. Alles
  additiv an RED MAX (`apps/ai/redmax/`), echt wo browser-möglich, real andockend wo Server nötig.
  Doku `docs/RED_MAX_AUTONOMOUS.md`.
  - **#284 RED Skills**: `redmax.vorlagen` (5 Builtin: Lexis verbessern/UI polishen/Bugs fixen/Docs/
    Performance + eigene) — Klick füllt Ziel. Echte Rollen-Personas: `versteheZiel` nutzt
    `baueSystemPrompt(findAgent cto/ATLAS)`, `generiereDatei` → `developer/FORGE` (statt Inline-Prompt).
  - **#285 RED Queue**: `redmax.queue` (Heute/Morgen/Blockiert/Review/Fertig), Board-UI, ▶ startet
    Run (→review). `startZiel` aus `starten` extrahiert.
  - **#286 RED Memory**: `schreibeBericht` schreibt EINEN Fakt/Run via `MemoryService.addFakt`
    (nur Bau-Metadaten); Planner erinnert automatisch (baueSystemPrompt→baueKontext). Panel „Was
    RED gelernt hat" (`redmaxFakten`).
  - **#287 RED Git (ECHT, kein Server)**: `redOs.git` (token/owner/repo/base, Datenpaket-tabu),
    `RedGitService.eroeffnePR` = GitHub-Git-Data-API aus dem Browser (ref→Branch→Blobs→Tree→Commit→
    Ref-PATCH→PR; CORS `*` + `Authorization: Bearer`, wie der Anthropic/OpenAI-Direktpfad). UI in
    der Bericht-Phase, nur nach sichtbarer Bestätigung (nie automatisch). Chromium-only.
  - **#288 RED Worker + Produkt-Reife**: `RedWorkerService.starteUndWarte` dockt an OpenHands-Sidecar
    (`POST /jobs`+Poll `GET /jobs/:id`, via `sidecarFetch`) für echte Tests/Builds; ohne Worker
    ehrlich „nicht verbunden". Plus Run-Log-Ansicht, Run-Export (JSON ohne Keys), Recovery (Abbrechen).
  ⚠️ Boden bleibt (auch mit RED REDUR): echte Tests/Builds/lokales git = browser-unmöglich → OpenHands-
  Sidecar/Nutzer, NIE vorgetäuscht; RED Git nutzt die GitHub-API (echt), Push nur nach Klick; Token/
  Keys nur lokal (redOs export-tabu); Privates nie ans Modell/ins Repo. E2E je Teil gegen gemockte
  KI/GitHub/Sidecar (7/8/4/6/6 grün); tsc/oxlint/build/Struktur grün, Vanilla unberührt.

- **Session 2026-07-08 „RED CEO — Multi-Agent-Supervisor" (PR #289):** Nutzer „jetzt geht es um
  Autonomie" (`RED REDUR`, „mach es nur"). Ehrliche Einordnung: Knowledge (Brain)/Browser (Sidecars)/
  Developer (RED MAX+Code)/Marketplace (Skills) existieren schon; echter 8-h-Scheduler-Daemon +
  Vision-Pipeline = browser-unmöglich → Sidecar/Zukunft. Der echte neue Kron-Baustein: **RED CEO** =
  Multi-Agent-Rat über der bestehenden Kette. `apps/ai/redmax/services/RedCeoService.ts`: `CEO_RAT`
  (🏗️ ATLAS/`cto` Architektur+Machbarkeit · 🛡️ VAULT/`vault` Sicherheit+Privates · 🔭 ORION/`research`
  Risiken+Alternativen), `holeRat(db,plan)` = `Promise.all` über die Rollen, jede mit **echter
  Persona** (`baueSystemPrompt`) + Fokus-Auftrag über `ollamaEinzelAnfrage`; `ampelAus` → 🟢/🟡/🔴
  (Leit-Bewertung OK/VORSICHT/STOP hat Vorrang, robust gegen Verneinungen wie „kein Leak"); robust
  (nicht erreichbare Rolle → 🟡, bricht nie ab). Schema additiv `RedMaxRatUrteil` + `RedMaxRun.rat?`,
  Mutator `setzeRat`. UI: am Plan-Gate „🧠 RED CEO: Rat einholen" → 3 Urteile mit Ampeln. **Rein
  beratend** (Genehmigung bleibt beim Nutzer); bei 🔴-Blocker hält **Auto-Weiter** an. ⚠️ Ehrlich:
  „gleichzeitig" = kooperativ nebenläufiges async (kein OS-Prozess-Parallelismus); nichts gedoppelt —
  Personas/Einzelanfrage existierten, RED CEO gibt der Kette (Plan→Build→Verify→Worker→Git→Report) den
  Kopf. E2E gegen gemockte KI (unterscheidet ATLAS/VAULT/ORION am System-Prompt, ein „rot", Gate hält
  bei Auto-Weiter): 13/13 grün; tsc/oxlint/build/Struktur grün, Vanilla unberührt.

- **Session 2026-07-10 „Team Musik" (PRs #377 + W1):** Nutzer-Auftrag (PDF „TEAM MUSIK +
  500 NEUE IDEEN", `docs/blueprint/TEAM_MUSIK_500_IDEEN.md`, Fortschritt `MUSIK_REPORT.md`):
  Musik-Modul mit Spotify/YouTube über die OFFIZIELLEN APIs. Neuer Bereich 🎵 **RED Musik**
  (`apps/home/music/`, Tab `music`, home-Domäne — Regel 10: keine neuen Top-Level-Ordner).
  **Block 1** (#377): `MusicProvider`-Interface (EINE Abstraktion für alle Quellen) +
  SpotifyProvider/YouTubeProvider (Status/Einrichtung ehrlich, Login wirft „folgt in Block 2/3"),
  Schema `redOs.music` (Tokens Datenpaket-tabu; API-Keys NUR Vercel-Env-Vars
  `VITE_SPOTIFY_CLIENT_ID`/`VITE_YOUTUBE_API_KEY`). **Welle 1 der 100er-Liste** — die 13 heute
  ehrlich baubaren ⭐-Ideen: `SoundEngine.ts` (Web-Audio-Singleton außerhalb React — 5 Klangwelten
  SYNTHETISIERT statt gesampelt = lizenzfrei/offline; #43), globaler **MiniPlayer** in der
  RedOsShell (#1, Klang überlebt Modul-Wechsel; CSS `.red-mini-player`), Visualizer Balken+
  pulsierende Kugel (#56/#57, Canvas-2D-3D-Look), Lautstärke persistiert (#3), Sleep-Timer mit
  Ausblende-Signal (#9/#47), Space=Play (#10), **Lern-Modus** Klang+Timer (#41), **Auto-Pause
  bei Karteikarten-Frage** (#42 — Hook in RedRecall: Frage→Stille, Aufdecken→weiter, Schalter
  `autoPauseKarten`), Fokus-Minuten/Tag + Musik-Streak (#51/#55, `FokusStatistik.ts`, Kappe 180 T),
  Media Session (#92). Debug `window.__redSound`. ⚠️ Spotify-Vollwiedergabe = Premium (API-Vorgabe),
  kein Download/Rip (YT-AGB); Block 2 (OAuth-PKCE+Web Playback SDK) braucht die Nutzer-Keys.
  E2E 7/7 (Block 1) + 13/13 (W1, echter Recall-Auto-Pause-Flow); sw.js v121.
  **W2** (5 weitere keylose Ideen): #46 Lern-Zyklen (`starteZyklus` — Arbeit MIT Klang →
  Pause in STILLE → 4 Runden, Phasen-Anzeige in Lern-Karte+MiniPlayer), #63/#75 Vollbild-
  und Screensaver-Overlay mit Uhr (EIN Loop in `visualizerDraw.ts`/`useVisualizerCanvas`),
  #64 EQ-Modus (10 Bänder+Peak-Hold), #88 Nacht-Absenkung (Opt-in, 21–7 Uhr 70 %,
  `nachtFaktor`). Schema additiv `music.nachtLeiser`. E2E 13/13 (echter Zyklus-Durchlauf
  mit Kurzzeiten über `__redSound.starteZyklus`); sw.js v127.
  **W3** (5 weitere): #58 Klang-Farben (jede Klangwelt färbt Modul/Visualizer/MiniPlayer,
  `farbe` am Katalog, `data-akzent`), #62 Puls-Ambient (rAF-Style-Mutation, reduced-motion ok),
  #72 📼 Tape-Modus (Spulen drehen amplitudenabhängig, roundRect-Fallback), #83 Höranalyse +
  #15 Verlauf (`baueHoerAnalyse`/`klangVerlauf`/`verbucheKlangStart`, additiv
  `music.klangNutzung`/`klangVerlauf`). E2E 12/12; sw.js v128.
  **W4** (5 weitere): #59 💿 Vinyl / #60 〰 Wellenform / #61 ✨ Bass-Partikel (3 neue Modi in
  visualizerDraw — 7 Stile, EIN Loop), #69 Minimal-Modus (localStorage `redOs.musikMinimal`),
  #74 🎙 Mikrofon-Ambient (getUserMedia NUR in den Analyser — nie Ausgang/Aufnahme/Netz;
  mikrofonAus beim Unmount). E2E 14/14 (Fake-Mikro-Flags); sw.js v129.
  **Teil B Gesten-W1** (dep-frei): 👏👏 Klatsch=Play/Pause · 🎵 Pfeifen=Musik an ·
  📳 Schütteln=Zufalls-Klang — reine Detektor-Zustandsmaschinen (`GestenDetektoren.ts`,
  13 Vitest-Tests) + `GestenService` (45-ms-Loop auf EIGENEM Mikro-only-Analyser;
  Empfindlichkeit/Live-Feedback/Akku-Guard; localStorage `redOs.gesten`; Debug
  `__redGesten`). ⚠️ Kamera-Handgesten (B1/B2) = MediaPipe-Dependency-Entscheid, offen.
  E2E 12/12 (Fake-Mikro piept → echter Detektor feuert → im Test Erkennung aus,
  Aktions-Pfad simuliert); sw.js v130.

- **Session 2026-07-11 „TEAM LOOP — RED Loop OS" (Branch `claude/red-loop-os-endfxg`):**
  Orchestrierungs-Zentrale nach TEAM-LOOP-OS.md, Doku **`docs/reports/LOOP-REPORT.md`**.
  Neuer Bereich 🔄 **RED Loop OS** (`apps/ai/loop/`, Tab `loop`, AI Council → Autonomie):
  `LoopEngineService` (Plan→Handeln→Validieren→Human Gate; HARTE Stopps: maxZyklen 10/
  maxMinuten 15/Kosten-Budget je Lauf/3 Fehler in Folge/Not-Aus; Trace Cap 200; erfindet
  NIE eigene Aufgaben) + `LoopRouterService` (Cloud/Lokal regelbasiert; Budget erschöpft →
  Stopp; **privat geht NIE in die Cloud**; kein neuer KI-Pfad — nur db-Sicht mit
  umgeschaltetem `kiProvider`, Aufruf bleibt am Choke-Point `kiChat`) + `LoopAgentsService`
  (bestehende AGENTS + Werkzeug-Berechtigungen; VAULT liest nur). Validierung/Ledger/Tiers =
  BESTEHENDES RED Trust (`verifiziere`/`mitVerifizierung`/`berechneTier`, Trust-Id
  `loop:<typ>`); Kosten = RED Ops; Memory = `baueKontext`/`addFakt` + Notizen-BM25 (VEGA-KB
  aus dem Auftrag existiert hier nicht — Annahme dokumentiert). Kritisches (löschen/geld/
  merge/auth/secrets) hält IMMER am Gate; einziges Werkzeug ist Notiz-schreiben durchs
  Verify-Gate. Schema additiv `LoopState` (`redOs.loop`). E2E `tools/e2e/test-loop.mjs`
  24/24 gegen gemockte Ollama-KI (Beispiel „Fasse meine Woche zusammen" im watch-Modus,
  Leak-Block, Zyklen-Stopp, Not-Aus); Smoke 38 Tabs grün. **Welle 2:** 📋 Werkzeug
  „Aufgaben" (`ziehAktionen` deterministisch → `neuesTodo`/RED Fokus, jede Zeile durch
  den Verifier, EINE Ledger-Buchung je Übernahme, 1× je Lauf) · ▶ Queue-Abarbeitung
  sequenziell · 5 Loop-Vorlagen (`data/loopVorlagen.ts`) · 18 Vitest-Unit-Tests
  (`loop/services/__tests__/`). **Welle 3:** ⏰ Werkzeug „Erinnerungen"
  (`ziehTermine` @YYYY-MM-DD-Marker wie Future Memory → `addErinnerung` 09:00;
  @Datum-Zeilen sind KEINE To-Dos — ziehAktionen überspringt sie) · 🔁
  Conductor-Workflow `loopqueue` (`legeFaelligeAufgabenAn`: `loop.wiederkehrend`
  fällig → Aufgabe NUR als „offen" angelegt, NIE gestartet — kein heimlicher
  KI-Aufruf; dedupliziert + Tages-Stempel). **Welle 4:** 🧠 CEO-Rat am Gate
  (`holeRatFuerText` NEU in RedCeoService — generisch über freien Text, sonst
  1:1 CEO_RAT/ampelAus; `LoopGateAnfrage.rat?` additiv; rein beratend) · 📊
  Dashboard-Widget `loop` (WidgetId+STANDARD+Case, Gates zuerst, Leerzustand
  mit Aktion). **Welle 5:** 📅 Werkzeug „Kalender-Termin" (gleiche @Datum-Zeilen
  → `addEvent` k1 09:00–10:00, WAHLWEISE neben Erinnerung, Berechtigung `termin`) ·
  📈 `loopStatistik()` pure im Governance-Panel (Ø Zyklen/Kosten/Dauer je Typ).
  **Welle 6 (OS-Integration):** 👉 Heute-Widget zeigt offene Gates als Warn-Zeile
  (RED Path bewusst NICHT — reine Lern-Session) · 📈 RED Ops Kosten-Verlauf
  14 Tage (`kostenProTag` pure + Recharts/chartTheme, REGEL 35).
  **Welle 7 (Review-Pass, 8 Winkel):** Governance-Fixes — Übernahme-Buttons
  buchen NICHT mehr ins Ledger (Tier-Inflation), kritische Zeilen werden bei
  Übernahmen IMMER übersprungen, `allgemein`+`kritisch` bleiben immer watch,
  Gate-Routing über Feld `typ` statt Anzeige-Text, leseLoop heilt beim Lesen,
  Router-Fehler stoppen sofort mit echtem Grund, Duplikat = Abschnitts-
  Gleichheit, `iso()` statt UTC in legeFaellige. Datei-Split (REGEL 33):
  LoopKernService(311)/LoopEngineService(112, nur Runner)/LoopWerkzeuge-
  Service(200, EIN Übernahme-Skelett)/LoopLeser(29, leichter Widget-Pfad).
  Vitest 100/100, E2E 54 Checks; sw.js v156.
  **Welle 8 (Refactor-Verifikation via Multi-Agent-Workflow, 4 Winkel + Verify):**
  W7-Split verhaltensgleich bestätigt (kein Regress). Fixes: `aufgabenTier`
  Optional-Chaining-Crash-Guard (partielles trust-Objekt); kritische Übernahme-
  Zeilen werden ehrlich gezählt (Label nur anwendbare, Toast/Trace nennen die in
  der Notiz verbleibenden — vorher stiller Verlust); CEO-Rat-Button global
  `disabled={!!ratLaeuft}`; `kostenSchaetzung` provider-bewusst (Ollama lokal → 0,
  kein USD-Budget-Tod); @Datum-Parser konsolidiert (`DATUM_MARKER_SRC`/
  `findeDatumInZeile` in utils/date, Loop + Future Memory driftfrei). Option A
  (runId durch kiChat-Choke-Point) als zu invasiv verworfen. Vitest 102/102,
  E2E 54 Checks; sw.js v157.
  **Welle 9 (Router-Sicherheitstests):** `LoopRouter.test.ts` (13 Tests, erste
  `vi.mock`-Nutzung im Projekt — `kiErreichbar` gemockt, `kiConfig` echt) nagelt
  die Routing-Invarianten fest: „privat geht NIE in die Cloud" (3 Szenarien),
  Budget-Stopp, Hand-Übersteuerung, schwer→Cloud/leicht→lokal/Fallback/kein-KI,
  Cache-TTL. Reine Testdatei (kein Rebuild/SW-Bump). Vitest 115/115.
  **Welle 10 (Engine-Kontrollfluss-Tests):** `LoopEngineRunner.test.ts` (6 Tests)
  treibt die async-Engine `fuehreAufgabeAus` mit einer In-Memory-DB (injizierbare
  LoopDeps — kein Singleton-Store) deterministisch: Happy-Path→Gate, maxZyklen-
  Stopp, Router-Fehler-Sofortstopp (0 Zyklen), kritischer Schritt→Gate, 3-Fehler-
  Folge, Not-Aus. `kiErreichbar`+`baueSystemPrompt` gemockt. Vitest 121/121.
  ⚠️ Muster-Lehre:
  Plan steht in jedem Handeln-Prompt — E2E-KI-Mocks auf die Schritt-Zeile
  (`Text: <schritt>`) matchen, nicht auf Schritt-Titel irgendwo im Prompt.
- **Session 2026-07-09 „RED Lexis — beste Sprachlernplattform" (RED REDUR):**
  Nutzer-Auftrag: nur RED Lexis bearbeiten, gegen Duolingo/Babbel/Anki/LingQ/
  Language Reactor messen, 4 fehlende Bereiche additiv nachziehen (alle als
  neue Tabs in `LexisView.tsx`, Doku `docs/RED_LEXIS.md`): **📖 Reader**
  (eigener minimaler ZIP-Reader `epubZip.ts` ohne `jszip`, EPUB/TXT-Bibliothek,
  Roh-Text als Blob in eigener IndexedDB, Wort antippen → Sofort-Nachschlagen;
  PDF ehrlich nicht enthalten), **📊 Statistik** (reine Aggregation
  vorhandener LexisService-Daten, kein Duplikat), **🎓 Prüfung**
  (deterministische CEFR-Übungsprüfung aus dem eigenen Wörterbuch, 70 %-
  Bestehensgrenze — klar als KEINE offizielle Zertifizierung gekennzeichnet),
  **🎧 Audio** (Hörverstehen/Diktat über die Browser-native SpeechSynthesis-
  API, bewusst ohne Podcasts/Musik — keine Audioquelle vorhanden, ehrlich
  kommuniziert statt vorgetäuscht). `LexisView.tsx` wuchs über die
  500-Zeilen-Grenze → „Eigenes Wort"-Block nach `LexisNeuesWort.tsx`
  ausgelagert. Schema additiv: `LexisBuch`, `LexisPruefungErgebnis`. Jeder
  Baustein einzeln `tsc -b`/`oxlint`/`npm run build` grün + eigener Commit,
  sw.js v54→v58. Kein anderer RED-Bereich angefasst (Nutzer-Vorgabe).

- **`docs/vision/VISION.md` + `docs/roadmap/ROADMAP.md` zuerst lesen.** BABAT RED wird langfristig ein
  „persönliches digitales Betriebssystem" (Master-Prompt des Nutzers, 2026-07-01).
- **Design-Richtung ENTSCHIEDEN: ruhig & minimal** (Linear/Notion/Tesla): dunkel,
  gedeckte Farben, viel Weißraum, WENIGE hochwertige Animationen.
  → Die früheren Aurora/Neon/3D-Effekte (PRs #12–#14) wurden dafür wieder zurückgebaut.
  Keine neuen „Wow"-Effekte mehr hinzufügen.
- **Architektur ENTSCHIEDEN: Evolution.** Die React-App `app/` wird schrittweise zur
  Plattform (Tailwind + Design-Tokens). Kein Monorepo, bevor Desktop/Mobile real starten.
- **Große Entscheidungen nie automatisch:** immer ≥2 Alternativen + Empfehlung vorlegen,
  erst nach Zustimmung umsetzen.
- Weitere Session-Historie: PRs #11 (10 Verbesserungen), #12–#14 (Design-Effekte, später
  revidiert), #15 (Feinschliff/A11y), #16-#18 (Phase 1: Vision-Doku, Beruhigung, Design-System), #19 (Phase 2: Dashboard-Widgets, Finanz-Analyse/Monatsbericht/CSV-Import, neues Modul Dokumente mit IndexedDB - jetzt 23 Bereiche in der React-App), Phase 3 Grundstufe (Cloud-Backup E2E-verschlüsselt in `app/src/features/cloud/`: gleiches Supabase-Konto wie Vanilla, aber eigene Tabelle `user_backup_e2e` mit NUR Chiffrat — SQL in `supabase/phase3_cloud_backup.sql` muss der Nutzer EINMALIG im Supabase SQL-Editor ausführen; Backup-Passwort/Schlüssel nur im Speicher; Supabase per fetch, ohne supabase-js-Abhängigkeit), PR #22 (kritischer Login-Fix: Splash-Race in unlock()), **RED OS Phase 1** (Branch red-os/foundation): /brain-Struktur + 10 Agenten-MDs; React-Module `wissen/` (Markdown+[[Wikilinks]]+Backlinks+Tags+PARA+Graph+Daily/Weekly, eigener Renderer), `lernen/` (SM-2 auf flashcards, Lernplan, Quiz, Prüfungs-Countdown), `agenten/` (Registry, Ollama-Service mit Vorlagen-Fallback, Chat-Verlauf in DB.redOs.chats, MemoryService kurz/mittel/lang, AutomationService Daily/Weekly/Duplikate/Aufgaben); Zustand in `DB.redOs` (selbstheilend via ros()/leseRedOs()); Design-Richtung AKTUALISIERT: Premium mit viel hochwertiger Motion (docs/vision/VISION.md), RED OS Stufe 2 (Ollama-Streaming+Modell-Auswahl, Agent-Übergabe, KI-Verdichtung Gedächtnis, Quiz aus Notizen via `- Begriff: Erklärung`, Notiz-aus-Vorlage).

- **Session 2026-07-09 „RED Finance Lead Engineer" (RED REDUR, PRs #334–#351):**
  Finance-Space komplett ausgebaut (Doku: **`docs/RED_FINANCE.md`** — zuerst lesen bei
  Finance-Arbeit!). Kritischer Fix: React-CSV-Import hatte KEINE Duplikat-Erkennung
  (Re-Import verdoppelte Buchungen). Neu, alles additiv in `apps/finance/finanzen/`:
  **KategorieEngine** (EINE Kategorisierung für manuell+Import: gelernt→Regeln→CH-Händler,
  `FIN_HAENDLER` aus Vanilla portiert) · CSV-Dedup + je-Zeile-Kategorie + **BankFormate**
  (PostFinance/Raiffeisen/UBS/ZKB) · **Mehrkonten** (FinKonto, kontoId? an Buchung,
  Konto-Löschen macht Buchungen NUR konto-los) · **Kredite** (Annuitäten-Tilgungsplan,
  Restschuld REIN abgeleitet) · **Nettovermögen-Panel** (VermoegenService, Cashflow-Verlauf,
  Sparquote) · Buchung **bearbeiten** (updateEintrag) · Heatmap+Jahresvergleich · Sparpläne
  (monatlich?/Fällig-Hinweis, NIE automatisch) · Fixkosten-Markierung (📌 kategorienFix) ·
  **WiederkehrendService** (typisiert das leere Vanilla-Feld `wiederkehrend`; 1-Klick-Buchen
  mit Monats-Sperre) · CSV/JSON-Export (portabel.ts) · Budget-Warnung 80/100 % beim Buchen
  (⚠️ prospektiv VOR update() rechnen — Store mutiert in place!) · Wochenbudget
  (`redOs.wochenBudgets`, nutzt kalenderwoche()) · KI-Analyse über MINT/kiChat ·
  **FinanzenBridgeService** (Kalender: kreditrate_/abo_/wdk_-Termine, rein lesend).
  Schulden: „bezahlt"=Historie statt Löschen. E2E: smoke.mjs + Finance-Flow (Buchung→
  gespeichert+gelernt), 27 Tabs grün; findeChromium kann jetzt Windows. ⚠️ Merke:
  Quellcode-Merge allein geht NICHT live — `react/` (Build) muss mitcommittet werden
  (PR #350) + sw.js-Bump. ⚠️ BudgetService summiert NIE selbst — nutzt kategorienAnalyse.
- **Session 2026-07-09 „Master-Blueprint + Bau-Welle 1" (RED REDUR):** ~1000 Chat-Rohideen
  kuratiert (dedupliziert, priorisiert, gegen Ist-Stand gemappt — ~70 % existierten schon):
  `docs/blueprint/` (MASTER_BLUEPRINT · FEATURE_MATRIX ~110 IDs ARCH/UI/SPC/AI/BRN/LEX/FUT ·
  ROADMAP MVP→10J · RULES) + 3 Obsidian-MOCs (`brain/red-ecosystem/obsidian/RED {Master
  Blueprint, Lexis Roadmap, Architecture Roadmap}.md`). **REGEL 33** (50 Grundregeln + 5
  Goldene Regeln) in RED_CONSTITUTION.md. **Bau-Welle 1** (additiv, ohne KI, je 6-Punkt-
  Verdrahtung): 📦 RED Inventar (`projects/inventar`, redOs.inventar, Garantie-Wächter 60 T)
  · 🏁 RED Challenges (`learning/challenges`, redOs.challenges, 30/60/100-Tage + Streak) ·
  🧭 RED Life GPS (`home/lifegps`, REINE Ableitung aus ziele/anstehendePruefungen/
  gewohnheiten — kein Speicher, Muster RED Path). Schema additiv (InventarItem,
  LernChallenge). Hinweis: PRs #170/#290–295 (BABAT Kernel, Odysseus ai/kernel, Sidecar-
  Installer, Lernstoff) waren hier zuvor nicht dokumentiert.
- **Session 2026-07-09 „Wellen 2–4" (RED REDUR, Fortsetzung):** 6 weitere Blueprint-Module,
  alle additiv/ohne KI/E2E-getestet: 📊 Lexis-Statistik (`learning/lexisstats`, rein lesend aus
  LexisState) · 🩺 Fehler-Log (`settings/fehlerlog`, window.onerror→localStorage Cap 50, Boot-Hook
  main.tsx) · 📚 Prompts (`ai/prompts`, redOs.prompts) · 🕰 Notiz-Versionen (`brain/versionen`,
  Hook in updateNotiz sichert alte Fassung VOR Inhalts-Änderung, localStorage Cap 10/Notiz+40,
  Diff = zeilenDiff aus RED Code) · 🎚 Modul-Flags (`settings/module`, Nav-Ausblenden, Kern-Tabs
  geschützt, Shell-Filter + `red-module-flags`-Event) · ✈️ Reisen (`home/reisen`, redOs.reisen,
  Packliste/Budget/Journal). ⚠️ WICHTIGES MUSTER: `leseRedOs(db)` liefert eine KOPIE — nur fürs
  Lesen; Mutatoren MÜSSEN `ros(db)` (in-place) nutzen, sonst verpuffen Writes (Bug in Welle 1
  gefunden+gefixt; Muster leseX/xInPlace in allen neuen Services).
- **Welle 5 (gleiche Session, nach PR #296-Merge):** 💼 RED Business/CRM light
  (`projects/business`, redOs.kunden — Leads/Angebote/Pipeline-KPI/Quote) · 🌌 Word-Galaxy
  (`learning/wordgalaxy`, Canvas: Wörter als Sterne, Themen=Spiralarme, hash aus utils/canvas,
  prefers-reduced-motion respektiert) · 🍽 Mealplan (`projects/mealplan`, redOs.mealplan
  Datum→Rezept, Zutaten→Einkaufsliste dedupliziert). ⚠️ `projects/wochenplan` existierte
  schon (LERN-Wochenplan) — deshalb Modulname `mealplan`.
- **Welle 6 (gleiche Session, nach PR #297-Merge):** 🎥 Content-Plan (`projects/creator`,
  redOs.contentIdeen, Status-Pipeline Idee→geplant→produziert→veröffentlicht; ⚠️ Tab heißt
  `contentplan`, weil Tab `creator` schon ai/creator gehört!) · 📉 Leistungs-Monitor
  (`settings/leistung`, rein lesend: localStorage-Top-12, DB-Bereichs-Größen,
  navigator.storage.estimate, 3,5-MB-Warnung). Damit sind ALLE ohne KI bau-baren
  🆕-Posten P0–P2 der Matrix gebaut (14 neue Module); Rest = 🔧-Ausbau/L/XL/Future.
- **8h-Session Wellen 7–12 (gleiche Session, PRs #299–#304):** Nutzer-Regeln ergänzt
  (wiederverwenden vor neu · Mobile First · RED-Standard je Modul · Architektur darf
  Features verdrängen). **Standard-Baukasten:** `utils/portabel.ts` (EINE Download/CSV/
  FileReader-Quelle) + `components/standard/ModulStandard.tsx` (ModulKopf mit Hilfe,
  PortabelLeiste Export/Import) — Erstnutzer: Lexis-CSV (LEX-004, komponiert
  addEigenesWort), Inventar/Business/Prompts-JSON (Dedupe-Bug in-Datei gefixt:
  drin.add nach Insert). Weitere: 📤 Wissen-Export .md/JSON + 🗺 Auto-MOC (BRN-013/011,
  WissenWerkzeuge.tsx, WissenView bleibt <500 Z.) · 🌗 Adaptive UI Opt-in (UI-007,
  settings/adaptiveUi.ts, data-tageszeit, Boot-Hook) + 🎛 Look-Export/Import (UI-012,
  LookPortabel in Palette) · 📓 Trading-Journal (SPC-012, finance/journal, redOs.trades,
  P&L richtungskorrekt, ohne Live-Kurse) · 🗑 Papierkorb (ARCH-010, settings/papierkorb,
  localStorage Cap 30/30 T, 7 Lösch-Mutatoren angeschlossen, generischer Restore;
  BEWUSST statt Global-Undo ARCH-009 = DB-Snapshot-Explosion) · 📖 Reader light (LEX-009,
  learning/reader, Klick-Wörterbuch gegen Basis-Lexikon via sucheBasis/uebernehmeBasisWort,
  ehrlich ohne EPUB). Voll-Regression: 22 Tabs, 0 Exceptions; größte neue Datei 146 Zeilen.
- **Wellen 13–17 (gleiche Session, PRs #305–#309):** 🚗 Fahrtenbuch+Service-Wächter
  (SPC-010, redOs.fahrten + REINE Ableitung aus Service-Einträgen, Panel in AutoView) ·
  🗂 Notiz-Ansichten Tabelle+Kanban (BRN-010 light, WissenAnsichten.tsx — Kanban-Spalten =
  status-Frontmatter, Verschieben via setzeFrontmatterFeld) · 🗣 Immersion light (LEX-011,
  settings/immersion.ts Stufen 0–2, kuratierte Kurmancî-Nav-Labels, red-immersion-Event;
  Voll-Immersion = ARCH-015/Future) + ♿ focus-visible (UI-009) · 🧠 **RED Wissensbasis**
  (brain/red-ecosystem/knowledge/: 10.000 Einträge aus echten Quellen — 505 Lernkarten +
  86 Grammatik + 1500 Ecosystem + 7909 FreeDict-Wortschatz; Generator
  tools/knowledge/generate-knowledge.mjs, deterministisch, manifest.json; NIE in die
  localStorage-DB importieren!). Damit hat JEDE Matrix-ID einen Endzustand:
  ✅ gebaut · 🚫 ersetzt (ARCH-009→Papierkorb) · Future mit Grund (Mail/Browser/AR/
  Marketplace/i18n/Worker/Plugin-API/Audio-Sidecar).
- **Wellen 18–19 (gleiche Session, PRs #310–#311):** 🌍 i18n-Kern `settings/i18n.ts`
  (ARCH-015 light: `t(key,fallback)`, kuratiertes Kurmancî-Wörterbuch ~140 Nav/Shell-
  Begriffe, KEIN Framework) + 🗣 Immersion **Stufe 3 „Volle Navigation"** (delegiert an
  t(), Boot-Hook in main.tsx stellt Sprache her; Modul-INHALTE ziehen schrittweise ins
  selbe Wörterbuch ein) · 🎙 **Audio→Notiz** (BRN-009, `tools/sidecars/RedAudioNotiz` Tab
  `audionotiz`: MediaRecorder-Aufnahme ODER Datei → Whisper-Sidecar
  (whisper-asr-webservice, Katalog-Eintrag, POST /asr multipart via sidecarFetch) →
  Transkript-Vorschau → neueNotiz mit #audio; Audio NIE an Cloud-KI, ehrlicher
  „nicht verbunden"-Fallback). E2E: Nav komplett KU + Reload-persistent; Mock-Whisper
  Transkript→Notiz.
- **Qualitäts-Wellen 20–21 (gleiche Session, PRs #312–#313, aus der 100er-Qualitätsliste):**
  Kuratierung: ~70 der 100 Punkte existierten schon. Neu: 👉 **heute-Widget** (STANDARD
  Pos. 1 — „Was jetzt?" aus Life-GPS-Top-Etappe + Prüfung/fällige Karten/Termine/Todos/
  Budget-Warnung, reine Komposition) · ⚡ **schnell-Widget** (Notiz→Inbox, Aufgabe→Fokus,
  Ausgabe→Finanzen via vorhandene Mutatoren) · 💾 **backup-Widget** (lastBackup-Anzeige,
  ⚠️ ab 7 Tagen, Voll-JSON-Download — Tresor bleibt chiffriert) · ⭐ **Favoriten-Reihe**
  (settings/favoriten.ts localStorage max 8, Stern im Modul-Manager, Icon-Reihe in der
  Shell-Sidebar, `alleTabsMitMeta()`-Helper in navigationRegistry). ⚠️ Dashboard-Widgets
  haben KEIN showToast — Widgets mit Feedback nutzen Inline-Status.
- **PDF-Review-Wellen 22–24 (gleiche Session, PRs #314–#316):** Zwei Nutzer-PDFs
  (Zusammenfassung + Executive Summary, ohne Code-Zugriff entstanden) vollständig
  extrahiert+kritisch bewertet (`docs/research/RED_LAB_pdf_analyse.md`): ~20 Punkte
  existierten schon, Server-Architektur (Backend/Gateway/JWT/K8s/Elastic) + Blockchain
  ABGELEHNT (Local-First-Boden), Dependencies (Redux/RxDB/Dexie/Fuse/Recharts) abgelehnt.
  Übernommen: 🛟 **Auto-Backup nach IndexedDB** (`settings/autoBackup.ts`, 1×/Tag Boot-
  Snapshot, IDB `redOsAutoBackup` rollierend 7, Restore-Chips im Backup-Widget sichern
  vorher den Ist-Stand) + schemaVersion 4 im JSON-Backup · 📈 GesundheitWoche (14-Tage
  Wasser/Schlaf/Gewicht — Tracking existierte, nur Chart fehlte) · 📅 `ladeIcsHerunter`
  (utils/portabel, valides VCALENDAR) statt CalDAV · 🧪 **E2E-Suite im Repo**
  (`tools/e2e/smoke.mjs`, 24 Tabs + 3 Kern-Flows, eigener Static-Server Port 8917,
  `npm run test:e2e`, playwright-core jetzt app-devDependency, Doku
  `docs/testing/RED_E2E.md`) statt nicht-laufender GitHub-Actions. Roadmap-Revision
  MVP✅/V2/V3/Future in BABAT_RED_ROADMAP.md; Matrix-Kapitel H (DATA/HEA/CAL/QA/REJ-IDs).
  ⚠️ Regel: neuer Tab → Route in tools/e2e/smoke.mjs TABS ergänzen.
- **Welle 25 „RED Lexis Graph Engine" (gleiche Session, nach PR #316):** Auftrag „Marble
  os-taxonomy 1:1" → Repo geprüft (ODbL, 1.590 EN-Grundschul-Topics + 3.221 Prereq-Kanten),
  **Prinzip clean-room übernommen, Daten NICHT kopiert** (Inhalt unpassend + ODbL-Share-Alike;
  Begründung `docs/architecture/OS_TAXONOMY_LEXIS.md`). Neu: 🕸 **Lern-Graph**
  (`learning/lexisgraph`, Tab `lexisgraph`): Schema `redOs.lexisGraph` (Knoten 8 Typen +
  Kanten 8 Relationen, strength hard/soft + explanation-Pflichtfeld), `LexisGraphService`
  (CRUD, Zyklus-Schutz bei prerequisite_of, `getLearningPath` = Kahn-Topologie,
  getWeakNodes/getNextRecommendedNodes, Schwellen 80/50; **Wort-Ref-Mastery aus srsWdh
  ABGELEITET**, nie doppelt gespeichert), Seed `data/seedKurmanci.ts` (15 Kurmancî-A1-Knoten
  + 17 begründete Kanten, deterministische IDs, idempotent nur-wenn-leer), mobile-first UI
  (KEIN 3D: Liste/Filter/Detail/Voraussetzungs-Ampel/Lernpfad-Checkliste/Empfehlungs-Leiste).
  Dokus: `docs/lexis/RED_LEXIS_GRAPH.md` + `docs/lexis/RED_LEXIS_100_IMPROVEMENTS.md`
  (100 kuratierte Lexis-Verbesserungen LX-001…100, 82 ohne KI, MVP/V2/V3/Future).
  E2E: 15/15 (Seed→Topologie→gelernt→Empfehlung→Persistenz→Zyklus-Abweisung) +
  Smoke-Suite 25 Tabs grün.
- **Wellen 26–30 „100er-Lexis-Liste" (gleiche Session, PRs #318–#322):** Alle offenen
  P0- + Kern-P1-Posten der LX-Liste gebaut (Stand-Spalte in
  `docs/lexis/RED_LEXIS_100_IMPROVEMENTS.md` je Welle gepflegt). **W26 Graph füllt
  sich** (#318): Wortseite/GrammatikStudio-Button „Ins Lern-Netz" (ref-Knoten,
  duplikatsicher via `refKnoten`), Prüfung↔Graph (`verknuepfePruefung` tests-Kante),
  Path liest Graph (PathZiel+`lexisgraph`), Pfad-Checkliste, Schwäche-Panel,
  Graph-JSON-Export/Import (`importiereGraphJson`). **W27 Training** (#319):
  `NavModul.badge?(db)` (Fällig-Badge Sub-Nav + Mobile-Summe), Tastatur im Training
  (Space/1–4, `TastaturKuerzel`-Komponente ohne Dep-Array), Themen-Chips mit
  Gefestigt-%, Abschluss mit Quote+Morgen-Ausblick, Karte-Leerzustand, TTS an der
  Karte. **W28 Schreiben/Hören** (#320): `utils/text.ts` (editDistance/normAntwort —
  EINE Quelle), SchreibDiktat+SatzTraining (`LexisSchreiben.tsx`, HawarLeiste ê î û ş ç),
  HoerQuiz in LexisSpiele; 3 neue TrainModi. **W29 Graph-Ausbau** (#321): `seedPaket`
  (additiv je ID — Basis für Mehr-Sprachen/Level-Seeds), Deutsch-A1-Seed (GRAMM-Refs),
  Kanten-Vorschläge (`kantenVorschlaege` aus Tags), Knoten-Suche + Sprachfilter folgt
  `lexis.aktiv`, deleteNode→Papierkorb (KORB_TYPEN `lexisknoten` + Sonderfall in
  stelleWiederHer für nodes+edges), reber-Prompt kennt weakNodes+Empfehlung,
  Lexis-Statistik: ⏰ tägliche Erinnerung (addErinnerung) + 🎯 Wochenziel
  (`lernConfig.proWoche` additiv) + 🏁 „30 Tage Lexis"-Challenge. **W30 Reader/
  Nachschlagen** (#322): Reader speichert Lesetexte als `#lesetext`-Notizen
  (`neueNotiz(...).mutator`!) + Auswahl-Dropdown + 📊 Bekannt-Quote (Basis-Lemmata+
  eigene Wörter), 🔀 Verb-Konjugator-Tab (nutzt vorhandene `konjugiere()`-Engine),
  Kurmancî-A2-Seed (10 Knoten `lgn_seed_a2_*`, hängt an A1-Meilensteinen — Lernpfad
  überspannt Level). E2E je Welle 16/12/15/18/12 grün + Smoke-Suite. ⚠️ Muster:
  `neueNotiz` gibt `{notiz, mutator}` zurück; Playwright-Selektoren mit Emoji-Präfix
  („🗺 Karte") gegen Sidebar-Label-Kollisionen.

- **Wellen 31–34 „100er-Liste: P2/P3-Rest" (gleiche Session, PRs #323–#326):**
  **W31 Graph-Werkzeuge** (#323): 🗺 Mini-Karte (`GraphMiniKarte.tsx`, Canvas 2D,
  Ebenen = Prereq-Tiefe, Klick öffnet), Kanten-Editor (`updateEdge`, Stärke-Toggle +
  Inline-Begründung), Duplikat-Warnung (2-Klick), ⏱ Pfad-Zeitschätzung
  (`MINUTEN_JE_TYP`/`pfadMinuten`), 🎯 `zielDatum?` an Lernzielen + Tempo-Hinweis,
  Archiv-Modus. **W32 OS-Verbindung** (#324): Reader „🕸 Gelesen" (`verbucheLesung` →
  Lektion + improves-Kanten), Word-Galaxy-Ring für Netz-Wörter, Universum `UniTyp
  lernknoten` (+QUER_TYPEN, prereq-Kanten), 🎓 GraphQuiz (hash-deterministisch),
  Mastery-Verfall (−10 nach 30 Tagen, gestempelt, `hatVerfallKandidaten`-Guard),
  Graph-Snapshot vor Import + ↩️ Rückgängig (localStorage Cap 3), `lerngraph.json`
  im Datenpaket. **W33 Motivation** (#325): 🎨 `emoji?` am Wort (Wortseite/Training/
  Liste), 🎭 Falsche-Freunde-Panel (`data/falscheFreunde.ts`, Kultur-Tab), 🃏
  Streak-Joker (Statistik-Ableitung, Engine unberührt), 🏅 Meilensteine, Memory-
  Themen-Filter, 🗃 Karteikasten, 🗓 Jahres-Heatmap, 📄 Lernstand.md, 🔊 StimmenWahl
  (`VoiceService` ttsConfig geräte-lokal), ⏱ Sitzungsdauer, 🤝 FamilienQuiz (Duell).
  **W34 V3-Ausbau** (#326): FSRS-Felder PARALLEL an LexisWort (`fsrsBewerte` in
  wortAntwort — sm2 unberührt; Anzeige auf Wortseite) + **lernVerlauf-Kappe 30→400
  Tage** (macht die Heatmap echt), 📚 Themen-Dossier, Soranî in der Liste, 👂
  MinimalPaare (Alphabet-Tab), 🧩 SatzbauPuzzle (TrainModus), 🌱 Grammatik-Netz
  GENERIERT aus GRAMM (86 Knoten, `data/seedGrammatik.ts`), Quiz-Niveau-Filter
  (Level-Test), 🕵️ Fehler-Muster-Cluster, 🗣 Wort-des-Tages-Widget (WidgetId+
  STANDARD+Case), 🧭 3-Schritte-Onboarding. **Ehrlich offen/ersetzt:** LX-064
  (Pfad-Checkliste deckt Nutzen), LX-066/067/073 (Datenquellen-Entscheid),
  LX-074/075 (Dependency-Entscheid), LX-076 (ODbL) — begründet in der 100er-Doku.
  E2E je Welle 12/12/17/17 grün + Smoke-Suite. ⚠️ Muster: Dashboard-Route im Test =
  `#dashboard/dashboard`; Universum-Handle `__uniGraph` nur unter
  `#knowledge/wissensgraph`.

- **Welle 35 „Lexis-Entscheid-Posten" (gleiche Session, nach Nutzer-Auswahl):**
  📚 **Lese-Bibliothek** (LX-073, `reader/data/leseBibliothek.ts` — 8 SELBST
  VERFASSTE KU-Texte A1/A2, kein Lizenz-Risiko; Reader-Select lädt 1-Klick,
  Bekannt-Quote greift sofort) · 📕 **EPUB-Import** (LX-074, `utils/epub.ts` —
  eigener minimaler ZIP-LESER ohne Fremdpaket: Central Directory parsen,
  stored direkt, deflate via Browser-API `DecompressionStream("deflate-raw")`;
  nur Text, ehrlich ohne Bilder/DRM; `liesDateiAlsArrayBuffer` in portabel.ts) ·
  🃏 **Anki-Import** (LX-075, TXT-Export-Weg: `importiereAnkiTxt`/`istAnkiTxt`
  in LexisCsvService — #-Kopfzeilen, TSV, HTML/[sound:]/Cloze-Strip, über die
  duplikatsichere addEigenesWort-Anlage; **`.apkg` bewusst NICHT** — bräuchte
  sql.js ~1 MB, als Dependency-Entscheid dokumentiert). LX-076 (Marble-ODbL)
  vom Nutzer nicht gewählt → offen. E2E 11/11 (EPUB im Test als byte-genau
  konstruiertes STORED+DEFLATE-ZIP über den File-Chooser!) + Smoke grün.

- **Welle 36 „ku.wiktionary → Basis-Lexikon" (Nutzer-Auftrag „10000 kurdisch
  wörter, A1–C2"):** Pipeline `tools/lexikon/wiktionary-ku.py` (offizieller
  Wikimedia-Dump kuwiktionary ~87 MB bz2, stream-geparst: 1,04 Mio. Seiten,
  431k KU-Lemmata) + `tools/lexikon/merge-wiktionary.py`. Extrahiert Werger-
  Blöcke `{{Z|de}}: {{W-|de|…}}` (8'340 Lemmata mit ECHTER DE-Übersetzung,
  Deutsch-Alphabet-Filter gegen Wiki-Tippfehler) + **Niveau-Rangkarte** über
  Top-20k-Lemmata: CEFR **A1–C2 als SCHÄTZUNG aus der Verlinkungshäufigkeit**
  (nur Definitions-/Beispielzeilen — sonst fluten kol3-Ableitungslisten das
  Ranking; Regel in meta.niveauRegel, ehrlich gelabelt). Merge ADDITIV in
  **`app/public/lexikon/kurmanci.json`** (⚠️ NICHT react/lexikon — das ist
  Build-Output und wird von vite überschrieben!): 11'211 → **17'293** Einträge
  (+6'082 neu, q:["wikiferheng"]), **10'372 mit Niveau** (511 A1 · 1'210 A2 ·
  1'774 B1 · 2'011 B2 · 2'608 C1 · 2'258 C2), Bestand erbt Niveau per
  Lemma-Match (4'025). LICENSE.md + manifest.json: CC-BY-SA-4.0-Attribution.
  Dazu: **8 neue Bibliothekstexte** (A1–B1, selbst verfasst — leseBibliothek
  jetzt 16). **sql.js-Entscheid: NEIN** (TXT-Weg deckt Anki, ~1 MB Dependency
  nicht gerechtfertigt). ku.wiktionary.org + dumps.wikimedia.org sind aus der
  Sandbox ERREICHBAR. E2E 13/13 + Smoke grün.

- **Welle 37 „RED AI Lead-Engineer-Auftrag" (Nutzer-Auftrag „RED REDUR", 2026-07-09):**
  Nutzer-Auftrag: RED AI (Architektur/Agenten/Gedächtnis/RAG/Tool-Calling/Reasoning/Tests)
  kontinuierlich ausbauen, nur im AI-Bereich, in Wellen à 30–50 Punkten. Start mit einem
  Grounding-Audit (Explore-Agent über `apps/ai`/`apps/tools`/`apps/brain`) statt blindem
  Draufloscoden — Ergebnis in `docs/ai/RED_AI_PHASE_PLAN.md` (ehrliche Gap-Liste: kein
  Retry am `kiChat`, brüchige Plan-JSON-Extraktion ohne Reparatur, reines Substring-Match
  statt Relevanz-Suche, kein echtes Function-Calling, null Testabdeckung). Welle 37 behebt
  die ersten 3, real & einzeln verifiziert: 1) **Retry/Backoff am `kiChat`-Choke-Point**
  (`OllamaService.ts`, PR #330) — transiente Netzfehler 2× mit Backoff, bricht ab sobald
  ein Stream schon Tokens lieferte (kein Duplikat). 2) **Plan-JSON-Reparatur-Loop**
  (`RedMaxService.ziehPlan`/`versteheZiel`, PR #331) — Codezaun-Strip + ein Reparatur-
  Aufruf, der dem Modell sein eigenes kaputtes JSON zurückspiegelt. 3) **Lokale BM25-
  Relevanzsuche** (`utils/textRelevanz.ts`, PR #333) — dependency-frei, kein Server-
  Vektorspeicher (Boden aus `RED_MAX_ARCHITECTURE.md` §1 bleibt), ersetzt Substring-Match
  in `sucheNotizen`. ⚠️ **Parallel-Session-Kollision entdeckt+gelöst:** ein Branch-Wechsel
  dieser Session hat mitten im Edit einer anderen Session (Kalender-Merge) Dateien im
  geteilten Arbeitsverzeichnis vertauscht — Lehre gespeichert (Memory
  `shared-working-dir-parallel-sessions`: nie `git add -A`, bei Session-Konflikt einen
  **git worktree** (`../BABAT-RED-redai`) statt Branch-Wechsel im Hauptverzeichnis nutzen).
  Alle 3 Fixes je einzeln `tsc`+`oxlint` grün, PR erstellt+gemergt (Dauerfreigabe). Nächste
  Wellen (Plan in `docs/ai/RED_AI_PHASE_PLAN.md`): RAG-Kontext-Auswahl statt Recency-Dump
  in `MemoryService.baueKontext`, echtes JSON-Schema-Tool-Calling (eigene Welle, invasiv),
  `MemorySucheService` auf BM25 umstellen, Vitest-Einführung (braucht kurze Rückfrage —
  neue Dependency), RedCeoService 2. Beratungsrunde bei 🔴, Fehler-Taxonomie am `kiChat`.

- **Session 2026-07-09 „Website-Vollaudit + 500 Ideen":** Nutzer-Auftrag „gesamte
  Webseite analysieren, Bugs finden, doppelte Karten, alles verbessern + 500 Ideen".
  Zwei systematische Audits (12 Bug-Muster über 583 Dateien, alle 163 useMemo einzeln;
  UX/Duplikate) → **`docs/research/RED_AUDIT_WEBSEITE_2026-07-09.md`** (5 Bug- + 15
  UX-Funde mit Status) + **`docs/blueprint/BABAT_RED_500_IDEEN.md`** (500 Ideen, 20
  Bereiche à 25, Tags ⚡/🏗/🔮/✅). 16 Fixes umgesetzt: ⚠️ **UTC/Lokal-Datums-Mix**
  (nur die 3 belegten Inkonsistenz-Paare auf `utils/date.iso()` = LOKALE Tagesgrenze:
  ChallengeService, GesundheitWoche-Achse, LexisService.isoHeute; Leit-Kommentar an
  `iso()`; Rest der ~35 UTC-Stellen je Bereich in sich konsistent → 500er-Liste #321) ·
  Chat-Race `find(...)!` nach await (RedAiView/ReberChat: Guard + Leeren disabled) ·
  RedLexisGraph stale Memos (`[nodes]`→`[db]` — getNodes = geteilte Ref!) · WissenView
  seedVorlagen Render→useEffect · Arena-pointerdown-Cleanup · **`regexEscape()` NEU in
  utils/text** (Sprachlabor-Crash bei Wörtern mit `(`; LexisSchreiben umgestellt) ·
  Sprachlabor-TTS auf sprachbewussten AudioService (Kurdisch nicht mehr mit de-DE) ·
  Kalender: Hero-ICS-Doppel raus + downloadBlob→portabel · EINE tolerante `calcStreak`
  (heute offen → ab gestern; HealthOsService delegiert) · Nav: settings/einstellungen-
  Doppel raus, council=„Übersicht"/rat=„Rat" entkreuzt, anatomy-Doppel raus ·
  Intima-Doppelfrage ersetzt · 3 aria-labels · kurmanci.json 17293→17289 dedupe +
  merge-wiktionary.py End-Dedupe. Konsolidierungen (mische/QuizRunner/Heatmaps/
  CSV-Parser) bewusst verschoben (kleine Einzel-PRs, in 500er-Liste). E2E: eigener
  Fix-Test 7/7 + Smoke 27 Tabs/5 Flows grün; sw.js v68.

- **Session 2026-07-09 „500er-Liste bauen" (PRs #357–#362, laufend):** Nutzer:
  „Kannst du die 500 Ideen bauen" → Wellen-Kadenz wie bei der 100er-Liste
  (5–8 Posten je PR, je E2E+Smoke, Status-Suffix ✅ W<N> bzw. ✅ existiert in
  `docs/blueprint/BABAT_RED_500_IDEEN.md` pflegen!). Stand: **W1** Dashboard-
  Widgets #1/#6/#7/#12/#15 (DashboardNeueWidgets.tsx, zuletztTabs.ts,
  ZITATE→72; ⚠️ dabei echten Altdaten-Bug gefixt: `heileListen()` in
  database/store.ts — Fach ohne noten[]/Gewohnheit ohne checks[] crashte
  Home/Lernen/Statistik) · **W2** Shell #29/#39/#41/#42/#46 (Breadcrumb,
  aria-current, 404-Karte in App.tsx, Fenstertitel, NachObenKnopf) ·
  **W3** Lexis-Wortschatz #52/#57/#62/#69/#70 (Niveau-Chips im Basis-Lexikon,
  Zufalls-Wort, Kopieren, Sortierung, exportiereAnkiTxt) · **W4** Training
  #77/#78/#79/#90/#93 (Vorwahl-Bildschirm Session-Länge/Nur-Fällige —
  startWortId überspringt ihn, Fehler-Schleife, Richtungs-Chip, Pausen-
  Hinweis) · **W5** #357 Ziel-warum?-Feld (Schema additiv) + Gewohnheiten-
  Feedback #372/#373 · **W6** Kalender #305 Geburtstags-Alter (parseGeb
  liefert jahr) + #310 „+1h" im Formular; 7 Kalender-Posten als ✅ existiert
  kuratiert. ⚠️ E2E-Fallen dieser Session: `#/dashboard` = Domänen-Home,
  Widget-Dashboard = `#dashboard/dashboard`; Kalender-Geburtstage erst nach
  Haken „verbundene Termine"; sw.js je Welle bumpen (aktuell v74). Weiter:
  Wellen nach Bereichen (Reader/Recall/Brain/Finanzen/Health/Universum/
  KI/Settings/Design), Status-Pflege in der 500er-Liste je Welle.

- **Session 2026-07-10 „Team VOLT: Schalt-Sim + Volt Arena" (Branch
  `claude/team-volt-electrical-5ckxnl`):** Grosser Elektro-Ausbau, Doku
  **`docs/reports/VOLT-REPORT.md`**. Neu: 🔌 **RED Schalt-Sim**
  (`apps/learning/schaltsim/`, Tab `schaltsim`) — generische Simulations-
  Engine (`SchaltSimEngine.ts`: Potenzial-Ausbreitung, Lasten-Pfade,
  Kurzschluss/Erdschluss→FI/Überlast→LS, Relais-Flanken, Timer-Physik,
  Trafo-Fixpunkt, Drehfeld-Richtung aus Phasenlage), SVG-Schaltbilder mit
  animiertem Stromfluss, **20 Schaltungen** (Schema 1/2/3/3-6-3, Stromstoss,
  Treppenhaus, PIR, FI, Sonnerie, Boiler, Nachlauf, Dimmer, Schaltuhr,
  Dämmerung, Mehrstellen, Steckdosenkreis, Storen, Motorschutz,
  Stern-Dreieck mit ECHTER Selbsthaltung, Wende mit Verriegelung) je mit
  Tutor-Lektion + Prüfungs-Infobox, **Editor** (Palette→Raster→Pin-
  Verdrahtung→Live-Sim, eigene Schaltungen in `redOs.schaltsim`, Cap 30),
  **10 Fehlersuch-Aufgaben** (`zustand.defekt` — leitet nicht, sieht normal
  aus), Schaltzeichen-Quiz + Aderfarben-Trainer. 🕹 **Volt Arena** (Tab
  `voltarena`): Volt Runner (Canvas-Pseudo-3D-Runner mit Quiz-Toren) +
  Boss-Rush (14 Themen als Bosse) — XP ins BESTEHENDE `db.elektriker.xp`,
  bewusst KEIN three.js/R3F (Dependency-Regel; Muster Realm/Arena). Schema
  additiv `SchaltSimState`. E2E `tools/e2e/test-schaltsim.mjs` (30 Checks
  auf 390px-Viewport!) + Smoke 34 Tabs grün; sw v92. ⚠️ Muster-Lehren:
  (1) Sim-Intervall und Bedienung müssen EIN `ergRef` teilen — sonst wirft
  der nächste Tick mit veraltetem Ergebnis Schütz-Selbsthaltungen ab;
  (2) `bedienSchritt()` verarbeitet Relais-Flanken synchron (schneller
  Tasterklick < Sim-Takt); (3) E2E: gleicher Hash remountet die View nicht
  — Navigation über Zurück-Buttons testen; auf 390px liegt Inhalt unterm
  Fold → `locator.click({position})` statt `mouse.click`.

- **Session 2026-07-16 „Website-Ansicht: A11y & Politur" (Branch
  `claude/website-view-improvements-nl6rqn`, Nutzer-Auftrag „~100 Verbesserungen,
  Ansicht bleibt"):** ~100 rein ADDITIVE Verbesserungen an der bestehenden
  RED-OS-Ansicht — kein Redesign, RED Visual Standard eingehalten, Layout/Look
  unverändert. Vorgehen: erst 3 Explore-Agenten für eine ehrliche Fundliste
  (Ergebnis: Codebase außergewöhnlich sauber — 0 vergessene console.logs, alle
  Formular-Buttons typisiert, alle Zahlenfelder korrekt, alle map-Keys da, alle
  Blank-Links mit rel). Kern: **Barrierefreiheit**. (1) Befehlspalette (⌘K):
  volle Combobox/Listbox-Semantik (role=combobox/listbox/option,
  aria-activedescendant, aria-selected, Leerzustand role=status). (2) ~66
  unbeschriftete Bedienelemente (date/time/select/textarea) in Finanzen, Schule,
  Lernen, Gesundheit, Prüfung, Brain, Projekte mit aria-label — label-umschlossene
  bewusst ausgelassen (kein Doppel-Label). (3) ~13 klickbare `<div onClick>`
  (Home-Karten, Fach/Notiz/Agent/Flip-Karten, Elektrik-Thema, RED Code)
  tastaturbedienbar: role=button + tabIndex + Enter/Space + aria-label; **bewusst
  übersprungen** wo verschachtelte Buttons/Selects drin sind (GewohnheitenView,
  RezepteView) oder 48 Tab-Stopps drohten (Simulator-Raster). (4) `wow.css`:
  Fokus-Ring auch für `[role="button"]`; `index.css`: `@media (prefers-contrast:
  more)` verstärkt zarte Gold-Konturen/Text. **Standard-Konformität:** Neon-Pink
  Nav-Badges → Palette-Gold; `theme-color`/manifest von bläulich `#0b0b12` auf
  Graphit `#080909`; `<meta description>` + `<noscript>` + `color-scheme` in
  index.html. **Bugfix:** doppelter Boot-Screen (Regression aus dem
  team-codex-Merge) entfernt — App-Ebene raus, reicher Shell-Boot bleibt.
  ⚠️ Bewusst NICHT gemacht (Ansicht bleibt): das globale Sky-Blue `--wow-accent`
  (`#7dd3fc`) NICHT auf Gold gezogen (zu weitreichend); flächige Dashboard-Akzente
  (`#a78bfa` u.a.) unangetastet. Verifikation: `tsc -b` + `oxlint` = 0 Fehler,
  E2E-Smoke 48 Tabs grün + 0 JS-Exceptions, Dashboard+Palette-Screenshots.
  Build `react/` neu, sw.js SHELL/ASSETS v1→v2. Off-Palette-Restliste
  (violett/cyan/pink-Akzente in Dashboards/Home-Apps) bleibt als spätere
  gezielte Migration offen.
  **Runde 2 (Nutzer „weiter bis 100"):** zweite additive Welle, ~250 echte
  Verbesserungen. Domänen-getrennte Sweep-Agenten (Set A ai/tools/universe/
  documents/settings/components selbst editiert; Set B home/health/finance/
  brain/projects/learning) ergänzten **`aria-label` + `title` an allen Icon-only-
  Buttons** (Löschen/Schließen/Favorit/Vorlesen/…), Tooltips (RED Visual Standard
  §6) und **`aria-label` an ~20 unbeschrifteten Textareas**. Label-umschlossene
  Elemente + Buttons mit sichtbarem Text bewusst ausgelassen (kein Doppel-Label).
  Dazu 6 CSS/Meta-A11y: `@media (forced-colors: active)` (Windows Hoher Kontrast),
  `@media (prefers-reduced-transparency: reduce)`, `input/select/textarea:disabled`
  sichtbar, `select{cursor:pointer}`, `<meta mobile-web-app-capable>`. Jeder Batch
  einzeln tsc+oxlint=0; E2E-Smoke 48 Tabs grün; Build `react/`, sw.js v2→v3.
  ⚠️ Lehre: general-purpose-Agenten können still Sub-Agenten spawnen — für reine
  Edit-Sweeps explizit „selbst editieren, keine Sub-Agenten" vorgeben und
  domänen-getrennt partitionieren (kein Datei-Konflikt), Zwischenstände laufend
  committen. Farb-Migration weiterhin bewusst NICHT (Ansicht bleibt).
  **Runden 3–15 (Nutzer „weiter ohne pause", mehrfach):** die A11y-Fläche
  systematisch bis zur Sättigung ausgebaut, alles additiv/ansichtserhaltend,
  jeder Batch tsc+oxlint=0 + E2E-Smoke 48 Tabs grün, SW-Cache v3→v15.
  R3: `<th scope="col">` (15 Tabellen), `role=progressbar`+aria-valuenow (Start),
  `autoComplete` (Name/E-Mail). R4: Canvas-Grafiken `role=img`/`aria-hidden`
  (Daten vs. Deko). R5–6: weitere `role=progressbar` (null-sicher, Math.round).
  R7–8: Modal-Dialog-Semantik + **Fokus-Falle (useFocusTrap) + Esc** (geteiltes
  `shared/ui`-Modal, RED-Code, Rezept-Detail; Esc-Schließen live per Playwright
  verifiziert). R9: `aria-expanded` an Chevron-Togglern. R10: `aria-label` an
  eigenständigen Suchfeldern. R11: `role=status` an dynamischen Suchzählern/
  Leerzuständen. R12–13: `aria-expanded`/`aria-pressed` an Panel-/Toggle-Buttons
  (inkl. Passwort-Anzeige). **R14: ~158 Formularfelder** bekamen ein
  programmatisches `aria-label` (statt nur Placeholder) — zwei domänen-getrennte
  Sweep-Agenten (Set A 117 / Set B 41); Duplikat-`aria-label` (AtlasGlobus)
  bereinigt. R15: totes `app/src/app/RedBoot.tsx` entfernt (0 Importe) +
  restliche Ziel-Fortschrittsbalken. **Live:** PR #407 (Nutzer) + #408 (Nachzug)
  gemergt → `main` deployt via Vercel. ⚠️ Lehre: general-purpose-Sweep-Agenten
  können (a) still Sub-Agenten spawnen — explizit „selbst editieren, keine
  Sub-Agenten" vorgeben; (b) bei mehrzeiligen `<input>` ein zweites `aria-label`
  auf der Folgezeile übersehen → TS17001-Duplikate, danach `tsc` prüfen.
  Off-Palette-Farbmigration bleibt bewusst offen (ändert die Ansicht).
  **Runde 16 „Farb-Harmonisierung" (Nutzer-Freigabe 2026-07-16: „gold graphit
  soll bleiben, architektur auch — änderungen ok, aber bestehende Ansicht nicht
  kaputt machen, zuerst live auf main dann weiter"):** Die zuvor bewusst offene
  Off-Palette-Migration jetzt für ALLE prominenten Oberflächen durchgezogen —
  Neon (Cyan `#67e8f9`/`#7dd3fc`/`#38bdf8`, Violett `#a78bfa`, Pink/Magenta
  `#d62976`/`#fb7185`/`#f472b6`, Orange `#fb923c`) → RED Visual Standard
  (Graphit/Gold `#c9a76a`/Champagner `#e2c892`/Brass `#8d6c3c`/Stahlblau
  `#8fa5ae`), Layout/Struktur unverändert. **PR #410** (Default-Theme `schema.ts`
  + `EinstellungenService` Magenta→Gold behebt app-weites `--accent-c` +
  Settings-Command-Center; Space-Dashboards auf Domänen-Akzente aus
  `navigationRegistry`; RedOsDashboard Dringlich-Signal → Ziegelrot `#b5675f`;
  ~60 Modul-`AKZENT`-Konstanten). **PR #411** (AI-Views/Recall/Exam/Path/
  Brain-Callouts/Graph-PARA/Lexis-Komponenten; SRS-Skala behält Rot/Amber/Grün,
  nur Cyan-„Einfach"→Stahl; CEFR-Skalen nur Neon-Violett-C2-Endpunkt→Brass).
  **PR #412** (globale CSS: Home-Nexus `--nexus-cold` Cyan→Stahl, Motion-Cards
  Finance/Learning-Cockpit Fluss-Linien/Orbit-Punkte/Glows→Stahl/Gold,
  Boot-Spinner→Gold, Accent-Fallbacks→Gold). **Bewusst belassen** (Farbe = Teil
  der Ansicht/bewusste Wahl): 3D-Galaxie/Nexus/Universum, Atlas-Karten,
  Spiel-Canvas (Arena/Puzzle), Themen-Insel-Karte, Anatomie-Körperfarben,
  Agenten-Identitätsfarben, wählbare Theme-Presets (ozean/natur/… bleiben bunt).
  Je PR tsc+oxlint=0, E2E-Smoke 48 Tabs/0 Exceptions, Screenshots verifiziert;
  Build `react/`, sw.js v16→v19. ⚠️ Git-Lehre: nach Squash-Merge divergiert der
  Arbeits-Branch von der gesquashten main-Historie → Folge-Push ist non-fast-
  forward, Force-Push vom Classifier blockiert. Sauberer Weg OHNE Force:
  Branch von `origin/main` neu starten, arbeiten, vor Push den stale Remote-Branch
  per `git merge -s ours` einziehen (Baum-Gleichheit `git diff <remote> origin/main`
  = leer ZUERST verifizieren → kein Inhaltsverlust) → dann Fast-Forward-Push,
  PR mergt sauber. Alternativ Force-with-lease nach Nutzer-Freigabe.

- **Session 2026-07-25 „RED Fitness — Phase 2.1 Stabilisierung" (Branch
  `team-codec-ultra`, Draft-PR #489, Basis `origin/main`
  `69f587de1a6fc2b75c83effc813a6f725d901d74`):** Vor Phase 3 wurden die
  Daten-/Restore-/Cloud-/PWA-Grenzen vollständig gehärtet. **DB/Restore:**
  `CURRENT_DB_VERSION=2`, idempotente Migration, boot-leichter Fitness-Sanitizer,
  immutable Reads, genau eine aktive Ziel-ID, gemeinsames versioniertes
  Backup-Envelope samt Legacy-Parser/ID-Merge und optimistischer Payload-Revision
  für Datei-, AutoSnapshot- und Cloud-Restore. **Cloud:** konto-/tabgebundene
  SHA-256-Basis statt Geräteuhr, gemeinsame Upload-Queue, Web Lock mit
  localStorage-Lease-Fallback, PostgREST-CAS, Dirty-Replay/Backoff und
  Konfliktpause statt Last-Write-Wins. Kein Schreibtest gegen produktives
  Supabase; CAS-Antworten deterministisch gemockt. **Shell:** typisiertes
  Fitness-View-Manifest, zehn Lazy Views, Deep Links/Back/Forward/Titel,
  App-Modus-/Space-Normalisierung, Ctrl-K/Health-Einstieg, bestehende
  Ernährungs-/Gym-Ziele ohne Duplikat, 390-px-Navigation und zugänglicher
  Mehr-Dialog. Der Seiten-Fade entfernt `filter` nach der Animation vollständig,
  damit Fixed-Navigationen nicht in einem falschen Containing Block landen.
  **PWA:** React-SW `v51`, kontrolliertes Update über `SKIP_WAITING`,
  getrennte Root-/React-Namespaces und Build-Precache mit 38 Dateien
  (~2,14 MiB; alle Fitness-Views + Ernährung/Gym; Atlas/MapLibre draußen).
  **Verifiziert:** `tsc -b` grün; `oxlint` 0 Fehler; Vitest **262 Dateien /
  2709 Tests**; Produktionsbuild; Strukturvalidator; E2E **135 Tabs / 0
  JS-Exceptions**; Browser-QA Desktop/390 px, Plan→Ernährung, History,
  Fokus/Escape sowie warmer und frischer Offline-Deep-Link ohne Browserfehler.
  `react/` neu gebaut. Kein Merge/Deploy nach `main`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## BABAT RED GStack-lite

BABAT RED uses a lightweight, project-specific GStack adaptation for AI engineering workflow. The full upstream GStack runtime is not vendored here. Use `docs/GSTACK_WORKFLOW.md` plus `.claude/commands/` for project commands.

Command routing:
- Architecture / planning: `/architecture-review`
- UI / UX / premium design: `/design-review`
- Finance Space: `/finance-review`
- Learning / electrician Space: `/learning-review`
- Performance: `/performance-review`
- Security: `/security-review`
- Release readiness: `/release-review`
- Refactoring: `/refactor-review`
- Bugfix investigation: `/bugfix-review`
- Documentation sync: `/docs-review`

Default stance: review first, then implement only after the requested scope is clear. Never delete user data, never break the live Vanilla app, and never auto-deploy.

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

> Hinweis (Betreiber-Workflow): Die MUST-Regeln unten gelten NUR, wenn die GitNexus-MCP-Tools
> in der Session verfügbar sind. Ohne den MCP-Server: normale Sorgfalt + bestehende E2E/Validator-Kadenz.

This project is indexed by GitNexus as **BABAT-RED** (20468 symbols, 49061 relationships, 300 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> Index stale? Run `node .gitnexus/run.cjs analyze` from the project root — it auto-selects an available runner. No `.gitnexus/run.cjs` yet? `npx gitnexus analyze` (npm 11 crash → `npm i -g gitnexus`; #1939).

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows. For regression review, compare against the default branch: `detect_changes({scope: "compare", base_ref: "main"})`.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `query({search_query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `context({name: "symbolName"})`.
- For security review, `explain({target: "fileOrSymbol"})` lists taint findings (source→sink flows; needs `analyze --pdg`).

## Never Do

- NEVER edit a function, class, or method without first running `impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `rename` which understands the call graph.
- NEVER commit changes without running `detect_changes()` to check affected scope.

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/BABAT-RED/context` | Codebase overview, check index freshness |
| `gitnexus://repo/BABAT-RED/clusters` | All functional areas |
| `gitnexus://repo/BABAT-RED/processes` | All execution flows |
| `gitnexus://repo/BABAT-RED/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->

- **Session 2026-07-25 „Fitness 6–8 + Sub-Apps + Dauerlauf" (Branch `team-codec-ultra`):**
  (1) **RED Fitness Phasen 6–8** gebaut (Meal Prep mit Zyklustage-korrekter Zeilen-Wahl —
  Plan-Start Do=ZT1, Excel-Wochentag-Labels verschoben!; Fortschritt mit ChartFigur-a11y-Muster
  + beidseitig gekappten Fenstern; Training auf dem Gym-Kern mit Kalender-Wochentagen), je
  16/12-Agenten-Review, alle bestätigten Funde gefixt. `main` per FF auf 39a1a2b5d deployt
  (Nutzer-Ansage). React-SW v55→v62. TASKS-FITNESS.md = Phasenstand.
  (2) **7 Kimi-Sub-Apps** als isolierte iframe-Bereiche (`ExternFrame`, Builds in
  `app/public/extern/`, Quellen+Rebuild in `tools/extern-apps/`, bewusst NICHT im SW-Precache):
  📻 Radio (home) · 📑 Papers/502 (documents) · 💻 Code Studio (tools) · 🌊 Open Sea (universe,
  three.js lokal gevendort) · 🛰 Satelliten (universe, HashRouter-Fix) · 🗺 Literatur-Karte
  (documents, Fonts-@import-Fix) · 🕳 Gargantua 3D (universe, Klick-Start, komplett lokal).
  E2E `tools/e2e/test-extern.mjs`; Smoke jetzt **142 Tabs**. ⚠️ Kimi-Fallen siehe WOCHE.md.
  (3) **Dauerlauf eingerichtet** (Skill red-dauerlauf): `BACKLOG-500.md` (Wellen-Queue) +
  `WOCHE.md` (Übergabe), beide in der check-structure-Allowlist. Wellen 1–3 fertig
  (Extern-Feinschliff · Fitness-Dashboard-Widget · Memory-Suche „fitness"). ⚠️ Muster:
  Dashboard-/Memory-/Palette-Chunks nie FitnessState statisch importieren (Zod-Bloat) —
  rohe db-Reads; vitest 2772/2772.

- **Session 2026-07-26 „RED Gym: Rotation + Plan-Vorgaben (GYM-AUFTRAG G1–G10)" (Branch
  `claude/gym-module-analysis-795izi`, PR offen, KEIN Merge nach main):** Garmin-5-Tage-Plan des
  Nutzers (Ziel 68 kg) als datumsfreie Rotation ins Gym-Modul. (1) **Datenmodell:** `PlanUebung`
  (Sätze/wdhVon–wdhBis/pauseSek/zeitBasiert) + Normalisierung `planUebungen()/planUebungIds()`
  (Alt-Pläne mit nur `uebungIds` bleiben lesbar, Fallback 3×8–12/90 s); `GymLog.sessionId/planId`
  additiv; `redOs.gym` = `GymState` {logs, rotation, wochenZiel}; `gymInPlace` heilt logs ohne
  Nachbarfelder zu verwerfen. (2) **Katalog:** neu `ueberkopf_trizeps`+`brustgest_rudern`;
  `butterfly`/`beinstrecker` via AURA_ID_ALIASES (ch5/le3) statt Duplikat. (3) **5 Pläne**
  red-pull-a/-push-a/-legs/-pull-b/-push-b mit echten Vorgaben; Plank zeitbasiert. (4)
  **GymRotationService — DATUMSFREI:** Position rückt NUR beim Abschluss vor (Pause ⇒ dieselbe
  Einheit wartet, kein Nachholen); Reihe Pull A→Push A→Legs→Pull B→Push B→Legs; `ruhetagEmpfohlen`
  (3 Tage Folge, nur Hinweis), `wochenZiel` Default 5. (5) **Live-Training** liest die Vorgaben
  (dynamische Satz-Punkte, Ziel-Zeile, Wdh-Vorbelegung), zeigt **„Letztes Mal: 50 kg × 10, 10, 11"**
  (Session-Gruppe: sessionId, Alt-Logs via datum), loggt sessionId+planId je Satz und rückt beim
  Abschluss die Rotation vor (nur wenn die Einheit die anstehende ist; Exit-Knopf bricht nur ab).
  ⚠️ `naechstesTraining` VOR `update(rotationVor())` lesen — Store mutiert in place. (6)
  **GymProgressionService:** alle Sätze der letzten Session ≥ wdhBis → +2,5 kg, sonst gleiches
  Gewicht; Körpergewicht → +1 Wdh; als überschreibbare Vorbelegung. (7) **GymBridgeService**
  (kalender/services, Muster HealthBridge): Rotation als VIRTUELLE Kalender-Events (14 T,
  wochenZiel je 7-Tage-Block, max 3 in Folge, `gym_<datum>`) — keine echten Einträge. (8)
  **GymStatistik** (neuer interner Tab, Recharts+chartTheme): Einheiten/Woche (12 W, Einheit =
  sessionId bzw. Datum), Volumen je Muskelgruppe, Gewicht mit gleitendem 7-Tage-Mittel +
  Ziel-Referenz, Frequenz-Heatmap (MiniHeatmap + CalendarApp.css wiederverwendet). (9)
  **Dashboard:** Empfehlung aus `heutigesTraining()` statt `plans[einheiten % länge]` (sprang
  wöchentlich zurück), Wochenziel /5, Karte „Als Nächstes", Pause-/Ruhetag-Hinweise (informativ).
  (10) **Fixes:** Körpergewichts-Sätze zählen im Volumen mit `aktuellesKoerpergewicht(db)`
  (vorher 0), saetze=1-Kommentar im Schema, `gewichtPlateauHinweis` (2 Wochen flach + Aufbau-Ziel
  → „Kalorien erhöhen", nicht „mehr trainieren"); Garmin-Workout-Export bräuchte .FIT-Encoder →
  BACKLOG-500. Verifiziert: tsc/oxlint(src) 0, vitest 2802/2802 (+31), Build, Struktur, E2E-Smoke
  142 Tabs, gezielter Gym-Playwright 22/22 (Desktop+390px, 0 Exceptions); app/public/sw.js v65→v66,
  react/ neu gebaut. Auftrag liegt als docs/fitness/GYM-AUFTRAG.md im Repo.
