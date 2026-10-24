# BABAT RED – Premium-Oberflächen: Finanzen, Projekte und Dokumente

Stand: 24. Oktober 2026 · Fortsetzung der Redion-/Apple-inspirierten Web- und iPhone-Designwelle.

## Gemeinsames Prinzip

Eine **gemeinsame React-Codebasis** mit eigenständiger iPhone- und Desktop-Anordnung. Die visuelle Hierarchie nutzt die bestehende `RedPage appearance="premium"`, `--red-brand`, `--red-bg-*` und `--red-text-*`. Diese Werte folgen den persönlichen Farbeingaben (global oder pro Bereich). Semantische Warn-/Erfolgsmeldungen bleiben unverändert; keine Oberfläche erzwingt ausschließlich Rot.

Bestehende Daten, Berechnungen, Routen, Speicher- und Cloud-Dienste wurden nicht ersetzt. Der zuvor entfernte mittige Plus-Button bleibt entfernt; Erfassung ist weiterhin über **Mehr → Erfassen** sowie in den jeweiligen Modulen erreichbar.

## Finanzen

- **Normale Standardansicht:** Übersicht über aktuelle Monatsbilanz und alle erfassten Einnahmen/Ausgaben (Zeiträume bewusst verschieden beschriftet), Karten für Konten, Budget, Invest AI und Trading Journal.
- **Schnellausgabe** bleibt mit derselben Buchungslogik und den bisherigen Kategorien/Beträgen verfügbar. Die gewählte Betragsmarkierung nutzt nun den persönlichen Akzent statt eines fest eingetragenen Neongrüns.
- **Monatsdiagramm** ist über eine aufklappbare Sektion verfügbar.
- **Raumansicht** öffnet die bisherige räumliche `WowOverview` und kann jederzeit zurück zur kompakten Übersicht wechseln.

## Projekte

- **Normale Standardansicht:** aktive und erledigte Ziele sowie die nächsten bis zu vier Termine; direkt navigierbare Bereiche Ziele, Board, Kalender, Baustelle, Fokus, Business.
- Die zuletzt relevanten Ziele und kommenden Termine sind weiter aus `db.ziele` und `db.kalender` abgeleitet. Keine neuen Kopien oder Tabellen.
- **Raumansicht:** bisherige räumliche `WowOverview` bleibt erreichbar und per Rückknopf verlassen.

## Dokumente

- `DocumentsOverview` aktiviert die gemeinsame Premium-Seite, mit konsistenten Oberflächen für Bibliothek, PDF-Werkzeuge, letzte Dateien, Speicher-Informationen und Datenschutz-Links.
- Binärdateien, Metadaten, IndexedDB-Migration, Tagging, Vorschau und Import bleiben unverändert; die Styles beeinflussen nur die Darstellung.

## Dateien

- `app/src/apps/finance/overview/FinanceOsOverview.tsx` – Fokusübersicht mit Rückweg zur Raumansicht.
- `app/src/apps/finance/finanzen/components/SchnellAusgabe.tsx` – nur Akzentmarkierung.
- `app/src/app/RedOsSpaceDashboards.tsx` – Projekte mit Fokus- und Raumansicht.
- `app/src/app/shell/red-domain-views.css` – gemeinsame responsive Premium-Widgets.
- `app/src/apps/documents/dokumente/components/DocumentsOverview.tsx` – Premium-Seitenkopf.
- `app/src/apps/documents/dokumente/components/DokumenteView.css` – einheitliche Oberflächen.
- `tools/e2e/redion-premium-workspaces.mjs` – Browser-Smoke für alle drei Bereiche bei 320, 390 und 1440 px in Dark/Light Mode.

## Abnahme vor Merge

```sh
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/redion-premium-workspaces.mjs
node tools/e2e/redion-domain-surfaces.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Für echte iPhones zusätzlich mobile Safari und WebView prüfen: Safe Area, Gesten, Eingabefelder, kleine Bildschirme, VoiceOver, freie Akzentfarben und schnelle Rücknavigation. Website: Desktop-Keyboard, 2-Spalten-Layouts, Druck/Light Mode.

**Status:** Quellcode, CSS und Prüfskript sind auf einem Feature-Branch committed. In dieser Sitzung ist weder ein erfolgreicher vollständiger Build noch eine iOS-Geräteabnahme nachgewiesen. PR erst nach Verifikation zusammenführen.
