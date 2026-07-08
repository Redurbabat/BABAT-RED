import { useEffect, useMemo, useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  fsUnterstuetzt,
  waehleProjektOrdner,
  ladeProjektOrdner,
  vergissProjektOrdner,
  stelleRechteSicher,
  leseBaum,
  leseDatei,
  istBinaer,
  sucheImProjekt,
  formatBytes,
  zaehleBaum,
  type FsDirHandle,
  type BaumKnoten,
  type Treffer,
} from "./services/FsService";

const AKZENT = "#f59e0b";

/* ============================================================
 * 🧰 RED Code — Projektbaum + Datei öffnen/lesen + Volltextsuche.
 * Phase 1 des „technischen Mitentwicklers": nur LESEN. Editor, sichere
 * CRUD, Diff und Versionen folgen additiv in Phase 2 (mit Snapshot-Backup).
 * RED läuft NICHT als Server — es liest nur den vom Nutzer freigegebenen
 * Ordner clientseitig (File System Access API, Chromium/HTTPS).
 * ============================================================ */

export function RedCode({ showToast }: { showToast: (m: string) => void }) {
  const [handle, setHandle] = useState<FsDirHandle | null>(null);
  const [baum, setBaum] = useState<BaumKnoten[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [brauchtRechte, setBrauchtRechte] = useState(false);

  const [aktivPfad, setAktivPfad] = useState<string | null>(null);
  const [inhalt, setInhalt] = useState("");
  const [inhaltBinaer, setInhaltBinaer] = useState(false);

  const [suche, setSuche] = useState("");
  const [treffer, setTreffer] = useState<Treffer[] | null>(null);
  const [suchBusy, setSuchBusy] = useState(false);

  const unterstuetzt = fsUnterstuetzt();

  // Gemerkten Ordner beim Start wiederherstellen (Rechte ggf. per Klick reaktivieren).
  useEffect(() => {
    let ab = false;
    (async () => {
      const h = await ladeProjektOrdner();
      if (ab || !h) return;
      setHandle(h);
      const ok = (await h.queryPermission?.({ mode: "readwrite" })) === "granted";
      if (ok) await ladeBaum(h);
      else setBrauchtRechte(true);
    })();
    return () => {
      ab = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ladeBaum(h: FsDirHandle) {
    setBusy(true);
    try {
      const b = await leseBaum(h);
      setBaum(b);
      setBrauchtRechte(false);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Ordner konnte nicht gelesen werden.");
    } finally {
      setBusy(false);
    }
  }

  const waehlen = async () => {
    try {
      const h = await waehleProjektOrdner();
      setHandle(h);
      setAktivPfad(null);
      setTreffer(null);
      await ladeBaum(h);
      showToast("📂 Projektordner geöffnet");
    } catch {
      /* Nutzer hat abgebrochen */
    }
  };

  const reaktivieren = async () => {
    if (!handle) return;
    const ok = await stelleRechteSicher(handle);
    if (ok) await ladeBaum(handle);
    else showToast("Kein Zugriff — bitte Ordner neu wählen.");
  };

  const trennen = async () => {
    await vergissProjektOrdner();
    setHandle(null);
    setBaum(null);
    setAktivPfad(null);
    setInhalt("");
    setTreffer(null);
    setBrauchtRechte(false);
  };

  const oeffneDatei = async (pfad: string) => {
    if (!handle) return;
    setAktivPfad(pfad);
    setTreffer(null);
    if (istBinaer(pfad)) {
      setInhaltBinaer(true);
      setInhalt("");
      return;
    }
    setInhaltBinaer(false);
    try {
      const text = await leseDatei(handle, pfad);
      setInhalt(text);
    } catch (e) {
      setInhalt("");
      showToast(e instanceof Error ? e.message : "Datei konnte nicht gelesen werden.");
    }
  };

  const suchen = async () => {
    if (!handle || !baum || !suche.trim()) return;
    setSuchBusy(true);
    try {
      const t = await sucheImProjekt(handle, baum, suche.trim());
      setTreffer(t);
    } finally {
      setSuchBusy(false);
    }
  };

  const stats = useMemo(() => (baum ? zaehleBaum(baum) : null), [baum]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 1120, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧰 RED Code — Projekt</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein technischer Mitentwickler im Browser. Öffne einen lokalen Projektordner — RED liest
            Dateibaum &amp; Inhalte komplett clientseitig. Nur dieser Ordner ist erreichbar.
          </div>
        </div>

        {!unterstuetzt ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.85 }}>
            ⚠️ Dein Browser unterstützt die File System Access API nicht (nötig: Chrome/Edge auf Desktop,
            HTTPS). In Firefox/Safari ist der direkte Ordner-Zugriff nicht möglich.
          </div>
        ) : !handle ? (
          <div className="wow-card" style={{ padding: 22, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📂</div>
            <div style={{ marginBottom: 12, opacity: 0.8 }}>
              Wähle einen Projektordner. Der Zugriff bleibt gemerkt (IndexedDB), bis du ihn trennst.
            </div>
            <button className="wow-btn" onClick={waehlen}>Projektordner öffnen</button>
          </div>
        ) : brauchtRechte ? (
          <div className="wow-card" style={{ padding: 22, textAlign: "center" }}>
            <div style={{ marginBottom: 12, opacity: 0.85 }}>
              🔒 Der gemerkte Ordner <b>{handle.name}</b> braucht deine Freigabe erneut.
            </div>
            <button className="wow-btn" onClick={reaktivieren}>Zugriff reaktivieren</button>{" "}
            <button className="wow-chip" onClick={waehlen}>Anderen Ordner wählen</button>
          </div>
        ) : (
          <>
            <div className="wow-card" style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
              <b style={{ fontSize: 14 }}>📁 {handle.name}</b>
              {stats && (
                <span style={{ fontSize: 12, opacity: 0.6 }}>
                  {stats.dateien} Dateien · {stats.ordner} Ordner · {formatBytes(stats.bytes)}
                </span>
              )}
              <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
                <button className="wow-chip" onClick={() => ladeBaum(handle)} disabled={busy}>{busy ? "…" : "↻ Neu einlesen"}</button>
                <button className="wow-chip" onClick={waehlen}>Ordner wechseln</button>
                <button className="wow-chip" onClick={trennen}>Trennen</button>
              </div>
            </div>

            <div className="wow-card" style={{ padding: "10px 14px", display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
              <input
                value={suche}
                onChange={(e) => setSuche(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && suchen()}
                placeholder="🔎 Im ganzen Projekt suchen…"
                style={{ flex: 1 }}
              />
              <button className="wow-btn" onClick={suchen} disabled={suchBusy || !suche.trim()}>{suchBusy ? "Sucht…" : "Suchen"}</button>
              {treffer && <button className="wow-chip" onClick={() => setTreffer(null)}>✕</button>}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 320px) minmax(0, 1fr)", gap: 10, alignItems: "start" }}>
              {/* Baum / Trefferliste */}
              <div className="wow-card" style={{ padding: 10, maxHeight: "68vh", overflow: "auto" }}>
                {treffer ? (
                  <div>
                    <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>{treffer.length} Treffer</div>
                    {treffer.length === 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>Nichts gefunden.</div>}
                    {treffer.map((t, i) => (
                      <button
                        key={i}
                        onClick={() => oeffneDatei(t.pfad)}
                        style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}
                      >
                        <div style={{ fontSize: 11.5, opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {t.pfad}:{t.zeile}
                        </div>
                        <div style={{ fontSize: 11.5, fontFamily: "monospace", opacity: 0.9, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.text}</div>
                      </button>
                    ))}
                  </div>
                ) : baum ? (
                  <Baum knoten={baum} aktiv={aktivPfad} onOeffne={oeffneDatei} tiefe={0} />
                ) : (
                  <div style={{ fontSize: 12, opacity: 0.6 }}>Wird geladen…</div>
                )}
              </div>

              {/* Datei-Vorschau */}
              <div className="wow-card" style={{ padding: 12, maxHeight: "68vh", overflow: "auto" }}>
                {!aktivPfad ? (
                  <div style={{ fontSize: 13, opacity: 0.55, textAlign: "center", padding: "40px 10px" }}>
                    Wähle links eine Datei zum Ansehen.
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8, wordBreak: "break-all" }}>{aktivPfad}</div>
                    {inhaltBinaer ? (
                      <div style={{ fontSize: 12.5, opacity: 0.6 }}>🗂 Binärdatei — keine Textvorschau.</div>
                    ) : (
                      <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
                        {inhalt || "(leer)"}
                      </pre>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED läuft nicht als Server. Es liest nur den von dir freigegebenen Ordner — nichts darüber hinaus.
        </div>
      </div>
    </div>
  );
}

/* ===== rekursiver Datei-Baum ===== */
function Baum({ knoten, aktiv, onOeffne, tiefe }: { knoten: BaumKnoten[]; aktiv: string | null; onOeffne: (p: string) => void; tiefe: number }) {
  return (
    <div>
      {knoten.map((n) =>
        n.art === "directory" ? (
          <Ordner key={n.pfad} knoten={n} aktiv={aktiv} onOeffne={onOeffne} tiefe={tiefe} />
        ) : (
          <button
            key={n.pfad}
            onClick={() => onOeffne(n.pfad)}
            style={{
              display: "block", width: "100%", textAlign: "left", cursor: "pointer",
              background: aktiv === n.pfad ? "rgba(245,158,11,.16)" : "none",
              border: "none", color: "inherit", padding: "2px 4px", borderRadius: 4,
              paddingLeft: 6 + tiefe * 12, fontSize: 12.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}
            title={n.pfad}
          >
            📄 {n.name}
          </button>
        ),
      )}
    </div>
  );
}

function Ordner({ knoten, aktiv, onOeffne, tiefe }: { knoten: BaumKnoten; aktiv: string | null; onOeffne: (p: string) => void; tiefe: number }) {
  const [offen, setOffen] = useState(tiefe === 0);
  return (
    <div>
      <button
        onClick={() => setOffen((o) => !o)}
        style={{
          display: "block", width: "100%", textAlign: "left", cursor: "pointer", background: "none",
          border: "none", color: "inherit", padding: "2px 4px", paddingLeft: 6 + tiefe * 12, fontSize: 12.5,
          fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}
        title={knoten.pfad}
      >
        {offen ? "📂" : "📁"} {knoten.name}
      </button>
      {offen && knoten.kinder && <Baum knoten={knoten.kinder} aktiv={aktiv} onOeffne={onOeffne} tiefe={tiefe + 1} />}
    </div>
  );
}
