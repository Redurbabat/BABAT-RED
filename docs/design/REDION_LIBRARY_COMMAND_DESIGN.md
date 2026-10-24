# BABAT RED × Redion – App-Bibliothek und Befehlspalette

Stand: 24. Oktober 2026 · separate Erweiterung der iPhone-/Web-Designwelle.

## Ziel

Die Bibliothek **Mehr** und die globale Suche sollen visuell zum schwebenden
Redion-Dock und zu den frei wählbaren Akzentfarben passen. Zwei gleichwertige
Oberflächen für denselben Funktionsumfang:

- **iPhone:** schwebendes Dock → „Mehr“ → Bottom Sheet mit App-Schnellzugriff,
  bestehenden Kategorien, Favoriten, Modul-Suche und Systemaktionen. „Alle suchen“
  öffnet die bestehende Befehlspalette als Fullscreen-Oberfläche.
- **Website:** dieselbe Bibliothek als zentriertes, hochwertiges Dialogfenster.
  Strg/⌘ K öffnet weiterhin die Befehlspalette; Ergebnisse nutzen dieselbe
  Graphit-/Glas- und Akzent-Sprache.

Alle fünf Schnellzugriffe sind aus **`QUIET_AREAS`** abgeleitet: vier
lebensbereichsspezifische App-Wege und die globale Suche. Die vollständige
Bibliothek wird **nicht** durch fünf Funktionen ersetzt.

## Geänderte Dateien

- `app/src/app/shell/RedAppBibliothek.tsx` – Schnellzugriffe plus zugängliche
  Statusmeldung für Modul-Treffer.
- `app/src/app/shell/red-app-bibliothek.css` – tokenbasierte Oberflächen für
  Light/Dark, Touch-Ziele und responsives Raster.
- `app/src/app/RedOsCommandPalette.tsx` – ausschließlich Import der neuen
  gestalterischen Schicht.
- `app/src/app/shell/red-command-appearance.css` – Farb-/Flächenanpassung der
  bestehenden Suche ohne Änderung von Suchalgorithmen oder Datenschutz-Gates.
- `tools/e2e/redion-library-search.mjs` – Browser-Smoke für 320/390/1440 px.

## Erhaltene Eigenschaften

- Keine neue Datenbank und keine Migration.
- Bestehende Favoriten, Sichtbarkeits-Flags, Kategorien, Deep Links und
  Such-Provider bleiben autoritativ.
- Die globale Suche und ihre sicherheitsrelevanten Aktionen werden nicht neu
  implementiert und keine private Information wird extern übertragen.
- Dialog-Fokusführung, Escape, Screenreader-Namen, Tab-Auswahl und Mobile-Safe-Area
  bleiben bestehen.
- Statusfarben und vorhandene Schriften/Design-Tokens bleiben maßgebend.
- Reduzierte Bewegung und reduzierte Transparenz werden berücksichtigt.
- `app/src/touch/` (geschütztes UI-Kit) bleibt unverändert.

## Verifikation vor Merge

```sh
cd app
npm ci
npx tsc -b
npm run lint
npm run test:unit
npm run build
cd ..
node tools/e2e/redion-library-search.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Auf realem iPhone in Safari/WebView insbesondere prüfen:
Hochzieh-Dock → Mehr → Suche/Quick Paths, wiederholtes Öffnen, Bildschirmtastatur,
Safe-Area, VoiceOver, Light Mode und Akzentfarbenwechsel.

**Status:** Änderungen und Tests sind implementiert, aber ein erfolgreicher
vollständiger Build und die tatsächliche visuelle Browserabnahme sind noch
nicht nachgewiesen. Der GitHub-CI-Zustand von `main` war bereits vor dieser Welle
fehlerhaft; Merge erst nach nachvollziehbarer Prüfung.
