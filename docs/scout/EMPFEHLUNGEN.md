# TEAM SCOUT — Empfehlungen (Stand 2026-07-10, v2 nach 300er-Runde)

> Entscheidungsvorlage für den Betreiber. **Nichts davon ist installiert** — jede
> Zeile ist ein Vorschlag mit Freigabe-Gate. Detail-Prüfung je Kandidat (Kriterien,
> Zahlen, Integrationspläne à 3 Schritte): `docs/scout/kandidaten.md`; Tiefen-Dossiers
> je Bereich: `docs/scout/dossiers/` (305 nummerierte Einträge, Index:
> `AENDERUNGSLOG.md`); Konzept-Vorbilder: `konzept-vorbilder.md`; offene Daten:
> `datenquellen.md`.
> Regeln: Local-First-Boden bleibt · „wiederverwenden vor neu" · GPL/AGPL nie einbetten ·
> Einbau = kleiner Einzel-PR + `npm audit` + Bundle-Messung + E2E.

> **⚡ UMSETZUNGS-STATUS (2026-07-10, nach Betreiber-Freigabe):** TOP 5 #1 dompurify ✅
> eingebaut · #2 cmdk 🔄 Eigenbau-Palette existierte, Fuzzy nachgerüstet · #3 minisearch ✅
> eingebaut · #4 react-virtual 🚫 kein Ziel (Liste gekappt) · #5 zod ✅ eingebaut ·
> Platz 6 vitest ✅ (27 Tests) · Platz 7 Storage-APIs ✅ · Platz 8 Boundary 🔄 existierte.
> Details + offene Posten: **`UMSETZUNG.md`**.

## 🏆 TOP 5 — sofort lohnend

| # | Empfehlung | Warum jetzt |
|---|---|---|
| 1 | **dompurify** (Sanitizer) | Schließt die einzige echte *Sicherheitslücke* der Liste: 3× `dangerouslySetInnerHTML` + Markdown-HTML ohne Sanitizer, während Inhalte inzwischen auch aus KI/Crawler/Importen kommen. ≈9 kB, 1 Datei (`utils/sanitize.ts`), null Risiko fürs Verhalten. |
| 2 | **cmdk** (Command-Palette Cmd+K) | Größter spürbarer UX-Sprung pro Aufwand: >60 Tabs, und die Datenquelle (`alleTabsMitMeta()` + Favoriten + zuletzt-Tabs) existiert schon — es fehlt nur die Palette. De-facto-Standard, ungestylt → Wow-Look bleibt. |
| 3 | **minisearch** (Fuzzy-Suche) | Macht RED Memory tippfehler-tolerant (heute: reines Substring-Match). Dependency-frei, ≈7 kB, ergänzt die BM25-Relevanz statt sie zu ersetzen. |
| 4 | **@tanstack/react-virtual** (Listen) | 17'289 Lexikon-Einträge landen heute komplett im DOM — auf dem Handy (Mobile-First-Regel) der größte messbare Performance-Hebel. Headless, ≈5 kB. |
| 5 | **zod** (Laufzeit-Validierung) | Die Import-Grenzen (Backup-JSON, Anki/CSV, Graph-JSON, KI-Plan-JSON) prüfen heute kaum — zod gibt präzise Fehler statt stillem Datenmüll und hält Schemas mit den TS-Typen synchron. |

**Empfohlene Reihenfolge:** 1→2→3→4→5, je ein eigener kleiner PR. Danach die
2–3 vom Betreiber gewählten Posten an Team Quality zum echten Einbau geben.

## Gesamt-Tabelle (sortiert nach Nutzen/Risiko-Verhältnis)

