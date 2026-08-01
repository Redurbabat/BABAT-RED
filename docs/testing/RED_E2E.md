# RED E2E-Smoke — versionierte Qualitätssicherung

Die Playwright-Regression ist im Repository versioniert. Der Redesign-Check
läuft zusätzlich bei jedem Pull Request in GitHub Actions.

## Ausführen

```bash
cd app && npx vite build          # 1) frischer Build nach react/
node tools/e2e/smoke.mjs          # 2) Smoke gegen den Build
node tools/e2e/redesign-quality.mjs # 3) Hell/Dunkel, Desktop/Mobile/Querformat
```

Voraussetzungen: `app/node_modules` installiert (`cd app && npm install`) und ein
Chromium (Playwright-Chromium unter `/opt/pw-browsers/`, System-Chrome, oder
`CHROME_PATH=/pfad/zu/chrome`). Der Smoke startet seinen eigenen Static-Server
(Port 8917) — kein weiteres Werkzeug nötig.

## Was geprüft wird

1. **Alle registrierten Kern-Tabs rendern** ohne leeres `#root`.
2. **Schnellerfassung**: Aufgabe per Enter → landet in `db.todos`.
3. **Inventar-CRUD**: Eintrag anlegen → landet in `redOs.inventar`.
4. **Notiz-Versionierung**: Inhalt ändern → alte Fassung in `redOs.notizVersionen`.
5. **Null JS-Exceptions** über den gesamten Lauf.

Das Redesign-Gate prüft ausserdem alle 12 Bereichs-Startseiten als isolierte
Apps in Hell und Dunkel auf 1440 px, 320 px und kleinem Querformat. Es stoppt
bei unsichtbarem Text, sehr schwachem Kontrast, horizontalem Seiten-Overflow,
unbenannten Bedienelementen oder zu kleinen mobilen Touch-Zielen. AA-nahe
Kontrastwerte, Text-Clipping und Sprünge in der Überschriftenfolge werden als
gezielte Warnungen ausgegeben.

Exit-Code 0 = grün · 1 = Prüfungen fehlgeschlagen · 2 = Umgebung fehlt (Build/Browser).

## Erweitern

- **Neuer Tab?** Route in `TABS` in `tools/e2e/smoke.mjs` ergänzen (eine Zeile).
- **Neuer Kern-Flow?** Eigenen Block nach dem Muster der Flows 2–4 anfügen
  (seed via `localStorage`, UI bedienen, Ergebnis in `localStorage` prüfen).
- Regel: Der Smoke bleibt unter 1 Minute — tiefe Feature-Tests gehören in eigene
  Skripte, nicht hierher.
