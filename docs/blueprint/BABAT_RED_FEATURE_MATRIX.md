# BABAT RED — FEATURE MATRIX (kuratiert)

> Destillat aus ~1000 Rohideen. Legende: Status ✅ vorhanden · 🔧 Ausbau · 🆕 neu.
> Prio P0–P3 · Aufwand S/M/L/XL · oK = ohne KI möglich · KIo = KI optional.
> Vollform der Flaggschiffe: [MASTER_BLUEPRINT](BABAT_RED_MASTER_BLUEPRINT.md).

## A — Architektur

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| ARCH-001 | Domänen-/Modul-Registry | P0 | S | alle | Ja | Nein | MVP | ✅ |
| ARCH-002 | Event-Bus + Kernel (Intent/Context/Tools) | P0 | M | alle | Ja | Ja | MVP | ✅ |
| ARCH-003 | KI-Gateway kiChat (Anbieter tauschbar) | P0 | M | ai | Ja | Ja | MVP | ✅ |
| ARCH-004 | Offline-First + localStorage/IDB | P0 | S | alle | Ja | Nein | MVP | ✅ |
| ARCH-005 | E2E-Cloud-Backup (Supabase, nur Chiffrat) | P0 | M | settings | Ja | Nein | MVP | ✅ |
| ARCH-006 | Sidecar-Gateway (Token/Kill-Switch/Audit) | P1 | L | tools | Ja | Ja | V1 | ✅ |
| ARCH-007 | Feature-Flags zentral | P1 | M | settings | Ja | Nein | V1 | ✅ |
| ARCH-008 | Animations-Engine Stufen (Aus→Premium) | P1 | M | settings | Ja | Nein | V1 | 🔧 |
| ARCH-009 | Undo/Redo global — ersetzt durch Papierkorb (ARCH-010) | P1 | L | alle | Ja | Nein | Future | 🚫 |
| ARCH-010 | Daten-Versionierung + Papierkorb | P1 | L | alle | Ja | Nein | V1 | ✅ |
| ARCH-011 | Globale Suche über alle Module | P0 | M | brain | Ja | Ja | MVP | ✅ |
| ARCH-012 | Performance-Monitor je Modul | P2 | M | settings | Ja | Nein | V2 | ✅ |
| ARCH-013 | Hintergrund-Worker für schwere Jobs | P2 | M | alle | Ja | Nein | V2 | 🆕 |
| ARCH-014 | Plugin-API (eigene Erweiterungen) | P3 | XL | tools | Ja | Ja | Future | 🆕 |
| ARCH-015 | i18n-Kern + volle Nav-Übersetzung (Inhalte ziehen ein) | P2 | L | settings | Ja | Nein | V2 | ✅ |
| ARCH-016 | Zentrale Fehlerbehandlung + Log-Panel | P1 | M | settings | Ja | Nein | V1 | ✅ |
| ARCH-017 | Keine Datei >500 Zeilen (Validator) | P0 | S | Repo | Ja | Nein | MVP | 🔧 |
| ARCH-018 | Benachrichtigungssystem global | P1 | M | home | Ja | Nein | V1 | 🔧 |
| ARCH-019 | Tastenkürzel-System | P1 | S | settings | Ja | Nein | V1 | ✅ |
| ARCH-020 | Docker-Sidecar-Installer (Web-UI) | P1 | L | tools | Ja | Nein | V1 | ✅ |

## B — UI/UX

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| UI-001 | RED-Look v2 (Themes/Ecken/Nav/Effekte) | P0 | M | settings | Ja | Nein | MVP | ✅ |
| UI-002 | Dashboard-Widgets selbstheilend | P0 | M | home | Ja | Ja | MVP | ✅ |
| UI-003 | Dock/Grid/Boot (RedOsShell) | P0 | M | home | Ja | Nein | MVP | ✅ |
| UI-004 | Mobile-Layout + Safe-Area + Drawer | P0 | M | alle | Ja | Nein | MVP | ✅ |
| UI-005 | Glass/Parallax/Signaturen (wow-Baukasten) | P1 | M | alle | Ja | Nein | V1 | ✅ |
| UI-006 | 12 Look-Presets 1-Klick | P1 | S | settings | Ja | Nein | V1 | ✅ |
| UI-007 | Adaptive UI (Tageszeit/Wetter) | P2 | M | home | Ja | Nein | V2 | ✅ |
| UI-008 | Widget-Store (eigene Widgets an/aus) | P2 | M | home | Ja | Nein | V2 | 🔧 |
| UI-009 | Reduced-Motion/Kontrast (A11y) | P1 | M | settings | Ja | Nein | V1 | ✅ |
| UI-010 | Morphing-Übergänge zwischen Spaces | P2 | M | alle | Ja | Nein | V2 | 🔧 |
| UI-011 | Eigene Bild/Video-Hintergründe (IDB) | P1 | S | settings | Ja | Nein | V1 | ✅ |
| UI-012 | Theme-Export/Import (Teilen) | P3 | M | settings | Ja | Nein | Future | ✅ |

