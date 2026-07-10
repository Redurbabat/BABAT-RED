# TEAM SCOUT — Kandidaten-Prüfung (Stand 2026-07-10)

> **Auftrag:** Bewährte Open-Source-Bibliotheken finden, die BABAT RED klüger machen —
> prüfen, bewerten, empfehlen. **Nichts installieren, nichts einbetten** — die Freigabe
> liegt beim Betreiber. Ergebnis-Tabelle: `docs/scout/EMPFEHLUNGEN.md`.

## Prüfmethode (ehrlich dokumentiert)

- **Version / letzter Release / Lizenz / Paketgröße:** live aus der npm-Registry
  abgefragt (`npm view`, 2026-07-10). „Letzte Aktivität" = `time.modified` der Registry
  (letzte Veröffentlichung) — das ist der harte, überprüfbare Wartungs-Indikator.
- **Downloads/Woche:** live von `api.npmjs.org` (2026-07-10) — Verbreitungs-Signal.
- **Stars:** Größenordnung aus Trainingswissen (~2025), als „≈" gekennzeichnet.
  GitHub-API-Zugriff ist in dieser Session auf das eigene Repo beschränkt.
- **Bundle-Größe:** npm `unpackedSize` (installiert) live; min+gzip-Angaben sind
  Größenordnungen (≈) — vor einem Einbau per `npm run build` real nachmessen.
- **Sicherheit:** `npm audit` funktioniert nur gegen *installierte* Pakete — Scout
  installiert nichts. Ersatzweise geprüft: bekannte Advisory-Historie (Wissensstand)
  + aktive Wartung (verwaiste Pakete = größtes reales Risiko). Beim Einbau gilt:
  `npm install` → `npm audit` VOR dem Commit (Dependabot ist im Repo bereits aktiv
  und überwacht danach weiter).
- **Lizenz-Regel:** MIT/Apache-2.0/ISC = ✅ einbettbar · MPL-2.0 = ⚠️ nur unverändert
  als Dependency bzw. dev-only · GPL/AGPL = ❌ nie einbetten, nur Konzept-Vorbild.

## Ist-Stand der App (Grundlage jeder Bewertung)

| Bereich | Heute in BABAT RED |
|---|---|
| Suche | Eigenbau: BM25 in `app/src/utils/textRelevanz.ts` (66 Z., dependency-frei) + Substring-Volltext `sucheAlles` (RED Memory) |
| Navigation | 11 Domänen / >60 Tabs; `alleTabsMitMeta()` in `navigationRegistry` existiert schon — aber keine Schnell-Navigation per Tastatur |
| Datum/Zeit | Eigenbau `app/src/utils/date.ts` (22 Z., `iso()` = lokale Tagesgrenze); Historie von UTC/Lokal-Bugs (Audit 2026-07-09) |
| Formulare | Kontrollierte Inputs ohne Schema-Validierung; `schema.ts` ist nur Compile-Zeit-Typen — Importe (JSON-Backup, Anki-TXT, CSV, Graph-JSON) prüfen zur Laufzeit kaum |
| Lange Listen | Basis-Lexikon **17'289 Einträge**, 505+ Lernkarten, Notizen — alles ungefiltert ins DOM gerendert |
| Markdown | Eigener Renderer `apps/brain/wissen/components/Markdown.tsx` (kann [[Wikilinks]]); `dangerouslySetInnerHTML` an 3 Stellen (RedTwin, RedKnowledgeDna, GrammatikStudio) |
| Service Worker | Handgeschriebener `sw.js` (aktuell v91), Cache-Bump **manuell** bei jeder Änderung (harte Regel 4) |
| A11y | focus-visible-Regeln + aria-labels vorhanden; kein Fokus-Trap in Modals/Drawern |
| Toast | Eigenbau `app/src/components/Toast.tsx`, funktioniert |
| Diagramme | `recharts` ^3.9.2 **bereits installiert** + eigene Canvas-Engines (`utils/canvas.ts`) |

