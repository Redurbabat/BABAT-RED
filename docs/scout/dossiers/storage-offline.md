# Scout-Dossier: Storage, Offline & Daten-Robustheit (S-023…S-040)

> Ist-Stand: `localStorage` (`meinOrganizer_v4`, ~5-MB-Grenze, 3,5-MB-Warnung im
> Leistungs-Monitor) + mehrere handgeschriebene IndexedDB-Zugriffe (`redOsMedienBg`,
> `redCodeFs`, `redCodeBackup`, `redOsAutoBackup`, Dokumente, Reader). Eigener
> `dbStore` mit In-Place-Mutation (bewusstes Muster!).

| ID | Kandidat | Version | Akt. | Lizenz | Urteil |
|---|---|---|---|---|---|
| S-023 | idb | 8.0.3 | 2025-05 | ISC | ⭐ dünner Promise-Wrapper um IndexedDB; die App hat inzwischen ≥6 handgeschriebene IDB-Stellen — EINE Wrapper-Quelle (`utils/idb.ts`) würde Fehlerklassen (Version-Upgrades, Transaktionen) zentral lösen |
| S-024 | idb-keyval | 6.3.0 | 2026-07 | Apache-2.0 | 👁 noch kleiner (Key-Value only); Entweder-oder mit S-023 — für die vorhandenen Object-Store-Fälle ist idb passender |
| S-025 | lz-string | 1.5.0 | 2023-03 | MIT | 👁 localStorage-Kompression (~2–4× bei JSON); Paket ist fertig-alt, aber der native Weg (S-026) ist heute besser |
| S-026 | Native `CompressionStream` | Browser-API | — | — | ⭐ 0-Dependency-Kompression (gzip/deflate) — die App nutzt `DecompressionStream` schon im EPUB-Leser! Kandidat für: Auto-Backups in IDB komprimieren, Export-JSONs verkleinern |
| S-027 | superjson | 2.2.6 | 2025-11 | MIT | ❌ Date/Map-Serialisierung — die DB ist bewusst reines JSON mit ISO-Strings; kein Bedarf |
| S-028 | localforage | 1.10.0 | 2022-06 | Apache-2.0 | ❌ seit 2022 ohne Release — verwaist; idb (S-023) ist der lebendige Nachfolger dieser Idee |
| S-029 | dexie | 4.4.4 | 2026-06 | Apache-2.0 | ❌ bleibt abgelehnt (PDF-Review W22–24): vollwertige DB-Schicht würde das etablierte dbStore-Muster verdrängen statt ergänzen |
| S-030 | immer | 11.1.11 | 2026-07 | MIT | ❌ der Store mutiert BEWUSST in place (dokumentiertes Muster inkl. useMemo-Regeln) — immer würde genau dieses Fundament umdrehen |
| S-031 | zustand | 5.0.14 | 2026-05 | MIT | ❌ eigener `dbStore` + `useDB()` ist etabliert und überall verdrahtet; Wechsel = Massen-Refactor ohne Feature-Gewinn |

**Native Browser-APIs (die stärksten Funde dieses Dossiers — 0 Dependencies):**

| ID | API | Urteil |
|---|---|---|
| S-032 | `navigator.storage.persist()` | ⭐⭐ EIN Aufruf beim Boot schützt localStorage+IDB vor Browser-Eviction („Speicher knapp → Site-Daten löschen"). Für eine Local-First-App mit E2E-Tresor ist das DIE billigste Datenschutz-Versicherung. Dazu `estimate()` läuft schon im Leistungs-Monitor |
| S-033 | Web Locks API (`navigator.locks`) | ⭐ die dokumentierte Zwei-Sessions/Zwei-Tabs-Kollision (geteilter localStorage!) ist damit nativ lösbar: Schreib-Lock um `save()`, verhindert Last-Write-Wins-Datenverlust |
| S-034 | `BroadcastChannel` | ⭐ Tab-zu-Tab-Signal „DB geändert → neu laden" — heute überschreiben sich zwei offene Tabs stumm gegenseitig |
| S-035 | OPFS (Origin Private File System) | 👁 schnelles privates Dateisystem — Zukunftsoption für große Assets (Basis-Lexikon, Audio), erst bei echtem Druck |

**Prozess-Empfehlungen:**

| ID | Empfehlung | Begründung |
|---|---|---|
| S-036 | IDB-Konsolidierung: die ≥6 IDB-Stellen schrittweise auf EINE `utils/idb.ts` (mit S-023) ziehen — nur beim nächsten Anfassen, kein Big-Bang | Muster „EINE Quelle" (wie utils/canvas.ts); heute 6× dieselben Fehlerquellen |
| S-037 | localStorage-Fluchtplan dokumentieren: Reihenfolge, WAS bei 5-MB-Druck zuerst nach IDB zieht (lernVerlauf 400 T → Kandidat Nr. 1) | Die 400-Tage-Kappe (W34) hat den Druck erhöht; besser geplant als panisch |
| S-038 | Backup-Kette geprüft: autoBackup (7 rollierend, IDB) + Cloud-E2E + JSON-Export + schemaVersion 4 — **kein Handlungsbedarf**, gut aufgestellt | Ehrliches Scout-Urteil: hier ist nichts zu holen |
| S-039 | Schema-Laufzeitprüfung an den Grenzen → zod (siehe kandidaten.md §4, TOP 5) — Storage-seitig ist `heileListen()` die richtige zweite Verteidigungslinie | Validierung gehört VOR den Store, Heilung bleibt dahinter |
| S-040 | **Dossier-Fazit:** S-032 (persist) sofort — eine Zeile, großer Schutz; dann S-033/S-034 als kleiner „Multi-Tab-Sicherheit"-PR; Paket-Einbau (idb) nur im Zuge der Konsolidierung | Native vor Paket; das Dossier braucht im besten Fall NULL neue Dependencies |
