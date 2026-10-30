# BABAT RED — Architektur

> Zuständigkeiten nach der Strukturkonsolidierung 2026-10-30:
> [STRUKTUR.md](STRUKTUR.md). Die folgenden Versions-/Bestandszahlen sind der
> historische Architekturstand vom August; aktuelle Versionen stehen in `app/package.json`.

> **2031-Plattformstand (2026-08-09):** Der additive RED Kernel unter
> `app/src/kernel/` führt Dexie/IndexedDB, Repositories, typisierte Events, Suche,
> Personal Graph, Permission-/AI-Gateway, Backup V2, Sync-Outbox und zentrale
> Plattformdienste ein. `meinOrganizer_v4` bleibt bis zum vollständig geprüften
> Umschalt-Gate erhalten und autoritativ. Details: `RED_KERNEL.md` und
> `DATA_PLATFORM.md`.

Diese Datei beschreibt, **wie BABAT RED heute wirklich gebaut ist** und **welche
Regeln beim Weiterentwickeln gelten**.

> **Stand: 2026-08-09.** Der Inhalt wurde aus dem Code erhoben, nicht aus älterer
> Dokumentation übernommen. Die frühere Fassung beschrieb die Vanilla-JS-App, die
> es seit `d268e6867` nicht mehr gibt — sie steht jetzt unten unter „Historie“.

> Faustregel: **Eine Änderung bleibt innerhalb einer klaren Modul- oder Domänengrenze.**
> Komponenten, Services, Schemas und Tests dürfen getrennte Dateien haben.

---

## 1. Was BABAT RED ist

Ein deutschsprachiger persönlicher Allround-Organizer („persönliches
Betriebssystem“): Kalender, Schule und Lernen, Wissen, Projekte und Baustelle,
Finanzen, Gesundheit und Fitness, Dokumente, KI-Werkzeuge.

Zwei Eigenschaften prägen jede technische Entscheidung:

- **Lokal-first.** Alle Nutzerdaten liegen im Browser des Geräts. Der Server
  liefert nur die Anwendung aus. Ein Cloud-Abgleich ist optional und
  standardmässig aus.
- **Eine einzige App.** Es gibt genau eine Anwendung: die React-App unter
  `/react/`. Die frühere Classic-/Vanilla-App wurde entfernt.

---

## 2. Technologie (geprüft am `app/package.json`)

| Baustein | Version | Zweck |
|---|---|---|
| React | 19.2 | Oberfläche |
| TypeScript | 7.0 | Typsicherheit; `tsc -b` läuft vor jedem Build |
| Vite | 8.2 | Build und Entwicklungsserver |
| Vitest | 4.1 | Unit-Tests (2917 Tests, 295 Dateien) |
| oxlint | 1.76 | Lint |
| Recharts | 3.10 | Diagramme — ausschliesslich über `chartTheme.ts` |
| maplibre-gl | 6.1 | Karten (Atlas) |
| three | 0.185 | 3D-Welten |
| motion | 12.43 | Bewegung |
| lucide-react | 1.28 | Symbole |
| zod | 4.4 | Schema-Prüfung |
| ts-fsrs | 5.4 | Wiederholungsalgorithmus fürs Lernen |

Build-Konfiguration (`app/vite.config.ts`):

- `base: '/react/'` — die App liegt unter diesem Pfad.
- `outDir: '../react'`, `emptyOutDir: true` — der Build landet im Repo-Ordner
  `react/`, der **nicht** eingecheckt wird (`.gitignore`).
- `manualChunks` trennt schwere Bibliotheken in eigene Bundles.
- Ein eigenes Plugin erzeugt das Offline-Manifest für den Service-Worker.

---

## 3. Verzeichnisstruktur

