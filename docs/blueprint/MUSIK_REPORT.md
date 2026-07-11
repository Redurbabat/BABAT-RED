# 🎵 MUSIK-REPORT — Fortschritt Team Musik

> Protokoll je Block/Idee (Auftrag: „Alles in MUSIK-REPORT.md protokollieren").
> Backlog & Vollauftrag: `docs/blueprint/TEAM_MUSIK_500_IDEEN.md`.

Modul: **`apps/home/music/`** · Tab `music` (home-Domäne) · Akzent `#1ed760` · Route `#/dashboard/music`.

## Teil A — Team Musik

### ✅ Block 1 — Fundament
- `database/schema.ts`: `MusicState`/`MusicConn`/`MusicProviderId` additiv unter `redOs.music`
  (Tokens → Datenpaket-tabu, kein Export).
- `services/MusicProvider.ts`: die EINE Abstraktion (`connect`/`getPlaylists`/`play`/`pause`/`next`/
  `nowPlaying` + `konfiguriert`/`istVerbunden`/`einrichtung`). Env-Config `musicEnv`
  (`VITE_SPOTIFY_CLIENT_ID`, `VITE_YOUTUBE_API_KEY`) + `redirectUri()`.
- `services/SpotifyProvider.ts` + `services/YouTubeProvider.ts`: 2 Implementierungen, Block-1-Umfang
  (Konfig-/Verbindungsstatus, ehrliche Einrichtung, `trennen`-Mutator). Login/Playback werfen
  ehrlich „folgt in Block 2/3" — kein Fake.
- `services/MusicService.ts`: State-Helfer (`musicState`/`leseMusic`, ros-Muster), Provider-Registry,
  `setzeAktiv`/`istVerbunden`/`aktiverProvider`.
- `RedMusic.tsx`: Verbinden-UI (2 Provider-Karten mit Status + Connect/Trennen + Setup-Hinweis wenn
  Key fehlt), Quellen-Umschalter (bei ≥1 Verbindung), Player-Platzhalter (Block 2–4).
- 6-Punkt-Verdrahtung: TabId `music` + LEGACY→`dashboard` (redOsSpaces), VALID_TABS (redOsRouter),
  lazy+MODULES (moduleRegistry), home-Domäne sichtbar (navigationRegistry), Smoke-Route + sw.js v118.
- Verifiziert: tsc/oxlint/build/Struktur grün, Smoke inkl. `dashboard/music`, Vanilla unberührt.

### ✅ Welle 1 aus Block 5 — die 13 besten heute-baubaren Ideen (vorgezogen)
> Vorgezogen, weil sie OHNE Spotify/YouTube-Keys ehrlich funktionieren — der spielende lokale Kern.

- **#43 Konzentrations-Sounds**: `services/SoundEngine.ts` — 5 Klangwelten (🌧 Regen · ☕ Café ·
  🌊 Meer · 🔥 Kamin · 🌫 Rauschen), im Browser SYNTHETISIERT (Web Audio: gefiltertes Rauschen,
  LFO-Wellen, Knister-Impulse) → lizenzfrei, offline, kein Download. Singleton außerhalb React.
- **#1 Globaler Mini-Player**: `components/MiniPlayer.tsx` in der RedOsShell — Klang läuft beim
  Modul-Wechsel weiter; Pause/Weiter/Stopp überall (CSS `.red-mini-player`, mobil über der Bottom-Bar).
- **#56 Audio-Visualizer + #57 pulsierende Kugel**: `components/SoundVisualizer.tsx` — AnalyserNode,
  2 Modi (Balken/Kugel), Canvas 2D mit 3D-Look (bewusst kein three.js), reduced-motion respektiert.
- **#3 Lautstärke** (persistiert `redOs.music.lautstaerke`) · **#9 Sleep-Timer** (15/30/60) ·
  **#47 Ausblenden am Timer-Ende als Signal** · **#10 Leertaste = Play/Pause**.
- **#41 Lern-Modus**: Klang + Timer (25/45/90) zusammen starten; Verweis aufs 🍅 Fokus-Modul.
- **#42 Auto-Pause bei Karteikarten-Frage** (Alleinstellungsmerkmal): Hook in `RedRecall` —
  Frage steht → Musik pausiert (aktives Erinnern in Stille), Aufdecken → läuft weiter.
  Abschaltbar (`autoPauseKarten`, Standard AN). No-op wenn nichts spielt.
- **#51 Fokus-Statistik** (`FokusStatistik.ts`: Minuten/Tag, Kappe 180) + **#55 Musik-Streak**
  (tolerante Streak-Logik wie im Projekt) + 7-Tage-Mini-Balken.