Bereits vorhandene Dependencies: react 19, recharts, d3, motion, three/@react-three,
maplibre-gl, tailwind 4. Frühere Entscheide, die Scout respektiert: Redux/RxDB/Dexie
abgelehnt (PDF-Review W22–24) · sql.js abgelehnt (~1 MB) · Local-First-Boden.

---

## 1. Suche über alle Module (fuzzy)

**Problem:** `sucheAlles` (RED Memory) ist reines Substring-Matching — Tippfehler
(„Gewonheit") oder Prefix-Suche finden nichts. Die BM25-Relevanz aus Welle 37 sortiert
gut, verzeiht aber ebenfalls keine Tippfehler.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe (unpacked) | Stars ≈ |
|---|---|---|---|---|---|---|
| **minisearch** | 7.2.0 | 2025-09 | MIT ✅ | 1,53 Mio | 134 kB → ≈7 kB min+gz | ≈5k |
| fuse.js | 7.4.2 | 2026-06 | Apache-2.0 ✅ | 10,5 Mio | 414 kB | ≈19k |
| @orama/orama | 3.1.18 | 2026-02 | Apache-2.0 ✅ | — | 2,2 MB | ≈9k |
| flexsearch | 0.8.212 | 2025-09 | Apache-2.0 ✅ | — | 2,3 MB | ≈13k |
| @leeoniya/ufuzzy | 1.0.19 | 2025-08 | MIT ✅ | 325k | 135 kB (≈3 kB min+gz) | ≈3k |

**Bewertung:**
- **MiniSearch = Empfehlung.** Dependency-frei, winzig, in-memory, kann Fuzzy +
  Prefix + Feld-Gewichtung + Auto-Suggest. Passt exakt auf den Anwendungsfall
  „einige tausend Dokumente im Browser durchsuchen". Letzter Release 2025-09 ist
  >6 Monate her, aber das Paket ist *fertig*, nicht verwaist (stabile 7.x, keine
  offenen kritischen Issues bekannt) — bei einer so kleinen, abgeschlossenen
  Bibliothek ist das akzeptabel.
- Fuse.js: beliebt, aber bei größeren Datenmengen (17k Lexikon-Einträge) messbar
  langsam (kein Index, scannt bei jeder Suche); wurde im PDF-Review W22–24 schon
  einmal als Dependency abgelehnt. Kein Grund, das Urteil zu kippen.
- Orama/FlexSearch: leistungsfähig, aber deutlich größer und API-komplexer — 
  Overkill für den Bedarf.
- uFuzzy: winzig und exzellent für „Liste von Strings", aber ohne Dokument-/
  Feld-Modell — müsste man um Feld-Logik herum selbst bauen (hat man mit BM25 schon).

**Integrationsplan (3 Schritte):**
1. `minisearch` installieren; in `MemorySucheService` einen MiniSearch-Index über
   die vorhandenen `sucheAlles`-Quellen bauen (gleiche Privat-Tabus: Tresor/Tagebuch/
   Intima bleiben draußen).
2. Suche mit `{ fuzzy: 0.2, prefix: true }` ausführen; BM25 (`textRelevanz.ts`)
   bleibt unangetastet für die KI-Kontext-Auswahl (zwei verschiedene Jobs).
3. E2E: Tippfehler-Suche („Gewonheit" → Gewohnheiten-Treffer) in `tools/e2e/smoke.mjs`.

---

## 2. Command-Palette (Cmd+K)

**Problem:** >60 Tabs in 11 Domänen — Navigation braucht heute viele Klicks.
`alleTabsMitMeta()` liefert bereits die komplette Tab-Liste mit Icons/Labels:
die Datenquelle für eine Palette existiert schon, nur die UI fehlt.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **cmdk** | 1.1.1 | 2025-08 | MIT ✅ | **42,3 Mio** | 601 kB → ≈10 kB min+gz | ≈12k |
| kbar | 0.1.0-beta.48 | 2025-07 | MIT ✅ | — | 601 kB | ≈5k |

**Bewertung:**
- **cmdk = Empfehlung.** De-facto-Standard (Basis von shadcn/Linear-artigen Paletten),
  ungestylt (fügt sich in den Wow-Look ein statt eigenes Design mitzubringen),
  React-19-kompatibel, riesige Verbreitung. Release 2025-08 = stabil-fertig, extrem
  breite Nutzung fängt Regressionen sofort ab.
- kbar: seit Jahren `0.1.0-beta.*` — dauerhafter Beta-Status ist ein Wartungs-Warnsignal. ❌
- Eigenbau wäre möglich (Liste + Filter), aber cmdk löst die schweren Teile
  (Tastatur-Navigation, aria-combobox, Scroll-Management) korrekt — genau das,
  was man beim Eigenbau erfahrungsgemäß falsch macht.

**Integrationsplan (3 Schritte):**
1. `cmdk` installieren; `components/CommandPalette.tsx` neu: Items aus
   `alleTabsMitMeta()` + Favoriten (`settings/favoriten.ts`) + zuletzt besucht
   (`zuletztTabs.ts`) — alles existiert schon.
2. Global Cmd+K/Ctrl+K in `RedOsShell` registrieren; Auswahl → vorhandenes
   `navigate()`; Modul-Flags respektieren (ausgeblendete Module nicht listen).
3. Später erweiterbar: Aktionen („Neue Notiz", „Ausgabe buchen") über die
   vorhandenen Schnell-Widget-Mutatoren. E2E: Cmd+K → „lexis" tippen → Enter → Tab offen.

---

## 3. Datums-/Zeit-Behandlung

**Problem:** Der UTC/Lokal-Mix hat schon echte Bugs erzeugt (Audit 2026-07-09:
ChallengeService, GesundheitWoche, LexisService). `utils/date.ts` (22 Z.) deckt
`iso()` ab, aber Wochen-/Monats-Arithmetik (Kalenderwochen, Heatmaps, Zinsrechnung)
ist über die Codebasis verstreut handgerechnet.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **date-fns** | 4.4.0 | 2026-05 | MIT ✅ | **90,2 Mio** | 10,9 MB installiert, aber **pro Funktion ≈0,3–2 kB** (tree-shakebar) | ≈36k |
| dayjs | 1.11.21 | 2026-05 | MIT ✅ | 56,7 Mio | 680 kB (≈3 kB Kern + Plugins) | ≈48k |
| luxon | 3.7.2 | 2025-09 | MIT ✅ | — | 4,6 MB (≈23 kB min+gz) | ≈16k |
| @js-temporal/polyfill | 0.5.1 | 2025-03 | ISC ✅ | — | 3,0 MB | — |

**Bewertung:**
- **date-fns = Empfehlung, aber gezielt statt flächig.** Reine Funktionen auf
  nativen `Date`-Objekten (kein neuer Datentyp im Code), perfekt tree-shakebar,
  arbeitet standardmäßig in **Lokalzeit** — genau die Semantik, die `iso()` als
  Projektregel festgelegt hat. Import nur der wirklich genutzten Funktionen
  (`startOfWeek`, `eachDayOfInterval`, `differenceInCalendarDays`, `addMonths` …).
- dayjs: klein, aber Plugin-System + Immutability-Fallen; Mehrwert gegenüber
  date-fns hier gering.
- Luxon: eigener DateTime-Typ → würde eine schleichende Migration erzwingen. ❌ Overkill.
- Temporal-Polyfill: die Zukunft (und ISC-Lizenz ok), aber 0.5.x + große Polyfill-Last —
  beobachten, noch nicht adoptieren.
- ⚠️ Wichtig: `utils/date.ts` bleibt die EINE Quelle der Tagesgrenzen-Wahrheit
  (Leit-Kommentar an `iso()` gilt weiter). date-fns ersetzt nur die verstreute
  Hand-Arithmetik *innerhalb* der Services — kein Massen-Refactor.

**Integrationsplan (3 Schritte):**
1. `date-fns` installieren; in `utils/date.ts` die benötigten Funktionen re-exportieren
   (eine Import-Quelle, Regel „EINE Quelle" wie bei `utils/canvas.ts`).
2. Nur bei *neuen* Features und beim *nächsten Anfassen* alter Datums-Arithmetik
   auf die Helfer umstellen (additiv, kein Big-Bang).
3. `npm run build` → Chunk-Größe vorher/nachher messen (Vendor-Split existiert schon).

---

## 4. Formulare & Validierung

**Problem:** Die eigentliche Bug-Quelle sind weniger die Formulare (kontrollierte
Inputs, überschaubar) als die **Laufzeit-Grenzen ohne Validierung**: JSON-Backup-Restore,
Anki-/CSV-Import, Graph-JSON-Import, Sidecar-/KI-Antworten. `schema.ts`-Typen prüfen
zur Laufzeit nichts; `heileListen()`/self-heal flicken nur bekannte Löcher.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **zod** | 4.4.3 | 2026-05 | MIT ✅ | **215,7 Mio** | 4,6 MB installiert → ≈14 kB min+gz (Kern; `zod/mini` tree-shakebar deutlich kleiner) | ≈40k |
| valibot | 1.4.2 | 2026-06 | MIT ✅ | — | 1,8 MB (≈1–5 kB tree-shaken) | ≈7k |
| react-hook-form | 7.81.0 | 2026-07 | MIT ✅ | 55,9 Mio | 1,4 MB (≈11 kB) | ≈43k |

**Bewertung:**
- **zod = Empfehlung** — als *Grenz-Validator*, nicht als Formular-Framework.
  Meistgenutzter Schema-Validator im Ökosystem (215 Mio DL/Wo), TypeScript-first:
  `z.infer<>` hält Schema und `schema.ts`-Typen synchron. Größter Hebel: Import-
  Pfade und KI-/Sidecar-JSON (z. B. `ziehPlan` in RED MAX bekäme statt Hand-Reparatur
  eine echte Schema-Prüfung mit präzisen Fehlermeldungen).
- valibot: kleiner im Bundle, gute Wahl — aber jüngeres Ökosystem; zods Verbreitung
  (Dokumentation, KI-Vertrautheit, Integrationen) wiegt die kB hier auf. Zweite Wahl.
- react-hook-form: solide, aber die App hat keine großen/verschachtelten Formulare —
  Nutzen aktuell gering. **Nicht empfohlen** (erst wenn ein echtes Formular-Monster
  entsteht).

**Integrationsplan (3 Schritte):**
1. `zod` installieren; `database/validate.ts` neu: zod-Schemas NUR für die
   Import-Grenzen (Backup-JSON, Anki-TXT-Zeilen, CSV-Zeilen, Graph-JSON, RED-MAX-Plan).
2. An jeder Import-Stelle `schema.safeParse()` vor dem Mutator; bei Fehler
   ehrliche Meldung statt stiller Datenmüll.
3. Schrittweise: neue redOs-States bei Anlage gleich mit Schema (self-heal bleibt,
   bekommt aber eine präzise Diagnose-Ebene). E2E: kaputtes Backup-JSON → saubere
   Fehlermeldung, DB unverändert.

---

## 5. Virtualisierte Listen

**Problem:** Basis-Lexikon = 17'289 Einträge; dazu Lernkarten, Notizlisten,
Papierkorb, Fällig-Queues. Ohne Virtualisierung rendert React alles ins DOM —
auf dem Handy (Mobile-First-Regel!) spürbar träge.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **@tanstack/react-virtual** | 3.14.5 | 2026-06 | MIT ✅ | 16,8 Mio | **52 kB** → ≈5 kB min+gz | TanStack ≈6k |
| react-window | 2.2.7 | 2026-02 | MIT ✅ | — | 209 kB | ≈17k |
| virtua | 0.49.2 | 2026-06 | MIT ✅ | 698k | 1,5 MB | ≈3k |

**Bewertung:**
- **@tanstack/react-virtual = Empfehlung.** Headless (kein eigenes Markup/Styling →
  Wow-Look bleibt), dynamische Zeilenhöhen (Notiz-Karten!), aktiv gewartet
  (Release 2026-06), winzig, React-19-tauglich.
- react-window 2.x: solide, aber komponentenbasiert (zwingt eigenes Markup auf) und
  historisch schwach bei dynamischen Höhen.
- virtua: schöne einfache API, aber kleinste Community der drei — bei einem
  Infrastruktur-Baustein zählt Verbreitung.

**Integrationsplan (3 Schritte):**
1. `@tanstack/react-virtual` installieren; zuerst GENAU EINE Liste umstellen:
   Basis-Lexikon-Liste in der LexisView (größter Schmerz, klar abgegrenzt).
2. Muster als kleine Wrapper-Komponente `components/standard/VirtuelleListe.tsx`
   festhalten (RED-Standard-Baukasten), dann Karteikasten/Notizlisten nachziehen.
3. E2E: 17k-Liste scrollt; DOM-Knoten-Zahl < 100 statt > 17'000 (messbar via
   Playwright `locator.count()`).

---

## 6. Markdown-Darstellung

**Problem:** Der eigene Renderer (`Markdown.tsx`) kann [[Wikilinks]] — das ist ein
Feature, kein Mangel. Das echte Risiko: `dangerouslySetInnerHTML` an 3 Stellen
(RedTwin, RedKnowledgeDna, GrammatikStudio) ohne Sanitizer. Notizen sind zwar
lokale Nutzerdaten, aber Inhalte kommen inzwischen auch aus KI-Antworten,
Crawl4AI-Ergebnissen und Importen → XSS-Fläche.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **dompurify** | 3.4.11 | 2026-06 | **MPL-2.0 ODER Apache-2.0** ⚠️→✅ | 49,4 Mio | 1,7 MB → ≈9 kB min+gz | ≈15k |
| react-markdown | 10.1.0 | 2025-03 | MIT ✅ | 25,1 Mio | 53 kB (+ remark/rehype-Kette ≈35 kB gesamt) | ≈14k |
| marked | 18.0.6 | 2026-07 | MIT ✅ | — | 451 kB | ≈34k |
| markdown-it | 14.3.0 | 2026-07 | MIT ✅ | — | 1,7 MB | ≈19k |

**Bewertung:**
- **DOMPurify = Empfehlung (Sicherheits-Pflichtbaustein).** Dual-Lizenz — die
  **Apache-2.0-Option wählen**, dann kein MPL-Thema. Referenz-Sanitizer (Cure53),
  aktiv gepatcht (die Bypass-Historie wird dort schnell geschlossen — genau deshalb
  Standard-Tool statt Eigenbau). Einsatz: JEDES `dangerouslySetInnerHTML` bekommt
  `DOMPurify.sanitize()` davor; ebenso der HTML-Ausgang des eigenen Markdown-Renderers.
- react-markdown: sauberste Architektur (rendert React-Elemente, **kein innerHTML**),
  aber: eigener Renderer müsste ersetzt und [[Wikilinks]] als remark-Plugin neu
  gebaut werden. Möglich, aber Aufwand M–L bei kleinem sichtbarem Gewinn →
  **Option für später**, wenn der Eigenbau-Renderer an Grenzen stößt (Tabellen,
  Fußnoten, Syntax-Highlighting).
- marked/markdown-it: erzeugen HTML-Strings → bräuchten sowieso DOMPurify;
  kein Vorteil gegenüber dem Bestand.

**Integrationsplan (3 Schritte, DOMPurify):**
1. `dompurify` installieren (Apache-2.0-Option in `docs/` vermerken);
   `utils/sanitize.ts` = EINE Quelle (`sanitizeHtml()` mit fester Allowlist).
2. Die 3 `dangerouslySetInnerHTML`-Stellen + Markdown-Renderer-Ausgang umstellen
   (rein additiv, Darstellung unverändert).
3. E2E: Notiz mit `<img onerror=…>`-Payload → wird entschärft gerendert, kein Alert.

---

## 7. Offline/Service-Worker-Qualität (Workbox)

**Problem:** `sw.js` ist handgeschrieben; der manuelle Cache-Bump (v91!) ist die
fehleranfälligste Stelle des Deploy-Prozesses (harte Regel 4 existiert nur deshalb).
Workbox + `vite-plugin-pwa` würden Precache-Manifeste mit Datei-Hashes automatisch
generieren — Bump-Vergessen unmöglich.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| workbox-precaching | 7.4.1 | 2026-05 | MIT ✅ | 8,1 Mio | 366 kB | ≈16k |
| vite-plugin-pwa | 1.3.0 | 2026-05 | MIT ✅ | — | 242 kB (dev-only) | ≈4k |

**Bewertung: technisch top, aber hohes Umbau-Risiko.** Der eine `sw.js` am Repo-Root
bedient BEIDE Apps (Vanilla `/` + React `/react/`), und die Vanilla-App ist die
produktive App des Nutzers (harte Regel 1). `vite-plugin-pwa` kann nur den
React-Build abdecken → der SW müsste aufgeteilt/umgebaut werden, mit realem Risiko,
Nutzern kaputte Caches auszuliefern. **Empfehlung: als geplantes Einzel-Projekt
(eigener PR, eigene Test-Runde) — nicht nebenbei.** Nutzen 4, Risiko 4.

**Integrationsplan (3 Schritte, wenn freigegeben):**
1. Stufe 0 risikofrei: `workbox-build` als *Dev-Werkzeug*, das beim Build die
   Precache-Liste + Hash in den bestehenden `sw.js` injiziert (Bump automatisiert,
   Laufzeit-Code bleibt der bewährte Eigenbau).
2. Erst danach optional Laufzeit-Umstellung auf `workbox-precaching` für `/react/`.
3. Ausgiebig testen: alter Cache → Update → harte Neuladung; Rollback-Plan (alte
   sw.js-Version) bereithalten.

---

## 8. Zugänglichkeit (Fokus-Management)

**Problem:** Modals/Drawer (☰-Drawer, Dialoge, Intima-Gate) fangen den Fokus nicht —
Tab wandert in den Hintergrund. `focus-visible`-Styles existieren schon (W13–17).

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| **focus-trap** | 8.2.2 | 2026-06 | MIT ✅ | 4,6 Mio | 834 kB → ≈5 kB min+gz | ≈4k |
| @radix-ui/react-dialog | 1.1.19 | 2026-07 | MIT ✅ | — | 92 kB | Radix ≈17k |
| react-aria | 3.50.0 | 2026-06 | Apache-2.0 ✅ | — | **14,7 MB** | ≈14k |

**Bewertung:**
- **focus-trap = Empfehlung**: kleinster Eingriff, framework-frei, an bestehende
  Modals andockbar ohne deren Markup zu ändern.
- Radix Dialog: exzellent, aber ersetzt die eigenen Modal-Komponenten → größerer
  Umbau. Option, falls Modals ohnehin neu gebaut werden.
- react-aria: riesig; nur bei einem Komplett-Redesign des Komponentensystems sinnvoll. ❌
- **Zusatz-Fund (dev-only):** `@axe-core/playwright` (axe-core, MPL-2.0 — dev-only,
  wird nicht eingebettet → Lizenz ok) würde in die bestehende E2E-Suite
  (`tools/e2e/smoke.mjs`) automatische A11y-Audits je Tab einhängen. Billig, wirksam.

**Integrationsplan (3 Schritte):**
1. `focus-trap` installieren; kleiner Hook `useFocusTrap(ref, aktiv)` in
   `components/standard/`.
2. In Drawer + Dialog-Komponenten aktivieren (Escape schließt, Fokus kehrt zurück).
3. Optional dev-only: `@axe-core/playwright` in die Smoke-Suite (Report je Tab,
   erst nur loggen, nicht failen).

---

## 9. Toast/Feedback-System

**Problem:** Eigentlich keins — `components/Toast.tsx` existiert und funktioniert;
Dashboard-Widgets nutzen bewusst Inline-Status (dokumentierte Regel).

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| sonner | 2.0.7 | 2025-08 | MIT ✅ | 47,8 Mio | 166 kB (≈8 kB) | ≈11k |
| react-hot-toast | 2.6.0 | 2025-08 | MIT ✅ | — | 203 kB | ≈10k |

**Bewertung: NICHT empfohlen.** „Wiederverwenden vor neu" (Nutzer-Regel) —
der Eigenbau deckt den Bedarf. sonner wäre nur gerechtfertigt, wenn Stapel-Toasts,
Promise-Toasts („speichert… ✓") oder Undo-Aktionen zum echten Bedarf werden.
Als Referenz notiert, Nutzen 2 / Risiko 1.

---

## 10. Diagramm-Verbesserungen

**Problem:** Recharts ^3.9.2 ist installiert und im Einsatz; eigene Canvas-Engines
für Spezialfälle (Universum, Galaxy, Heatmaps) existieren. Grenze von Recharts:
große Zeitreihen (lernVerlauf jetzt 400 Tage, Finanz-Historie wächst) — SVG-basiert
wird das ab einigen tausend Punkten träge.

| Kandidat | Version | Letzte Akt. | Lizenz | Downloads/Wo | Größe | Stars ≈ |
|---|---|---|---|---|---|---|
| uplot | 1.6.32 | 2025-03 | MIT ✅ | 395k | 545 kB → ≈12 kB min+gz | ≈10k |
| chart.js | 4.5.1 | 2025-10 | MIT ✅ | — | 6,2 MB | ≈66k |
| echarts | 6.1.0 | 2026-05 | Apache-2.0 ✅ | — | **60,3 MB** | ≈63k |

**Bewertung: aktuell NICHT nötig.** Recharts reicht für die heutigen Datenmengen;
ein zweites Chart-System wäre Doppelung (Regel: nichts doppeln). **Vormerkung:**
Wenn eine konkrete View mit >2'000 Punkten ruckelt, ist **uPlot** der richtige
Spezialist (winzig, Canvas, extrem schnell, MIT) — als *Ergänzung nur für diese
eine View*, nicht als Ersatz. echarts (60 MB unpacked) und chart.js brächten
Doppelung ohne Not. Nutzen 2 / Risiko 2 (Doppelungs-Gefahr).

---

## Lizenz-Sonderfälle & GPL-Merkliste

- **DOMPurify**: Dual „MPL-2.0 OR Apache-2.0" → bei Einbau ausdrücklich die
  **Apache-2.0-Option** dokumentieren (z. B. in `docs/scout/` + LICENSE-Hinweis).
- **axe-core** (in `@axe-core/playwright`): MPL-2.0 — als **dev-only**-Werkzeug ok
  (wird nicht ins Produkt eingebettet, nur unverändert genutzt).
- **Keine GPL/AGPL-Kandidaten in der Endauswahl.** Bekannte AGPL-Fälle im Umfeld
  (Maxun — bereits im Sidecar-Katalog als ⚠️ markiert) bleiben Andock-Dienste,
  nie eingebetteter Code. Sollte künftig ein GPL-Projekt als Konzept-Vorbild
  dienen (wie Marble/ODbL bei der Lexis-Graph-Engine), gilt das dokumentierte
  Clean-Room-Muster: Prinzip lernen, Code/Daten NICHT kopieren.
