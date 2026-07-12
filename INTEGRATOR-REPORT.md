# 🔗 INTEGRATOR-REPORT — 4 eigene Apps in BABAT RED

> Team Integrator · Branch `team-integrieren` · Zielsystem BABAT RED (React/Vite, local-first, kein Server).
> Auftrag: `TEAMINTEGRATOR4APPS.md`. Durcharbeiten-Regel angewandt; harte Entscheidungen (Lizenz/Backend)
> werden dem Nutzer vorgelegt statt einseitig getroffen (RED_CONSTITUTION: „große Entscheidungen nie automatisch").

---

## Kurzfassung

| App (Quell-Repo) | Stack | Backend nötig? | Lizenz | Methode | Status |
|---|---|---|---|---|---|
| **Welt-karte** | Vanilla + Three.js r147, PWA | **Nein** (rein statisch, offline) | keine (Eigen-Repo) | **A — iFrame, same-origin selbst gehostet** | ✅ **fertig gebaut & getestet** |
| **musik-** (rhythmverse-3d) | Vanilla-TS + Vite + Three.js | Kern nein, Sync/Community opt-in | **AGPL-3.0** | **B — Features neu nachbauen** (kein AGPL-Code) | ✅ **fertig gebaut & getestet** |
| **lerning-** (PolyWorld AI) | Vanilla-JS-Frontend an Python/FastAPI | **Ja, zwingend** | — | **B — alle 9 Sprachen als Inhalte** (Nutzer-Entscheid) | ✅ **fertig gebaut & getestet** |
| **Kopf** (secondbrain-ai) | Next.js+React19 + FastAPI + Postgres | **Ja, zwingend** | MIT | **B — als eigener Bereich „RED Zweitgehirn"** | ✅ **fertig gebaut & getestet** |

**Kernerkenntnis der Analyse:** Nur die **Welt-karte** ist eine reine Browser-App und ließ sich sauber, vollständig
und ohne Grundsatz-/Lizenzkonflikt integrieren. Die anderen drei sind **Full-Stack-Apps mit zwingendem Server**
(bzw. AGPL-lizenziert). Ein direkter iFrame-Einbau würde entweder den „kein Server / local-first"-Boden von BABAT RED
brechen oder es gibt (noch) keine öffentliche URL. Für diese drei wurde der Wert = **selektiv zusammengeführt** in
das jeweils schon vorhandene RED-Modul (Bauleiter-Prinzip: zusammenführen, nicht doppeln) — nach Nutzer-Entscheid
für die drei Grundsatz-/Lizenz-Fragen. **Ergebnis: alle 4 Apps integriert.**

**Stand:** 4 Commits auf `team-integrieren` · volle Vitest-Suite **229/229** grün · Smoke **41 Tabs** grün · kein PR (nur auf Wunsch).

---

## SCHRITT 0 — Analyse pro Repo

### 1. Welt-karte — 3D-Globus (→ Universe)
- **Stack:** reines Vanilla-JS, **kein Build-Schritt, kein Server**. Three.js **r147** + topojson-client vendored
  (`vendor/`). 7 Sprachen mit RTL (`data/i18n.js`, 33 KB). Alle Geodaten lokal (Natural-Earth, TopoJSON).
- **Speicher:** `localStorage` (Sprache `wk-lang`, Favoriten, Ansichts-Hash). **PWA** mit eigenem Service-Worker
  (relative Cache-Pfade → im Unterpfad einsetzbar).
- **Externe Dienste:** Der Globus/Kernfunktion läuft komplett offline. Nur optionale Spaziermodus-Ebenen
  (Höhen/Wetter/Overpass/OSRM) nutzen freie APIs **ohne Key**; der SW cached diese bewusst nicht.
- **Größe:** ~1.1 MB (ohne `.git`), davon `vendor/three.min.js` 607 KB.
- **Eignung:** **A (iFrame) — ideal.** Da rein statisch, sogar **same-origin selbst hostbar** (nicht extern).

### 2. musik- / „rhythmverse-3d" — Musikplattform (→ Music)
- **Stack:** Vanilla-**TypeScript** + Vite + Vitest, Three.js **^0.166** (lazy, nur Visualizer/3D-Raum). Eigener
  imperativer DOM-Layer (kein React). ~17.300 LOC in 77 `.ts`-Dateien. PWA + AudioWorklets. 11 Sprachen (3 RTL).
- **Backend:** `server/server.mjs` (SQLite, opt-in) nur für **Konto-Sync + Community**. **Alle Kern-Features
  (Rhythmus, Instrumente, Studio, DJ, 3D-Visualizer, Theorie, Import) laufen browser-only.**
- **Externe Dienste:** Internet-Archive-CC-Suche (Browser-`fetch`, **kein Key**). Kein Spotify/YouTube (bewusst).
- **Speicher:** **IndexedDB** (`rhythmverse` v2: Aufnahmen, Bibliothek, Sessions).
- **Lizenz:** ⚠️ **AGPL-3.0-or-later.** Code-Portierung würde BABAT RED zum abgeleiteten Werk machen → das
  Gesamtprodukt müsste unter AGPL stehen und Quellcode allen Nutzern anbieten (AGPL §13 gilt auch bei
  Netzwerk-/Web-Auslieferung). iFrame einer separat gehosteten Instanz = „at arm's length", aber es gibt
  **keine öffentliche URL** und BABAT RED betreibt keinen Server.
- **Eignung:** B (Portierung der framework-freien DSP-/Audio-/Theorie-/Viz-Module) **technisch sehr gut**,
  **aber durch AGPL blockiert**, bis der Nutzer die Lizenzfrage entscheidet.

### 3. lerning- / „PolyWorld AI" — Sprachlernplattform (→ Learning)
- **Stack:** dünner **Vanilla-JS-SPA-Client** (`web/`, ~1.900 LOC) zu **100 % gekoppelt** an ein
  **Python-FastAPI-Backend** (`backend/`, ~6.600 LOC, 18 Router). DB SQLite (Ziel: PostgreSQL). Vercel-Deploy =
  Serverless-Python-Funktion, **nicht statisch**.
- **Externe Dienste:** Anthropic Claude (**server-seitig**, `ANTHROPIC_API_KEY`) für KI-Lehrer; `espeak-ng`-TTS.
  Ohne Key regelbasierter Fallback.
- **Speicher:** Client nur `localStorage` (Session/Präferenzen). **Aller Lernfortschritt liegt server-seitig.**
- **Größe:** 13 MB, davon **11 MB Inhalts-JSON** (`data/seed/`, allein `lessons_wave1.json` 7,2 MB).
- **Überschneidung:** **stark** mit RED Lexis (Kurdisch Kurmancî/Soranî ↔ Deutsch) + Karteikarten (SM-2/FSRS).
- **Eignung:** **C als App** (backend-gebunden, kein iFrame ohne Dauer-Server). **B für die Inhalte:** die
  `data/seed/*.json` (Wörterbuch, Beispielsätze, Grammatik, Lese-/Hörtexte) sind sauber und lassen sich per ETL
  in RED Lexis / Karteikarten laden. SRS **nicht** übernehmen (RED hat bereits SM-2/FSRS).

### 4. Kopf / „secondbrain-ai" — Wissensplattform (→ Brain)
- **Stack:** pnpm-Monorepo. `apps/web` = **Next.js 15 / React 19 / Tailwind 4** (dünner REST-Client).
  `apps/api` = **Python FastAPI + Postgres/pgvector**. Reifegrad: **fertiges MVP** (Tests grün, DoD komplett).
- **Backend:** **zwingend** (docker-compose: postgres/pgvector, redis, optional minio/ollama). Kein Teil läuft
  eigenständig im Browser.
- **KI:** RAG-Chat (Provider austauschbar), fastembed-Embeddings (ONNX, server-seitig), pgvector-Vektorsuche,
  Prompt-Injection-Guard + Zitatvalidierung. **Keine Keys** (lokale Modelle/CC0-Quellen).
- **Speicher:** PostgreSQL (Single Source of Truth). Browser nur UI-Sprache/Theme.
- **Lizenz:** **MIT** (Ideen-/Code-Portierung unkritisch, Copyright-Hinweis beibehalten).
- **Überschneidung:** Notizen/Graph/Suche überschneiden sich mit RED Brain. **REDs 3D-Galaxie + PageRank/
  MemoryRank + Knowledge-DNA ist bereits ausgereifter** als die 2D-Entität-Relation-Graphansicht hier.
- **Eignung:** **C als App** (backend-gebunden, kein iFrame). **B für 3 backend-freie Ideen:** (1) Notiz-basiertes
  Spaced-Repetition-Lernen, (2) RRF-Hybrid-Ranking für die Notizsuche, (3) LLM-Zitat-/Injection-Guard für einen
  künftigen „Frag dein Brain"-Chat. **Nicht** den Graphen übernehmen (Redundanz).

---

## SCHRITT 1 — Welt-karte: FERTIG ✅

### Gewählte Methode: **A — iFrame, aber same-origin selbst gehostet**
Statt die externe `welt-karte.vercel.app` einzubetten (zwei Deployments, Offline-Risiko, CORS/postMessage-Origin),
liegt die App als **statisches Asset im Repo** und wird beim Build mit ausgeliefert. Begründung:
- **Offline-fähig** — eigener Service-Worker cached alles (passt zum local-first-Boden von BABAT RED).
- **Kein zweites Deployment**, keine Abhängigkeit von externer Erreichbarkeit → der geforderte „Offline-Fallback"
  ist inhärent erfüllt.
- **Same-origin** → postMessage-Brücke ohne CORS-/Origin-Risiko, `event.origin` sauber prüfbar.
- **Versionsstabil** — die eingebettete Kopie ändert sich nicht unerwartet.

### Was gebaut wurde
1. **Vendored:** `app/public/welt-karte/` (wird per Vite nach `react/welt-karte/` kopiert, ausgeliefert unter
   `/react/welt-karte/`). Bestandscode **unverändert**.
2. **Nicht-invasive Brücke** `app/public/welt-karte/js/red-bridge.js` (+ 1 `<script>`-Tag, + SW-Cache-Bump v13→v14):
   nur im iFrame aktiv, kommuniziert **same-origin** per postMessage. Sprache wird über das vorhandene
   `#langSelect` + dessen `change`-Event gesetzt (die App wendet Sprache inkl. RTL selbst an) — **kein**
   Eingriff in `app.js`.
3. **React-Wrapper** `app/src/apps/universe/weltkarte/RedWeltkarte.tsx`: RED-Rahmen (Header, Vollbild-Button,
   „Neuer Tab"), `<iframe>` mit `import.meta.env.BASE_URL`, Ladeoverlay, **Fehler-/Offline-Fallback mit
   „Erneut versuchen", Sprach-Sync (RED `de`→`de`, `ku`→`kmr`) beim Laden und live per `red-i18n`-Event.
4. **Verdrahtung (6 Stellen):** `redOsSpaces.ts` (SpaceId+TabId+LEGACY), `moduleRegistry.tsx` (lazy+Thunk),
   `navigationRegistry.ts` (sichtbar in der Universe-Domäne, 🗺), `redOsRouter.ts` (VALID_SPACES+VALID_TABS),
   `spaceRegistry.ts` (Space-Karte), `tools/e2e/smoke.mjs` (TABS).

### 🧪 Testpunkte (alle grün)
- `tools/e2e/test-weltkarte.mjs` — **12/12** auf **390px-Mobile-Viewport**: Tab rendert · iFrame same-origin +
  Sprach-Hash · eingebettete Karte lädt (`#globeContainer`, 7-Sprachen-Dropdown) · Ladeoverlay weg · **Sprach-Brücke
  live** (RED→ku schaltet Karten-Dropdown auf kmr, `applyI18n` inkl. `dir`) · **0 Page-Errors**.
- `tools/e2e/smoke.mjs` — **39 Tabs** (inkl. `weltkarte/weltkarte`) + 4 Kern-Flows grün, keine Exceptions.
- `npx tsc -b` grün · `npx oxlint` 0 Fehler (nur vorbestehende Fast-Refresh-Warnungen im Registry) ·
  `npx vite build` grün · Screenshots Desktop + Mobile bestätigen den gerenderten Globus im RED-Rahmen.

---

## SCHRITT 2–4 — Musik / Learning / Brain: ERLEDIGT ✅

Nach Nutzer-Entscheid (Musik = neu nachbauen · Learning = alle 9 Sprachen · Brain = eigener Bereich) alle drei
gebaut, getestet und committet. Details je Bereich in den ✅-Blöcken unten. Ursprüngliche Optionen zur Einordnung:

- **Musik (AGPL):** (a) **Neu-Nachbau** gewünschter Features in RED (kein Code-Lift, keine AGPL-Pflicht) —
  empfohlen; oder (b) **AGPL für BABAT RED akzeptieren** und Module portieren; oder (c) **iFrame** einer separat
  gehosteten Instanz (widerspricht „kein Server"). Das RED-Music-Modul (`apps/home/music`) existiert bereits als Basis.

### ✅ Musik FERTIG — Stimmgerät + Theorie (clean-room, kein AGPL-Code)
Nutzer-Entscheid = Features NEU nachbauen. RED Music hatte schon Metronom/DJ/Klangwelten; ergänzt wurden die zwei
fehlenden Übe-Werkzeuge aus rhythmverse-3d — komplett clean-room aus allgemeinem Wissen, KEIN Fremdcode:
- **🎤 Stimmgerät** (`Stimmgeraet.ts` + Panel): Tonhöhenerkennung per **Autokorrelation** (rohe ACF → Grundton
  statt Oktavfehler, Parabel-Interpolation), Note + Cent-Nadel, A4-Referenz 430–446 Hz. Mikrofon geht NUR in den
  lokalen Analyser — nie Ausgabe/Aufnahme/Netz; `stopp()` gibt das Mikro frei.
- **🎼 Theorie** (`Musiktheorie.ts` + Panel): 12 Skalen, 11 Akkordtypen, Ton↔Frequenz, **Quintenzirkel** (SVG,
  Skalen-Töne hervorgehoben), Töne anhören (Oszillator). Als zwei neue view-interne Bereiche im Musik-Modul
  (kein Registry-Eingriff nötig).
- 🧪 **9/9 Vitest** (Skalen/Akkorde/Ton↔Frequenz + Autokorrelation auf 440/220 Hz + Stille) + Smoke 40 Tabs,
  `tsc`/`oxlint`/`build` grün.
- **Learning (Inhalte):** **ETL** der Kurdisch/Deutsch-Inhalte aus `data/seed/*.json` in RED Lexis + Karteikarten
  (gefiltert, damit der 7,2-MB-Klotz die local-first-Größe nicht sprengt). Kein Backend, kein iFrame, keine SRS-Doppelung.

### ✅ Learning FERTIG — Sprach-Pakete (alle 9 Sprachen)
Nutzer-Entscheid = alle 9 Sprachen. Reproduzierbare ETL-Pipeline `tools/lexikon/polyworld-etl.mjs` extrahiert die
PolyWorld-**Inhalte** (kein Code) und bringt sie ins RED-Basis-Lexikon-Format:
- **9 Sprachen · 8.478 Wörter · 37 Grammatik-Themen · 47 Lesetexte → nur 764 KB** (statt 10,4 MB; die generierte,
  redundante 7,34-MB-Datei `lessons_wave1.json` bewusst ausgelassen). Deutsche Übersetzung je Fremdwort per
  `concept_id`-Brücke (99,4 % Abdeckung). Statische Assets `app/public/lexikon/polyworld/*` (Zwei-Schichten-Regel:
  NIE in localStorage) + LICENSE/manifest.
- Neuer Bereich **🌍 Sprach-Pakete** in der „Sprachen"-Gruppe (`apps/learning/sprachpakete/`): Sprachwahl (9),
  Wörterbuch mit Suche (Lemma ODER dt. Bedeutung) + CEFR-Filter, Grammatik-Themen (Markdown + Tabellen), Lesetexte
  (Satz + Übersetzung). Fetch + Modul-Cache, nur lesend. RED Lexis (Kurmancî-Kern + SM-2/FSRS) **unberührt**.
- 🧪 **5/5 Vitest** (Suche über Lemma/Bedeutung + CEFR-Filter) + Smoke 41 Tabs grün, `tsc`/`oxlint`/`build` grün.
- **Brain (Ideen):** selektive Portierung von 3 backend-freien Bausteinen (Notiz-SRS, RRF-Hybrid-Ranking,
  LLM-Zitat/Injection-Guard) ins bestehende Brain — **nicht** den Graphen (RED ist hier bereits stärker).

### ✅ Brain FERTIG — neuer Bereich „RED Zweitgehirn" (Kopf → Brain)
Eigener Brain-Tab `zweitgehirn` (in der Gruppe „Wissen & Coach"), browser-only, kein Server, MIT-konform.
Bündelt die drei portablen Kopf-Ideen als EINEN kohärenten Bereich — dupliziert REDs 3D-Graph/MemoryRank NICHT:
- **Hybrid-Suche (RRF, k=60):** fusioniert Volltext-BM25 + Titel/Tags-BM25 per Reciprocal-Rank-Fusion,
  plus Frische-/Favorit-Gewichte (statt eines Vektorspeichers — Local-First-Boden). `HybridSucheService.ts`.
- **Zitat-belegte Frage-Antwort über die eigenen Notizen** (`ZweitgehirnService.ts`): Prompt-Injection-
  Neutralisierung (‹ › ⟦ ⟧ ∶), Zitat-Validierung `[n]` gegen echte Quellen, **extraktiver Fallback**
  (keine KI/kein gültiges Zitat) + **„keine Evidenz"-Pfad** (nie geraten). Tresor/Tagebuch/Intima sind
  keine `redOs.notizen` → automatisch tabu.
- 🧪 **10/10 Vitest** (Guard-Neutralisierung, Zitat-Validierung, RRF-Ranking) + Smoke 40 Tabs grün,
  `tsc`/`oxlint`/`build` grün. Screenshot zeigt den Extraktiv-Fallback mit zitierter Quelle.

---

## Verbesserungs-Wellen (nach der Integration, selbständig)
Nach dem Integrations-Kern die vier Bereiche vertieft — jede Welle getestet + committet:
- **W1 · Sprach-Pakete → Lernwerkzeug:** 🔊 Aussprache (sprachbewusste SpeechSynthesis), ★ Merken (Favoriten je
  Sprache + „nur Gemerkt"-Filter), 🎯 Multiple-Choice-Quiz (aus Favoriten/Wortschatz, mit Wertung).
- **W2 · Stimmgerät → Instrumenten-Stimmungen:** Gitarre/Drop-D/Bass/Ukulele/Geige/Cello — Ziel-Saite markiert,
  saiten-relative Cent-Führung (höher/tiefer/gestimmt); „Frei (chromatisch)" bleibt Standard.
- **W3 · Zweitgehirn → Verwandte Notizen:** Graph-Signal über [[Wikilinks]] (aus-/eingehend) neben den Suchtreffern —
  bewusst getrennt von der Q&A-Evidenz (Antworten bleiben rein text-belegt).
- **W4 · Musiktheorie → Stufenakkorde:** diatonische Akkorde jeder 7-Ton-Skala (I ii iii IV V vi vii°) mit
  Anhören + Progression „I–V–vi–IV".
- Gesamt: **volle Vitest-Suite 239/239 grün**, Smoke 41 Tabs grün, `tsc`/`oxlint`/`build` durchgehend sauber.

## Offene Punkte / Hinweise
- **Struktur-Validator** meldet Root-Reports (BAULEITER/MERGE/SYNAPSE/NIGHT-REPORT.md **+ dieser hier**) — das ist
  die bestehende Team-Report-Konvention am Root; die Meldung ist vorbestehend, nicht durch diesen Diff neu.
- **react/** (Build-Output) ist mitcommittet — sonst geht die Welt-karte nicht live (CLAUDE.md, PR #350).
- **Nach Deploy hart neu laden** (SW-Caches). React-App-SW ist network-first → online sofort frisch.
- **Kein Auto-Merge** — Branch `team-integrieren` gepusht, PR nur auf Nutzer-Wunsch.
- Quell-Repos bleiben unverändert als eigenständige Apps bestehen (nichts gelöscht).