| Problem | Empfohlenes Paket | Lizenz | Aufwand | Nutzen (1–5) | Risiko (1–5) |
|---|---|---|---|---|---|
| HTML-Injection absichern (Markdown, 3× innerHTML) | **dompurify** | Apache-2.0 (Dual-Option) ✅ | S | 5 | 1 |
| Command-Palette (Cmd+K) über alle Tabs | **cmdk** | MIT ✅ | S–M | 5 | 1 |
| Fuzzy-Suche über alle Module | **minisearch** | MIT ✅ | S–M | 4 | 1 |
| Lange Listen virtualisieren (17k Lexikon u. a.) | **@tanstack/react-virtual** | MIT ✅ | M | 4 | 1 |
| Laufzeit-Validierung an Import-/KI-Grenzen | **zod** | MIT ✅ | M | 4 | 2 |
| Fokus-Management in Modals/Drawern | **focus-trap** | MIT ✅ | S | 3 | 1 |
| A11y-Audit in der E2E-Suite (dev-only) | **@axe-core/playwright** | MPL-2.0 (nur dev) ⚠️ ok | S | 3 | 1 |
| Datums-Arithmetik vereinheitlichen | **date-fns** (gezielt, via `utils/date.ts`) | MIT ✅ | M | 3 | 2 |
| SW-Cache-Bump automatisieren | **workbox-build** (Stufe 0), später workbox-precaching | MIT ✅ | L | 4 | 4 |
| Markdown-Renderer ersetzen | react-markdown (nur falls Eigenbau an Grenzen stößt) | MIT ✅ | M–L | 2 | 2 |
| Große Zeitreihen-Charts | uplot (nur bei konkretem Ruckel-Fall, als Ergänzung) | MIT ✅ | M | 2 | 2 |
| Toast/Feedback vereinheitlichen | ❌ keins — Eigenbau `Toast.tsx` deckt den Bedarf | — | — | 2 | 1 |
| Formular-Framework | ❌ react-hook-form derzeit nicht nötig | — | — | 2 | 2 |

**Aufwand:** S = Stunden · M = 1–2 Tage · L = eigenes Projekt mit Testrunde.

## Ausdrücklich NICHT empfohlen (geprüft und verworfen)

| Kandidat | Grund |
|---|---|
| fuse.js | Kein Index → langsam bei 17k Einträgen; als Dependency bereits im PDF-Review W22–24 abgelehnt |
| kbar | Dauerhafter Beta-Status (0.1.0-beta.48) = Wartungs-Warnsignal |
| luxon / Temporal-Polyfill | Eigener Datentyp bzw. 0.5.x-Reife → erzwingt Migration ohne Not |
| react-aria (voll) | 14,7 MB-Ökosystem — nur bei Komponentensystem-Neubau sinnvoll |
| echarts / chart.js | Doppelung zu vorhandenem Recharts + Canvas-Engines |
| sonner / react-hot-toast | „Wiederverwenden vor neu": eigener Toast funktioniert |
| GPL/AGPL-Projekte | Nie einbetten — nur Clean-Room-Konzeptstudium (Muster: Marble/ODbL bei Lexis-Graph) |

## v2-Ergänzungen aus der 300er-Runde (S-299…S-305)

**S-299 · TOP-10-Erweiterung** — die TOP 5 oben bleiben; direkt dahinter reihen sich
aus den Dossiers:

| Platz | Empfehlung | Quelle | Warum |
|---|---|---|---|
| 6 | **vitest + happy-dom + fake-indexeddb** (alle dev-only) | S-197/S-199/S-200 | Größte Qualitätslücke: 0 Unit-Tests bei 100+ deterministischen Services |
| 7 | **`navigator.storage.persist()` + Web Locks + BroadcastChannel** (0 Dep.) | S-032…S-034 | Eviction-Schutz + Zwei-Tab-Datenverlust-Schutz — je wenige Zeilen |
| 8 | **react-error-boundary** | S-180 | Modul-Crash reißt nicht mehr die Shell um; dockt an Fehler-Log an |
| 9 | **swissqrbill + ibantools + @zxing/browser** (CH-Trio) | S-091/S-092/S-138 | QR-Rechnung erzeugen UND scannen — das Schweiz-Alleinstellungsmerkmal |
| 10 | **pdfjs-dist** (lazy) | S-130 | Schließt die dokumentierte „Reader/Dokumente können kein PDF"-Lücke |

