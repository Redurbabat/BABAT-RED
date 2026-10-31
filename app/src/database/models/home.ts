export interface Kategorie {
  id: string;
  name: string;
  color: string;
}

/* ============================================================
 * 🎵 Team Musik — Spotify/YouTube-Anbindung über die offiziellen APIs.
 * Tokens liegen unter `redOs` → automatisch Datenpaket-tabu (kein Export).
 * API-Keys/Client-IDs kommen aus Cloudflare-Build-Variablen, NIE in die DB.
 * ============================================================ */
export type MusicProviderId = "spotify" | "youtube";
export interface MusicConn {
  verbunden: boolean;
  token?: string; // Access-Token (nur lokal, Datenpaket-tabu)
  refresh?: string; // Refresh-Token (Spotify)
  ablauf?: number; // Ablauf des Access-Tokens (ms seit Epoch)
  nutzer?: string; // Anzeigename des verbundenen Kontos
}
export interface MusicState {
  aktiv?: MusicProviderId; // aktuell gewählte Quelle
  spotify?: MusicConn;
  youtube?: MusicConn;
  lautstaerke?: number; // 0..100
  /* 🎵 Welle 1 (100er-Liste, additiv): lokale Klangwelten + Lern-Bezug. */
  klang?: string; // zuletzt gewählte Klangwelt (SoundEngine)
  autoPauseKarten?: boolean; // #42: Musik pausiert bei Karteikarten-Frage (Standard AN)
  fokusMinuten?: Record<string, number>; // #51: ISO-Datum → Minuten mit Lern-Klang (Kappe ~180 Tage)
  /* 🎵 Welle 2 (additiv): */
  nachtLeiser?: boolean; // #88: abends (21–7 Uhr) leiser starten — Opt-in, Standard AUS
  /* 🎵 Welle 3 (additiv): */
  klangNutzung?: Record<string, number>; // #83: Klang-Id → Anzahl Starts (Höranalyse)
  klangVerlauf?: { klang: string; zeit: string }[]; // #15: „Gerade eben gespielt" (Kappe 10)
  /* 🎵 MEGA-500 (team/musik, additiv): */
  hoerVerlauf?: { titel: string; quelle: "lokal" | "youtube"; zeit: string }[]; // K1 #15: letzte Titel (Kappe 20)
  /** Block D — Telegram-Bot: Token/Chat NUR lokal (redOs = Datenpaket-tabu, nie ins Repo). */
  telegram?: { token?: string; chatId?: string; whitelist?: string; aktiv?: boolean };
  /** Block E — Vogel-/Klang-Funde („Lebensliste", Kappe 100). Rein lokal erhoben. */
  vogelFunde?: { zeit: string; typ: string; tipp?: string; konfidenz: number; notiz?: string }[];
  /** K7 #151–#175 — Playlists über beide Quellen (lokal-Refs + YouTube-IDs). */
  playlists?: MusikPlaylistEintrag[];
  /** K13 #319 — Hörziel in Minuten/Tag (0/undefined = kein Ziel). */
  hoerZiel?: number;
  /** K11 #266 — Daumen je lokalem Titel (Ref → 1 = 👍, -1 = 👎). */
  daumen?: Record<string, 1 | -1>;
  /** K15 #361 — Nachtruhe: ab 23 Uhr startet der Klang mit Sleep-Timer (Opt-in). */
  nachtRuhe?: boolean;
}

export interface MusikPlaylistEintrag {
  id: string;
  name: string;
  favorit?: boolean;
  items: { typ: "lokal" | "youtube"; ref: string; titel: string }[];
}

/* ===== 🏗 RED Creator Studio ===== */
export interface CustomTheme {
  id: string;
  name: string;
  accent: string;  // --wow-accent
  accent2: string; // --wow-accent-2
  accent3: string; // --wow-accent-3
}
export interface CustomWidget {
  id: string;
  label: string;
  ico: string;
  accent: string;
  quelle: string; // Datenquelle-Id (CreatorService.QUELLEN)
}
export interface CreatorState {
  themes: CustomTheme[];
  widgets: CustomWidget[];
  aktivesTheme?: string; // id des angewandten Themes
}

/** Ein gespeicherter Life-Score-Tag (Verlauf, max. ~60 Einträge). */
export interface LifeScoreTag {
  datum: string; // ISO "2026-07-04"
  score: number; // 0–100
  teile: Record<string, number>; // Bereichs-Scores, Key = Bereichs-ID
}

/* ===== RED Atlas (Phase 1) — Orte & Favoriten ===== */
export interface AtlasOrtEintrag {
  id: string;
  name: string;
  ico: string;
  typ: "zuhause" | "schule" | "arbeit" | "fitness" | "eigener";
  adresse: string;
  notiz: string;
}

export interface AtlasState {
  orte: AtlasOrtEintrag[];
  favoriten: string[]; // Stations-/Linien-IDs
  /* Phase 3: echte ÖV-Daten via transport.opendata.ch (nur Stationsnamen
   * werden gesendet). true = Live-Modus mit Mock-Fallback. */
  liveDaten?: boolean;
  /* Gespeicherte Lieblings-Haltestellen (Stationsnamen, wie „Favoriten" der
   * SBB-App) — für Ein-Tipp-Abfahrten in „In der Nähe". Additiv. */
  favStations?: string[];
  /* Welt-Atlas (3D-Globus, additiv): gelernte/besuchte Länder (ISO3),
   * Welt-Favoriten und Quiz-Statistik je Land — selbstheilend via weltDB(). */
  weltBesucht?: string[]; // ISO3 der angeklickten Länder
  weltGelernt?: string[]; // ISO3 der als "gelernt" markierten Länder
  weltFavoriten?: string[]; // ISO3 der Favoriten-Länder
  weltQuiz?: Record<string, { richtig: number; gesamt: number }>; // ISO3 → Quiz-Statistik
  weltBadges?: string[]; // freigeschaltete Abzeichen-IDs
  weltWunsch?: string[]; // ISO3 der Reise-Wunschliste („will ich besuchen")
  weltVerlauf?: string[]; // ISO3 der zuletzt geöffneten Länder (neueste zuerst, Kappe 12)
  weltAktivTage?: string[]; // lokale ISO-Tage mit Lernaktivität (Streak/Wochenziel, Kappe 400)
  weltFehler?: string[]; // ISO3 falsch beantworteter Länder (Fehler-Wiederholung, Kappe 60)
  weltWochenziel?: number; // Ziel aktiver Lern-Tage pro Woche (1–7, Standard 5)
}