- **#92 Media Session**: Sperrbildschirm-/Medientasten-Steuerung (Metadata + play/pause/stop).
- Debug-Handle `window.__redSound` (E2E), `QuellenKarten.tsx` ausgelagert (Datei-Größen-Regel).
- Verifiziert: tsc/oxlint/build grün, **E2E 13/13** (Engine spielt, Mini-Player überlebt
  Modul-Wechsel, Auto-Pause im echten Recall-Flow, Lautstärke persistiert), sw.js v121.

### ✅ Welle 2 aus Block 5 — 5 weitere keylose Ideen
- **#46 Stille-Phasen zwischen Lernblöcken**: `starteZyklus()` in der SoundEngine —
  echte Lern-Zyklen (Arbeit MIT Klang → Pause in STILLE → nächste Runde, 4 Runden,
  am Ende Ausblende-Signal #47). UI: „Mit Stille-Pausen"-Schalter im Lern-Modus,
  Phasen-Anzeige (🔊 Arbeit / 🤫 Pause · Runde x/4) in Lern-Karte UND Mini-Player.
- **#63 Fullscreen-Visualizer + #75 Screensaver** (mit grosser Uhr): EIN Overlay
  (`VollbildVisualizer` in SoundVisualizer.tsx), Fullscreen-API mit Fallback,
  Esc/Klick schliesst. Zeichen-Logik EINMAL in `visualizerDraw.ts` (Hook
  `useVisualizerCanvas` — Panel/Vollbild/Screensaver teilen denselben Loop).
- **#64 Equalizer-Anzeige**: 3. Visualizer-Modus — 10 Bänder mit Peak-Hold-Linien.
- **#88 Auto-Lautstärke je Tageszeit**: Opt-in-Schalter (Standard AUS) — 21–7 Uhr
  startet der Klang mit 70 % (`nachtFaktor()`, Slider-Wert bleibt unangetastet).
- Schema additiv: `music.nachtLeiser?`. E2E 13/13 (echter Zyklus-Durchlauf mit
  Kurzzeiten: Arbeit→Stille→Runde 2→Auto-Stopp; Overlay auf/zu; Persistenz).

### ✅ Welle 3 aus Block 5 — 5 weitere keylose Ideen
- **#58 Klang-Farben färben das UI** (ehrlich adaptiert — Cover-Farben folgen mit Spotify):
  jede Klangwelt hat eine `farbe` (Regen blau · Café bernstein · Meer türkis · Kamin orange ·
  Rauschen grau) → Aurora, Visualizer, aktive Karte, Wochen-Balken und Mini-Player-Rahmen
  folgen dem aktiven Klang (`data-akzent`).
- **#62 Puls-Ambient**: `PulsAmbient.tsx` — Radial-Glow hinter dem Modul pulsiert mit der
  Amplitude (rAF + direktes Style-Mutieren, keine Re-Renders; reduced-motion = statisch).
- **#72 Retro-Kassetten-Skin**: 4. Visualizer-Modus 📼 „Tape" — Gehäuse/Etikett „RED MIX · A",
  Spulen drehen amplitudenabhängig (roundRect mit rect-Fallback).
- **#83 Höranalyse** (`baueHoerAnalyse` — REIN abgeleitet): Lieblings-Klang, Starts gesamt,
  Minuten gesamt, bester Tag. **#15 „Gerade eben gespielt"**: `klangVerlauf` (Kappe 10) als
  Chip-Zeile. Beides unter `redOs.music` (Datenpaket-tabu), Start-Zählung via
  `verbucheKlangStart` in starteKlang/Lern-Zyklus.
- Schema additiv: `music.klangNutzung?`/`music.klangVerlauf?`. E2E 12/12 (Farb-Wechsel
  Meer→türkis/Kamin→orange, Puls-Ambient nur bei Klang, Analyse+Verlauf persistiert,
  Tape-Modus, Mini-Player-Farbe via getComputedStyle).

### ✅ Welle 4 aus Block 5 — 5 weitere keylose Ideen
- **#59 💿 Vinyl** · **#60 〰 Wellenform** (Time-Domain + Spiegelung) · **#61 ✨ Bass-Partikel**
  (untere Frequenz-Bins → Partikel-Spawn/Speed): 3 neue Modi in `visualizerDraw.ts` — jetzt
  7 Visualizer-Stile, alle teilen denselben Loop (auch Vollbild/Screensaver).
- **#69 Minimal-Modus**: ⬜-Toggle im Kopf — nur Klangwelten + Visualizer, Rest ausgeblendet;
  gemerkt in `localStorage redOs.musikMinimal` (geräte-lokal, Muster graphStil).
- **#74 Mikrofon-Ambient**: 🎙-Schalter am Visualizer — `getUserMedia` → NUR in den lokalen
  AnalyserNode (nie an den Ausgang = keine Rückkopplung; nie aufgenommen/gespeichert/gesendet,
  Hinweis im UI). `mikrofonAus()` beim Modul-Verlassen; Status `mikro` im SoundStatus.
- **#16** als ✅ existiert kuratiert (Pause-Fade seit W1). E2E 14/14 (3 neue Modi rendern,
  Fake-Mikro an/aus, Minimal blendet aus + überlebt Reload).