```
app/                        Quellcode der React-App
 ├─ index.html              Shell; enthält die Textfassung für Leser ohne JavaScript
 ├─ vite.config.ts          Build, Chunks, Offline-Manifest
 ├─ public/
 │   ├─ sw.js               Service-Worker der App (Scope /react/)
 │   ├─ manifest.json       PWA-Manifest
 │   ├─ extern/<slug>/      sieben eingebettete Unter-Apps (fertige Builds)
 │   └─ lernbilder/         Bildmaterial fürs Vokabellernen
 └─ src/
     ├─ main.tsx            Startpunkt
     ├─ app/                Shell, Router, Dashboard-Rahmen, globale Kürzel
     ├─ apps/<domäne>/<modul>/   ALLE Fachmodule (11 Quell-Domänen, 218 Module)
     ├─ kernel/             Datenplattform, Events, Suche, Registry V3 und Plattformdienste
     ├─ components/         gemeinsame Bausteine (wow, red-os, standard)
     ├─ shared/ui/          Baukasten: Button, Card, Modal, EmptyState, StatusMessage
     ├─ database/           Datenmodell, Store, Migrationen, Demo-Modus
     ├─ registry/           Navigations- und Modul-Registry, Space-Registry
     ├─ settings/           Look, Adaptivität, Auto-Backup, Service-Worker-Update
     ├─ hooks/              useDB und weitere Hooks
     └─ utils/              Datum, Formate, Portabilität

react/                      Build-Ergebnis (nicht eingecheckt)
dist/                       Auslieferungspaket für Cloudflare Pages
sw.js                       Grabstein-Worker: meldet den alten Scope-/-Worker ab
_headers / _redirects       Cloudflare-Regeln
robots.txt sitemap.xml
ai.txt llms.txt             Dateien für Crawler und KI-Dienste (echte Dateien!)
tools/                      Build-, Prüf- und E2E-Skripte
docs/                       Dokumentation
```

**Verbindlich:** Neue Fachmodule liegen **ausschliesslich** unter
`app/src/apps/<domäne>/<modul>/`. Kein neuer Top-Level-Ordner, und ausdrücklich
kein Ordner `features` unter `app/src/`. Der Struktur-Validator setzt das durch.

---

## 4. Die elf Produkt-Apps und die Quell-Domänen

Die Produktoberfläche zeigt elf Apps: Home, Zeit, Wissen, Körper, Finanzen,
Projekte, Dateien, Universe, KI, Werkzeuge und System. Die folgende Tabelle
beschreibt die historische/physische Quellstruktur; Learning und Brain werden
im Produkt zu Wissen konsolidiert, Zeit verwendet unter anderem Kalender- und
Task-Renderer aus Projects.

| Domäne | Bezeichnung | Inhalt |
|---|---|---|
| `home` | Dein Start | Dashboard, Rückblick, Kompass, Countdowns, Unterhaltung |
| `calendar` | Zeit & Fokus | Termine, Wochen-/Monatsansicht, Agenda |
| `learning` | Lernen & Wissen | Schule, Noten, Karteikarten, Sprachen, Elektrotechnik |
| `brain` | Zweites Gehirn | Notizen, Wissens-Graph, Gedächtnis |
| `projects` | Alltag & Vorhaben | Vorhaben, Haushalt, Routinen, Arbeitszeit, Baustelle |
| `finance` | Geld & Investment | Budget, Sparziele, Investitionen, Trading-Journal |
| `health` | Körper & Wohl | Fitness, Gym, Ernährung, Werte, Recovery |
| `documents` | Dateien & Datenschutz | Dateiablage, PDF-Werkzeuge, Datenschutz |
| `universe` | Erkundbare Welten | 3D-Welten, Atlas, Wissensplaneten |
| `ai` | Agenten & Reasoning | KI-Rat, Automatisierung, Werkzeuge |
| `tools` | Werkzeug & Technik | Rechner, Text-/Code-Werkzeuge, Helfer |
| `settings` | System & Look | Darstellung, Datenschutz, Sicherung, Leistung |

Die Zuordnung Modul → Domäne steht in `docs/architecture/APP_MAP.md`.

---

## 5. Datenfluss

```
2031 UI → Domain Hook → Repository → Dexie/IndexedDB → gezielte Live Query

Legacy UI → useDB() → dbStore → localStorage ("meinOrganizer_v4")
```

Der erste Pfad ist die Ziel- und Plattformarchitektur. Der zweite Pfad bleibt
für noch nicht vollständig umgeschaltete CRUD-Bereiche erhalten. Die Autorität
wird pro Datengruppe über `DataCutoverRegistry` erst nach Backup, Mengen-,
Werte-, Idempotenz-, Rollback-, Multi-Tab- und Drei-Starts-Nachweis aktiviert.

- **`app/src/database/schema.ts`** definiert das gesamte Datenmodell (`DB`) und
  `createDefaultDB()`. `CURRENT_DB_VERSION = 2`.
