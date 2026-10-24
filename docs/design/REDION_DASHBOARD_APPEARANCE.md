# BABAT RED – Dashboard-Darstellungen für Website und iPhone

Stand: 24.10.2026 · Designwelle nach dem gemergten Redion-Dock.

## Zweck

BABAT RED bietet ab jetzt zwei **vollständig reversible** Dashboard-Darstellungen.
Beide nutzen dieselben vorhandenen Daten, Routen und semantischen RED-Tokens:

- **Glas (Standard):** klare schwebende Oberflächen mit ruhiger, akzentfarbener Markierung, verstärkter visueller Hierarchie und segmentierter Tages-/Überblicksnavigation.
- **Ruhig:** die bisherige reduzierte textorientierte Startseite, ohne die zusätzlichen Premium-Flächen.

Das Design kann unter **Startseite → Anpassen → Darstellungsstil** per Radiobutton geändert werden. Änderungen wirken sofort. Die Einstellung wird browserlokal unter `redOs.home2031.appearance` gespeichert (`glas` oder `ruhig`). Beim ersten Start gilt `glas`; bei gesperrtem Speicher bleibt die Auswahl für die Sitzung benutzbar und wird mit einer verständlichen Meldung gekennzeichnet.

## Architektur und Schutz

- Zustand in `app/src/apps/home/home/components/RedHome2031.tsx`.
- Reiner Service zum Lesen/Schreiben: `app/src/apps/home/home/services/RedHomeAppearance.ts`.
- Neue, auf `[data-appearance="glas"]` begrenzte Styles in `RedHomeAppearance.css`.
- Der bestehende Redion-Dock-Code und das Touch-Kit sind unverändert.
- **Keine** neuen Laufzeit-Abhängigkeiten, kein Cloud-Sync oder Datenbank-Migration, keine Veränderung von Gesundheits-/Finanzdaten.
- Farben kommen aus `--red-brand`, `--red-brand-ink`, `--red-bg-*`, `--red-text-*` und folgen damit dem bereits einstellbaren globalen bzw. Domänen-Akzent.
- Semantische Warnfarben bleiben erhalten; `achtung` nutzt weiterhin `--red-warning`.
- Mindestens 44 px hohe Touch-Kontrollen, sichtbarer Fokus, Radiobuttons für Tastaturbedienung.
- iPhone: Safe-Area-Platz fürs Dock, einspaltiges Layout; Website: mehrspaltige Karten.
- Bei `prefers-reduced-motion` kein Einblenden des Layouts.

## Tests

```sh
cd app
npm ci
npx tsc -b
npm run test:unit -- src/apps/home/home/services/RedHomeAppearance.test.ts
npm run lint
npm run build
cd ..
node tools/e2e/redion-dashboard.mjs
node tools/e2e/redion-dock.mjs
node tools/validators/check-structure.mjs
node tools/validators/check-touch-kit.mjs
```

Der E2E-Test erstellt mit dem **lokal gebauten** Stand Screenshots für 320, 390 und 428 px sowie 1440 px. Er prüft Stilauswahl, Reload-Persistenz, Laufzeitfehler und horizontales Überlaufen.

**Freigabe:** Erst nach grünem TypeScript-/Build-/Unit- und Browserlauf sowie manuellem Test in iOS-Safari/WebView. Die GitHub-Actions-Jobs haben bereits vor dieser Welle fehlgeschlagen; CI-Probleme bitte separat diagnostizieren. Ein gescheiterter Job ohne Log ist kein sicherer Beweis für eine Code-Ursache.

## Nächste Designwellen

1. Gemeinsame visuelle Sprache auf App-Bibliothek, Suche und Detailoberflächen ausweiten.
2. Responsive Light-Theme-Darstellung Modul für Modul prüfen.
3. iOS-WebView/Capacitor-Anbindung getrennt von der vorhandenen Website testen.
