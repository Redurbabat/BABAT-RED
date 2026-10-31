# Struktur und Zuständigkeiten

Stand: 2026-10-30. Aufgaben: [ROADMAP](../roadmap/ROADMAP.md).

## Drei Ebenen auseinanderhalten

- **Produkt:** elf Apps mit Sections in `app/src/kernel/registry/domainRegistry.ts`.
  Learning gehört im Produkt zu Wissen, Zeit hat eine eigene App.
- **Implementierung:** elf physische Domänen in `app/src/apps/`; Module bleiben
  unter ihrer bisherigen Domäne. Inventar: [APP_MAP](APP_MAP.md).
- **Kompatibilität:** alte Space-/Tab-IDs und Hash-Routen bleiben erhalten.
  `spaceRegistry.ts` beschreibt die historischen Spaces; sie definiert keine
  zweite aktuelle Produktnavigation.

## Wo gehört eine Änderung hin?

| Aufgabe | Zuständiger Ort |
| --- | --- |
| Feature-ID, Label, Icon, historische Domänenzuordnung, Sichtbarkeit | `kernel/registry/featureCatalog.ts` — reiner Katalog, keine Effekte/Stores |
| Produkt-App und Section | `kernel/registry/domainRegistry.ts` und Section-Overrides in `featureRegistry.ts` |
| Suche, Privacy-/Lifecycle-/Routenprojektion | `kernel/registry/featureRegistry.ts` |
| Legacy-Navigation, Live-Badges und alte Lookup-Imports | `registry/navigationRegistry.ts` — Adapter des Katalogs |
| Lazy geladener React-Renderer eines Tabs | `registry/moduleRegistry.tsx` |
| Persistierte Typen nach Fachdomäne | `database/models/`; `database/schema.ts` bleibt öffentliche Fassade mit Default-Fabriken |
| Speicher-/Migrationslogik | bestehende `database/`-Dienste; Typaufteilung verändert keine Speicherform |
| Modulansicht und Fachlogik | `apps/<domäne>/<modul>/components`, `services`, `hooks`, `data` nach Bedarf |
| Canvas-Layout und Interaktion im Wissensgraph | `graphPositionen.ts`, `graphLayouts.ts`, `graphEngine.ts`; React-State und Controls in `RedWissensGraph.tsx` |
| KI-Übersicht, Chat, Gedächtnis, Anbieterformular | `RedAiView`, `AgentChat`, `Gedaechtnis`, `OllamaEinstellungen`; Antwortparser im Service |
| Lexis-Tabzuordnung, Wortentwurf, Wortformular | `data/lexisNavigation.ts`, `hooks/useLexisWortEntwurf.ts`, `components/LexisWortForm.tsx` |

Katalog → Feature-Projektion → Produktoberflächen. Der Legacy-Adapter liest
denselben Katalog und ergänzt ausschliesslich Runtime-Badges. Der Renderer
bleibt separat lazy; der Katalog darf ihn niemals statisch importieren.

## CSS-Vertrag

`app/src/index.css` ist der geordnete Einstieg. Erst Tailwind, danach in der
ursprünglichen Reihenfolge Tokens/Basis, Shell, Health, Basis-Shell/Motion,
Knowledge, Atlas, Invest, Atlas-Live und Erscheinungsoptionen. Modulregeln
liegen beim jeweiligen Modul, globale Regeln unter `app/src/app/styles/`.

Die absichtlich global geladenen Legacy-Regeln dürfen noch nicht in einzelne
Views importiert werden: Das würde ihre Reihenfolge und Aktivierungszeit ändern.
Auch neue `@layer`-Grenzen könnten vorhandene Overrides anders gewichten.
Shell-Overrides und Touch-Kit-Produktadapter behalten ihre bisherigen Imports.
Neue Fachregeln gehören in ihr Modul; neue gemeinsame Tokens an ihre vorhandene
kanonische Stelle. Keine zusätzlichen globalen Override-Dateien auf Vorrat.

## Überschneidungen: festgelegte Verantwortung

| Funktion | Haupteinstieg | Ergänzende bestehende Ansicht | Datenvertrag |
| --- | --- | --- | --- |
| Sprachen lesen | Lexis › Reader, Sprachbibliothek und Bücher | `reader/RedReader`: freies Lesen, Brain-Lesetexte und Tagesziel | Bestehende Buchbibliothek und Reader-Entwurf bleiben erhalten; kein ungeprüftes Zusammenführen |
| Sprachfortschritt | Lexis › Fortschritt für Tagesziel und Lernstand | `lexisstats/RedLexisStatistik`: vertiefte Trends, Import/Export, Challenges | Beide lesen denselben Lexis-Sprachzustand; unterschiedliche Kennzahlen nicht gleichsetzen |
| Konjugation | Lexis › Verben für Nachschlagen | `konjugation/RedKonjugation`: Auswahl- und Lückentraining | Beide verwenden `lexis/data/konjugation.ts`; XP bleibt beim Lexis-Service |

Diese Ansichten sind heute nicht durchweg Duplikate. Insbesondere unterstützt
auch `RedReader` bereits EPUB; ältere Backlog-Beschreibungen sind überholt.
Deshalb bleiben Routen und Daten erhalten. Neue Sprachfunktionen erweitern
Lexis oder die zuständigen gemeinsamen Dienste. Separate Feature-Module sind
kein Standardweg für Varianten einer bestehenden Sprachfunktion.

## Prüfungen

`npm run test:structure` schützt Domänen, Root-Dokumente und das Modul-Inventar
in jedem CI-Lauf. Unit-Tests schützen den vollständigen Katalog, den Legacy-
Adapter, Privacy und Graph-Layouts. TypeScript prüft die kompatiblen Modell-
Exports. Nach Styles-/Renderer-Änderungen zusätzlich Build, Lazy-Grenzen,
Bundlebudgets und Browserprüfungen ausführen.