### ⏳ Block 2 — Spotify (offen)
OAuth-PKCE-Login, Playlists laden, Web Playback SDK (Play/Pause/Skip/Cover/Fortschritt/Lautstärke),
„kein Premium"→30-s-Vorschau-Fallback. Braucht `VITE_SPOTIFY_CLIENT_ID` + Redirect-URI beim Nutzer.

### ⏳ Block 3 — YouTube (offen)
Data API (Playlists), IFrame-Player (Play/Pause/Skip/Titel/Thumbnail), Suche, Warteschlange.
Braucht `VITE_YOUTUBE_API_KEY`.

### ⏳ Block 4 — Vereintes Erlebnis (offen)
Ein Player-UI für beide Quellen, globaler Mini-Player (läuft weiter beim Modul-Wechsel),
„Now Playing" optional aufs Home-Dashboard.

### ⏳ Block 5 — 100 Verbesserungen (Backlog)
Nach Block 1–4, ⭐ zuerst (Mini-Player, Fortschritt-Springen, Lern-Modus + Auto-Pause bei Karteikarte).

## Teil B — 500 Ideen

### ✅ Gesten-Welle 1 (B15/17/18/24/26/28/39/40) — dependency-frei
- 🖐 **Freihand-Steuerung** im Musik-Modul (`GestenPanel.tsx`): 👏👏 Doppel-Klatschen =
  Play/Pause · 🎵 Pfeifen (anhaltend, 900–3200 Hz) = Musik an · 📳 Schütteln (mobil,
  DeviceMotion + iOS-Permission) = Zufalls-Klang.
- Architektur: **reine Detektor-Zustandsmaschinen** (`GestenDetektoren.ts` — Klatsch/
  Pfeif/Schüttel, unit-testbar, **13 Vitest-Tests**) + `GestenService.ts` (Singleton:
  45-ms-Analyse-Loop auf einem EIGENEN Mikro-only-Analyser der SoundEngine — Musik-
  Amplitude wird nicht mitgemessen). Debug `window.__redGesten`.
- B24 Live-Feedback (zuletzt-erkannt-Chip) · B26 Empfindlichkeit streng/normal/locker
  (localStorage `redOs.gesten`) · B28 Cheatsheet · B39 ehrlicher Mikro-Hinweis (nur
  lokal, nie Aufnahme/Netz; Mikro aus beim Modul-Verlassen) · B40 Akku-Guard (<15 % aus).
- ⚠️ **B1/B2 Kamera-HANDgesten (Wischen/Zeigen) = MediaPipe-Dependency-Entscheid**
  (~6–10 MB WASM+Modell) — wartet auf Nutzer-Freigabe, steht auch so im Panel.
- E2E 12/12 (Fake-Mikro; Erkennung darauf bewusst deaktiviert, da das Fake-Gerät piept
  und der ECHTE Detektor darauf feuert — Aktions-Pfad via `__redGesten.simuliere`).

Backlog steht in `TEAM_MUSIK_500_IDEEN.md`. Start nach Team Musik: ⭐ Gesten (1–40), 3D (41–95),
Mobile (96–150).

## ⚠️ Für den Nutzer — was RED zum Live-Betrieb braucht
1. **Spotify:** App im [Spotify Developer Dashboard] anlegen → Client-ID als `VITE_SPOTIFY_CLIENT_ID`
   in den Vercel-Env-Vars → Redirect-URI `https://babat-red.vercel.app/react/` eintragen.
   Vollwiedergabe = Spotify **Premium** (API-Vorgabe).
2. **YouTube:** In der Google Cloud Console „YouTube Data API v3" aktivieren → API-Key als
   `VITE_YOUTUBE_API_KEY` in den Vercel-Env-Vars.
Ohne diese Keys zeigt das Modul ehrlich „nicht eingerichtet" — nichts wird vorgetäuscht.
