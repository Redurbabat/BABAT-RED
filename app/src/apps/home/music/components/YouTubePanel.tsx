import { useEffect, useRef, useState } from "react";
import { dbStore } from "../../../../database/store";
import { parseYtLink, embedUrl, type YtLink } from "../services/YouTubeLink";
import { ytSuche, ytPlaylistVideos, ytKeyVorhanden, type YtSuchTreffer } from "../services/YouTubeData";
import { verbucheHoerStart } from "../services/PlayerEngine";

/* ============================================================
 * ▶ YouTube (MEGA-500 Block C) — NUR der offizielle IFrame-Player, regelkonform
 * eingebettet (privacy-enhanced youtube-nocookie.com). Link einfügen → spielt
 * (#71), Zeitstempel (#72), Playlist-Link (#52 light), Warteschlange (#58),
 * Nur-Audio-ANSICHT (#74 — Video klein, spielt regelkonform weiter), Suche (#54,
 * nur mit Data-API-Key). EHRLICH: Hintergrund-Wiedergabe mobil sperrt YouTube
 * bewusst (#35) — dafür gibt es die eigene Bibliothek. KEIN Download/Rippen.
 * ============================================================ */
interface YtQueueItem { videoId: string; titel: string }

const QUEUE_KEY = "redOs.musikYtQueue";

function ladeQueue(): YtQueueItem[] {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]") as YtQueueItem[];
    return Array.isArray(q) ? q.filter((x) => x && x.videoId).slice(0, 100) : [];
  } catch { return []; }
}

