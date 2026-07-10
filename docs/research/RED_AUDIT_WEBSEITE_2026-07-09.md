# 🔍 RED Website-Vollaudit — 2026-07-09

Auftrag: „die gesamte Webseite analysieren, Bugs finden, doppelte Karten, alles
verbessern + 500 Verbesserungen/Ideen". Vorgehen: 2 systematische Audits
(Bug-Muster über 583 TS/TSX-Dateien mit 12 Fehler-Mustern, alle 163 useMemo-Stellen
einzeln klassifiziert · UX-/Duplikat-Audit über Navigation, Kataloge, Assets) +
mechanische Checks (Registries, Lexikon-Assets, IDs). Die Ideen-Sammlung steht in
**`docs/blueprint/BABAT_RED_500_IDEEN.md`** (500 Ideen, 20 Bereiche à 25).

## 1) Bug-Funde (Bug-Muster-Audit) — Status

| # | Schwere | Fund | Fix |
|---|---------|------|-----|
| 1 | HOCH | **UTC/Lokal-Datums-Mix**: `utils/date.ts iso()` = lokal, aber ~35 Stellen nutzen `toISOString().slice(0,10)` (UTC). Belegte Inkonsistenz-Paare: ChallengeService (Abhaken 00:00–02:00 CH-Zeit → Vortag), GesundheitWoche-Achse (UTC) vs GesundheitService-Einträge (lokal) → Abend-Eintrag unsichtbar, LexisService.isoHeute (UTC) vs FsrsService (lokal) → zwei Tagesgrenzen in RED Path | ✅ **behoben**: die 3 Paare auf `utils/date.iso()` umgestellt + Leit-Kommentar an `iso()`. Rest = 500er-Liste #321 (Zeitzonen-Audit). ⚠️ Bestandsdaten: Tagesgrenze verschiebt sich um max. 1 Tag — kein Datenverlust, Streak kann sich einmalig ±1 ändern |
| 2 | MITTEL | **Chat-Race** RedAiView + ReberChat: `find(...)!` nach `await` — „🧹 Leeren" während laufender Antwort → TypeError, Antwort weg | ✅ behoben: Guard legt Chat neu an; Leeren-Button während `laedt` disabled |
| 3 | MITTEL | RedLexisGraph: `useMemo([nodes])` auf geteilter Ref (`getNodes`), addNode/seedPaket pushen in place → Sprachen/Level-Chips stale | ✅ behoben: Deps `[db]` + Begründungs-Kommentar |
| 4 | MITTEL | WissenView: `update(seedVorlagen())` in der **Render-Phase** (Store-Write + Listener-Fanout während Render) | ✅ behoben: in `useEffect` verschoben |
| 5 | NIEDRIG | RedArena: anonymer `pointerdown`-Listener ohne Cleanup | ✅ behoben: benannt + `removeEventListener` |

**Geprüft & sauber** (Belege aus dem Audit): alle ~25 Divisionen guarded ·
alle 6 `JSON.parse(localStorage)` in try/catch · Index-Keys nur auf statischen
Listen · keine Mutator-Writes auf `lese*`-Kopien · 8 Doppel-ID-Verdachtsfälle =
False Positives · alle 13 setInterval + RAF-Loops mit Cleanup · keine echten
`||`-0-Verluste.

## 2) UX-/Duplikat-Funde — Status

| # | Fund | Fix |
|---|------|-----|
| 1 | TTS spricht **Kurdisch mit deutscher Stimme** (Sprachlabor nutzte VoiceService, hart `de-DE`) | ✅ behoben: Sprachlabor → sprachbewusster `AudioService.sprich(text, sprache)` |
| 2 | „anatomy/Human" doppelt in der Nav (universe + health) | ✅ behoben (Universe-Eintrag raus, Health behält Anatomie) |
| 3 | Kalender: **zwei ICS-Export-Buttons** (Hero + Export-Station) | ✅ behoben: Hero-Button raus, Export-Station bleibt |
| 4 | Kalender: eigener `downloadBlob` statt portabel-Helfer | ✅ behoben: `ladeHerunter` aus utils/portabel (EINE Quelle) |
| 5 | Lexikon-Asset `kurmanci.json`: 4 Fast-Duplikate (Groß/Klein, Trailing-Space) | ✅ behoben: 17293→17289, Pipeline `merge-wiktionary.py` dedupliziert jetzt selbst |
| 6 | **Streak-Semantik inkonsistent**: GewohnheitenService (heute offen → 0) vs HealthOsService (tolerant) | ✅ behoben: EINE tolerante `calcStreak` (heute offen → ab gestern zählen), HealthOs nutzt sie |
| 7 | 7 lokale `mische()`/Shuffle-Kopien in Quiz-Views | 📋 verschoben (500er-Liste, Konsolidierung `utils`) |
| 8 | 3 fast identische Jahres-Heatmap-Implementierungen | 📋 verschoben (500er-Liste) |
| 9 | Settings-Nav: `settings` UND `einstellungen` rendern **dieselbe View** | ✅ behoben: ein Eintrag „Einstellungen"; Tab `einstellungen` bleibt für Alt-Links gültig |
| 10 | AI-Nav: Labels **über Kreuz** — Tab `council` (Übersicht) hieß „Rat", Tab `rat` (Agenten-Rat) hieß „Council" | ✅ behoben: council=„Übersicht", rat=„Rat" |
| 11 | 2 CSV-Parser (utils/portabel + Kalender CsvService) | 📋 verschoben (500er-Liste) |
| 12 | Sprachlabor: `new RegExp(wort.wort)` **un-escaped** → Crash bei Wörtern mit `( ) ? *` | ✅ behoben: `regexEscape()` NEU in utils/text (auch LexisSchreiben umgestellt) |
| 13 | Intima-Quiz: identische Frage in `aufklaerung` UND `verhuetung2` | ✅ behoben: verhuetung2 fragt jetzt nach hormonfreier Methode |
| 14 | QuizRunner-Logik in 4 Views dupliziert | 📋 verschoben (500er-Liste) |
| 15 | 3 Icon-Buttons ohne `aria-label` (GraphQuiz ✕, Challenges 🗑, RED Code 🔀/🗑) | ✅ behoben |

