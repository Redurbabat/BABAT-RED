# Strukturkonsolidierung — Umsetzung und Nachweise

> Nachtrag zur Fortsetzung: Die hier als Ausgangsbefund dokumentierten Unit-,
> Bundle- und Kit-Herkunftsprobleme sind inzwischen behoben. Aktuelle Ergebnisse
> und die verbleibende Laufzeit-Performanceprüfung stehen in
> [TEST_UND_BUNDLE_REPARATUR.md](TEST_UND_BUNDLE_REPARATUR.md).

Stand: 2026-10-30 · Basis: `783470bd10ed5311bbd0341344e9fbfc18e57aab`
· Branch: `refactor/struktur-konsolidierung`.

**Sicher:** Alle sieben empfohlenen Strukturaufgaben sind implementiert.
Dies ist eine strukturelle Überarbeitung mit Kompatibilitätsfassaden; bestehende
Funktionen, Routen und gespeicherte Datenformen bleiben erhalten. Kein Merge und
kein Deployment. Die vorhandenen Prüfblocker unten verhindern eine pauschale
Aussage, dass die gesamte Anwendung fehlerfrei sei.

## Ergebnis

1. **Eine Aufgabenquelle:** `docs/roadmap/ROADMAP.md` führt fünf Arbeitspakete
   S1–S5. Handoff, README und Arbeitsprotokolle verweisen dorthin. Die alte Roadmap
   bleibt vollständig unter `docs/archiv/ROADMAP-2026-08-01.md` erhalten.
2. **Eine Katalogquelle:** `kernel/registry/featureCatalog.ts` enthält 264
   Feature-Einträge ohne Stores oder Laufzeiteffekte. Produktprojektion und
   Legacy-Navigation lesen denselben Bestand. Nur der Legacy-Adapter ergänzt
   Live-Badges. `domainRegistry.ts` bleibt die Quelle für Produkt-Apps/Sections;
   `moduleRegistry.tsx` bleibt der lazy geladene Renderer-Katalog. Die zwei
   E2E-Werkzeuge mit statischem Quelltext-Lookup lesen ebenfalls den neuen Katalog.
3. **CI:** `npm run test:structure` prüft vor TypeScript die vorhandenen
   Strukturregeln einschliesslich App-Map. Die Karte ist mit den 223 physischen
   Modulordnern abgeglichen. Die elf Produkt-Apps und elf Implementierungsdomänen
   sind ausdrücklich als unterschiedliche Ebenen dokumentiert.
4. **Grosse Views:** Wissensgraph-Layout, Canvas-/Pointer-/Animation-Lebenszyklus
   und Lern-Graph-Handoff sind getrennt. KI-Übersicht, Agentenchat, Gedächtnis,
   Anbieterformular und Antwortparser haben eigene Dateien. Lexis-Navigation,
   Wortformular und Entwurfszustand sind getrennt; Entwürfe leben weiterhin im
   Parent und überleben Tabwechsel.
5. **CSS:** `index.css` ist ein geordneter Einstieg. Fachregeln liegen bei Health,
   Knowledge, Atlas und Invest; Basis/Shell/Erscheinungsregeln unter `app/styles`.
   Die globale Ladeweise der Legacy-Regeln bleibt bewusst erhalten, damit keine
   andere Kaskade oder verzögerte Aktivierung entsteht.
6. **Datenmodelle:** 176 Typdeklarationen nach Fachdomäne unter `database/models/`;
   `database/schema.ts` erhält alle bisherigen Exporte und Default-Fabriken.
   Kein neuer Speicher, kein Import/Export von Nutzerdaten, keine Datenmigration.
7. **Überschneidungen entschieden:** Lexis ist der Haupteinstieg. Reader,
   Statistik-Studio und Konjugationstrainer bleiben als ergänzende Ansichten mit
   ihren zusätzlichen Funktionen erhalten. Zuständigkeiten und vorhandene
   Datenhaltung stehen in [STRUKTUR.md](STRUKTUR.md). Keine ungeprüfte Vereinigung
   von Buchbibliotheken oder Reader-Entwürfen. Die alte Behauptung, der separate
   Reader könne kein EPUB, trifft auf den geprüften Stand nicht mehr zu.

| Einstieg | Zeilen vorher | Zeilen nachher |
| --- | ---: | ---: |
| `database/schema.ts` | 2114 | 122 |
| `index.css` | 3958 | 12 |
| `RedWissensGraph.tsx` | 2208 | 1022 |
| `RedAiView.tsx` | 980 | 143 |
| `LexisView.tsx` | 718 | 612 |

Die Zeilen wurden überwiegend verschoben, keine Funktionsreduktion. Der lange
Canvas-Renderer ist jetzt eine eigene Verantwortung. Weiteres Aufteilen ist bei
konkreten Änderungen sinnvoll, keine künstliche Dateigrössenregel.

