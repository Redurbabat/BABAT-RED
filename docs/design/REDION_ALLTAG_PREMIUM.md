# BABAT RED × Redion – Alltag als fokussierte Premium-Ansicht

**Stand:** 25. Oktober 2026. Ergänzung nach dem gemergten PR #544.

## Umfang

Die bestehende Alltags-Übersicht erhält standardmäßig eine ruhige Premium-
Arbeitsansicht. Die bisherige räumliche `WowOverview` bleibt über
**Raumansicht** samt Rückknopf erreichbar.

**Überblick:**
- Offene Einkaufsartikel und Erinnerungen aus der vorhandenen lokalen DB.
- Lokale Kontaktanzahl.
- Sieben bisherige Modultabs: Einkaufsliste, Erinnerungen, Kontakte,
  Rezepte, Bücher, Auto und Notfall.
- Bis zu vier offene Artikel, bis zu vier nach Fälligkeitszeit sortierte
  Erinnerungen; vollständige Listen liegen weiterhin in ihren Modulen.
- Bestehende Daten werden nur **gelesen**. Keine Duplikate, automatischen
  Eintragsänderungen oder Migrationen.

**Design:** Bereits eingeführte `RedPage appearance="premium"`-,
`red-domain-shortcuts`- und `red-domain-recent-list`-Komponenten.
Akzentfarbe über `--red-brand`, Dark/Light/System, Safe-Area für das
schwebende iPhone-Dock. Der früher entfernte mittige `+`-Button bleibt weg.

## Geänderte/neu angelegte Dateien

- `app/src/app/RedOsSpaceDashboards.tsx`: neue Alltagsansicht, bestehende
  räumliche Übersicht unter dem Schalter erhalten.
- `app/src/app/shell/alltagDashboardModel.ts`: schreibgeschützte,
  typisierte Datenselektion.
- `app/src/app/shell/alltagDashboardModel.test.ts`: Zählung, Sortierung,
  Deckelung und Unveränderlichkeit der Daten.
- `app/src/app/shell/red-alltag-premium.css`: responsives und
  kontrastbewusstes Layout.
- `tools/e2e/redion-alltag.mjs`: Browser-Smoke bei 320/390/1440px,
  Dark/Light, sieben Funktionen und Wechsel zur Raumansicht.
- `docs/engineering/CI_RUNNER_PRESTEP_TRIAGE.md`: getrennte,
  evidenzbasierte CI-Diagnose ohne voreilige Aussagen zur Ursache.

## Abnahme

```bash
cd app && npm ci
npx tsc -b
npm run test:unit -- src/app/shell/alltagDashboardModel.test.ts
npm run lint
npm run build
cd ..
node tools/e2e/redion-alltag.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Browser-/iPhone-Abnahme:
- Keine horizontalen Überläufe bei 320, 390 und 1440px.
- Kein zusätzliches `+` in der Mitte des Docks.
- Dunkles/helles Design, eigene Akzentfarbe, Tastatur-Fokus und VoiceOver.
- Normale und räumliche Ansicht können wiederholt gewechselt werden.
- Der tatsächliche Datenstand (Einkäufe und Erinnerungen) bleibt unverändert,
  auch nach Navigation und Reload.

**Status:** Code und Tests committed. Die Testdateien sind noch **kein**
Nachweis für erfolgreiche Ausführung. Der GitHub-CI-Runner meldet
vorbereitungsnahe Fehler ohne auswertbare Schrittlogs. Vor Merge verifizieren.
