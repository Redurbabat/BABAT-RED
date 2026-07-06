# RED Audit nach der Engineering Constitution — 2026-07-06

> Voll-Audit der gesamten Codebasis nach `RED_CONSTITUTION.md` (v1.0).
> Methode: 3 parallele Tiefen-Scans (Duplikate · toter Code/verwaiste Dateien ·
> Halbfertiges/Bundle/Vanilla) über `app/src` (226 TS/TSX-Dateien), `js/`
> (30 Dateien, 10'749 Zeilen), `docs/`, `brain/`, Repo-Root, `react/`-Build.
>
> **In diesem PR wurde NICHTS gelöscht.** Diese Liste ist die Entscheidungs-
> grundlage — der Nutzer wählt aus, jede Umsetzung wird ein eigener kleiner PR.
> Jede Position mit Begründung + Risiko (Regel 17).

## Gesamtbild (ehrlich)

Die Codebasis ist in besserem Zustand als bei den meisten gewachsenen
Projekten: **kein einziger toter Datei-Orphan in `app/src`**, EINE SM-2-Engine,
EIN KI-Wrapper, EIN Toast, zentrales Graph-Datenmodell, alles Halbfertige ist
ehrlich beschriftet. Die echten Befunde: 1 großes Funktions-Duplikat
(Sprachen↔Lexis), kopierte Canvas-Helfer, 1 toter Build-Ordner, 3.2 MB
regenerierbarer Tool-Output im Git und ein 452-kB-JSON im Bundle.

---

## 🗑 A. Sollte weg (sicher — keine Funktion verliert etwas)

| # | Was | Begründung | Risiko |
|---|-----|-----------|--------|
| A1 | **`dist/`** (88 kB, Repo-Root) | Verwaister, unvollständiger Alt-Build (HTML ohne JS-Bundle). Vite baut seit langem nach `../react` (`app/vite.config.ts` → `outDir`), 0 Verweise im Repo. | **Niedrig** — reiner Müll. |
| A2 | **`graphify-out/` aus Git-Tracking** (3.2 MB) | Tool-Output vom 2026-07-02 (veraltet), jederzeit per `npm run graph` reproduzierbar. Kein Laufzeit-/Build-Bezug. Bleibt lokal nutzbar — nur `.gitignore` statt Commit. | **Niedrig** — CLAUDE.md-graphify-Workflow funktioniert lokal weiter. |

## 🔀 B. Duplikate → zu EINER Quelle zusammenführen

| # | Was | Befund | Empfehlung |
|---|-----|--------|-----------|
| B1 | **Bereich „Sprachen" ↔ „RED Lexis"** (größter Fund) | Beide live im Learning-Nav. `sprachen/` hat ein EIGENES, älteres Vokabel-/Quiz-System OHNE SM-2 (`vokabAntwort` mit tries/richtig), eigene Streak/XP — der funktionale Alt-Zwilling von LEXIS. | Inhalte (Vokabular + Grammatik) nach LEXIS migrieren (Grammatik als eigener LEXIS-Tab, Vokabeln via Listen-Import), danach „Sprachen" aus dem Nav nehmen. **Nur nach Freigabe** — bis dahin bleiben beide. |
| B2 | **Canvas-Helfer kopiert**: FNV-`hash()` ×6 (RedRealm, RealmService, WortUniversum, WissensKarte, RedGargantua, RedWissensGraph), Lerp `1−0.9x^(dt/16.7)` ×3, DPR-Setup ×7 | Wortgleiche Kopien (Regel 6). | Neues `app/src/utils/canvas.ts` (hash/glatt/dprSetup), alle Engines importieren daraus. Reines Refactoring, 0 Funktionsänderung. |
| B3 | **`uid()` lokal kopiert** in `ecosystem/SpaceAppService.ts`, `RecordsService.ts`, `MusicService.ts` | Identischer Code; Kanon ist `database/store.ts`. | 3 Importe statt 3 Kopien. |
| B4 | Lokale UI-Bausteine `Segment()` (RedLookPanel) + `Feld()` (ElektrikerView) statt `components/wow/WowBits` | Klein, aber Regel 6. | In WowBits aufnehmen oder importieren. |

**Sauber (kein Handlungsbedarf):** SM-2 nur in `LernenService.sm2` · KI nur über
`OllamaService` · Toast einzig · `UniversumGraph.ts` speist Graph/Gargantua/
MiniUniversum gemeinsam · Wow-Dashboard/-Einstellungen sind die EINZIGEN
Versionen (keine Alt-View-Leichen) · AtlasMap↔AtlasMapLibre = bewusster
WebGL/SVG-Fallback, kein Duplikat.

## 🧩 C. Halbfertig — fertigstellen oder ehrlich lassen

Alles ist **ehrlich beschriftet** („bald"/„Demo"/„folgt") — nichts wirkt kaputt.
Regel 13 im Geist erfüllt; trotzdem die transparente Inventur:

| # | Was | Stand | Empfehlung |
|---|-----|-------|-----------|
| C1 | **Lexis-Sprachregistry**: 9 Sprachen „· bald" (disabled) | Einziger echter „Leerstand" mit disabled-Buttons. | Entweder auf die realistisch nächsten 2–3 kürzen (Soranî/DE/EN) oder so lassen — nächste Sprache erst mit echter offener Quelle. |
| C2 | Atlas: Live-ÖV-Position, GTFS-Geometrie, echte Shop-Öffnungszeiten, Fahrplan-Export („folgt"-Chips) | Mock/Stufe-1, ehrlich. | Behalten; echte Quellen laut RED_ATLAS-Roadmap. |
| C3 | Realm: Ausbaustufen R2–R4 | MVP funktioniert, Roadmap verlinkt. | Behalten. |
| C4 | Wetter-Widget „Demo"-Label ohne Atlas-📡 | Ehrlich gelabelt, live via open-meteo wenn aktiviert. | Behalten. |
| C5 | Lexis Kultur/Alphabet: „Vertiefung folgt" (Audio/Bilder) | Kurztexte da, ehrlich. | Behalten; Audio erst mit echter Quelle. |

**Positiv-Korrektur:** Voice (TTS+STT), Cloud-Backup (E2E) und RED-Datenpaket
sind KEINE Platzhalter — vollständig implementiert mit Graceful-Degradation.

## 🛠 D. Behalten, aber verbessern (Konstitutions-Verstöße ohne Löschbedarf)

| # | Was | Befund | Verbesserung |
|---|-----|--------|-------------|
| D1 | **`ecosystem.json` 452 kB fest im Bundle** (RedEcosystem-Chunk 481 kB) | JSON wird per `import` gebündelt; `longDescription` = aufgeblähter Boilerplate. | Zur Laufzeit fetchen (Muster LexikonService!) → Chunk ~20 kB; Texte deduplizieren. Größter Performance-Hebel (Regel 18). |
| D2 | **index-Chunk 256 kB** | Dashboard-Services (agenten/nexus/schule/elektriker/lifescore/creator) hängen eager im Start-Bundle. | Hinter Lazy-Grenzen ziehen → schnellerer Cold-Start. |
| D3 | LexisView-Chunk 131 kB / SprachenView 84 kB | Statische Starter-/Grammatik-Daten im Komponenten-Chunk (Basis-Lexikon ist schon vorbildlich lazy). | Daten dynamisch nachladen. |
| D4 | **`brain/red-ecosystem/` Roh-JSONs (5.2 MB)** | Nur Build-Quelle für `_buildData.mjs` → `ecosystem.json`; zur Laufzeit tot. Aber: reproduzierbare Quelle + Teil des Obsidian-Vaults. | Behalten, als „Build-Quelle, nicht Laufzeit" markiert (hiermit geschehen). Optional später aus Tracking (wie `tools/lexikon/quellen/`) — nur mit Freigabe, Vault-Charakter! |
| D5 | **4 umgesetzte Plan-Dokus** → `docs/archiv/`: `RED_ECOSYSTEM_PLAN.md`, `RED_KNOWLEDGE_GRAPH_PLAN.md` (Datenweg wurde real anders gebaut — UniversumGraph statt redConnections), `RED_SPACE_ARCHITECTURE.md`, `RED_OS_MASTER_ARCHITECTURE_PLAN.md` | Historisch, durch Ist-Dokus überholt. | Verschieben (nicht löschen — Archiv-Konvention). |
| D6 | Learning-Nav: „Lernkarten" (Verwaltung) + „Lernen" (Training) als 2 Tabs auf denselben Daten | Kein Code-Duplikat, aber UX-Zweiteilung. | Später zu EINEM Bereich mit 2 Tabs zusammenführen. |
| D7 | `react/`-Build im Git | Bewusste Architektur (Vercel statisch, kein Build-Schritt) — erzeugt aber Diff-Rauschen. | Beibehalten, solange Vercel ohne Build deployed; CI-Build als spätere Option. |

## 🏛 Vanilla-App (bewusst NICHT in der Liste)

`index.html` + `js/` (10'749 Zeilen) + `sw.js` + `style.css` doppeln 17 Bereiche
der React-App — das ist das **gewollte Backup** unter `/classic` (harte Regel:
nie anfassen). Einziges Feature nur in Vanilla: „Sprachen KI-Schreiben"
(bewusst nicht migriert, Nutzer-Entscheid). Kein Handlungsbedarf.

---

## Empfohlene Reihenfolge (je ein kleiner PR, nach Freigabe)

1. ✅ **A1 + A2** (dist/ weg, graphify-out untracked) — erledigt, PR #145.
2. ✅ **B2 + B3** (utils/canvas.ts: hash/glaettung zentral, uid-Importe) — erledigt, PR #146. (B4 WowBits offen.)
3. ✅ **D1** (ecosystem.json lazy fetchen) — erledigt: RedEcosystem-Chunk **481 kB → 46 kB**, Daten via `public/ecosystem.json` + Lade-Wrapper.
4. **D5** (Doku-Archiv) — Ordnung.
5. 🧩 **B1 Teil 1 erledigt**: Deutsch in LEXIS aktiviert (58 Vokabeln + Grammatik-Studio, EINE Engine). ✅ **B1 KOMPLETT (Nutzer-Freigabe 2026-07-06)**: eigene Alt-Vokabeln automatisch migriert (alle Sprachen), Bereich aus Nav entfernt, alte Links → LEXIS, Daten in db.sprachen bleiben erhalten.
6. ✅ **D2 erledigt**: Start-Bundle-Diät — WowDashboard + Space-Übersichten lazy, Agenten-Tagesroutine per dynamischem Import → index-Chunk **256 kB → 69 kB** (gzip 89 → 23 kB). D3 teilweise: Grammatik-Daten (61 kB) als eigener Lazy-Chunk, LexisView 131 → 78 kB; dazu Umzugs-Banner im alten Sprachen-Bereich (Brücke zu B1 Teil 2).