## C — RED Spaces

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| SPC-001 | RED Universe (alles verbunden, Graph) | P0 | L | alle | Ja | Ja | MVP | ✅ |
| SPC-002 | RED CEO (Rat/Supervisor, beratend) | P1 | L | ai | teils | Ja | V1 | ✅ |
| SPC-003 | Kalender + Smart-Planung | P0 | M | projects | Ja | Ja | MVP | ✅ |
| SPC-004 | Ziele/OKR + Fortschritt | P0 | M | projects | Ja | Ja | MVP | ✅ |
| SPC-005 | Gewohnheiten + Streaks | P0 | S | projects | Ja | Nein | MVP | ✅ |
| SPC-006 | Finanzen (Budget/Import/Analyse) | P0 | L | finance | Ja | Ja | MVP | ✅ |
| SPC-007 | Gesundheit (Werte/Medikamente/Termine) | P0 | M | health | Ja | Ja | MVP | ✅ |
| SPC-008 | Dokumente (IDB) + PDF-Tools (Sidecar) | P1 | M | documents | Ja | Nein | V1 | ✅ |
| SPC-009 | RED Inventar (Haushalt/Garantien/QR) | P1 | M | projects | Ja | Nein | V1 | ✅ |
| SPC-010 | RED Mobility (Fahrtenbuch/Service) | P2 | M | projects | Ja | Nein | V2 | ✅ |
| SPC-011 | Mahlzeitenplan → Einkaufsliste | P2 | M | projects | Ja | Ja | V2 | ✅ |
| SPC-012 | RED Markets (Watchlist/Journal, Paper) | P2 | L | finance | Ja | Ja | V2 | ✅ |
| SPC-013 | RED Business/CRM (Kunden/Angebote/KPI) | P2 | L | projects | Ja | Ja | V2 | ✅ |
| SPC-014 | RED Creator (Content-Kalender/Ideen) | P2 | L | projects | Ja | Ja | V2 | ✅ |
| SPC-015 | RED Atlas (Karte/Routen/Wetter) | P1 | L | home | Ja | Nein | V1 | ✅ |
| SPC-016 | Reisen (Checklisten/Budget/Journal) | P2 | M | home | Ja | Nein | V2 | ✅ |
| SPC-017 | RED Analytics (LifeScore/Statistik/Wrapped) | P1 | M | home | Ja | Ja | V1 | ✅ |
| SPC-018 | Gamification (XP/Level/Missionen/Erfolge) | P1 | M | home | Ja | Nein | V1 | ✅ |
| SPC-019 | RED Mail-Client | P3 | XL | — | Ja | Ja | Future | 🆕 |
| SPC-020 | RED Browser | P3 | XL | — | Ja | Ja | Future | 🆕 |
| SPC-021 | Community/Teilen/Familie | P3 | XL | — | Ja | Nein | Future | 🆕 |
| SPC-022 | Cloud-Sync-Erweiterung (WebDAV/Drive) | P3 | L | settings | Ja | Nein | Future | 🆕 |