export function YouTubePanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [link, setLink] = useState("");
  const [aktiv, setAktiv] = useState<YtLink | null>(null);
  const [aktivTitel, setAktivTitel] = useState("");
  const [queue, setQueue] = useState<YtQueueItem[]>(ladeQueue);
  const [nurAudio, setNurAudio] = useState(false);
  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<YtSuchTreffer[]>([]);
  const [laed, setLaed] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const queueRef = useRef(queue);
  queueRef.current = queue;

  const speichereQueue = (q: YtQueueItem[]) => {
    setQueue(q);
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); } catch { /* voll — egal */ }
  };

  const spieleVideo = (videoId: string, titel?: string, startS?: number) => {
    setAktiv({ videoId, startS });
    setAktivTitel(titel || videoId);
    try { dbStore.update(verbucheHoerStart(titel || `YouTube ${videoId}`, "youtube")); } catch { /* egal */ }
  };

  /** Link einfügen → Video/Playlist regelkonform abspielen (#71/#72). */
  const spieleLink = () => {
    const l = parseYtLink(link);
    if (!l.videoId && !l.playlistId) { showToast("Kein gültiger YouTube-Link (Video/Playlist/Short)"); return; }
    if (l.videoId) spieleVideo(l.videoId, undefined, l.startS);
    else { setAktiv(l); setAktivTitel(`Playlist ${l.playlistId}`); }
    setLink("");
  };

  /** Playlist-Videos in die lokale Merkliste holen (#62, braucht Data-API-Key). */
  const ladePlaylist = async () => {
    const l = parseYtLink(link);
    if (!l.playlistId) { showToast("Der Link enthält keine Playlist (list=…)"); return; }
    if (!ytKeyVorhanden()) { showToast("Ohne API-Key: Playlist spielt direkt im Player (▶), Liste laden braucht den Key."); return; }
    setLaed(true);
    try {
      const videos = await ytPlaylistVideos(l.playlistId);
      speichereQueue([...queueRef.current, ...videos.map((v) => ({ videoId: v.videoId, titel: v.titel }))]);
      showToast(`➕ ${videos.length} Videos in die Warteschlange`);
    } catch (e) { showToast(String((e as Error).message ?? e)); }
    setLaed(false);
  };

  const sucheStarten = async () => {
    if (!suche.trim()) return;
    setLaed(true);
    try { setTreffer(await ytSuche(suche.trim())); }
    catch (e) { showToast(String((e as Error).message ?? e)); }
    setLaed(false);
  };

  /** Nächstes aus der Warteschlange. */
  const naechstes = () => {
    const q = queueRef.current;
    if (!q.length) return;
    const [kopf, ...rest] = q;
    speichereQueue(rest);
    spieleVideo(kopf.videoId, kopf.titel);
  };

  // Player-Ereignisse des IFrame-Players (offizielle enablejsapi-postMessages):
  // Video zu Ende (#66) → nächstes aus der Warteschlange.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (typeof e.origin !== "string" || !/(^https:\/\/www\.youtube(-nocookie)?\.com$)/.test(e.origin)) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.event === "onStateChange" && data?.info === 0) naechstes();
      } catch { /* fremde Message — egal */ }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Nach dem Laden beim Player „anmelden", damit er Ereignisse postet.
  const beiIframeLoad = () => {
    try { iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "redmusik" }), "*"); } catch { /* egal */ }
  };
  const befehl = (func: "playVideo" | "pauseVideo") => {
    try { iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*"); } catch { /* egal */ }
  };

  return (
    <>
      {/* ▶ Link-Player (#71) */}
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="yt-panel">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <b style={{ fontSize: 13 }}>▶ YouTube</b>
          <span style={{ fontSize: 10.5, opacity: 0.55 }}>offizieller IFrame-Player — regelkonform eingebettet, kein Download</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <input value={link} onChange={(e) => setLink(e.target.value)} data-e2e="yt-link"
            placeholder="YouTube-Link einfügen (Video, Short, Playlist, auch mit ?t=…)" aria-label="YouTube-Link einfügen"
            onKeyDown={(e) => e.key === "Enter" && spieleLink()}
            style={{ flex: 1, minWidth: 220, fontSize: 12, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)", color: "inherit" }} />
          <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="yt-play" onClick={spieleLink}>▶ Abspielen</button>
          <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => void ladePlaylist()} disabled={laed}
            title="Playlist-Videos in die Warteschlange laden (braucht Data-API-Key)">📜 Playlist→Liste</button>
        </div>

        {aktiv && (
          <div style={{ marginTop: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} data-e2e="yt-titel">{aktivTitel}</span>
              <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Abspielen" title="Abspielen" onClick={() => befehl("playVideo")}>▶</button>
              <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Pause" title="Pause" onClick={() => befehl("pauseVideo")}>⏸</button>
              {queue.length > 0 && <button className="wow-chip" style={{ fontSize: 10 }} data-e2e="yt-next" onClick={naechstes}>⏭ ({queue.length})</button>}
              <button className="wow-chip" style={{ fontSize: 10, background: nurAudio ? `${akzent}2e` : undefined }}
                title="Nur-Audio-ANSICHT: Video wird klein, spielt aber regelkonform weiter"
                onClick={() => setNurAudio((v) => !v)}>🎧 Nur-Audio</button>
              <button className="wow-chip" style={{ fontSize: 10, opacity: 0.7 }} aria-label="Schließen" title="Schließen" onClick={() => { setAktiv(null); setAktivTitel(""); }}>✕</button>
            </div>
            <div style={{ position: "relative", width: "100%", height: nurAudio ? 56 : "min(52vw, 380px)", transition: "height .25s", overflow: "hidden", borderRadius: 10 }}>
              <iframe ref={iframeRef} src={embedUrl(aktiv)} onLoad={beiIframeLoad} data-e2e="yt-iframe"
                title="YouTube-Player" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
                style={{ position: "absolute", inset: 0, width: "100%", height: nurAudio ? 200 : "100%", border: 0 }} />
              {nurAudio && (
                <div style={{ position: "absolute", right: 8, bottom: 6, fontSize: 9.5, opacity: 0.75, background: "rgba(0,0,0,.55)", padding: "2px 6px", borderRadius: 6, pointerEvents: "none" }}>
                  🎧 Nur-Audio-Ansicht — das Video läuft regelkonform weiter
                </div>
              )}
            </div>
          </div>
        )}

        {/* #35: ehrlicher Hintergrund-Hinweis */}
        <div style={{ fontSize: 10.5, opacity: 0.55, marginTop: 8 }}>
          ⚠️ <b>Ehrlich:</b> YouTube sperrt Hintergrund-Wiedergabe auf dem Handy bewusst (Premium-Feature) —
          das umgehen wir nicht. Für echten Hintergrund (Bildschirm aus): 📚 eigene Bibliothek oder 🎧 Klangwelten.
        </div>
      </div>

      {/* 🔍 Suche (#54) — nur mit Data-API-Key ehrlich möglich */}
      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <b style={{ fontSize: 13 }}>🔍 YouTube-Suche</b>
          {!ytKeyVorhanden() && <span style={{ fontSize: 10.5, opacity: 0.6 }}>braucht den API-Key (VITE_YOUTUBE_API_KEY in Cloudflare Pages) — der Link-Player oben geht ohne</span>}
        </div>
        {ytKeyVorhanden() ? (
          <>
            <div style={{ display: "flex", gap: 6 }}>
              <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Titel, Interpret …" aria-label="YouTube-Suche"
                onKeyDown={(e) => e.key === "Enter" && void sucheStarten()}
                style={{ flex: 1, fontSize: 12, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)", color: "inherit" }} />
              <button className="wow-btn" style={{ fontSize: 11.5 }} onClick={() => void sucheStarten()} disabled={laed}>{laed ? "…" : "Suchen"}</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 8, maxHeight: 240, overflowY: "auto" }}>
              {treffer.map((t) => (
                <div key={t.videoId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 6px", borderRadius: 8, background: "rgba(255,255,255,.04)" }}>
                  {t.thumb && <img src={t.thumb} alt="" width={44} height={33} style={{ borderRadius: 4, objectFit: "cover" }} />}
                  <span style={{ flex: 1, fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={t.titel}>{t.titel} <span style={{ opacity: 0.5 }}>· {t.kanal}</span></span>
                  <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Abspielen" title="Abspielen" onClick={() => spieleVideo(t.videoId, t.titel)}>▶</button>
                  <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Einreihen" title="Einreihen" onClick={() => { speichereQueue([...queue, { videoId: t.videoId, titel: t.titel }]); showToast("➕ eingereiht"); }}>➕</button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ fontSize: 11, opacity: 0.6 }}>
            Setup: Google Cloud Console → „YouTube Data API v3" aktivieren → Key als <code>VITE_YOUTUBE_API_KEY</code> in
            Cloudflare Pages. Danach: Suche, Playlist-Import, Titel-Anzeige. <b>OAuth-Login (eigene Playlists) folgt als
            eigener Schritt</b> — braucht zusätzlich eine Client-ID.
          </div>
        )}
      </div>

      {/* 📜 YouTube-Warteschlange (#58) */}
      {queue.length > 0 && (
        <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="yt-queue">
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <b style={{ fontSize: 12 }}>📜 YouTube-Warteschlange ({queue.length})</b>
            <button className="wow-chip" style={{ fontSize: 10, marginLeft: "auto" }} onClick={naechstes}>▶ Nächstes spielen</button>
            <button className="wow-chip" style={{ fontSize: 10, opacity: 0.7 }} onClick={() => speichereQueue([])}>Leeren</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3, maxHeight: 180, overflowY: "auto" }}>
            {queue.map((q, i) => (
              <div key={`${q.videoId}_${i}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, padding: "3px 6px", borderRadius: 6, background: "rgba(255,255,255,.03)" }}>
                <span style={{ opacity: 0.5, minWidth: 18 }}>{i + 1}.</span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{q.titel}</span>
                <button className="wow-chip" style={{ fontSize: 9 }} aria-label="Abspielen" title="Abspielen" onClick={() => { const rest = queue.filter((_, x) => x !== i); speichereQueue(rest); spieleVideo(q.videoId, q.titel); }}>▶</button>
                <button className="wow-chip" style={{ fontSize: 9, opacity: 0.7 }} aria-label="Entfernen" title="Entfernen" onClick={() => speichereQueue(queue.filter((_, x) => x !== i))}>✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
