# TEAM SCOUT — Umsetzungs-Protokoll (Betreiber-Freigabe 2026-07-10)

> Der Betreiber hat die Umsetzung der Scout-Funde freigegeben („mach alles was du
> gefunden hast"). Dieses Protokoll hält ehrlich fest, was WIRKLICH eingebaut wurde,
> was sich bei der Code-Prüfung als BEREITS VORHANDEN herausstellte (Parallel-
> Sessions!) und was bewusst offen bleibt. Jeder Einbau: eigener Commit,
> `npm audit` 0 Schwachstellen, `tsc` + `oxlint` + Build + E2E grün.

## ✅ Eingebaut (diese Runde)

| Fund | Was gebaut wurde | Verifikation |
|---|---|---|
| **S-032 persist()** | `navigator.storage.persist()` beim Boot (main.tsx) — schützt localStorage+IndexedDB vor Browser-Räumung | tsc/Build ✅, E2E ohne Exceptions |
| **S-034 Tab-Sync** | BroadcastChannel `babat-red-db` im dbStore: speichernder Tab meldet, andere Tabs laden frisch — Ende des stummen Zwei-Tab-Überschreibens | E2E-Flows (Speichern) grün |
| **TOP 5 #1 dompurify** | `utils/sanitize.ts` = EINE Sanitize-Quelle (enge Inline-Allowlist, keine Attribute); alle 3 `dangerouslySetInnerHTML`-Stellen (RedTwin, RedKnowledgeDna, GrammatikStudio) umgestellt | npm audit 0, E2E grün |
| **TOP 5 #3 minisearch** | Fuzzy+Prefix-Suche in RED Memory (`sucheAlles`, WeakMap-Index-Cache, exakte Treffer behalten Vorrang) UND Tippfehler-Fallback in der Command-Palette | E2E grün |
| **TOP 5 #5 zod** | `database/validate.ts` (flaches Struktur-Schema, deutsche Meldungen) am Voll-DB-Import der Datenkontrolle — präziser Fehler statt späterem View-Crash | 4 Unit-Tests |
| **Platz 6 vitest-Trio** | vitest + happy-dom (dev-only), `npm test`; **27 Unit-Tests** für sm2, calcStreak, iso, BM25, editDistance/normAntwort/regexEscape, pruefeDbStruktur | 27/27 grün |
| **Bonus-Bugfix** | Das app-eigene Backup-Widget-Format `{schemaVersion, db}` wurde vom Datenkontrolle-Import als „Unbekanntes Format" ABGELEHNT — jetzt akzeptiert | Unit-Test + Code-Review |

## ✅ Eingebaut (Welle 2+3, gleiche Freigabe)

| Fund | Was gebaut wurde | Verifikation |
|---|---|---|
| **S-066 turndown** | `utils/htmlZuMarkdown.ts` + Paste-Handler im Notiz-Editor: Webseiten-Kopien werden beim Einfügen zu sauberem Markdown (Überschriften/Listen/Links); Listen-Einrückung auf projektübliches `- ` normalisiert; einfacher Text bleibt unangetastet | 4 Unit-Tests |
| **S-009 web-vitals** | `settings/webVitals.ts` (Boot-Hook, rein lokal, KEINE Telemetrie) + Ampel-Panel „Gefühlte Geschwindigkeit" im Leistungs-Monitor (LCP/INP/CLS mit offiziellen Schwellen) | tsc/Build/E2E ✅ |
| **S-002 visualizer** | `ANALYZE=1 npm run build` → `bundle-report.html` (Treemap, gzip-Größen); normale Builds unverändert (dev-only) | Build ✅ |
| **S-193 Badging API** | Fällig-Summe aller Modul-Badges landet aufs installierte PWA-Icon (`setAppBadge`, Feature-Detection, Effect in der Shell) | tsc/E2E ✅ |

## ✅ Daten-Paket (Betreiber-Auswahl 2026-07-10)

| Quelle | Ergebnis | Verifikation |
|---|---|---|
| **Tatoeba (S-276)** | Pipeline `lade-beispiele-tatoeba.mjs` existierte (Parallel-Session), war aber NIE gelaufen — downloads.tatoeba.org war damals per Proxy 403 geblockt, heute erreichbar. Erstmals ausgeführt: **826 echte Satzpaare kmr↔deu, 365 Basis-Lemmata mit Lernsatz** → `lexikon/beispiele.json` (CC-BY 2.0 FR, Attribution in LICENSE.md). App-Verdrahtung (LexikonService lazy) existierte schon | Pipeline-Log, Asset committet |
| **Wechselkurse (S-295/S-296)** | `WechselkursService` + 💱 Währungsrechner im Finance-Bereich „Vermögen": EZB-Referenzkurse via frankfurter.dev (CORS `*` aus der Sandbox VERIFIZIERT; SNB-API antwortet ohne CORS-Freigabe → dokumentierte Zweitwahl). 1 Abruf/Tag, localStorage-Stand, offline = letzter Stand mit Datum, „Bankkurse weichen ab"-Hinweis | 5 Unit-Tests (rechneUm), Live-Abruf verifiziert |
| **CommonVoice Kurmancî (S-278)** | ⚠️ EHRLICH OFFEN: Bulk-Download ist gated (API 401, Klick-Einwilligung nötig) — aus der Sandbox nicht automatisierbar. Weg dokumentiert: Betreiber lädt das kmr-Dataset 1× manuell, dann Pipeline nach Tatoeba-Muster | Reachability-Test dokumentiert |

## 🔄 Bei Prüfung als „existiert bereits" erkannt (Parallel-Sessions)

| Fund | Befund |
|---|---|
| TOP 5 #2 cmdk | Eigene Command-Palette (`RedOsCommandPalette.tsx`, Ctrl+K) existiert komplett — cmdk wäre Doppelung. Stattdessen wurde ihre Substring-Filterung um MiniSearch-Fuzzy ergänzt |
| Platz 8 react-error-boundary | `ViewErrorBoundary` existiert und umschließt in App.tsx bereits jedes Modul |
| S-233 Intl-CHF | `utils/format.ts` nutzt bereits `Intl.NumberFormat("de-CH")` |
| S-217 ical.js | Ein kompletter eigener `IcsService` (260 Z., Export UND Import inkl. RRULE-Mapping) existiert und ist in der KalenderView verdrahtet — ical.js wäre Doppelung |

## 🚫 Ehrlich verworfen (kein echtes Ziel im Code)

| Fund | Grund |
|---|---|
| TOP 5 #4 @tanstack/react-virtual | Die Basis-Lexikon-Liste rendert `slice(0, 60)` — es gibt aktuell KEINE ungebremste 17k-Liste. Wiedervorlage, falls je eine Voll-Listen-Ansicht entsteht |
| ibantools | Kein einziges IBAN-Feld in der App — Paket ohne Einsatzort wäre toter Ballast |
| zod an ziehPlan (RED MAX) | Die vorhandene Hand-Validierung + Reparatur-Schleife deckt den Fall bereits gleichwertig ab — Umschreiben ohne Gewinn |
| sw.js-Bump | Root-SW cached `/react/` bewusst NIE (sw.js Z. 23) und der React-SW ist network-first mit gehashten Assets — Bump wäre ein No-op an einer live-kritischen Datei |

## 📋 Offen für Folge-Runden (Freigabe je Posten empfohlen)

CH-Trio (swissqrbill + @zxing-Scan-Kette) · pdfjs-dist (PDF-Anzeige) ·
tesseract.js-OCR-Fallback · katex/mermaid (Brain, lazy) · driver.js-Touren ·
Embeddings-RAG via transformers.js (Opt-in-Projekt) · Workbox-Stufe-0
(eigenes Projekt mit Testrunde) · size-limit + knip (dev-only) ·
@axe-core/playwright in der Smoke-Suite · `Intl.Segmenter` im WortScanner ·
`<dialog>`-Migration der Modals · Daten-Paket (Tatoeba/CommonVoice/SNB).

## Verifikations-Stand (Abschluss Welle 1–3)

- `npm audit`: **0 Schwachstellen** (nach allen Installationen)
- `npx tsc -b`: sauber · `npx oxlint .`: 0 Fehler (nur vorbestehende Warnungen)
- `npm test`: **31/31 Unit-Tests grün** (neue Ebene!)
- `npm run build`: ✅ → `react/` frisch gebaut und committet
- `npm run test:e2e`: **32 Tabs + 4 Flows + 0 JS-Exceptions — komplett grün**
  (nach jeder Welle erneut gelaufen)
- Vanilla-App (`/`, `js/*.js`, root `sw.js`): **unangetastet**
- Neue Dependencies gesamt: dompurify · minisearch · zod · turndown · web-vitals
  (Laufzeit) + vitest · happy-dom · @types/turndown · rollup-plugin-visualizer
  (dev-only) — jede mit dokumentiertem Einsatzort, keine ohne Job