## Verifiziert

- `npm run test:structure`: bestanden.
- TypeScript (`tsc -b`) und Produktionsbuild: bestanden.
- `npm run lint --prefix app`: Exit 0, mit Warnungen.
- Vollständige Unit-Suite: 370 Dateien / 3952 Tests bestanden; fünf Fehler in
  zwei unveränderten Touch-Kit-Dateien. Anschliessend betroffene Tests mit allen
  ergänzten Refactor-Tests: **acht Dateien / 45 Tests bestanden**.
- `node tools/e2e/redesign-quality.mjs --ci`: **72 Bereichsansichten bestanden**,
  mit 29 AA-Kontrastwarnungen; kein Gate-Fehler wegen unsichtbarer Texte,
  horizontalem Overflow oder unbenannter Controls.
- `npm run test:structure-ui`: **acht Konfigurationen bestanden** — 360, 390,
  430 und 1440 px, jeweils hell und dunkel. Prüft Lexis-Entwurf über Tabwechsel,
  reales lokales Speichern, Canvas-Grösse und Zoom/Mini-Karte, In-App-Unmount,
  Agentenchat und Rücknavigation. Keine KI-Anfrage; nur synthetische Testdaten.
  24 Screenshots unter `artifacts/structure-regression/`; Stichproben visuell geprüft.
- `npm run test:e2e`: bestanden — 145 Tabs, Brain-Erfassung, Inventar-CRUD,
  Notizversionierung und Finanzbuchung; keine JavaScript-Exceptions. Auch der
  unveränderte Basischeckout besteht denselben Smoke-Test.
- `npm run test:lazy-boundaries`: bestanden, 215 dynamische App-Imports.
- `graphify update .`: lokaler AST-Graph aktualisiert, ohne LLM-Aufruf. Der
  Extraktor meldet eine fehlende SQL-Grammatik und drei teilweise gelesene
  unveränderte Dateien; der Graph ist deshalb eine Orientierungshilfe, kein
  vollständiger Syntax-/Korrektheitsnachweis.
- Alle 176 Typdeklarationen per AST gegen den Basiscommit verglichen:
  Deklarationstext identisch. Auch `DB` und `RedOs` unverändert.
- Verschobene CSS-Regeln inhaltlich unverändert und in ursprünglicher Reihenfolge; das
  erzeugte Haupt-CSS des Basis- und Refactor-Builds ist identisch (SHA-256
  beginnt mit `217a9b490e1f`).

## Bereits bestehende Prüfblocker

**Sicher, im Basischeckout reproduziert:**

- Die fünf Unit-Fehler betreffen `touch/glass/Glass.test.tsx` (zwei) und
  `touch/icons/Glyph.test.tsx` (drei). Gegenprobe im unveränderten Basischeckout:
  dieselben fünf Fehler, 74 weitere Tests dieser Dateien bestehen.
- Bundlebudgets: Shell-JS und Shell-CSS überschreiten bereits im Basisbuild
  ihre bestehenden Grenzen. Grenzen wurden nicht erhöht.

| Budget | Basis | Refactor (erster vollständiger Build) | Grenze |
| --- | ---: | ---: | ---: |
| Shell-JS roh | 685,0 KB | 685,2 KB | 650 KB |
| Shell-JS gzip | 218,1 KB | 218,8 KB | 210 KB |
| Shell-CSS roh | 326,1 KB | 326,1 KB | 293 KB |

Alle geprüften Domänenbudgets und der grösste einzelne Lazy-Chunk bestehen.
Die kleine JS-Zunahme ist die explizite Katalog-/Adaptergrenze, kein behaupteter
Performancegewinn dieser Strukturänderung.

Der Touch-Kit-Integritätswächter meldet schon vor der Bearbeitung fehlende
`.claude/skills/touch-kit/`-Dateien und Abweichungen in `Glyph.tsx`, `TabBar.tsx`
und `TabBar.test.tsx`. Vendor-Dateien und Manifest wurden nicht verändert.
Die fehlende Anleitung wurde für die Arbeit aus dem dokumentierten, gepinnten
UI-Kit-Commit gelesen, ohne den lokalen Snapshot zu überschreiben.

## Restrisiko und nächste Wartung

**Wahrscheinlich:** Die klaren Zuständigkeiten erleichtern weitere Änderungen;
diese Welle misst keinen Produktivitätsgewinn. TypeScript und geprüfte Flows
belegen keinen vollständigen Browsernachweis aller 264 Features.

Als Nächstes die bestehenden Touch-Kit-Probleme und Bundleüberschreitungen
separat bearbeiten. Keine Grenzwerterhöhung, kein Löschen
von Funktionen und kein Zurücksetzen des Vendor-Snapshots als Abkürzung.
