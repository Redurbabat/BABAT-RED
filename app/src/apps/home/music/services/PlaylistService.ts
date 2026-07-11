/* ============================================================
 * 📜 Playlists (MEGA-500 K7 #151/#157/#163/#171/#173) — EINE Liste über beide
 * Quellen: lokale Titel (IndexedDB-Ref) + YouTube-Video-IDs. Liegt unter
 * redOs.music (Datenpaket-tabu). Mutatoren im ros()-Muster; Abspielen läuft
 * über die vorhandenen Engines (lokal → PlayerEngine, YouTube → YT-Queue).
 * ============================================================ */
import type { DB, MusikPlaylistEintrag } from "../../../../database/schema";
import { musicState, leseMusic } from "./MusicService";

export type PlaylistItem = MusikPlaylistEintrag["items"][number];

export function lesePlaylists(db: DB): MusikPlaylistEintrag[] {
  // Favoriten zuerst (#157), sonst Anlage-Reihenfolge
  return [...(leseMusic(db).playlists ?? [])].sort((a, b) => Number(!!b.favorit) - Number(!!a.favorit));
}

export function neuePlaylist(name: string, items: PlaylistItem[] = []) {
  return (db: DB) => {
    const m = musicState(db);
    if (!m.playlists) m.playlists = [];
    m.playlists.push({
      id: `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || `Playlist ${m.playlists.length + 1}`,
      items: dedupe(items),
    });
  };
}

export function umbenennePlaylist(id: string, name: string) {
  return (db: DB) => {
    const pl = musicState(db).playlists?.find((p) => p.id === id);
    if (pl && name.trim()) pl.name = name.trim();
  };
}

export function loeschePlaylist(id: string) {
  return (db: DB) => {
    const m = musicState(db);
    m.playlists = (m.playlists ?? []).filter((p) => p.id !== id);
  };
}

export function togglePlaylistFavorit(id: string) {
  return (db: DB) => {
    const pl = musicState(db).playlists?.find((p) => p.id === id);
    if (pl) pl.favorit = !pl.favorit;
  };
}

/** Titel anhängen — duplikatsicher je (typ, ref) (#162 light). */
export function addZuPlaylist(id: string, item: PlaylistItem) {
  return (db: DB) => {
    const pl = musicState(db).playlists?.find((p) => p.id === id);
    if (!pl) return;
    if (!pl.items.some((i) => i.typ === item.typ && i.ref === item.ref)) pl.items.push(item);
  };
}

export function entferneAusPlaylist(id: string, index: number) {
  return (db: DB) => {
    const pl = musicState(db).playlists?.find((p) => p.id === id);
    if (pl) pl.items = pl.items.filter((_, i) => i !== index);
  };
}

/** #163: Playlist als Text (zum Teilen/Archivieren — bewusst simpel). */
export function playlistAlsText(pl: MusikPlaylistEintrag): string {
  const zeilen = pl.items.map((i, n) =>
    `${n + 1}. ${i.titel}${i.typ === "youtube" ? ` — https://youtu.be/${i.ref}` : " (lokale Datei)"}`);
  return `🎵 ${pl.name} (${pl.items.length} Titel)\n${zeilen.join("\n")}`;
}

/** Duplikate raus (gleiche Quelle + Ref), Reihenfolge bleibt (#162). */
export function dedupe(items: PlaylistItem[]): PlaylistItem[] {
  const gesehen = new Set<string>();
  return items.filter((i) => {
    const k = `${i.typ}:${i.ref}`;
    if (gesehen.has(k)) return false;
    gesehen.add(k);
    return true;
  });
}
