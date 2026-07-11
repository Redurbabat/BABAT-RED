import type { DB, MusicState, MusicProviderId } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import type { MusicProvider } from "./MusicProvider";
import { spotifyProvider } from "./SpotifyProvider";
import { youtubeProvider } from "./YouTubeProvider";

/* ============================================================
 * 🎵 MusicService — State (redOs.music, selbstheilend) + Provider-Registry.
 * Muster wie die übrigen redOs-Slices: ros() zum Schreiben (in-place),
 * leseRedOs() nur zum Lesen. Tokens liegen unter redOs → Datenpaket-tabu.
 * ============================================================ */

/** Schreibzugriff (in-place, selbstheilend). */
export function musicState(db: DB): MusicState {
  const r = ros(db);
  if (!r.music) r.music = {};
  return r.music;
}
/** Nur lesen (Kopie). */
export function leseMusic(db: DB): MusicState {
  return leseRedOs(db).music ?? {};
}

export const PROVIDER_LISTE: MusicProvider[] = [spotifyProvider, youtubeProvider];
const PROVIDERS: Record<MusicProviderId, MusicProvider> = {
  spotify: spotifyProvider,
  youtube: youtubeProvider,
};
export function providerFor(id: MusicProviderId): MusicProvider {
  return PROVIDERS[id];
}

/** Aktive Quelle wählen (Mutator). */
export function setzeAktiv(id: MusicProviderId) {
  return (db: DB) => {
    musicState(db).aktiv = id;
  };
}

/** Ist irgendeine Quelle verbunden? */
export function istVerbunden(db: DB): boolean {
  return PROVIDER_LISTE.some((p) => p.istVerbunden(db));
}

/** Der aktuell aktive Provider (oder der erste verbundene, sonst Spotify). */
export function aktiverProvider(db: DB): MusicProvider {
  const aktiv = leseMusic(db).aktiv;
  if (aktiv) return PROVIDERS[aktiv];
  return PROVIDER_LISTE.find((p) => p.istVerbunden(db)) ?? spotifyProvider;
}

/* ===== Welle 1 (100er-Liste) — Einstellungen persistieren ===== */
/** #3 Lautstärke merken (0..100). Die Engine bekommt den Wert separat. */
export function setzeLautstaerkeDb(v: number) {
  return (db: DB) => {
    musicState(db).lautstaerke = Math.min(100, Math.max(0, Math.round(v)));
  };
}
/** Zuletzt gewählte Klangwelt merken. */
export function setzeKlangDb(id: string) {
  return (db: DB) => {
    musicState(db).klang = id;
  };
}
/** #42 Auto-Pause bei Karteikarten-Frage an/aus (Standard AN). */
export function setzeAutoPauseKarten(an: boolean) {
  return (db: DB) => {
    musicState(db).autoPauseKarten = an;
  };
}
/** #88 Nacht-Absenkung an/aus (Opt-in, Standard AUS). */
export function setzeNachtLeiser(an: boolean) {
  return (db: DB) => {
    musicState(db).nachtLeiser = an;
  };
}
/** #88: Faktor für die Start-Lautstärke je Tageszeit (21–7 Uhr → 70 %). */
export function nachtFaktor(stunde: number): number {
  return stunde >= 21 || stunde < 7 ? 0.7 : 1;
}

/* ===== MEGA-500 Block E — Vogel-Fundliste (#110, Kappe 100) ===== */
export function addVogelFund(typ: string, konfidenz: number, tipp?: string, notiz?: string) {
  return (db: DB) => {
    const m = musicState(db);
    if (!m.vogelFunde) m.vogelFunde = [];
    m.vogelFunde.unshift({ zeit: new Date().toISOString(), typ, konfidenz: Math.round(konfidenz * 100) / 100, tipp, notiz });
    if (m.vogelFunde.length > 100) m.vogelFunde.length = 100;
  };
}
export function loescheVogelFund(zeit: string) {
  return (db: DB) => {
    const m = musicState(db);
    m.vogelFunde = (m.vogelFunde ?? []).filter((f) => f.zeit !== zeit);
  };
}

/** K18 #435/#325: Hördaten löschen (Verlauf + Zähler) — Nutzer-Kontrolle. */
export function loescheHoerdaten() {
  return (db: DB) => {
    const m = musicState(db);
    m.hoerVerlauf = [];
    m.klangVerlauf = [];
    m.klangNutzung = {};
    m.fokusMinuten = {};
  };
}

/** K15 #361: Nachtruhe — ab 23 Uhr startet der Klang mit Sleep-Timer (Opt-in). */
export function setzeNachtRuhe(an: boolean) {
  return (db: DB) => {
    musicState(db).nachtRuhe = an;
  };
}
/** #361: gilt die Nachtruhe für diese Stunde? (23–5 Uhr) */
export function istNachtRuheZeit(stunde: number): boolean {
  return stunde >= 23 || stunde < 5;
}

/** K13 #319: Hörziel in Minuten/Tag (0 = kein Ziel). */
export function setzeHoerZiel(minuten: number) {
  return (db: DB) => {
    musicState(db).hoerZiel = Math.max(0, Math.min(600, Math.round(minuten)));
  };
}

/** K13 #310: Quellen-Split aus Verlauf + Klang-Starts (rein abgeleitet). */
export function quellenSplit(db: DB): { lokal: number; youtube: number; klangwelten: number } {
  const m = leseMusic(db);
  const v = m.hoerVerlauf ?? [];
  return {
    lokal: v.filter((x) => x.quelle === "lokal").length,
    youtube: v.filter((x) => x.quelle === "youtube").length,
    klangwelten: Object.values(m.klangNutzung ?? {}).reduce((s, n) => s + n, 0),
  };
}
