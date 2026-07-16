import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseMusic } from "../services/MusicService";
import { importiereAudio, listeTitel, loescheTitel, belegung, type LokalTitel } from "../services/LokalAudio";
import { spieleQueue, inQueue, playerSubscribe, spieleIndex, entferneAusQueue, sortiereQueue, type PlayerStatus } from "../services/PlayerEngine";
import { PlayerSteuerung } from "./PlayerSteuerung";
import { PlaylistPanel } from "./PlaylistPanel";
import { DjPanel } from "./DjPanel";

type Sortierung = "neu" | "name" | "groesse";

/* ============================================================
 * 📚 Eigene Bibliothek + Warteschlange (MEGA-500 Block B, #37/#38 · K1 #6–#8).
 * Eigene Audios = die EHRLICHE Hintergrund-Lösung: laufen auch bei
 * Bildschirm-aus/App-Minimieren weiter (Media Session inklusive).
 * Dateien bleiben als Blob in IndexedDB — nur auf diesem Gerät.
 * ============================================================ */
export function LokalPanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  const [db] = useDB();
  const [titel, setTitel] = useState<LokalTitel[]>([]);
  const [bytes, setBytes] = useState(0);
  const [s, setS] = useState<PlayerStatus | null>(null);
  const [zeigeQueue, setZeigeQueue] = useState(false);
  const [suche, setSuche] = useState(""); // K8 #176
  const [sortierung, setSortierung] = useState<Sortierung>("neu"); // K8 #185
  const fileRef = useRef<HTMLInputElement>(null);

  const lade = () => {
    void listeTitel().then(setTitel).catch(() => setTitel([]));
    void belegung().then(setBytes).catch(() => undefined);
  };
  useEffect(lade, []);
  useEffect(() => playerSubscribe(setS), []);

  const importiere = async (files: FileList | null) => {
    if (!files?.length) return;
    let ok = 0;
    for (const f of Array.from(files)) {
      try { await importiereAudio(f); ok++; } catch (e) { showToast(String((e as Error).message ?? e)); }
    }
    if (ok) showToast(`📥 ${ok} Datei${ok === 1 ? "" : "en"} importiert — bleiben nur auf diesem Gerät`);
    lade();
  };

  const alleSpielen = (ab = 0) => {
    spieleQueue(titel.map((t) => ({ id: t.id, titel: t.name })), ab);
  };

  /** K11 #275: Überraschungs-Mix — ganze Bibliothek gemischt in die Queue. */
  const ueberraschung = () => {
    const mix = [...titel].sort(() => Math.random() - 0.5);
    spieleQueue(mix.map((t) => ({ id: t.id, titel: t.name })));
    showToast(`🎁 Überraschungs-Mix: ${mix.length} Titel gemischt`);
  };

  const mb = (b: number) => (b / 1024 / 1024).toFixed(1);

  // K8 #176/#185: Suche + Sortierung (rein clientseitig)
  const gefiltert = titel
    .filter((t) => !suche.trim() || t.name.toLowerCase().includes(suche.trim().toLowerCase()))
    .sort((a, b) => sortierung === "name" ? a.name.localeCompare(b.name, "de")
      : sortierung === "groesse" ? b.groesse - a.groesse
      : b.zeit.localeCompare(a.zeit));

  // K8 #179/#180: zuletzt/meistgespielt — REIN abgeleitet aus dem Hörverlauf
  const verlauf = leseMusic(db).hoerVerlauf ?? [];
  const lokalVerlauf = verlauf.filter((v) => v.quelle === "lokal");
  const zuletzt = lokalVerlauf[0]?.titel;
  const meist = (() => {
    const z = new Map<string, number>();
    lokalVerlauf.forEach((v) => z.set(v.titel, (z.get(v.titel) ?? 0) + 1));
    const top = [...z.entries()].sort((a, b) => b[1] - a[1])[0];
    return top && top[1] > 1 ? top : null;
  })();

  return (
    <>
      <PlayerSteuerung akzent={akzent} />

      <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="lokal-panel">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <b style={{ fontSize: 13 }}>📚 Eigene Bibliothek</b>
          <span style={{ fontSize: 10.5, opacity: 0.55 }}>MP3/OGG/WAV — nur auf diesem Gerät (IndexedDB), läuft auch bei Bildschirm aus</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
            {titel.length > 0 && <button className="wow-chip" style={{ fontSize: 10.5 }} data-e2e="lokal-alle" onClick={() => alleSpielen(0)}>▶ Alle spielen</button>}
            {titel.length > 1 && <button className="wow-chip" style={{ fontSize: 10.5 }} data-e2e="lokal-mix" onClick={ueberraschung} title="Ganze Bibliothek gemischt">🎁 Mix</button>}
            <button className="wow-btn" style={{ fontSize: 11 }} onClick={() => fileRef.current?.click()}>📥 Importieren</button>
          </span>
          <input ref={fileRef} type="file" accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac,.opus" multiple hidden
            data-e2e="lokal-datei" onChange={(e) => void importiere(e.target.files)} />
        </div>

        {titel.length > 3 && (
          <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔍 Suchen…" aria-label="Songs durchsuchen" data-e2e="lokal-suche"
              style={{ flex: 1, minWidth: 120, fontSize: 11.5, padding: "5px 9px", borderRadius: 8, border: "1px solid rgba(255,255,255,.12)", background: "rgba(0,0,0,.25)", color: "inherit" }} />
            <select value={sortierung} onChange={(e) => setSortierung(e.target.value as Sortierung)} aria-label="Sortierung" style={{ fontSize: 11 }}>
              <option value="neu">Neueste</option>
              <option value="name">A–Z</option>
              <option value="groesse">Größe</option>
            </select>
          </div>
        )}
        {(zuletzt || meist) && (
          <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
            {zuletzt && <span className="wow-chip" style={{ fontSize: 10 }} title="Zuletzt gespielt">🕘 {zuletzt}</span>}
            {meist && <span className="wow-chip" style={{ fontSize: 10 }} title="Meistgespielt">🏆 {meist[0]} ({meist[1]}×)</span>}
          </div>
        )}
        {titel.length === 0 ? (
          <div style={{ fontSize: 11.5, opacity: 0.6, padding: "10px 0" }}>
            Noch keine eigenen Audios. Importiere MP3s (eigene Aufnahmen, gekaufte/lizenzfreie Musik) —
            sie spielen offline und im Hintergrund weiter. <b>Kein Download aus YouTube/Spotify</b> (AGB).
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 260, overflowY: "auto" }}>
            {gefiltert.map((t, i) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 6px", borderRadius: 8, background: "rgba(255,255,255,.04)" }}>
                <button className="wow-chip" style={{ fontSize: 10.5 }} data-e2e={`lokal-play-${i}`} aria-label="Ab diesem Titel spielen" title="Ab diesem Titel spielen (Liste = Warteschlange)"
                  onClick={() => spieleQueue(gefiltert.map((x) => ({ id: x.id, titel: x.name })), i)}>▶</button>
                <span style={{ flex: 1, fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.name}</span>
                <span style={{ fontSize: 9.5, opacity: 0.5 }}>{mb(t.groesse)} MB</span>
                <button className="wow-chip" style={{ fontSize: 9.5 }} aria-label="Als Nächstes" title="Als Nächstes" onClick={() => { inQueue({ id: t.id, titel: t.name }, true); showToast("⏭ als Nächstes eingereiht"); }}>⏭</button>
                <button className="wow-chip" style={{ fontSize: 9.5 }} aria-label="Ans Ende der Warteschlange" title="Ans Ende der Warteschlange" onClick={() => { inQueue({ id: t.id, titel: t.name }); showToast("➕ eingereiht"); }}>➕</button>
                <button className="wow-chip" style={{ fontSize: 9.5, opacity: 0.7 }} aria-label="Löschen" title="Löschen (nur von diesem Gerät)"
                  onClick={() => { if (confirm(`„${t.name}" löschen?`)) void loescheTitel(t.id).then(lade); }}>🗑</button>
              </div>
            ))}
          </div>
        )}
        {bytes > 0 && <div style={{ fontSize: 10, opacity: 0.5, marginTop: 6 }}>💾 Belegt: {mb(bytes)} MB (IndexedDB, nur dieses Gerät)</div>}
      </div>

      {/* K11: Lokaler DJ (erklärbarer Mix aus Daumen + Verlauf) */}
      <DjPanel akzent={akzent} showToast={showToast} />

      {/* K7: Playlists (lokal + YouTube vereint) */}
      <PlaylistPanel akzent={akzent} showToast={showToast} />

      {/* K1 #6/#7: Warteschlange sichtbar + sortierbar */}
      {s && s.queue.length > 0 && (
        <div className="wow-card" style={{ padding: 12, marginBottom: 12 }} data-e2e="queue-panel">
          <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => setZeigeQueue((v) => !v)} aria-expanded={zeigeQueue}>
            📜 Warteschlange ({s.queue.length}) {zeigeQueue ? "▴" : "▾"}
          </button>
          {zeigeQueue && (
            <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 8, maxHeight: 220, overflowY: "auto" }}>
              {s.queue.map((t, i) => (
                <div key={`${t.id}_${i}`} style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "4px 6px", borderRadius: 6, fontSize: 11,
                  background: i === s.index ? `${akzent}22` : "rgba(255,255,255,.03)",
                }}>
                  <span style={{ opacity: 0.5, minWidth: 18 }}>{i + 1}.</span>
                  <button style={{ background: "none", border: "none", color: "inherit", font: "inherit", cursor: "pointer", flex: 1, textAlign: "left", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", padding: 0 }}
                    title="Diesen Titel spielen" onClick={() => spieleIndex(i)}>
                    {i === s.index ? "▶ " : ""}{t.titel}
                  </button>
                  <button className="wow-chip" style={{ fontSize: 9 }} aria-label="Nach oben" title="nach oben" disabled={i === 0} onClick={() => sortiereQueue(i, i - 1)}>↑</button>
                  <button className="wow-chip" style={{ fontSize: 9 }} aria-label="Nach unten" title="nach unten" disabled={i === s.queue.length - 1} onClick={() => sortiereQueue(i, i + 1)}>↓</button>
                  <button className="wow-chip" style={{ fontSize: 9, opacity: 0.7 }} aria-label="Entfernen" title="entfernen" onClick={() => entferneAusQueue(i)}>✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