## D — RED AI

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| AI-001 | Agenten-Registry + Personas | P1 | M | ai | Nein | Ja | V1 | ✅ |
| AI-002 | Multi-Agent-Rat (CEO: ATLAS/VAULT/ORION) | P1 | L | ai | Nein | Ja | V1 | ✅ |
| AI-003 | Memory kurz/mittel/lang + MemoryRank | P1 | L | brain | teils | Ja | V1 | ✅ |
| AI-004 | Ops: Kosten/Token-Dashboard | P1 | M | ai | Ja | Ja | V1 | ✅ |
| AI-005 | Trust: Verifier + Ledger + Gates | P1 | M | ai | Ja | Ja | V1 | ✅ |
| AI-006 | Conductor: Orchestrierungs-Tick | P1 | M | ai | Ja | Ja | V1 | ✅ |
| AI-007 | RED MAX (Ziel→Plan→Build→Report) | P2 | XL | ai | Nein | Ja | V2 | ✅ |
| AI-008 | Prompt-Bibliothek | P2 | S | ai | Nein | Ja | V2 | ✅ |
| AI-009 | Modellvergleich + Auto-Modellwahl | P2 | M | ai | Nein | Ja | V2 | 🔧 |
| AI-010 | RAG über eigene Notizen | P2 | L | brain | Nein | Ja | V2 | 🔧 |
| AI-011 | Voice (Sprache↔Text) | P2 | L | ai | Nein | Ja | V2 | 🔧 |
| AI-012 | Automationen Wenn-Dann + AI-Builder | P1 | M | ai | Ja | Ja | V1 | ✅ |
| AI-013 | Agent-Marketplace/Teams | P3 | XL | ai | Nein | Ja | Future | 🆕 |
| AI-014 | Digital-Twin-Simulationen (Was-wäre-wenn) | P2 | L | ai | teils | Ja | V2 | ✅ |

## E — Obsidian / RED Brain

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| BRN-001 | Markdown+Wikilinks+Backlinks+PARA | P0 | M | brain | Ja | Ja | MVP | ✅ |
| BRN-002 | Wissensgraph 3D (10 Welten/Paletten) | P0 | L | brain | Ja | Nein | MVP | ✅ |
| BRN-003 | Intelligence-Suite (Rank/DNA/Lücken/Twin…) | P1 | L | brain | Ja | Ja | V1 | ✅ |
| BRN-004 | Verwaiste/doppelte Notizen erkennen | P1 | S | brain | Ja | Nein | V1 | ✅ |
| BRN-005 | Notiz-Versionierung + Vergleich | P1 | M | brain | Ja | Nein | V1 | ✅ |
| BRN-006 | Zeitmaschine/Life-Replay (privatfrei) | P1 | M | home | Ja | Nein | V1 | ✅ |
| BRN-007 | Web→Notiz (Crawl4AI-Sidecar) | P2 | M | tools | Ja | Ja | V2 | ✅ |
| BRN-008 | PDF→Notiz (Stirling-Sidecar) | P2 | M | documents | Ja | Ja | V2 | ✅ |
| BRN-009 | Audio/Video→Notiz (Sidecar) | P3 | L | tools | Ja | Ja | Future | ✅ |
| BRN-010 | Notiz-Ansichten (Canvas/Kanban/Tabelle…) | P2 | L | brain | Ja | Nein | V2 | ✅ |
| BRN-011 | Auto-MOCs + Themencluster | P2 | M | brain | Ja | Ja | V2 | ✅ |
| BRN-012 | Volltext über alle Bereiche (Memory) | P0 | M | brain | Ja | Nein | MVP | ✅ |
| BRN-013 | Export MD/PDF/HTML | P1 | M | brain | Ja | Nein | V1 | ✅ |
| BRN-014 | Obsidian-Vault-Sync (brain/-Ordner) | P1 | M | brain | Ja | Nein | V1 | 🔧 |