## 3) Bewusst verschoben (Konsolidierungen, je eigener kleiner PR)

Nicht in dieser Runde, um die produktive App nicht mit einem Riesen-Diff zu
gefährden — dokumentiert in der 500er-Liste:
- `mische()`-Vereinheitlichung (7 Kopien → `utils`), QuizRunner-Extraktion,
  Heatmap-Komponente, CSV-Parser-Vereinheitlichung, `ladeBlobHerunter`-Helfer.
- **Zeitzonen-Restaudit** (#321): die übrigen ~30 UTC-Stellen sind je Bereich
  in sich konsistent (schreiben+lesen dieselbe Grenze) und daher ungefährlich;
  Umstellung nur bereichsweise mit Test.

## 3b) Nach-Audit 2026-07-10 (TEAM QUALITY, TQ-W5) — 12 Muster über die 92 seit dem Audit NEUEN Dateien

3 parallele Prüfläufe (Finanzen/Gym/Lernen · Kalender/Cloud/Utils · Lexis/Dashboard).
Finanzen/Gym/Lernen: **sauber** (Code bereits gegen die Musterklasse gehärtet).

| # | Schwere | Fund | Fix |
|---|---------|------|-----|
| 1 | MITTEL-HOCH | IcsService `unescapeIcsText`: `\\n` wurde VOR `\\\\` aufgelöst → „C:\\neu" wird beim ICS-Re-Import zu „C:"+Zeilenumbruch+„eu" (stille Datenkorruption) | ✅ Single-Pass-Decoder (eine Regex, Roundtrip-verifiziert) |
| 2 | MITTEL | Monats-Wiederholung ab Tag 29–31: `setMonth(+1)` rollte über „Feb 31" auf den 3. März und blieb dort (KalenderService `expandEvents` + RecurrencePreviewService) | ✅ `naechsterMonat(d, ankerTag)` — Anker-Tag bleibt, kurze Monate klemmen (31.01. → 28.02. → 31.03. …) |
| 3 | NIEDRIG | Jahres-Wiederholung am 29.02. verschwand in Nicht-Schaltjahren still (ungültiger Datumsstring) | ✅ `jahresDatum()` → 28.02. als Ausweichtag (beide Services) |
| 4 | MITTEL | `spaceLiveStatus`: „heute bearbeitet" verglich lokales Heute mit UTC-`geaendert` → abends (22–24 Uhr CH) falsche Kachel-Zahl | ✅ `iso(new Date(geaendert))` = lokale Tagesgrenze |
| 5 | MITTEL | LexisStatsPanel-Heatmap: Achse UTC, `lernVerlauf`-Keys lokal → nach Mitternacht alles um 1 Tag verschoben | ✅ Achse auf `iso()` (lokal) |
| 6 | MITTEL | LexisSchreiben SatzTraining+SatzbauPuzzle: `update(lexisBonusXp())` in der RENDER-Phase → Listener-Fanout beim Rendern + doppelte XP unter StrictMode | ✅ in `useEffect` verschoben (beide) |
| 7 | NIEDRIG | LexisAudio: kein `speechSynthesis.cancel()` beim Unmount → TTS sprach nach Tab-Wechsel weiter | ✅ Cleanup-Effect mit `stummSchalten()` |
| 8 | NIEDRIG | MinimalPaare: 900-ms-`setTimeout` ohne Cleanup → setState nach Unmount | ✅ Timer-Ref + Cleanup |
| 9 | NIEDRIG | KreditTracker: `bezahlteMonate / laufzeitMonate` ohne 0-Guard (nur via manipuliertem Restore erreichbar) | ✅ `Math.max(1, …)` |

Timezone-Caveat (dokumentiert, KEIN Fix): Kalender nutzt durchgängig `new Date("YYYY-MM-DD")`
(UTC-Mitternacht) + `iso()` lokal — für die CH-Zielzeitzone immer korrekt, nur bei Geräten in
negativen UTC-Offsets um −1 Tag; in sich konsistent, daher belassen (500er #321 Zeitzonen-Audit).

## 4) Verifikation dieser Runde

`tsc -b` 0 · `oxlint` 0 neue Warnungen in geänderten Dateien · `vite build` ok ·
Struktur-Validator ok · gezielter Fix-E2E 7/7 grün (Regex-Wort „(test)",
lokale Tagesgrenze, 1 ICS-Button, Seed-im-Effect, Graph-Chips, tolerante Streak,
0 Exceptions) · Smoke-Suite 27 Tabs + 5 Flows grün · sw.js v68.
