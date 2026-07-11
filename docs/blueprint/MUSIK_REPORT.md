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

## Teil C — MEGA-500 (Auftrag `TEAM_MUSIK_MEGA_500.md`, 2026-07-11)

> Branch `claude/team-musik-mega-500-ztrarx`, 6 Fundament-Blöcke + Quick-Win-Wellen.
> Das Modul hat jetzt **6 Bereichs-Tabs**: 🎧 Klangwelten · 📚 Player & Bibliothek ·
> ▶ YouTube · 🐦 Audio-KI · 🤖 Telegram · ℹ️ Grenzen.

### ✅ Block A+B — Lokal-Player mit ECHTER Hintergrund-Wiedergabe
- `services/LokalAudio.ts`: eigene Audio-Bibliothek als Blobs in IndexedDB
  (`redOsMusikLokal`, 60-MB-Grenze mit ehrlicher Fehlermeldung, `speichereBlob`
  für Aufnahmen). Eigene Audios = die ehrliche Hintergrund-Lösung.
- `services/PlayerEngine.ts` (Singleton, Muster SoundEngine): HTMLAudioElement →
  läuft bei Modul-Wechsel, App-Minimieren und Bildschirm-aus. Warteschlange
  (sichtbar/sortierbar/„als Nächstes"), Shuffle, Repeat Track/Liste, Tempo 0.5–2×,
  ±10 s, springbarer Fortschritt, A-B-Loop, Stopp-nach-Song, Zufalls-Song,
  Balance/Mono (lazy WebAudio-Kette mit eigenem Analyser), Hörverlauf
  (`music.hoerVerlauf`, Kappe 20), Weiter-wo-aufgehört (localStorage
  `redOs.musikPlayer`, OHNE Autoplay), Media Session KOMPLETT (Titel, Play/Pause/
  Prev/Next/Seek±10/SeekTo + setPositionState = Sperrbildschirm-Fortschritt).
  Fokus-Minuten zählen weiter über die EINE FokusStatistik. Debug `__redPlayer`.
- UI: `PlayerSteuerung.tsx` + `LokalPanel.tsx`; `MiniPlayer` zeigt jetzt
  Klangwelt UND Titel (beide Engines, eine Fernbedienung).

### ✅ Block C — YouTube, regelkonform (keyloser Teil komplett)
- `services/YouTubeLink.ts`: Link-Parser (watch/youtu.be/shorts/embed/live/music,
  Zeitstempel `t=1h2m3s`, Playlist) — **17 Vitest-Tests**.
- `YouTubePanel.tsx`: Link einfügen → offizieller IFrame-Player
  (youtube-nocookie, enablejsapi) · Video-Ende → nächstes aus der YouTube-
  Warteschlange (offizielle postMessage-Events, kein API-Script nötig) ·
  Nur-Audio-ANSICHT (Video klein, spielt regelkonform weiter) · ehrlicher
  Hintergrund-Hinweis (#35). `services/YouTubeData.ts`: Suche + Playlist-Import
  NUR mit `VITE_YOUTUBE_API_KEY` (Quota-403 sauber gemeldet). ⛔ OAuth = Betreiber-Key.
  **KEIN Download/Rippen — wird nicht gebaut.**

### ✅ Block D — Telegram-Bot (offizielle Bot API, browser-direkt)
- `services/TelegramService.ts`: Token/Chat-ID NUR lokal (`redOs.music.telegram`,
  Datenpaket-tabu). getMe-Test, Now-Playing (#77), Tages-/Wochen-Report (#81/#82).
- **Fernsteuerung (#85):** getUpdates-Polling mit **Chat-Whitelist** (#438/#439),
  Befehle /play /pause /next /queue /status /report, Antwort an den Chat,
  Backoff bei Fehlern (#90). EHRLICH: läuft nur, solange die App offen ist
  (kein Server/Webhook) — genau so steuert das Handy den offenen Laptop-Tab.
- `TelegramPanel.tsx`: BotFather-Anleitung, Konfiguration, Ereignis-Log.

### ✅ Block E — Audio-KI, 100 % lokal (ehrlich heuristisch)
- `services/KlangKlassifikator.ts`: Typ-Erkennung Stille/Vogel/Musik/Sprache/Lärm
  aus Spektral-Merkmalen (Zentroid/Hochanteil/Bass/Tonigkeit/Fluss/Schwankung),
  Konfidenz aus Score-Margin; Arten-TIPP aus EIGENER 8-Arten-Tabelle (Amsel …
  Ringeltaube), klar als Vermutung gelabelt. `services/BpmSchaetzer.ts`:
  Autokorrelation über die Bass-Hüllkurve. **12 Vitest-Tests.**
- `AudioKiPanel.tsx`: Lauschen mit Consent + rotem Indikator, Live-Typ +
  Konfidenz-Schwelle (#111), Spektrogramm (#107), dB-Richtwert (#121),
  Aufnahme (MediaRecorder) → eigene Bibliothek (#105, spielbar im Player),
  Vogel-Fundliste (`music.vogelFunde`, Kappe 100, #110), BPM-Messung (#119).
- ⛔ Echtes Arten-Modell (TensorFlow.js/YAMNet-Klasse, mehrere MB) =
  dokumentierter Dependency-Entscheid — NICHT vorgetäuscht. Kein Audio-Upload, nie.

### ✅ Block F — 3D-Visualizer (Canvas 2D, bewusst kein three.js)
- `components/visualizerDraw3d.ts`: eigene Perspektiv-Projektion, 4 neue Modi —
  🌊 3D-Linien (#126) · 🏔 Frequenz-Landschaft mit Historie (#127) ·
  🕳 Wellenform-Tunnel mit Beat-Pulse (#128/#130) · 🌟 pulsierendes Sternenfeld (#149).
  Jetzt 11 Visualizer-Stile, alle im EINEN Loop (Panel/Vollbild/Screensaver).
- Quelle = Klangwelt ODER Titel-Player; ganz ohne Musik → **Demo-Modus (#150)**.

### ✅ Quick-Wins + Grenzen-Seite
- `GrenzenPanel.tsx` (#489): ehrliche Grenzen, Berechtigungs-Übersicht (#446),
  Lizenzen + AGB-Links (#441/#444), Gehörschutz (#450), Hörverlauf-Anzeige +
  Löschen (#435), Telegram-Zugang entfernen (#428).
- Quellen-Split in der Höranalyse (#310), Space steuert auch den Titel-Player (#17),
  PWA-Shortcut „🎵 Musik" (#42), `hoerVerlauf` (#15/#61 YouTube-Verlauf inklusive).

### ✅ MEGA-Welle 2 — K7/K8 + K13 + K10/K12/K19
- **📜 Playlists (K7):** `music.playlists` additiv — EINE Liste über beide Quellen
  (#151); Schnell-Playlist aus Player-/YT-Warteschlange (#171), Favoriten (#157),
  duplikatsicheres Anhängen (#162), Export als Text (#163), Umbenennen/Löschen
  (#173). ▶ spielt lokale Titel direkt, YouTube-Einträge → YT-Queue (ehrlich).
- **📚 Bibliothek (K8):** Suche (#176), Sortierung Neueste/A–Z/Größe (#185),
  zuletzt/meistgespielt aus dem Hörverlauf (#179/#180), 🎁 Überraschungs-Mix
  (#275), Titel-Klick = „ab hier spielen".
- **📊 Statistik-Tab (K13, 7. Bereich):** heute/Streak/7-Tage (#301/#302/#309),
  Quellen-Split (#310), **Monats-Wrapped** (#314) mit Vormonats-Vergleich (#317)
  und **teilbarem PNG** (#316, Canvas→Download, kein Upload), **Hörziel** mit
  Fortschrittsbalken (#319, `music.hoerZiel`). `WrappedService` rein abgeleitet.
- **🏋️ Gym-Modus (K10 #238/#239):** Portal-Overlay mit Riesen-Buttons
  (Play/Pause/Skip), Lautstärke-Boost +35 % via WebAudio-Gain (#236) mit
  Gehörschutz-Hinweis. **🥁 Metronom (K12 #283):** synthetisierte Klicks,
  Lookahead-Scheduler, Akzent, Tap-Tempo. **🎯 Beat-Tap-Spiel (K19 #453):**
  Genauigkeit in ms gegen den Beat, Ø über 8 Taps.

### ✅ MEGA-Welle 3 — K11 + K9/K15 + K19
- **🤖 Lokaler DJ (K11):** `music.daumen` additiv, 👍/👎 am laufenden Titel (#266);
  `DjService.baueDjMix` = ERKLÄRBARE Regeln (#265): 👍 zuerst, vergessene
  Favoriten nach vorn (#262), 👎 raus, Rest gemischt — Begründung als Text im
  DJ-Panel; Offline-Regeln sind der Standard (#270). Tageszeit-Vorschlag-Chip
  im Klang-Tab (#252) + „Erster Klang heute"-Ritual (#463).
- **⚙️ Automation & Schutz (K9/K15):** Ablenkungs-Warnung — 5 manuelle Skips
  in 10 Min → Toast (#216, Engine zählt, View spricht); Nachtruhe-Opt-in —
  Klang-Start 23–5 Uhr setzt den 30-Min-Sleep automatisch (#361,
  `music.nachtRuhe`); Akku < 20 % pausiert den Visualizer mit „Trotzdem
  zeigen" (#357, Battery API); 🛑 Not-Aus in der Grenzen-Seite stoppt
  Klang+Player+Metronom+Telegram-Polling+Mikro (#375).
- **🎮 Spiele-Tab (K19, 8. Bereich):** Intro-Quiz — 3-s-Ausschnitt aus der
  EIGENEN Bibliothek raten, 5 Runden (#452, kein Rippen); Vogel-Quiz aus der
  eigenen Arten-Tabelle (#461, ehrlich Text statt fremder Samples).

### Verifiziert
- `tsc -b` + `oxlint` grün · **Vitest 116/116** (16 Dateien, +47 neue Musik-Tests) ·
  **E2E `tools/e2e/test-musik-mega.mjs` 47/47** (2-WAV-Import über den
  File-Chooser → IndexedDB → Wiedergabe → Queue → Playlist inkl. Dedupe →
  👍+DJ-Mix mit Begründung → Gym-Overlay → Mini-Player global → Reload-
  Persistenz ohne Autoplay; YouTube-Embed mit Zeitstempel; Telegram gegen
  gemockte Bot API inkl. getUpdates; Audio-KI mit Fake-Mikro; Metronom+
  Beat-Tap; Statistik+Hörziel; Spiele; Not-Aus; 4 3D-Modi; Grenzen/Löschen) ·
  **Smoke 38 Tabs + 5 Flows grün** · sw.js v154.

## ⚠️ Für den Nutzer — was RED zum Live-Betrieb braucht
1. **Spotify:** App im [Spotify Developer Dashboard] anlegen → Client-ID als `VITE_SPOTIFY_CLIENT_ID`
   in den Vercel-Env-Vars → Redirect-URI `https://babat-red.vercel.app/react/` eintragen.
   Vollwiedergabe = Spotify **Premium** (API-Vorgabe).
2. **YouTube:** In der Google Cloud Console „YouTube Data API v3" aktivieren → API-Key als
   `VITE_YOUTUBE_API_KEY` in den Vercel-Env-Vars.
Ohne diese Keys zeigt das Modul ehrlich „nicht eingerichtet" — nichts wird vorgetäuscht.
