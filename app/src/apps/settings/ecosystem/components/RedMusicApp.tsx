import { useMemo, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { spaceById } from "../EcosystemService";
import {
  addPlaylist, addSong, removePlaylist, removeSong, setRating, toggleFav,
  toggleInPlaylist, useMusic, youtubeId,
} from "../MusicService";
import type { Song } from "../MusicService";

/* 🎵 RED Music — Bibliothek mit Playlists (Spotify/YouTube-Music-Stil).
 * Links werden abgespielt (YouTube eingebettet), Playlists gruppieren die
 * Songs, Favoriten & Bewertung inklusive. */
export function RedMusicApp({ spaceId, onBack }: { spaceId: string; onBack: () => void }) {
  const space = spaceById(spaceId);
  const farbe = space?.colorHint ?? "#c084fc";
  const { playlists, songs } = useMusic();

  const [view, setView] = useState<string>("all"); // "all" | "fav" | playlistId
  const [nowId, setNowId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [url, setUrl] = useState("");
  const [plName, setPlName] = useState("");

  const gezeigt = useMemo(() => {
    if (view === "all") return songs;
    if (view === "fav") return songs.filter((s) => s.fav);
    return songs.filter((s) => s.playlistIds.includes(view));
  }, [view, songs]);

  const now = nowId ? songs.find((s) => s.id === nowId) : undefined;
  const nowYt = now ? youtubeId(now.url) : null;

  const submit = () => {
    if (!title.trim()) return;
    addSong(title, artist, url, view !== "all" && view !== "fav" ? view : undefined);
    setTitle(""); setArtist(""); setUrl("");
  };

  const viewName = view === "all" ? "Alle Songs" : view === "fav" ? "★ Favoriten" : playlists.find((p) => p.id === view)?.name ?? "Playlist";

  return (
    <div className="wow-view">
      <AuroraBackground accent={farbe} />
      <section className="wow-hero wow-scene">
        <button className="wow-btn" onClick={onBack} style={{ marginBottom: 12 }}>← Space-Detail</button>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: farbe }}>{space?.icon} RED MUSIC</p>
          <h1>Deine Musik & Playlists</h1>
          <p>{songs.length} Songs · {playlists.length} Playlists · Links werden abgespielt (YouTube eingebettet).</p>
        </div>
      </section>

      {/* Now Playing */}
      {now && (
        <div className="wow-scene" style={{ marginBottom: 16 }}>
          <div className="wow-card" style={{ padding: 14, display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div>
                <strong style={{ fontSize: 15, color: farbe }}>▶ {now.title}</strong>
                {now.artist && <span style={{ opacity: 0.7 }}> — {now.artist}</span>}
              </div>
              <button className="wow-btn" onClick={() => setNowId(null)}>✕ Schliessen</button>
            </div>
            {nowYt ? (
              <div style={{ position: "relative", width: "100%", maxWidth: 640, aspectRatio: "16 / 9" }}>
                <iframe
                  title={now.title}
                  src={`https://www.youtube.com/embed/${nowYt}?autoplay=1`}
                  style={{ width: "100%", height: "100%", border: 0, borderRadius: 12 }}
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              </div>
            ) : now.url ? (
              <a className="wow-btn primary" href={now.url} target="_blank" rel="noopener noreferrer" style={{ justifySelf: "start" }}>
                ▶ Extern öffnen
              </a>
            ) : (
              <p style={{ opacity: 0.6, margin: 0, fontSize: 13 }}>Kein Link hinterlegt — füg einen YouTube-Link hinzu, um abzuspielen.</p>
            )}
          </div>
        </div>
      )}

      <div className="wow-scene" style={{ display: "grid", gap: 16 }}>
        {/* Playlist-Leiste */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <button className="wow-chip" style={view === "all" ? { outline: `2px solid ${farbe}` } : undefined} onClick={() => setView("all")}>
            🎵 Alle · {songs.length}
          </button>
          <button className="wow-chip" style={view === "fav" ? { outline: `2px solid ${farbe}` } : undefined} onClick={() => setView("fav")}>
            ★ Favoriten · {songs.filter((s) => s.fav).length}
          </button>
          {playlists.map((p) => (
            <span key={p.id} style={{ display: "inline-flex", alignItems: "center" }}>
              <button className="wow-chip" style={view === p.id ? { outline: `2px solid ${farbe}` } : undefined} onClick={() => setView(p.id)}>
                ♫ {p.name} · {songs.filter((s) => s.playlistIds.includes(p.id)).length}
              </button>
              <button
                onClick={() => { removePlaylist(p.id); if (view === p.id) setView("all"); }}
                aria-label={`Playlist ${p.name} löschen`}
                title={`Playlist ${p.name} löschen`}
                style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer", marginLeft: -4 }}
              >✕</button>
            </span>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); const id = addPlaylist(plName); if (id) { setView(id); setPlName(""); } }} style={{ display: "inline-flex", gap: 6 }}>
            <input className="wow-field" placeholder="Neue Playlist" value={plName} onChange={(e) => setPlName(e.target.value)} aria-label="Neue Playlist" style={{ width: 140 }} />
            <button className="wow-btn" type="submit">+ Playlist</button>
          </form>
        </div>

        {/* Song hinzufügen */}
        <section className="wow-section">
          <h3 className="wow-section-title">Song hinzufügen{view !== "all" && view !== "fav" ? ` → ${viewName}` : ""}</h3>
          <div className="wow-section-body">
            <form onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <input className="wow-field" placeholder="Titel" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Titel" style={{ flex: "1 1 180px" }} />
              <input className="wow-field" placeholder="Künstler" value={artist} onChange={(e) => setArtist(e.target.value)} aria-label="Künstler" style={{ flex: "0 1 160px" }} />
              <input className="wow-field" placeholder="YouTube-/Link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Link" style={{ flex: "1 1 200px" }} />
              <button className="wow-btn primary" type="submit">Hinzufügen</button>
            </form>
          </div>
        </section>

        {/* Songliste */}
        <section className="wow-section">
          <h3 className="wow-section-title">{viewName} <span style={{ opacity: 0.6, fontWeight: 400 }}>· {gezeigt.length}</span></h3>
          <div className="wow-section-body">
            {gezeigt.length === 0 ? (
              <p style={{ opacity: 0.55, margin: 0, fontSize: 14 }}>Noch keine Songs hier. Füg oben welche hinzu. 🎧</p>
            ) : (
              <div style={{ display: "grid", gap: 6 }}>
                {gezeigt.map((s) => (
                  <SongRow
                    key={s.id}
                    song={s}
                    farbe={farbe}
                    playlists={playlists}
                    isNow={nowId === s.id}
                    onPlay={() => setNowId(s.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function SongRow({
  song, farbe, playlists, isNow, onPlay,
}: {
  song: Song;
  farbe: string;
  playlists: { id: string; name: string }[];
  isNow: boolean;
  onPlay: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const yt = youtubeId(song.url);
  return (
    <div className="wow-card" style={{ padding: 10, display: "grid", gap: 6, outline: isNow ? `1px solid ${farbe}` : "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={onPlay}
          aria-label="Abspielen"
          title="Abspielen"
          style={{ width: 34, height: 34, borderRadius: "50%", flexShrink: 0, cursor: "pointer", border: `1.5px solid ${farbe}`, background: isNow ? farbe : "transparent", color: isNow ? "#05060a" : farbe, fontSize: 14 }}
        >▶</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ fontSize: 14 }}>{song.title}</strong>
          {song.artist && <span style={{ opacity: 0.6, fontSize: 13 }}> — {song.artist}</span>}
          {yt && <span style={{ fontSize: 11, opacity: 0.5, marginLeft: 6 }}>▶ YouTube</span>}
        </div>
        <button onClick={() => toggleFav(song.id)} aria-label="Favorit" title="Favorit" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: song.fav ? "var(--red-ink-schlecht)" : "#4b5563" }}>♥</button>
        <span aria-label="Bewertung" style={{ letterSpacing: 0 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(song.id, song.rating === n ? 0 : n)} aria-label={`${n} Sterne`} title={`${n} Sterne`} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: 13, color: n <= song.rating ? farbe : "#4b5563" }}>★</button>
          ))}
        </span>
        {playlists.length > 0 && (
          <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => setMenu((m) => !m)} aria-label="Zu Playlist" title="Zu Playlist">＋</button>
        )}
        <button onClick={() => removeSong(song.id)} aria-label="Löschen" title="Löschen" style={{ background: "none", border: "none", color: "var(--red-ink-schlecht)", cursor: "pointer", fontSize: 15 }}>✕</button>
      </div>
      {menu && playlists.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, paddingLeft: 44 }}>
          {playlists.map((p) => {
            const drin = song.playlistIds.includes(p.id);
            return (
              <button
                key={p.id}
                className="wow-chip"
                onClick={() => toggleInPlaylist(song.id, p.id)}
                style={{ fontSize: 12, outline: drin ? `2px solid ${farbe}` : "none" }}
              >
                {drin ? "✓ " : "+ "}{p.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
