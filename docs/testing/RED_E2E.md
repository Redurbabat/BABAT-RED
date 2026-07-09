# RED E2E-Smoke — versionierte Qualitätssicherung

> Ergebnis des PDF-Reviews (QA): Statt einer CI-Pipeline, die in diesem Repo nicht läuft
> (GitHub Actions → startup_failure, siehe Chronik), ist die bewährte Playwright-
> Voll-Regression jetzt **im Repo versioniert** und lokal in <1 Minute ausführbar.

## Ausführen

```bash
cd app && npx vite build          # 1) frischer Build nach react/
node tools/e2e/smoke.mjs          # 2) Smoke gegen den Build
```

Voraussetzungen: `app/node_modules` installiert (`cd app && npm install`) und ein
Chromium (Playwright-Chromium unter `/opt/pw-browsers/`, System-Chrome, oder
`CHROME_PATH=/pfad/zu/chrome`). Der Smoke startet seinen eigenen Static-Server
(Port 8917) — kein weiteres Werkzeug nötig.

## Was geprüft wird

1. **Alle Kern-Tabs rendern** (24 Routen) ohne leeres `#root`.
2. **Schnellerfassung**: Aufgabe per Enter → landet in `db.todos`.
3. **Inventar-CRUD**: Eintrag anlegen → landet in `redOs.inventar`.
4. **Notiz-Versionierung**: Inhalt ändern → alte Fassung in `redOs.notizVersionen`.
5. **Null JS-Exceptions** über den gesamten Lauf.

Exit-Code 0 = grün · 1 = Prüfungen fehlgeschlagen · 2 = Umgebung fehlt (Build/Browser).

## Erweitern

- **Neuer Tab?** Route in `TABS` in `tools/e2e/smoke.mjs` ergänzen (eine Zeile).
- **Neuer Kern-Flow?** Eigenen Block nach dem Muster der Flows 2–4 anfügen
  (seed via `localStorage`, UI bedienen, Ergebnis in `localStorage` prüfen).
- Regel: Der Smoke bleibt unter 1 Minute — tiefe Feature-Tests gehören in eigene
  Skripte, nicht hierher.
