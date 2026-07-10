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
Backlog steht in `TEAM_MUSIK_500_IDEEN.md`. Start nach Team Musik: ⭐ Gesten (1–40), 3D (41–95),
Mobile (96–150).

## ⚠️ Für den Nutzer — was RED zum Live-Betrieb braucht
1. **Spotify:** App im [Spotify Developer Dashboard] anlegen → Client-ID als `VITE_SPOTIFY_CLIENT_ID`
   in den Vercel-Env-Vars → Redirect-URI `https://babat-red.vercel.app/react/` eintragen.
   Vollwiedergabe = Spotify **Premium** (API-Vorgabe).
2. **YouTube:** In der Google Cloud Console „YouTube Data API v3" aktivieren → API-Key als
   `VITE_YOUTUBE_API_KEY` in den Vercel-Env-Vars.
Ohne diese Keys zeigt das Modul ehrlich „nicht eingerichtet" — nichts wird vorgetäuscht.
