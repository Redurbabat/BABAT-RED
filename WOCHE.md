# Dauerlauf — Stand

Zuletzt: 2026-07-26 ~19:00 UTC | Branch: `team-codec-ultra` | sw: app/public/sw.js **v75** — Kern-Kalender-Wellen 11+12 fertig; auf dem Branch (nicht main): G1/G2 + 11/12, main bis 5f0ab1310

## Fertig in diesem Lauf (Session 2026-07-26, „Weiter arbeiten ohne Pause")
- Welle 11 (Kern-Kalender: expandEvents parst Datumsstrings LOKAL statt UTC — der langlebige
  Review-Befund; + expandEvents.tz.test.ts, 4 Tests unter TZ America/New_York) — commit 730d2f1a3
- Welle 12 (Kategorie-Filter: {aktiv, bekannt}-Format via kategorieFilter.ts, neue Kategorien
  automatisch sichtbar, Legacy-Array bleibt als Teilfilter erhalten; 5 Tests) — commit 03ed9c52f
- Alle verifiziert: tsc/oxlint 0, vitest **2792/2792**, Build, E2E 142 Tabs/0 Exceptions,
  Struktur grün; Welle 12 zusätzlich Playwright-Verhaltenstest (Auto-Sichtbarkeit + Legacy, 5/5).

## Davor in derselben Session (Kontext)
- Gym-Wellen G1/G2 (Bestwert-Körpergewichts-Fix, driftfreie Timer + Erfolgssignal,
  Session-Banner, Verlaufs-Filter/Chart, GymService-Tests) — commits 2dc90ab98 + ec8b38eee.
- Davor: Backlog v1 komplett (Wellen 1–10), 7 Kimi-Sub-Apps, Repo-Aufräumen + neue CLAUDE.md.

## Als Nächstes
Ideen-Puffer: Papers/Litmap ↔ RED Brain (Paper als Notiz); Gym Session-Persistenz über Reload,
Sätze/Wdh-Vorgaben je Plan, Zirkel in die DB; ggf. neues Backlog aus docs/roadmap (Lauf 0).

## Wo ich genau stand
Wellen 11+12 komplett committet, Doku nachgezogen, Branch gepusht. Keine halbe Welle offen.

## Blockiert / für Redur
- Auf dem Branch, wartet auf „main puschen": Gym G1/G2 + Kalender-Wellen 11/12 (SW-Zielstand v75).
- Nach Deploy: hart neu laden (SW-Update v75).

## Gelernt (Fallen für die nächste Session)
- vitest/tsc IMMER aus `app/` (cwd-Drift → TS5083/„no tests“).
- TZ-Tests: `process.env.TZ` VOR dem ersten Date-Aufruf setzen, in app-Tests über
  `(globalThis as unknown as { process: ... }).process.env.TZ` (tsconfig kennt kein `process`).
- Persistierte Teilfilter brauchen eine „bekannt"-Liste, sonst blenden sie später
  angelegte Einträge still aus — und Legacy-Formate beim Migrieren nicht aufheben.
- Kimi-Zips: Mirror-Lockfiles löschen + `--legacy-peer-deps`; BrowserRouter→HashRouter;
  blockierende Google-Fonts-`@import`s entfernen.
- Dashboard-/Memory-Chunks: NIE FitnessState/MealPrepService statisch importieren.
- JSX/Test-Strings: „…"-Konstrukte mit geradem `"` brechen den String — typografisches `“` nutzen.
