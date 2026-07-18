import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { ladeHerunter } from "../../../../utils/portabel";
import {
  lesePlaylists, neuePlaylist, umbenennePlaylist, loeschePlaylist, togglePlaylistFavorit,
  entferneAusPlaylist, playlistAlsText, type PlaylistItem,
} from "../services/PlaylistService";
import { playerStatus, spieleQueue } from "../services/PlayerEngine";

/* ============================================================
 * 📜 Playlists (MEGA-500 K7) — vereint beide Quellen (#151): lokale Titel
 * spielen direkt im Player, YouTube-Einträge wandern in die YT-Warteschlange
 * (▶-Tab). Schnell-Playlist aus der aktuellen Warteschlange (#171),
 * Favoriten (#157), Export als Text (#163), Umbenennen/Löschen (#173).
 * ============================================================ */
const YT_QUEUE_KEY = "redOs.musikYtQueue";

export function PlaylistPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const playlists = lesePlaylists(db);
  const [offen, setOffen] = useState<string | null>(null);
  const [name, setName] = useState("");

  const ausQueue = () => {
    const p = playerStatus();
    if (!p.queue.length) { showToast("Warteschlange ist leer — erst Titel einreihen (📚 Bibliothek)"); return; }
    const items: PlaylistItem[] = p.queue.map((t) => ({ typ: "lokal", ref: t.id, titel: t.titel }));
    update(neuePlaylist(name || `Mix ${new Date().toLocaleDateString("de-CH")}`, items));
    setName("");
    showToast(`📜 Playlist mit ${items.length} Titeln angelegt`);
  };

  const ausYtQueue = () => {
    try {
      const q = JSON.parse(localStorage.getItem(YT_QUEUE_KEY) || "[]") as { videoId: string; titel: string }[];
      if (!q.length) { showToast("YouTube-Warteschlange ist leer (▶-Tab)"); return; }
      update(neuePlaylist(name || `YouTube-Mix ${new Date().toLocaleDateString("de-CH")}`,
        q.map((v) => ({ typ: "youtube" as const, ref: v.videoId, titel: v.titel }))));
      setName("");
      showToast(`📜 Playlist mit ${q.length} Videos angelegt`);
    } catch { showToast("YouTube-Warteschlange nicht lesbar"); }
  };

  /** ▶ Abspielen: lokale Titel → Player-Queue; YouTube-Titel → YT-Queue (+Hinweis). */
  const spielen = (plId: string) => {
    const pl = playlists.find((p) => p.id === plId);
    if (!pl) return;
    const lokal = pl.items.filter((i) => i.typ === "lokal");
    const yt = pl.items.filter((i) => i.typ === "youtube");
    if (lokal.length) spieleQueue(lokal.map((i) => ({ id: i.ref, titel: i.titel })));
    if (yt.length) {
      try {
        const q = JSON.parse(localStorage.getItem(YT_QUEUE_KEY) || "[]") as { videoId: string; titel: string }[];
        const drin = new Set(q.map((x) => x.videoId));
        yt.forEach((i) => { if (!drin.has(i.ref)) q.push({ videoId: i.ref, titel: i.titel }); });
        localStorage.setItem(YT_QUEUE_KEY, JSON.stringify(q.slice(0, 100)));
      } catch { /* voll — egal */ }
    }
    showToast(
      lokal.length && yt.length ? `▶ ${lokal.length} lokale Titel spielen · ${yt.length} Videos in der YT-Warteschlange (▶-Tab)`
        : lokal.length ? `▶ ${lokal.length} Titel spielen` : `➕ ${yt.length} Videos in der YT-Warteschlange (▶-Tab)`,
    );
  };

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="playlist-panel">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>📜 Playlists</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>lokal + YouTube vereint — Tokens/Dateien bleiben auf dem Gerät</span>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: playlists.length ? 10 : 0 }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" aria-label="Playlist-Name"
          style={{ flex: 1, minWidth: 140, fontSize: 12, padding: "7px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)", color: "inherit" }} />
        <button className="wow-chip" style={{ fontSize: 10.5 }} data-e2e="pl-aus-queue" onClick={ausQueue}
          title="Schnell-Playlist aus der aktuellen Player-Warteschlange">➕ aus Warteschlange</button>
        <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={ausYtQueue}
          title="Playlist aus der YouTube-Warteschlange">➕ aus YT-Liste</button>
      </div>

      {playlists.length === 0 ? (
        <div style={{ fontSize: 11, opacity: 0.55 }}>Noch keine Playlists — Titel einreihen und „➕ aus Warteschlange" drücken.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {playlists.map((pl) => (
            <div key={pl.id} style={{ borderRadius: 8, background: "rgba(255,255,255,.04)", padding: "6px 8px" }} data-e2e={`pl-${pl.name}`}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button className="wow-chip" style={{ fontSize: 10 }} onClick={() => update(togglePlaylistFavorit(pl.id))}
                  title="Favorit" aria-label="Favorit">{pl.favorit ? "⭐" : "☆"}</button>
                <button style={{ background: "none", border: "none", color: "inherit", font: "inherit", cursor: "pointer", flex: 1, textAlign: "left", padding: 0, fontSize: 12, fontWeight: 600 }}
                  onClick={() => setOffen(offen === pl.id ? null : pl.id)}>
                  {pl.name} <span style={{ opacity: 0.5, fontWeight: 400 }}>({pl.items.length})</span> {offen === pl.id ? "▴" : "▾"}
                </button>
                <button className="wow-btn" style={{ fontSize: 10.5, padding: "4px 10px" }} aria-label="Abspielen" title="Abspielen" data-e2e="pl-play" onClick={() => spielen(pl.id)}>▶</button>
                <button className="wow-chip" style={{ fontSize: 9.5 }} aria-label="Umbenennen" title="Umbenennen"
                  onClick={() => { const n = prompt("Neuer Name:", pl.name); if (n) update(umbenennePlaylist(pl.id, n)); }}>✏️</button>
                <button className="wow-chip" style={{ fontSize: 9.5 }} aria-label="Als Text exportieren" title="Als Text exportieren"
                  onClick={() => { ladeHerunter(`${pl.name}.txt`, playlistAlsText(pl), "text/plain"); showToast("📄 Playlist als Text exportiert"); }}>📄</button>
                <button className="wow-chip" style={{ fontSize: 9.5, opacity: 0.7 }} aria-label="Löschen" title="Löschen"
                  onClick={() => { if (confirm(`Playlist „${pl.name}" löschen? (Dateien bleiben)`)) update(loeschePlaylist(pl.id)); }}>🗑</button>
              </div>
              {offen === pl.id && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 6 }}>
                  {pl.items.map((i, idx) => (
                    <div key={`${i.ref}_${idx}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, padding: "2px 4px" }}>
                      <span style={{ opacity: 0.5, minWidth: 18 }}>{idx + 1}.</span>
                      <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {i.typ === "youtube" ? "▶ " : "🎵 "}{i.titel}
                      </span>
                      <button className="wow-chip" style={{ fontSize: 9, opacity: 0.7 }} aria-label="Entfernen" title="Entfernen" onClick={() => update(entferneAusPlaylist(pl.id, idx))}>✕</button>
                    </div>
                  ))}
                  {pl.items.length === 0 && <div style={{ fontSize: 10.5, opacity: 0.5 }}>leer</div>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <div style={{ fontSize: 10, opacity: 0.45, marginTop: 8, color: akzent ? undefined : undefined }}>
        ▶ spielt lokale Titel direkt; YouTube-Einträge landen regelkonform in der YT-Warteschlange (▶-Tab).
      </div>
    </div>
  );
}
