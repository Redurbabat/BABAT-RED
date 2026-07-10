# TEAM SCOUT — Konzept-Vorbilder (S-245…S-274)

> **Regel (hart):** GPL/AGPL-Projekte werden NIE eingebettet und ihr Code wird NIE
> kopiert — sie dienen ausschließlich als **Konzept-Vorbild** (Clean-Room-Muster wie
> bei Marble/ODbL dokumentiert). MIT/Apache-Projekte dürfen auch im Code studiert
> werden. Lizenzangaben: Stand Trainingswissen ~2025, vor jeder Vertiefung am Repo
> selbst verifizieren.

## Lernen & Wissen

| ID | Projekt | Lizenz | Was BABAT RED lernen kann | Code nutzbar? |
|---|---|---|---|---|
| S-245 | Anki | AGPL ❌ | FSRS-Optimizer-Workflow (Gewichte aus eigener Historie trainieren → S-042), Deck-Sharing-Kultur, „Leech"-Erkennung (Karten, die immer wieder scheitern → eigene Warnung im Recall) | NEIN — nur Konzept |
| S-246 | AnkiDroid | GPL ❌ | Mobile Lern-UX: Ein-Daumen-Bedienung, Widget mit Fällig-Zahl (→ Badging API S-193) | NEIN |
| S-247 | Logseq | AGPL ❌ | Outliner-Blöcke, Journal-first-Denke (Daily existiert!), Query-Blöcke in Notizen („alle TODO #projekt") — Letzteres als deterministische RED-Idee stark | NEIN |
| S-248 | Joplin | AGPL ❌ | E2E-Sync-Architektur über „dumme" Speicher (WebDAV/S3) — Vorbild fürs Cloud-Backup-Modell, das RED schon ähnlich macht (Bestätigung des eigenen Wegs) | NEIN |
| S-249 | TriliumNext | AGPL ❌ | Notiz-Attribute + Relationen als Datenmodell (RED: Frontmatter + Wikilinks decken das leichter) | NEIN |
| S-250 | Obsidian | proprietär ❌ | Plugin-Ökosystem-Denke; wichtigster Ableger ist frei: **JSON-Canvas-Spec (MIT)** → S-084 | NEIN (Spec: JA) |
| S-251 | SilverBullet | MIT ✅ | Markdown-first-PWA mit „Space Script" — Vorbild für leichte Nutzer-Automationen über Notizen | JA |
| S-252 | AFFiNE | MIT (Kern) ✅ | Block-Editor + Whiteboard in einem Dokumentmodell — Studienobjekt, falls S-068/S-081 je ernst werden | JA (Kern) |
| S-253 | Excalidraw | MIT ✅ | Ist zugleich echtes Einbau-Paket (S-081) — Konzept UND Komponente | JA |
| S-254 | Marble os-taxonomy | ODbL ⚠️ | Bereits dokumentierter Präzedenzfall: Prinzip übernommen, Daten nicht (docs/architecture/OS_TAXONOMY_LEXIS.md) — DIE Referenz, wie Scout mit Share-Alike umgeht | Daten NEIN |

## Finanzen

| ID | Projekt | Lizenz | Was BABAT RED lernen kann | Code nutzbar? |
|---|---|---|---|---|
| S-255 | **Actual Budget** | MIT ✅ | Envelope-Budgeting (jeder Franken hat einen Job), Regel-Engine für Kategorisierung, lokale-DB-plus-Sync-Architektur — das BESTE frei studierbare Finanz-Vorbild | JA |
| S-256 | Firefly III | AGPL ❌ | Regel-Engine-UX (wenn Beschreibung enthält X → Kategorie Y — RED-Regeln existieren, deren Trigger-Vielfalt ist das Vorbild), Budget-Perioden | NEIN |
| S-257 | Maybe Finance | AGPL ❌ | Vermögens-Dashboard-Aufbereitung (Nettovermögen-Verlauf existiert — deren Present-Value-Ansichten als Inspiration) | NEIN |
| S-258 | GnuCash | GPL ❌ | Doppelte Buchführung als Datenmodell — bewusst NICHT übernehmen (Haushalts-App braucht keine Soll/Haben-Hürde); als Gegen-Vorbild dokumentiert | NEIN |

## Gesundheit, Gewohnheiten & Alltag

| ID | Projekt | Lizenz | Was BABAT RED lernen kann | Code nutzbar? |
|---|---|---|---|---|
| S-259 | wger | AGPL ❌ | Trainingsplan-Datenmodell (Sätze/Wdh/Progression); WICHTIG: deren Übungs-DATEN sind CC-lizenziert → Datenquellen S-291 | Code NEIN, Daten teils |
| S-260 | Habitica | GPL ❌ | Gamification-Mechanik (XP/Quests — RED Realm hat Eigenes; deren Party/Sozial-Druck-Ideen als ferne Inspiration) | NEIN |
| S-261 | Grocy | MIT ✅ | Vorräte mit Mindesthaltbarkeit + Einkauf-Nachschub-Logik — direkt studierbares Vorbild für RED-Inventar-Ausbau (Garantie-Wächter existiert, MHD-Wächter wäre analog) | JA |
| S-262 | Tandoor Recipes | AGPL ❌ | Rezept-IMPORT über **schema.org/Recipe-Mikrodaten** — die Erkenntnis ist frei: jede Rezept-Website trägt maschinenlesbares JSON-LD → eigener kleiner Parser (Rezepte-Modul!) völlig lizenzsauber | NEIN (Standard: JA) |
| S-263 | Mealie | AGPL ❌ | Wochen-Mealplan-UX (RED-mealplan existiert — deren Einkaufslisten-Aggregation als Feinschliff-Vorbild) | NEIN |
| S-264 | Paperless-ngx | GPL ❌ | Dokumenten-Pipeline: Eingang→OCR→Auto-Tag→Ablage — als Ablauf-Vorbild für Dokumente+tesseract (S-131), Regeln deterministisch statt ML | NEIN |
| S-265 | Immich | AGPL ❌ | Foto-Verwaltung (Zeitachse/Gesichter) — weit weg vom RED-Kern; notiert als Nicht-Ziel (Fotos bleiben beim OS) | NEIN |

## Automation, Agenten & Sonstiges

| ID | Projekt | Lizenz | Was BABAT RED lernen kann | Code nutzbar? |
|---|---|---|---|---|
| S-266 | **Home Assistant** | Apache-2.0 ✅ | Trigger/Condition/Action-Automations-DSL — DAS Reife-Vorbild für RED Conductor/Automationen: deklarative Regeln statt Code, Trace-Ansicht je Lauf (RED Ops hat Ansätze) | JA |
| S-267 | Nextcloud | AGPL ❌ | Selbst-gehostete Dateien/Sync — bereits durch Sidecar-Philosophie abgedeckt (andocken, nicht nachbauen) | NEIN |
| S-268 | Miniflux | Apache-2.0 ✅ | Minimalistischer Feed-Reader — falls je „RED Feeds" (Ideen-Liste): Vorbild für ruhige Lese-UX; RSS-Parsing im Browser ist CORS-limitiert → ehrlich als Sidecar-Fall | JA |
| S-269 | Wallabag | MIT ✅ | Read-it-later + Text-Extraktion — RED Research (Crawl4AI) existiert; deren Lese-Ansicht (Schriftgrößen, Fortschritt) als Reader-Feinschliff | JA |
| S-270 | Monica CRM | AGPL ❌ | Personal-CRM-Felder (Geschenk-Ideen, letzte Kontakte, Beziehungs-Notizen) — Kontakte-Modul-Ausbau als eigene, deterministische Umsetzung | NEIN |
| S-271 | Cal.com | AGPL (teils) ❌ | Verfügbarkeits-Slots-Konzept — für RED irrelevant (kein Buchungs-Business); als geprüft-und-verworfen notiert | NEIN |
| S-272 | tldraw | eigene Lizenz ⚠️ ❌ | Whiteboard-SDK mit Nicht-Standard-Lizenz (Wasserzeichen/Key-Pflicht) — NICHT verwenden; Excalidraw (S-253) ist die freie Wahl | NEIN |
| S-273 | Outline Wiki | BSL ⚠️ ❌ | Business Source License = nicht frei — als Warn-Beispiel gelistet, dass „Open Core" nicht Open Source ist | NEIN |
| S-274 | **Fazit Konzept-Vorbilder** | — | Die 5 wertvollsten Studien-Ziele (alle frei): Actual Budget (Budget-Engine) · Home Assistant (Automations-DSL) · Grocy (Vorräte) · SilverBullet (Markdown-PWA) · JSON-Canvas-Spec. AGPL-Reihe liefert Ideen, nie Code | — |
