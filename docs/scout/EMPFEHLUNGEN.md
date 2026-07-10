# TEAM SCOUT — Empfehlungen (Stand 2026-07-10)

> Entscheidungsvorlage für den Betreiber. **Nichts davon ist installiert** — jede
> Zeile ist ein Vorschlag mit Freigabe-Gate. Detail-Prüfung je Kandidat (Kriterien,
> Zahlen, Integrationspläne à 3 Schritte): `docs/scout/kandidaten.md`.
> Regeln: Local-First-Boden bleibt · „wiederverwenden vor neu" · GPL/AGPL nie einbetten ·
> Einbau = kleiner Einzel-PR + `npm audit` + Bundle-Messung + E2E.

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

## Leitplanken für jeden Einbau (Übergabe an Team Quality)

1. Ein Paket = ein kleiner PR (Branch von `origin/main`), `npm audit` sauber,
   `tsc -b` + `oxlint` + `npm run build` grün, Bundle-Größe vorher/nachher notieren.
2. Vendor-Chunk-Split in `app/vite.config.ts` ggf. um das neue Paket ergänzen;
   `sw.js`-Cache bumpen; E2E-Fall in `tools/e2e/smoke.mjs` ergänzen.
3. EINE Import-Quelle je Paket (Muster `utils/canvas.ts`): z. B. `utils/sanitize.ts`
   für dompurify, `utils/date.ts` für date-fns — nie verstreute Direkt-Importe.
4. Vanilla-App (`/`, `js/*.js`) bleibt unangetastet — alle Empfehlungen betreffen
   nur die React-App.
