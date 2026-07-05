import { useSyncExternalStore } from "react";

/* 🎵 RED Music — Bibliothek + Playlists (Spotify/YouTube-Music-Stil).
 * Songs mit Titel/Künstler/Link, Favoriten, Bewertung; Playlists gruppieren
 * die Songs. YouTube-Links werden eingebettet abspielbar. Persistent in
 * localStorage (redOs.music), lokal-first, isoliert. */

export type Song = {
  id: string;
  title: string;
  artist: string;
  url: string;
  rating: number;
  fav: boolean;
  playlistIds: string[];
};
export type Playlist = { id: string; name: string };
export type MusicData = { playlists: Playlist[]; songs: Song[] };

const KEY = "redOs.music";
const EMPTY: MusicData = { playlists: [], songs: [] };

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function read(): MusicData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { playlists: [], songs: [] };
    const p = JSON.parse(raw) as Partial<MusicData>;
    return { playlists: p.playlists ?? [], songs: p.songs ?? [] };
  } catch {
    return { playlists: [], songs: [] };
  }
}

let data: MusicData = read();
const listeners = new Set<() => void>();

function commit(next: MusicData) {
  data = next;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}

/* ---------- Songs ---------- */
export function addSong(title: string, artist: string, url: string, playlistId?: string) {
  const t = title.trim();
  if (!t) return;
  const song: Song = {
    id: uid(), title: t, artist: artist.trim(), url: url.trim(),
    rating: 0, fav: false, playlistIds: playlistId ? [playlistId] : [],
  };
  commit({ ...data, songs: [song, ...data.songs] });
}
export function removeSong(id: string) {
  commit({ ...data, songs: data.songs.filter((s) => s.id !== id) });
}
export function setRating(id: string, rating: number) {
  commit({ ...data, songs: data.songs.map((s) => (s.id === id ? { ...s, rating } : s)) });
}
export function toggleFav(id: string) {
  commit({ ...data, songs: data.songs.map((s) => (s.id === id ? { ...s, fav: !s.fav } : s)) });
}
export function setSongPlaylists(id: string, playlistIds: string[]) {
  commit({ ...data, songs: data.songs.map((s) => (s.id === id ? { ...s, playlistIds } : s)) });
}
export function toggleInPlaylist(songId: string, playlistId: string) {
  commit({
    ...data,
    songs: data.songs.map((s) => {
      if (s.id !== songId) return s;
      const has = s.playlistIds.includes(playlistId);
      return { ...s, playlistIds: has ? s.playlistIds.filter((p) => p !== playlistId) : [...s.playlistIds, playlistId] };
    }),
  });
}

/* ---------- Playlists ---------- */
export function addPlaylist(name: string): string {
  const n = name.trim();
  if (!n) return "";
  const pl: Playlist = { id: uid(), name: n };
  commit({ ...data, playlists: [...data.playlists, pl] });
  return pl.id;
}
export function removePlaylist(id: string) {
  commit({
    playlists: data.playlists.filter((p) => p.id !== id),
    songs: data.songs.map((s) => ({ ...s, playlistIds: s.playlistIds.filter((p) => p !== id) })),
  });
}

/* ---------- YouTube ---------- */
/** Extrahiert die Video-ID aus gängigen YouTube-Links (auch music.youtube). */
export function youtubeId(url: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:.*[?&]v=|embed\/|shorts\/)|youtu\.be\/|music\.youtube\.com\/watch\?v=)([\w-]{11})/);
  return m ? m[1] : null;
}

/* ---------- reaktiv ---------- */
export function useMusic(): MusicData {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => data,
    () => EMPTY,
  );
}
