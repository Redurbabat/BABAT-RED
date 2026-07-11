/* ============================================================
 * ▶ YouTube-Link-Parser (MEGA-500 K3 #71/#72) — reine Funktionen, unit-testbar.
 * Erkennt Video-ID, Playlist-ID und Zeitstempel aus allen gängigen URL-Formen
 * (watch?v=, youtu.be/, shorts/, embed/, live/, music.youtube.com).
 * RECHTSRAHMEN: nur fürs regelkonforme EINBETTEN über den offiziellen
 * IFrame-Player — kein Download, kein Rippen, kein Umgehen.
 * ============================================================ */

export interface YtLink {
  videoId?: string;
  playlistId?: string;
  startS?: number;
}

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** „1h2m3s" / „90" → Sekunden. */
export function parseZeitstempel(t: string | null): number | undefined {
  if (!t) return undefined;
  if (/^\d+$/.test(t)) return Number(t);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
  if (!m || (!m[1] && !m[2] && !m[3])) return undefined;
  return (Number(m[1] ?? 0) * 3600) + (Number(m[2] ?? 0) * 60) + Number(m[3] ?? 0);
}

/** Beliebige YouTube-URL (oder nackte Video-ID) → {videoId, playlistId, startS}. */
export function parseYtLink(roh: string): YtLink {
  const s = roh.trim();
  if (!s) return {};
  if (ID_RE.test(s)) return { videoId: s }; // nackte ID
  let url: URL;
  try {
    url = new URL(s.startsWith("http") ? s : `https://${s}`);
  } catch {
    return {};
  }
  const host = url.hostname.replace(/^www\.|^m\.|^music\./, "");
  if (host !== "youtube.com" && host !== "youtu.be" && host !== "youtube-nocookie.com") return {};

  const start = parseZeitstempel(url.searchParams.get("t") || url.searchParams.get("start"));
  const list = url.searchParams.get("list") ?? undefined;

  let videoId: string | undefined;
  if (host === "youtu.be") videoId = url.pathname.slice(1).split("/")[0];
  else if (url.pathname === "/watch") videoId = url.searchParams.get("v") ?? undefined;
  else {
    const m = /^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/.exec(url.pathname);
    if (m) videoId = m[1];
  }
  if (videoId && !ID_RE.test(videoId)) videoId = undefined;

  const erg: YtLink = {};
  if (videoId) erg.videoId = videoId;
  if (list && /^[A-Za-z0-9_-]{10,}$/.test(list)) erg.playlistId = list;
  if (start !== undefined) erg.startS = start;
  return erg;
}

/** Embed-URL für den offiziellen IFrame-Player (privacy-enhanced Domain). */
export function embedUrl(l: YtLink, autoplay = true): string {
  const p = new URLSearchParams();
  p.set("enablejsapi", "1");
  if (autoplay) p.set("autoplay", "1");
  if (l.startS) p.set("start", String(Math.floor(l.startS)));
  if (l.playlistId && !l.videoId) {
    p.set("list", l.playlistId);
    p.set("listType", "playlist");
    return `https://www.youtube-nocookie.com/embed/videoseries?${p.toString()}`;
  }
  if (l.playlistId) p.set("list", l.playlistId);
  return `https://www.youtube-nocookie.com/embed/${l.videoId ?? ""}?${p.toString()}`;
}
