# RED E2E-Smoke — versionierte Qualitätssicherung

> Ergebnis des PDF-Reviews (QA): Statt einer CI-Pipeline, die in diesem Repo nicht läuft
> (GitHub Actions → startup_failure, siehe Chronik), ist die bewährte Playwright-
> Voll-Regression jetzt **im Repo versioniert** und lokal in <1 Minute ausführbar.

## Ausführen

```bash
cd app && npx vite build          # 1) frischer Build nach react/
node tools/e2e/smoke.mjs          # 2) Smoke gegen den Build
# strenger: RED_STRICT=1 node tools/e2e/smoke.mjs  (console.error zählt als Fehler)
```

Voraussetzungen: `app/node_modules` installiert (`cd app && npm install`) und ein
Chromium (Playwright-Chromium unter `/opt/pw-browsers/`, System-Chrome, oder
`CHROME_PATH=/pfad/zu/chrome`). Der Smoke startet seinen eigenen Static-Server
(Port 8917) — kein weiteres Werkzeug nötig.

## Was geprüft wird (`smoke.mjs`)

1. **Alle Kern-Tabs rendern** (36 Routen, inkl. Welten metro/realm/singularity/
   wissensgraph) ohne leeres `#root`.
2. **Schnellerfassung**: Aufgabe per Enter → landet in `db.todos`.
3. **Inventar-CRUD**: Eintrag anlegen → landet in `redOs.inventar`.
4. **Notiz-Versionierung**: Inhalt ändern → alte Fassung in `redOs.notizVersionen`.
5. **Finanz-Buchung**: gespeichert + Kategorie gelernt.
6. **Null JS-Exceptions** über den gesamten Lauf.

## Zweite Suite: `team-quality.mjs` (TEAM QUALITY)

Gezielte Feature-Tests je Welle (TQ-W… + TQ-N-W…), ~80 Checks. Läuft gleich:

```bash
cd app && npx vite build
node tools/e2e/team-quality.mjs   # eigener Static-Server auf Port 8919
```

Prüft u. a.: Markdown-Renderer (Listen/Tabellen/Callouts/Highlight), Notiz-Editor
(Autocomplete/Merge/Suchen&Ersetzen/Daily-Sprung), Universum-Graph (Zoom/Suche/
CSV/Zufall), Metro/Realm (Tooltip/Tastatur/Uhrzeit), A11y (Skip-Link/Focus-Trap/
Canvas-Labels/aria-live), Performance (Debounce/Preload), Papierkorb-Restore,
Fokus-Modus, Offline-Banner, Mobile-390px-Durchlauf.

Exit-Code 0 = grün · 1 = Prüfungen fehlgeschlagen · 2 = Umgebung fehlt (Build/Browser).

## Erweitern

- **Neuer Tab?** Route in `TABS` in `tools/e2e/smoke.mjs` ergänzen (eine Zeile).
- **Neues Feature (TEAM QUALITY)?** Eigenen Wellen-Block in `team-quality.mjs`
  anfügen — WICHTIG: als **eigenständigen Block mit eigenem Seed**, nicht mitten
  in einen fremden Block (sonst kollidieren Fixtures/Reihenfolge — in dieser
  Session mehrfach passiert und gefixt).
- **Zeitabhängige Checks** (CSS-Transitions, Boot-Screen): erst den Boot-Screen
  abwarten (>1900 ms) und Transitions großzügig einplanen — sonst Flake.
- Regel: Der Smoke bleibt unter 1 Minute — tiefe Feature-Tests in `team-quality.mjs`.