- **`app/src/database/store.ts`** hält den Zustand. `useDB()` liefert
  `[db, update]`; Mutatoren sind Fabriken der Form `(db) => void`.
- **Der Store mutiert in place.** Deshalb dürfen DB-Arrays **nie** als
  `useMemo`-Abhängigkeit dienen — der Wert ändert sich, die Referenz nicht.
- **`ros(db)`** (`redOsState.ts`) liefert den `redOs`-Teilbaum selbstheilend zum
  **Schreiben**; `leseRedOs(db)` liefert eine Kopie zum **Lesen**.
- **Ein Speichervorgang schreibt die gesamte Datenbank.** Das ist bekannt und
  im Master-Audit (Phase 2) als Umbauthema erfasst.

**Mehr-Tab-Sicherheit** — bewusst gebaut und nicht anzutasten:
`BroadcastChannel` meldet Änderungen an andere Tabs; vor dem Schreiben wird die
erwartete Fassung verglichen (Vergleichen-und-Setzen); nach einer
Wiederherstellung sperrt `meldeExternenRestore()` veraltete Schreibzugriffe.

**Weitere Speicher:** IndexedDB wird bereits genutzt für Auto-Backup,
Dokumentinhalte, Medien und Fitness-Fotos. Der Demo-Modus (`?demo=1`) schreibt
in einen **eigenen** Schlüssel und lässt echte Daten unberührt.

---

## 6. Navigation und Registries

Registry V3 unter `app/src/kernel/registry/` ist die Produktquelle für elf Apps,
Sections, Routen, Launcher, Suche, Module Manager und Privacy-Metadaten. Die
historische Registry bleibt während des Cutovers Renderer-Inventar.

Ein neues Modul wird an sechs Stellen verdrahtet:

Für ein bestehendes Legacy-Modul gilt weiterhin die kompatible Verdrahtung:

1. `app/src/app/redOsSpaces.ts` → `TabId`-Union
2. ebd. → `LEGACY_TAB_TO_SPACE`
3. `app/src/registry/moduleRegistry.tsx` → lazy import + Render-Thunk
4. `app/src/registry/navigationRegistry.ts` → Eintrag in der Domäne
5. `app/src/app/redOsRouter.ts` → `VALID_TABS`
6. `tools/e2e/smoke.mjs` → Route im Smoke-Test

Die Adressen laufen über den Hash (`#/kalender`). Tab-Kennungen sind **stabil**:
Sie stehen in Lesezeichen und dürfen nicht umbenannt werden.

---

## 7. Design-Prinzipien

Diese Prinzipien haben den Technologiewechsel überdauert:

1. **Eine Änderung bleibt innerhalb einer klaren Grenze.** UI, Service, Schema und Test dürfen getrennt sein.
2. **Pro Datengruppe existiert genau eine Autorität.** Migration ist kein dauerhafter Dual-Write-Vertrag.
3. **UI enthält keine Geschäftslogik.** Rechnen, Validieren und Speichern
   gehören in Services — die sind ohne Browser testbar.
4. **Services kennen kein DOM.**
5. **Bausteine sind wiederverwendbar.** `shared/ui` ist der Baukasten; Design
   einmal ändern wirkt überall.
6. **Lose Kopplung.** Eine Domäne greift nicht direkt in fremde Daten, sondern
   über deren Service.
7. **Chunk-Disziplin.** Schwere Dienste nie statisch in Start-, Dashboard- oder
   Palette-Chunks — stattdessen rohe DB-Zugriffe oder `import()`.

Für die Oberfläche gilt zusätzlich `docs/design/RED_VISUAL_STANDARD.md`.

---

## 8. Prüfen und Bauen

**Immer aus dem richtigen Arbeitsverzeichnis** — sonst kommen Phantom-Fehler:

```bash
cd app
npx tsc -b            # Typen
npx oxlint src        # Lint (0 Fehler ist der Maßstab)
npm run test:unit     # Vitest
npm run build         # tsc -b && vite build → ../react

cd ..
npm run test:e2e              # Smoke über alle Tabs
node tools/validators/check-structure.mjs
npm run test:static-files     # robots/sitemap/ai/llms als echte Dateien
npm run test:bundle-budgets
npm run test:lazy-boundaries
```

**Service-Worker bumpen** bei jeder Änderung an ausgelieferten Dateien:
`app/public/sw.js` → `CACHE_VERSION`. Sonst sehen Nutzer die alte Fassung.

