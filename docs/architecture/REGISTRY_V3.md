# Registry V3

Stand: 2026-08-09.

Registry V3 trennt die sichtbare Produktstruktur von der historischen Renderer-Zuordnung. `kernel/registry/domainRegistry.ts` ist die kanonische Quelle für die elf Apps, ihre Sections, Routen, Akzente und Launcher-Platzierung. `kernel/registry/featureRegistry.ts` projiziert das vollständige bestehende Navigationsinventar in getypte `FeatureDefinition`-Einträge.

## Elf Apps

`home`, `time`, `knowledge`, `health`, `finance`, `projects`, `files`, `universe`, `ai`, `tools`, `system`.

`tools` ist eine eigene App. `system` besitzt ausschliesslich die historische Settings-Domäne. Die iPhone-Navigation wird aus derselben Registry abgeleitet und bleibt exakt `Home · Zeit · Wissen · Körper · Mehr`.

## Feature-Vertrag

Jedes Feature besitzt eine eindeutige ID, einen Legacy-Tab, historische und neue Domain-ID, eine vorhandene Section, Label, Icon, Route, Suchaliases, Core-Status, Standard-Sichtbarkeit, Lifecycle und Privacy-Klassen. Tests prüfen Eindeutigkeit, vollständige Abdeckung, gültige Domain-/Section-Verweise und private Klassifikation.

## Kontext-Routing

Ein Product Context ist nicht mit der alten Tab-Zuordnung identisch. `/time/tasks` und `/projects/tasks` rendern beide den vorhandenen Tab `fokus`, behalten aber unterschiedliche `domainId`- und `sectionId`-Werte. Dadurch bleiben Header, Section-Navigation und Bottom Navigation korrekt.

Die historische `registry/navigationRegistry.ts` bleibt während des Cutovers der kompatible Renderer-Katalog. Neue Produktentscheidungen dürfen dort nicht erneut parallel modelliert werden.
