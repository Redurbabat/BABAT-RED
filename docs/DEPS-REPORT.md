# DEPS-REPORT — BABAT-RED (DEPENDENCIES-AUFTRAG, 2026-07-10)

> Repo 2 von 2 (Red-Max zuerst — dessen Report liegt in `Red-Max/DEPS-REPORT.md`).
> Liegt in `docs/` statt Root (Struktur-REGEL: keine neuen Root-Dokus).

## Schritt 1 — Bestandsaufnahme (`app/package.json`)

| Paket | vorhanden? | Version | Aktion |
|---|---|---|---|
| recharts | ✅ | 3.9.2 | lassen (REGEL 35 — Standard-Charts, aktuell) |
| d3 (+@types) | ✅ | 7.9 | lassen |
| three + @react-three/fiber/drei | ✅ | 0.185 / 9.6 / 10.7 | lassen (React-19-Linie, aktuell) |
| framer-motion | ✅ (als **`motion`** 12.42 — Nachfolge-Paket derselben Autoren) | | lassen |
| zustand / dexie | ❌ | — | **übersprungen** — BABAT-RED hat einen eigenen bewährten Store (`database/store.ts`, in-place-Mutatoren) und rohe IndexedDB-Wrapper; die Pakete wären ungenutzt (AI_STACK-Prinzip „nichts auf Vorrat") |
| lucide-react | ❌ | — | **übersprungen** — Auftrag sagt „nur dort, wo eh gearbeitet wird"; Emoji-Icons sind hier Teil des Wow-Looks. Bei der nächsten Shell-Überarbeitung erneut entscheiden. |
| ts-fsrs | ❌ → ✅ | ^5.4 | **installiert + integriert** (siehe unten) |
| vitest | ❌ → ✅ | ^4.1 (dev) | **installiert**, `npm run test:unit`, 12 Tests grün |

`npm outdated`: nur Minors (@types/node, oxlint, vite 8.1.4) → per `npm update` gezogen.
Major offen: typescript 7 (wartet auf Freigabe — tsc 6 ist überall grün).
**`npm audit`: 0 Vulnerabilities.**

## Schritt 2 — ts-fsrs-Integration (wichtigster Punkt)

- `apps/learning/recall/services/FsrsService.ts`: Der **Eigenbau-FSRS-4.5-Kern ist durch
  `ts-fsrs` ersetzt** (Engine: `enable_short_term: false` für die Tages-Queue,
  `enable_fuzz: false` für Determinismus). Öffentliche API + Feldnamen unverändert
  (`fsrsBewerte`, `fsrsFaellige`, `recallWahrscheinlichkeit`, `recallStatistik`,
  `warumJetzt`, Felder `fsrsS/fsrsD/fsrsFaellig/fsrsWdh`) — RED Recall, Lexis-FSRS
  (LX-061) und alle 8 fsrsFaellige-Konsumenten brauchten keine Änderung.
- **Migration ohne Datenverlust:** `zuFsrsKarte()` — die gespeicherten `fsrsS/fsrsD`
  SIND semantisch stability/difficulty und werden 1:1 übernommen; das letzte
  Review-Datum wird wie bisher aus Fälligkeit−Stabilität hergeleitet.
  **Test: 10 Beispielkarten vorher/nachher** (`__tests__/FsrsService.test.ts`) +
  Verhaltens-Tests (Gut wächst, Nochmal bleibt in der Heute-Queue, Einfach > Schwer).
- **Bewusst NICHT angefasst:** die `sm2()`-Engine (Lernen + LEXIS) — mehrfacher
  dokumentierter Betreiber-/Chronik-Entscheid („die EINE sm2()-Engine NICHT anfassen");
  FSRS läuft wie bisher PARALLEL in eigenen additiven Feldern.

## Qualität & Tests

- **vitest**: `app/vitest.config.ts` + localStorage-Shim (`vitest.setup.ts`).
  12 Unit-Tests: FSRS-Migration (10 Karten) · fsrsBewerte-Verhalten (3) ·
  regexEscape/editDistance/normAntwort · iso() lokale Tagesgrenze ·
  calcStreak Skip-Fairness (#354) · istAktivAm. **Alle grün.**
- **gitleaks**: ⛔ als npm-Paket nicht existent (`npx gitleaks` schlägt fehl — Go-Binary);
  GitHub Actions laufen in diesem Repo nicht (bekannt, 0 Runs). Empfehlung: Betreiber
  aktiviert Actions und nutzt `gitleaks/gitleaks-action`, ODER lädt das Binary lokal.
- **workbox**: `sw.js` ist handgeschrieben, stabil (v-Kadenz bis v110), macht keine
  Probleme → **NICHT angefasst** (Auftrag: „stabil → nur notieren").
- **Playwright-Smoke**: existiert bereits weit über den Auftrag hinaus
  (`tools/e2e/smoke.mjs`: 32 Tabs + 5 Flows, `npm run test:e2e`).
- **Ollama-Provider**: existiert bereits in der `kiChat`-Provider-Schicht
  (`OllamaService.ts`: Endpoint konfigurierbar, `kiErreichbar`-Probe,
  Vorlagen-Fallback, Retry/Backoff aus PR #330) → erledigt, nur notiert.

## Schritt 3 — Nur-Referenz (kein Code kopiert)
- **circuitjs1 (GPL)** → eigenes Konzept `Red-Max/docs/simulator-konzept.md`
  (MNA-Datenmodell, Strompfad-Erkennung, Editor-Plan) — clean-room, kein GPL-Code.
- **claudesidian (PARA)** → längst umgesetzt (Wissen: PARA-Ordner, [[Wikilinks]],
  Daily/Weekly, Graph) — erledigt.
- **gpt-researcher / pydantic-ai** → `docs/research/RED_LAB_orion_research.md`
  (1 Seite: was ORION übernimmt, was nicht; keine Python-Deps).

## Schritt 4 — Skills & Tools (einmalig)
- `npx skills add leonxlnx/taste-skill` ✅ → 13 Design-Skills unter `.agents/skills/`
  (+ `skills-lock.json`), in `AI_START_HERE.md` notiert.
- `npx skills add anthropics/skills/frontend-design` ⛔ — das skills-CLI findet in
  dem Repo-Pfad kein gültiges SKILL.md-Format („No valid skills found").
- `npx gitnexus analyze` ✅ in beiden Repos (BABAT-RED: 20 468 Symbole / 49 061 Kanten;
  Red-Max: 989/2 729). Artefakte (`.gitnexus/`, ~460 MB) in `.gitignore`.
  Der von GitNexus injizierte MUST-Block in CLAUDE.md/AGENTS.md trägt einen Hinweis,
  dass er nur mit verfügbarem GitNexus-MCP-Server gilt.

## 3 Empfehlungen für den nächsten Schritt
1. **FSRS-Parameter personalisieren:** ts-fsrs kann aus dem Review-Log optimierte
   Gewichte lernen — Review-Historie (Bewertung+Datum) additiv mitschreiben und
   später `w` pro Nutzer setzen.
2. **gitleaks wirklich scharf machen:** Actions im Repo aktivieren (1 Klick) und
   die gitleaks-Action als PR-Check einhängen — der npx-Weg existiert nicht.
3. **typescript 7** als einzigen offenen Major nach dem nächsten ruhigen Fenster
   heben (tsc-only, geringes Risiko, aber Freigabe-pflichtig).