**S-300 · Native-Web-API-Erkenntnis (wichtigste Querschnitts-Korrektur):**
`<dialog>` (natives Fokus-Management!), View Transitions, `content-visibility`,
Popover API, scroll-snap, `Intl.Segmenter`, CompressionStream, `crypto.randomUUID()`
— rund 6 potenzielle Dependencies sind heute Browser-Bordmittel. Ehrliche Korrektur
zu Runde 1: **vor focus-trap erst `<dialog>`-Umzug prüfen** (S-186). Details:
`dossiers/ui-bausteine.md` + `dossiers/i18n-utils.md`.

**S-301 · Lizenz-Warnliste aktualisiert:** genanki-js = AGPL ❌ (nie einbetten;
Anki-TXT-Weg existiert) · tldraw = Sonderlizenz ❌ (Excalidraw MIT ist die freie
Wahl) · Outline = BSL ❌ · jszip = Dual MIT/GPL → MIT-Option ✅ · ibantools =
Dual MIT/MPL → MIT-Option ✅ · DOMPurify → Apache-Option ✅ · ical.js/axe-core =
MPL-2.0 ⚠️ als unveränderte (Dev-)Dependency vertretbar.

**S-302 · Domänen-Schnellwahl** (je Bereich der EINE nächste Schritt):
Finance → CH-Trio (S-091 ff.) · Learning → driver.js-Touren + FSRS-Benchmark
(S-050/S-052) · Brain → turndown + katex (S-066/S-072) · KI → gpt-tokenizer, dann
Embeddings-Opt-in (S-112/S-109) · Dateien → pdfjs-dist + Scan-Kette (S-130/S-141) ·
Atlas → pmtiles-Offline-Karte (S-151) · Kalender → ical.js-Import (S-217) ·
Universe/i18n/Storage → nur native APIs, null Pakete.

**S-303 · Prozess-Paket** (keine Dependencies): Pre-Push-Hook lokal (S-209),
Bundle-Budget im E2E (S-014), Fehler-Log→Regressionstest-Schleife (S-215),
Quartals-npm-audit + Modellkatalog-Pflege (S-213/S-124).

**S-304 · Daten-Paket:** Tatoeba-Beispielsätze (CC-BY) + CommonVoice-Kurmancî-Audio
(CC0!) + SNB-Wechselkurse — drei lizenz-einfache Quellen, die echte Feature-Lücken
schließen, ohne eine Zeile Fremdcode (`datenquellen.md`).

**S-305 · Scout-Selbstverpflichtung:** Wiedervorlage-Rhythmus quartalsweise
(Registry-Daten altern); jede Empfehlung, die Team Quality einbaut, wird in den
Dossiers mit ✅-Status nachgeführt (Muster 500er-Liste).

## Leitplanken für jeden Einbau (Übergabe an Team Quality)

1. Ein Paket = ein kleiner PR (Branch von `origin/main`), `npm audit` sauber,
   `tsc -b` + `oxlint` + `npm run build` grün, Bundle-Größe vorher/nachher notieren.
2. Vendor-Chunk-Split in `app/vite.config.ts` ggf. um das neue Paket ergänzen;
   `sw.js`-Cache bumpen; E2E-Fall in `tools/e2e/smoke.mjs` ergänzen.
3. EINE Import-Quelle je Paket (Muster `utils/canvas.ts`): z. B. `utils/sanitize.ts`
   für dompurify, `utils/date.ts` für date-fns — nie verstreute Direkt-Importe.
4. Vanilla-App (`/`, `js/*.js`) bleibt unangetastet — alle Empfehlungen betreffen
   nur die React-App.