## F — RED Lexis (KI-arm zuerst)

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| LEX-001 | Sprach-Workspace je Sprache | P0 | L | learning | Ja | Ja | MVP | 🔧 |
| LEX-002 | Basis-Lexikon 11k KU + 10k DE (Asset) | P0 | L | learning | Ja | Nein | MVP | ✅ |
| LEX-003 | SR-Training SM-2 + FSRS (Recall) | P0 | M | learning | Ja | Nein | MVP | ✅ |
| LEX-004 | Vokabel-Listen/Kategorien/Import CSV | P1 | M | learning | Ja | Nein | V1 | ✅ |
| LEX-005 | Grammatik-Studio + Übungen | P1 | M | learning | Ja | Nein | V1 | ✅ |
| LEX-006 | Statistik (Tag/Woche/Monat/Jahr) | P1 | M | learning | Ja | Nein | V1 | ✅ |
| LEX-007 | Challenge-Builder (30/60/100 Tage) | P1 | M | learning | Ja | Nein | V1 | ✅ |
| LEX-008 | Exam-Center (Goethe/DELF/TOEFL-Pläne) | P2 | M | learning | Ja | Nein | V2 | 🔧 |
| LEX-009 | Bücher-Reader mit Klick-Wörterbuch | P2 | L | learning | Ja | Nein | V2 | ✅ |
| LEX-010 | Word-Galaxy/Heatmap/Grammar-Tree | P2 | M | learning | Ja | Nein | V2 | ✅ |
| LEX-011 | Immersion-Mode (10→100 % UI) | P2 | L | alle | Ja | Ja | V2 | ✅ |
| LEX-012 | Wort-Scanner aus Notizen | P1 | M | brain | Ja | Nein | V1 | ✅ |
| LEX-013 | Tagesplan/Nachschub (heutePlan) | P0 | M | learning | Ja | Nein | MVP | ✅ |
| LEX-014 | KI-Lehrer/Dialoge/Rollenspiele | P3 | L | learning | Nein | Ja | Future | 🔧 |
| LEX-015 | Aussprache/Kamera/AR | P3 | XL | learning | Nein | Ja | Future | 🆕 |
| LEX-016 | Wissenskarte (Themen-Inseln) | P1 | M | learning | Ja | Nein | V1 | ✅ |

## G — Zukunft & Innovation

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| FUT-001 | Digital Twin Ausbau (Prognosen) | P2 | L | brain | teils | Ja | V2 | 🔧 |
| FUT-002 | Life GPS (Ziel→Route, deterministisch) | P2 | M | home | Ja | Ja | V2 | ✅ |
| FUT-003 | Future-Memory (@Datum-Marker) | P1 | S | home | Ja | Nein | V1 | ✅ |
| FUT-004 | RED Realm/City/Metro (begehbare Welt) | P1 | L | universe | Ja | Nein | V1 | ✅ |
| FUT-005 | AR/VR/Vision Pro | P3 | XL | — | Nein | Ja | Future | 🆕 |
| FUT-006 | Smart Home/IoT | P3 | XL | tools | Ja | Ja | Future | 🆕 |
| FUT-007 | Wearables/Health-Sync | P3 | XL | health | Ja | Ja | Future | 🆕 |
| FUT-008 | Robotik/Drohnen (tools/drone Basis) | P3 | XL | tools | Ja | Ja | Future | 🔧 |
| FUT-009 | Marketplace/SDK/Store | P3 | XL | tools | Ja | Ja | Future | 🆕 |
| FUT-010 | Enterprise/Teams | P3 | XL | — | Ja | Ja | Future | 🆕 |

## Entfernt/gebündelt (Kuratierung)
- Duplikate: RED Universe ×3, Digital Twin ×2, Knowledge-Graph ×4 → je 1 ID.
- „Jede Notiz als X" ×30 → BRN-010. „AI simuliert X" ×10 → FUT-001/AI-014.
- Reine Aufzählungen ohne Feature-Gehalt gestrichen.
- Lexis-KI-Ideen → LEX-014/015 (Future, optional).

## H — PDF-Review 2026-07-09 (neue IDs)

| ID | Titel | Prio | Aufw. | Spaces | oK | KIo | Phase | Status |
|---|---|---|---|---|---|---|---|---|
| DATA-001 | Auto-Backup nach IndexedDB (7 Stände + Restore) | P1 | M | settings | Ja | Nein | V1 | ✅ |
| DATA-002 | schemaVersion im JSON-Backup | P1 | S | settings | Ja | Nein | V1 | ✅ |
| DATA-003 | IndexedDB-Voll-Migration | P3 | XL | alle | Ja | Nein | V3 | 🔮 |
| HEA-001 | Gesundheit 14-Tage-Wochenanalyse | P1 | M | health | Ja | Nein | V1 | ✅ |
| CAL-001 | Kalender-ICS-Export | P1 | S | projects | Ja | Nein | V1 | ✅ |
| CAL-002 | Two-Way-Kalender-Sync (Sidecar) | P3 | L | projects | Ja | Nein | V3 | 🔮 |
| QA-100 | E2E-Smoke-Suite im Repo (npm run test:e2e) | P1 | M | Repo | Ja | Nein | V1 | ✅ |
| REJ-001 | Server-Backend/Gateway/JWT/K8s/Elastic | — | — | — | — | — | abgelehnt | 🚫 |
| REJ-002 | Blockchain | — | — | — | — | — | abgelehnt | 🚫 |
