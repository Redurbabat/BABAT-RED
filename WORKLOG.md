# WORKLOG — BABAT RED

Chronologisches Arbeitsprotokoll. Neueste zuerst.

## 2026-07-06 — B1 FINAL: Sprachen komplett in LEXIS aufgegangen + Basis-Lexikon sichtbar

Nutzer-Freigabe erteilt. migriereSprachenAltbestand() (LexisService, idempotent):
eigene Alt-Vokabeln aus db.sprachen wandern in die passende LEXIS-Sprache
(alle Codes, ku->kurmanci; Starter-Duplikate uebersprungen; db.sprachen bleibt
unangetastet). Sprachwaehler: waehlbar wenn bereit ODER eigene Woerter (en/fr/...
bleiben erreichbar). SprachenView/SprachenService GELOESCHT (Git-Historie),
vokabular.ts+grammatik.ts nach lexis/data verschoben; Nav-Eintrag raus, alte
Links #/learning/sprachen rendern LEXIS; LifeScore-Streak auf LEXIS umgehaengt,
spaceToTab red-language->lexis. SICHTBARKEIT (Nutzer: 'ich sehe keine 10000
woerter'): Hero zeigt Basis-Zahlen, prominente Status-Karte unterm Suchfeld
(geladen/laedt/FEHLER + Neu-laden-Button). test-sprachen-final 12 OK +
Regression test-lexis-de 16 / test-lexis 26 / test-lexikon 19 / test-lexis21 20.

## 2026-07-06 — Audit-Umsetzung: 4 PRs (#145–#148) + Deutsch in LEXIS (B1 Teil 1)

PR #145: dist/ entfernt, graphify-out/ untracked. PR #146: utils/canvas.ts
(hash×6, Lerp×3 zentralisiert) + uid-Importe. PR #147: ecosystem.json lazy
(RedEcosystem-Chunk 481→46 kB, Lade-Wrapper, test-ecosystem 5 OK).
PR #148: 4 Plan-Dokus → docs/archiv/. Danach B1 Teil 1 (additiv): LEXIS-
Sprache de aktiviert — importiereStarterDeutsch (58 Vokabeln aus
sprachen/vokabular WIEDERVERWENDET), GrammatikStudio.tsx (GRAMM-Daten,
LEXIS-Look, XP), Kurmancî-Guards (Basis/Alphabet/Kultur/Assistent/Scanner/
Nachschub nur bei aktivem Kurmancî), planeNachschub-Guard. Alter Bereich
Sprachen bleibt bis zur Freigabe. test-lexis-de 16 OK + Regression
test-lexis 26 / test-lexikon 19 / test-lexis21 20 OK.

## 2026-07-06 — RED Engineering Constitution v1.0 + Voll-Audit (Branch `feature/red-atlas`)

Nutzer-Auftrag: Die 31 Konstitutions-Regeln als bindendes Regelwerk für JEDE KI
verankern + die ganze App danach durchleuchten + ehrliche „Was-sollte-weg"-Liste.
Umgesetzt: **`RED_CONSTITUTION.md`** (Repo-Root, alle 31 Regeln wörtlich +
bindender Abschnitt „Zusammenspiel mit den Sicherheitsregeln"), Verweise in
`AI_START_HERE.md` (Abschnitt 0 + Einstiegs-Prompt), `AGENTS.md` (Lese-Position 2),
`CLAUDE.md` (Regel 0). Voll-Audit mit 3 parallelen Tiefen-Scans →
**`docs/RED_AUDIT_KONSTITUTION.md`**: 🗑 A (dist/ tot, graphify-out 3.2 MB
regenerierbar), 🔀 B (Sprachen↔Lexis-Funktionsduplikat, Canvas-Helfer hash×6/
lerp×3/dpr×7, uid×3), 🧩 C (alles Halbfertige ehrlich gelabelt), 🛠 D
(ecosystem.json 452 kB im Bundle, index-Chunk-Diät, 4 Plan-Docs → Archiv).
NICHTS gelöscht — Nutzer wählt aus, Umsetzung in kleinen Folge-PRs.

## 2026-07-06 — LEXIS 2.1: 📡 Wort-Scanner, 🗺 Wissenskarte, 🦁 Basis-Wort-KI (Branch `feature/red-atlas`)

Die zwei Vision-2.0-Säulen, die erst durch das große Basis-Lexikon möglich
wurden: **📡 Wort-Scanner** (`services/WortScanner.ts` + `NotizScanner.tsx`) —
scannt die Wissens-Notizen gegen die 11'211 Basis-Lemmata und schlägt
unbekannte kurdische Wörter zum Lernen vor („➕ lernen" / „alle übernehmen";
Privatsphäre: NUR `redOs.notizen`, Tagebuch/Tresor tabu; konservativ:
Notiz-Gate über Hawar-Sonderzeichen + DE-Stoppwortliste gegen KU/DE-Homographen).
**🗺 Wissenskarte** (`WissensKarte.tsx`, neuer Tab „🗺 Karte"): Canvas mit zwei
Zoom-Ebenen — Themen als Inseln (Größe = Wortzahl, grüner Ring =
Lernfortschritt), Klick zoomt zeitbasiert hinein zu Wort-Sternen
(Status-Farben, ⭐-Ring), Stern-Klick öffnet die Wortseite; Debug-Handle
`__wissensKarte`. **🦁 Basis-Wort-KI**: `ReberWortHilfe` zu wiederverwendbarem
`LexisKiHilfe.tsx` refaktoriert (eine Implementierung) und in die
Basis-Wortseite eingebaut (Erklären/Beispielsätze/Satz-Check, ehrlicher
Offline-Hinweis). `LexisView` bekam optionales `onNavigate` (App reicht es
durch). tsc/oxlint/Build grün; test-lexis21.mjs (20 ✓) + Regression
test-lexikon (19 ✓), test-lexis (26 ✓), test-lexis2 (22 ✓).

## 2026-07-05 — RED LEXIS „Großes Lexikon": 11,211 KU- + 10,622 DE-Einträge (Branch `feature/red-atlas`)

Auftrag „echte Daten, nicht nur Architektur" erfüllt: Import-Pipeline
`tools/lexikon/` (lade-quellen + baue-lexikon: TEI-Parser, NFC-Normalisierung,
Dubletten-Merge, Richtungs-Invertierung, Validierung) über die offenen
FreeDict/Ferheng-Wörterbücher kur-deu/deu-kur/kur-eng (GPL-2.0+, Attribution in
`react/lexikon/LICENSE.md`). Ergebnis als statische Assets: **11,211 Kurmancî-**
und **10,622 Deutsch-Einträge** — bewusst NICHT in localStorage
(Zwei-Schichten-Architektur: Basis read-only per fetch, persönliche Schicht in
der DB nur für Gelerntes; E2E-Wächter prüft den DB-Zuwachs). UI: Basis-Suche im
Wörterbuch (KU↔DE-Richtungs-Schalter), Basis-Wortseite mit „In mein Wörterbuch"/
„Jetzt lernen", 📥 Datei-Import (CSV/TSV/JSON). Dazu 🎚 Filter (Niveau/Wortart/
Status/Favoriten/schwer/eigene) und 🎛 Lernmodus-Konfiguration (Niveaus, Themen,
Wortarten, Richtung, Tagesmenge, Wdh.-Deckel, Auto-Nachschub, Lernziel → fließt
in KI-Prompts). Starter-303 veredeln 265 Kern-Einträge. tsc/oxlint/Build
grün, test-lexikon.mjs + LEXIS-Regression grün.

## 2026-07-05 — RED REALM: Konzept + MVP „Realm Mode v1" (Branch `feature/red-atlas`)

Neu: das OS als begehbare Welt — als ALTERNATIVE Ansicht derselben Daten (kein
zweiter Datenbestand). PR #140 = Konzept (`docs/RED_REALM.md`: Vision, Architektur,
additives Datenmodell, Roadmap R0–R4). MVP: `features/realm/` mit RealmService
(Projektion: Distrikte/Gebäude aus echten Daten, Quests = echte Missionen,
Bewohner = Agenten) + RedRealm.tsx (Canvas-2.5D-Stadt, Avatar per WASD/Klick,
Gebäude betreten → echte Einträge → Bereich, CEO-Turm mit Tagesprioritäten,
Quest-Log mit echtem XP, 4 Skins, Tag/Nacht). Schema additiv `redOs.realm`.
tsc/oxlint sauber, Build grün, test-realm.mjs 18/18 + Regression grün.

## 2026-07-05 — Umbenennung: Sprachassistent „Rêber AI" → „RED Lexis" (Branch `feature/red-atlas`)

Der Sprachassistent der Sprachplattform heißt jetzt überall einheitlich **RED Lexis**
(offizieller Name für Plattform UND Assistent). Geändert (nur Anzeige/Texte, keine
Funktionalität): Agenten-Registry (`agents.ts`: name/rolle/stil), Chat-Panel
(Tab „🦁 RED Lexis", Platzhalter, Denk-/Offline-/Vorlagen-Modus-Texte, aria-Labels),
Wortseiten-KI-Hilfe, Übungs-Studio, System-Prompts („Du bist RED Lexis …"),
Schema-Kommentar, `docs/RED_LEXIS.md`, CLAUDE.md-Chronik, E2E-Tests.
⚠️ **Stabil geblieben (dokumentiert):** Agent-`id: "reber"` (Chat-Verläufe in
`redOs.chats` hängen an der ID) sowie interne Datei-/Bezeichner (`ReberChat.tsx`,
`REBER_MODI`) — bewusst nur Display-Namen geändert, keine Datenstruktur.
Verifiziert: `tsc -b` + `oxlint` sauber, Build grün, E2E test-lexis 26/26 ·
test-lexis-ki 18/18 · test-lexis2 22/22.

## 2026-07-05 — Music-App im Spotify/YouTube-Music-Stil (Branch `feature/ecosystem-music-app`)

`red-music` bekommt eine eigene Musik-App (`RedMusicApp` + `MusicService`, Speicher
`redOs.music`): Songs mit Titel/Künstler/Link, **Playlists** (anlegen/löschen, Songs per
Toggle zuordnen), **Favoriten**, ★-Bewertung, Filter Alle/Favoriten/Playlist. **Now Playing**
mit eingebettetem **YouTube-Player** (Video-ID aus watch/youtu.be/music-Links). sw v53→v54.
tsc/oxlint sauber, Build grün, Playwright verifiziert (Playlist „Chill" + Song persistiert,
YouTube-iframe spielt, Gruppierung), 0 Konsolenfehler.

## 2026-07-05 — Ökosystem: maßgeschneiderte Mini-Apps (Branch `feature/ecosystem-custom-apps`)

Viele Workspace-Spaces bekommen eigene, echte Mini-Apps (Vorrang vor Mapping/Workspace):
- **Collection-Kit** (`RedCollectionApp` + `customApps.ts`-Konfig): Music, Movies, Media,
  Books, Inventory, Devices, Garage, Social, CRM, Nature, Culture, History, Philosophy,
  Physics/Quantum/Biology, Developer, Labs, Business, Legal, Workplace u.v.m. — je eigene
  Felder (Text/Zahl/★-Bewertung/Status-Chip), CRUD, persistent (`redOs.spaceRecords`).
- **Crypto-Watchlist** (`RedCryptoApp`): Symbol/Bestand/Kurs/Ziel, Positions-Wert +
  Portfolio-Summe + Ziel-Abstand %, editierbar. Kurse manuell (Live = externe API).
- **Focus-Pomodoro** (`RedFocusApp`): 25/5-Timer mit Fortschritt + persistentem
  Session-Zähler (`redOs.spaceKV`).
- Neuer Speicher `RecordsService.ts` (Records + Zahlen-KV, lokal, isoliert).
tsc/oxlint sauber, Build grün (Haupt-Bundle 190 kB), Playwright verifiziert (Music-CRUD,
Crypto-Berechnung, Focus-Countdown + Persistenz). sw v52→v53.

## 2026-07-05 — Ökosystem: alle 75 Spaces benutzbar (Branch `feature/ecosystem-live-apps`)

Jeder der 75 Spaces ist jetzt eine echte, benutzbare App:
- **~49 Spaces docken an bestehende Module an** (`spaceToTab.ts`): ein Klick
  („▶ App öffnen") öffnet das voll funktionale Modul (Finanzen, Atlas, Gesundheit,
  Schule, Elektriker, Kalender, Bücher, Passwort, RED-AI, Universe …).
- **~26 Spaces ohne eigenes Modul** bekommen den generischen **RED-Space-Workspace**
  (`RedSpaceApp.tsx` + `SpaceAppService.ts`): persistente Aufgaben/Einträge (Häkchen),
  Notizen (auto-save), Zähler/Tracker (+/−) und die KI-Funktionen als Buttons in die
  RED-AI. Speicher: `localStorage` `redOs.spaceApps` (lokal-first, isoliert, additiv).
- Grid-Karten + Detailseite haben einen prominenten Öffnen-Button; `onNavigate` aus
  App.tsx durchgereicht. tsc/oxlint sauber, Build grün (Haupt-Bundle 190 kB), Playwright
  verifiziert (Workspace CRUD + Persistenz, gemappte Spaces öffnen echtes Modul). sw v51→v52.

## 2026-07-05 — RED Ecosystem Database (Branch `feature/red-ecosystem-database`)
Ziel: das gesamte RED-Ökosystem als maschinenlesbare Datenbank beschreiben (additiv,
kein `main`, nichts gelöscht).

**Erstellt in `brain/red-ecosystem/`:**
- Deterministischer Generator `_generate.mjs` (Seed: 75 Spaces + Kategorie-Templates).
- `redSpaces.json` — **75 Spaces** (voll: Zweck, Features, KI-Funktionen, Verbindungen, 5-Phasen-Roadmap).
- `redTopics.json` — **1500 Topics** (20/Space) mit Use-Cases, Visualisierung, Related.
- `redConnections.json` — **7892 Verbindungen** (Space↔Space + Topic↔Topic, 12 Relation-Typen).
- `redSettings.json`, `redDesignModes.json` (15 Modi), `redAiAgents.json` (12 Agenten), `redRoadmap.json`.
- `obsidian/` — Ecosystem-MOC + 3 Index-MOCs + **75 Space-MOCs**; `categories/` — 9 Kategorie-Docs.

**Doku:** `docs/RED_ECOSYSTEM_PLAN.md`, `RED_SPACE_ARCHITECTURE.md` (inkl. UI-Komponenten-Vorschläge),
`RED_UI_SETTINGS_SYSTEM.md`, `RED_KNOWLEDGE_GRAPH_PLAN.md`, `RED_DESIGN_MODES.md`,
`RED_AI_AGENT_SYSTEM.md`; `brain/red-ecosystem/README.md` + `RED_ECOSYSTEM_DATABASE.md`;
Prompts in `brain/red-ecosystem/prompts/`.

**Entscheidungen (dokumentiert):**
- Generator statt 1500 handgeschriebene Topics → reproduzierbar, wartbar, konsistent.
- Space-IDs kompatibel zur App-Registry (`red-atlas`, `red-brain` …), damit ein späteres
  `features/ecosystem/`-Modul die Daten direkt nutzen kann.
- Nur Daten/Doku, kein App-Code geändert → `npm run build` unberührt.

**Regeln eingehalten:** additiv, kein `main`, keine Löschung, keine Secrets, Charta,
sensible Spaces als `sensitiveDataProtected`, Unsicheres `(?)`.