---

## 9. Auslieferung

Cloudflare Pages baut aus `main` mit `npm run build:cloudflare`
(`tools/build-cloudflare.mjs`). Das Ergebnis liegt in `dist/`:

- `react/` — die App
- `index.html` — Auffangseite mit Beschreibung, leitet auf `/react/`
- `_headers` — Sicherheits-Header und Content-Types
- `_redirects` — `/` → `/react/`, `/demo` → `/react/?demo=1`
- `robots.txt`, `sitemap.xml`, `ai.txt`, `llms.txt` — **echte Dateien**; fehlen
  sie, liefert Pages HTML unter diesen Adressen aus, woran Crawler abbrechen
- `sw.js` — Grabstein-Worker

Ausführliche Beschreibung folgt in einer eigenen Deploy-Doku (Master-Audit Nr. 9;
Datei noch nicht angelegt).

---

## 10. Entscheidungsprotokoll

```
2026-06-28  Bereichsbasierte Navigation statt einer langen Funktionsliste.
            Grund: Übersicht, "fühlt sich an wie mehrere Apps".

2026-06-28  Logik in Services, UI in Pages, Bausteine gemeinsam.
            Grund: "Eine Änderung = eine Datei", Testbarkeit ohne Browser.

2026-07-xx  Wechsel auf React + TypeScript + Vite.
            Grund: Der Vanilla-Monolith war bei dieser Modulzahl nicht mehr
            wartbar; Typsicherheit verhindert eine ganze Fehlerklasse.
            Damit sind die drei Anti-Ziele aus dem Abschnitt "Historie"
            bewusst aufgehoben.

2026-07-xx  Classic-/Vanilla-App entfernt (d268e6867). Root-sw.js bleibt als
            Grabstein, bis Bestandsnutzer den alten Worker abgemeldet haben.

2026-08-01  Auslieferung ausschliesslich über Cloudflare Pages.
            Grund: Vercel-Deploys schlugen fehl; Pages liefert denselben
            Commit zuverlässig aus.

2026-08-04  Diese Datei aus dem Code neu erhoben (Master-Audit Nr. 1).
            Grund: Sie beschrieb noch die Vanilla-Architektur und hätte
            Agenten zu falschen Entscheidungen verleitet.
```

---

## 11. Offene Punkte

Diese sind **nicht** Fehler, sondern bewusste To-dos. Ausführlich mit Vorgehen,
Tabus und Abnahme beschrieben in `docs/audit/BABAT-RED-MASTER-AUDIT.md`:

- Ein Speichervorgang schreibt die gesamte Datenbank (Master-Audit Phase 2).
- Grosse Datenblöcke liegen im Code statt als Asset (Nr. 20, 72).
- Einzelne Komponenten sind über 2000 Zeilen lang (Nr. 55).
- Der Web-Vitals-Prüfschritt ist wacklig und wird deshalb mal rot, mal grün
  (Nr. 98).

---

## Historie (bis Juli 2026) — gilt nicht mehr

> Der folgende Abschnitt beschreibt den **früheren** Aufbau. Er steht hier nur,
> damit alte Commits und Kommentare verständlich bleiben. **Nichts davon ist
> noch gültig.**

BABAT RED war ursprünglich eine Vanilla-JavaScript-App ohne Build-Schritt:
`index.html` lud alle Skripte per `<script>`-Tag, der Code lag in `js/` mit den
Unterordnern `pages/`, `services/` und `components/`; `db.js` hielt den Zustand,
`workspace.js` die Navigation über fünf Bereiche (Privat, Schule, Arbeit,
Lernen, Finanzen). Als ausdrückliche Anti-Ziele galten damals: kein Framework,
kein Build-Tool, kein TypeScript — mit der Begründung, das Projekt solle ohne
Werkzeugkette lauffähig bleiben.

Diese Entscheidungen wurden mit dem Wechsel auf React/TypeScript/Vite bewusst
revidiert (siehe Entscheidungsprotokoll). Die Vanilla-Dateien wurden in
`d268e6867` entfernt.

---

*Diese Datei mitpflegen: bei wichtigen Entscheidungen einen Eintrag ins
Protokoll, bei erledigten Punkten den offenen Punkt streichen. Bei Widersprüchen
zwischen Dokumentation und Code gilt der Code.*
