import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFocusTrap } from "../../../hooks/useFocusTrap";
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
import {
  sichereSchreibe,
  sichereErstelle,
  sichereLoesche,
  sichereVerschiebe,
  wiederherstelleVersion,
} from "./services/RedCodeOps";
import { versionen, papierkorb, versionText, type VersionMeta } from "./services/BackupService";
import { zeilenDiff, diffStatistik, type DiffZeile } from "./services/diff";
import { CodeIndexPanel } from "./CodeIndexPanel";
import { RedCodeAiPanel } from "./RedCodeAiPanel";
import { RedAgentPanel } from "./RedAgentPanel";
import type { TabId } from "../../../app/redOsSpaces";

const AKZENT = "#f59e0b";

/* ============================================================
 * 🧰 RED Code — Projektbaum · Editor · sichere CRUD · Diff · Versionen.
 * Phase 2 des „technischen Mitentwicklers": echtes Bearbeiten mit
 * automatischem Snapshot-Backup vor jedem Schreib-/Löschvorgang (Rollback,
 * Papierkorb). Destruktive Aktionen fragen zuerst nach. RED läuft NICHT als
 * Server — nur der freigegebene Ordner ist erreichbar.
 * ============================================================ */

type Modus = "ansicht" | "bearbeiten" | "diff";
type Eingabe = { titel: string; wert: string; platzhalter: string; onOk: (v: string) => void } | null;
type Bestaetigung = { text: string; onJa: () => void } | null;

export function RedCode({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [handle, setHandle] = useState<FsDirHandle | null>(null);
  const [baum, setBaum] = useState<BaumKnoten[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [brauchtRechte, setBrauchtRechte] = useState(false);

  const [aktivPfad, setAktivPfad] = useState<string | null>(null);
  const [original, setOriginal] = useState("");
  const [entwurf, setEntwurf] = useState("");
  const [inhaltBinaer, setInhaltBinaer] = useState(false);
  const [modus, setModus] = useState<Modus>("ansicht");

  // 🔎 500er #404: Suchfilter überlebt Tab-Wechsel (geräte-lokal).
  const [suche, setSuche] = useState(() => localStorage.getItem("redCode.suche") ?? "");
  const [treffer, setTreffer] = useState<Treffer[] | null>(null);
  // 🕘 500er #405: zuletzt geöffnete Dateien (max 6, geräte-lokal).
  const [zuletzt, setZuletzt] = useState<string[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem("redCode.zuletzt") ?? "[]");
      return Array.isArray(a) ? a.filter((x): x is string => typeof x === "string").slice(0, 6) : [];
    } catch { return []; }
  });
  const [suchBusy, setSuchBusy] = useState(false);

  const [verList, setVerList] = useState<VersionMeta[] | null>(null);
  const [papier, setPapier] = useState<VersionMeta[] | null>(null);
  const [eingabe, setEingabe] = useState<Eingabe>(null);
  const [bestaetigung, setBestaetigung] = useState<Bestaetigung>(null);
  const [analyse, setAnalyse] = useState(false);
  const [agent, setAgent] = useState(false);
  const [kiOffen, setKiOffen] = useState(false);

  const agentAnlegen = (pfad: string) => {
    if (!handle) return;
    setBestaetigung({
      text: `Fehlende Datei „${pfad}" jetzt (leer) anlegen?`,
      onJa: async () => {
        try {
          await sichereErstelle(handle, pfad, "");
          setAgent(false);
          await ladeBaum(handle);
          await oeffneDatei(pfad);
          setModus("bearbeiten");
          showToast("✨ Datei angelegt: " + pfad);
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Anlegen fehlgeschlagen.");
        }
      },
    });
  };

  const unterstuetzt = fsUnterstuetzt();
  const dirty = modus === "bearbeiten" && entwurf !== original;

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

  // 🙈 500er #423: .gitignore respektieren (Toggle, geräte-lokal gemerkt)
  const [gitignoreAn, setGitignoreAn] = useState(() => {
    try { return localStorage.getItem("redCode.gitignore") === "1"; } catch { return false; }
  });
  const toggleGitignore = (h: FsDirHandle | null) => {
    const neu = !gitignoreAn;
    setGitignoreAn(neu);
    try { localStorage.setItem("redCode.gitignore", neu ? "1" : "0"); } catch { /* egal */ }
    if (h) void ladeBaum(h, neu);
  };

  async function ladeBaum(h: FsDirHandle, mitGitignore = gitignoreAn) {
    setBusy(true);
    try {
      const b = await leseBaum(h, { gitignore: mitGitignore });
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
      resetDatei();
      setTreffer(null);
      await ladeBaum(h);
      showToast("📂 Projektordner geöffnet");
    } catch {
      /* Abbruch */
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
    resetDatei();
    setTreffer(null);
    setBrauchtRechte(false);
  };

  function resetDatei() {
    setAktivPfad(null);
    setOriginal("");
    setEntwurf("");
    setModus("ansicht");
    setVerList(null);
    setInhaltBinaer(false);
    setKiOffen(false);
  }

  const kiAnwenden = async (neuerCode: string) => {
    if (!handle || !aktivPfad) return;
    try {
      await sichereSchreibe(handle, aktivPfad, neuerCode);
      setOriginal(neuerCode);
      setEntwurf(neuerCode);
      setKiOffen(false);
      setModus("ansicht");
      await ladeBaum(handle);
      showToast("✓ KI-Vorschlag angewendet (mit Backup)");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Anwenden fehlgeschlagen.");
    }
  };

  const kiTestdatei = async (vorschlag: string, code: string) => {
    if (!handle) return;
    let ziel = vorschlag;
    try {
      await sichereErstelle(handle, ziel, code);
    } catch {
      ziel = vorschlag.replace(/(\.[^.]+)$/, `-${Date.now()}$1`);
      await sichereErstelle(handle, ziel, code);
    }
    await ladeBaum(handle);
    await oeffneDatei(ziel);
    showToast("🧪 Testdatei erstellt: " + ziel);
  };

  const oeffneAnfrageRef = useRef<string | null>(null);

  const oeffneDatei = async (pfad: string) => {
    if (!handle) return;
    if (dirty && !confirmVerwerfen()) return;
    oeffneAnfrageRef.current = pfad; // Sequenz-Guard: nur der zuletzt geklickte Read gewinnt
    setAktivPfad(pfad);
    // 🕘 500er #405: in „Zuletzt geöffnet" einreihen
    setZuletzt((alt) => {
      const neu = [pfad, ...alt.filter((p) => p !== pfad)].slice(0, 6);
      try { localStorage.setItem("redCode.zuletzt", JSON.stringify(neu)); } catch { /* egal */ }
      return neu;
    });
    setTreffer(null);
    setVerList(null);
    setPapier(null);
    setKiOffen(false);
    setModus("ansicht");
    if (istBinaer(pfad)) {
      setInhaltBinaer(true);
      setOriginal("");
      setEntwurf("");
      return;
    }
    setInhaltBinaer(false);
    try {
      const text = await leseDatei(handle, pfad);
      if (oeffneAnfrageRef.current !== pfad) return; // veralteter Read — sonst landet fremder Inhalt im Editor
      setOriginal(text);
      setEntwurf(text);
    } catch (e) {
      if (oeffneAnfrageRef.current !== pfad) return;
      setOriginal("");
      setEntwurf("");
      showToast(e instanceof Error ? e.message : "Datei konnte nicht gelesen werden.");
    }
  };

  function confirmVerwerfen(): boolean {
    // simple synchronous guard bei ungespeicherten Änderungen
    return window.confirm("Ungespeicherte Änderungen verwerfen?");
  }

  const speichern = async () => {
    if (!handle || !aktivPfad) return;
    try {
      await sichereSchreibe(handle, aktivPfad, entwurf);
      setOriginal(entwurf);
      setModus("ansicht");
      await ladeBaum(handle);
      showToast("💾 Gespeichert (mit Snapshot-Backup)");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Speichern fehlgeschlagen.");
    }
  };

  const neueDatei = () => {
    if (!handle) return;
    setEingabe({
      titel: "Neue Datei",
      wert: "",
      platzhalter: "z. B. src/neu.ts",
      onOk: async (pfad) => {
        const p = pfad.trim().replace(/^\/+/, "");
        if (!p) return;
        try {
          await sichereErstelle(handle, p, "");
          await ladeBaum(handle);
          await oeffneDatei(p);
          setModus("bearbeiten");
          showToast("✨ Datei erstellt");
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Konnte nicht erstellt werden.");
        }
      },
    });
  };

  const umbenennen = () => {
    if (!handle || !aktivPfad) return;
    setEingabe({
      titel: "Umbenennen / verschieben",
      wert: aktivPfad,
      platzhalter: "neuer/pfad.ts",
      onOk: async (neu) => {
        const p = neu.trim().replace(/^\/+/, "");
        if (!p || p === aktivPfad) return;
        try {
          await sichereVerschiebe(handle, aktivPfad, p);
          await ladeBaum(handle);
          await oeffneDatei(p);
          showToast("🔀 Verschoben (mit Snapshot)");
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Verschieben fehlgeschlagen.");
        }
      },
    });
  };

  const loeschen = () => {
    if (!handle || !aktivPfad) return;
    setBestaetigung({
      text: `„${aktivPfad}" wirklich löschen? Es landet im Papierkorb (wiederherstellbar).`,
      onJa: async () => {
        try {
          await sichereLoesche(handle, aktivPfad);
          resetDatei();
          await ladeBaum(handle);
          showToast("🗑 Gelöscht (im Papierkorb gesichert)");
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Löschen fehlgeschlagen.");
        }
      },
    });
  };

  const zeigeVersionen = async () => {
    if (!aktivPfad) return;
    setVerList(await versionen(aktivPfad));
    setPapier(null);
  };

  const zeigePapierkorb = async () => {
    setPapier(await papierkorb());
    setVerList(null);
    setAktivPfad(null);
  };

  const stelleWiederHer = async (v: VersionMeta) => {
    if (!handle) return;
    setBestaetigung({
      text: `Version vom ${new Date(v.ts).toLocaleString("de-CH")} für „${v.pfad}" wiederherstellen? Der aktuelle Stand wird vorher gesichert.`,
      onJa: async () => {
        try {
          await wiederherstelleVersion(handle, v.id, v.pfad);
          await ladeBaum(handle);
          await oeffneDatei(v.pfad);
          showToast("↩️ Version wiederhergestellt");
        } catch (e) {
          showToast(e instanceof Error ? e.message : "Wiederherstellen fehlgeschlagen.");
        }
      },
    });
  };

  const suchen = async () => {
    if (!handle || !baum || !suche.trim()) return;
    setSuchBusy(true);
    try {
      setTreffer(await sucheImProjekt(handle, baum, suche.trim()));
    } finally {
      setSuchBusy(false);
    }
  };

  const stats = useMemo(() => (baum ? zaehleBaum(baum) : null), [baum]);
  const diffZeilen: DiffZeile[] = useMemo(
    () => (modus === "diff" || modus === "bearbeiten" ? zeilenDiff(original, entwurf) : []),
    [modus, original, entwurf],
  );
  const diffStat = useMemo(() => diffStatistik(diffZeilen), [diffZeilen]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-weit)", margin: "0 auto", padding: "4px 2px 24px" }}>
        {/* 🦁 RED Lexis OS — das Dach: Code · Sprache · Wissen (ein Betriebssystem, drei Säulen) */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.3, opacity: 0.8 }}>🦁 RED LEXIS OS</span>
          <span className="wow-chip" style={{ fontSize: 11.5, background: "rgba(245,158,11,.22)" }}>🧰 Code</span>
          <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => onNavigate("lexis")}>🗣 Sprache</button>
          <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => onNavigate("wissen")}>🧠 Wissen</button>
        </div>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧰 RED Code — Projekt</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Dein technischer Mitentwickler im Browser. Lesen, bearbeiten, umbenennen, löschen — jede
            Änderung wird vorher als Snapshot gesichert (Rollback &amp; Papierkorb).
          </div>
        </div>

        {!unterstuetzt ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.85 }}>
            ⚠️ Dein Browser unterstützt die File System Access API nicht (nötig: Chrome/Edge auf Desktop, HTTPS).
          </div>
        ) : !handle ? (
          <div className="wow-card" style={{ padding: 22, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📂</div>
            <div style={{ marginBottom: 12, opacity: 0.8 }}>Wähle einen Projektordner. Der Zugriff bleibt gemerkt, bis du ihn trennst.</div>
            <button className="wow-btn" onClick={waehlen}>Projektordner öffnen</button>
          </div>
        ) : brauchtRechte ? (
          <div className="wow-card" style={{ padding: 22, textAlign: "center" }}>
            <div style={{ marginBottom: 12, opacity: 0.85 }}>🔒 Der gemerkte Ordner <b>{handle.name}</b> braucht deine Freigabe erneut.</div>
            <button className="wow-btn" onClick={reaktivieren}>Zugriff reaktivieren</button>{" "}
            <button className="wow-chip" onClick={waehlen}>Anderen Ordner wählen</button>
          </div>
        ) : (
          <>
            <div className="wow-card" style={{ padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
              <b style={{ fontSize: 14 }}>📁 {handle.name}</b>
              {stats && <span style={{ fontSize: 12, opacity: 0.6 }}>{stats.dateien} Dateien · {stats.ordner} Ordner · {formatBytes(stats.bytes)}</span>}
              <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button className="wow-chip" style={analyse ? { background: "rgba(245,158,11,.22)" } : undefined} onClick={() => { setAnalyse((a) => !a); setAgent(false); }}>🔍 Analyse</button>
                <button className="wow-chip" style={agent ? { background: "rgba(245,158,11,.22)" } : undefined} onClick={() => { setAgent((a) => !a); setAnalyse(false); }}>🤖 Agent</button>
                <button className="wow-chip" onClick={neueDatei}>＋ Neue Datei</button>
                <button className="wow-chip" onClick={zeigePapierkorb}>🗑 Papierkorb</button>
                <button className="wow-chip" aria-label="Aktualisieren" title="Aktualisieren" onClick={() => ladeBaum(handle)} disabled={busy}>{busy ? "…" : "↻"}</button>
                {/* 🙈 #423: .gitignore-Filter für den Baum */}
                <button className="wow-chip" aria-pressed={gitignoreAn} onClick={() => toggleGitignore(handle)} disabled={busy}
                  title={gitignoreAn ? ".gitignore wird respektiert (ignorierte Pfade ausgeblendet) — klicken zum Ausschalten" : "Baum zeigt alles — klicken, um die Projekt-.gitignore zu respektieren"}
                  style={gitignoreAn ? { background: "var(--accent-c)", color: "#111" } : undefined}>🙈 .gitignore</button>
                <button className="wow-chip" onClick={waehlen}>Wechseln</button>
                <button className="wow-chip" onClick={trennen}>Trennen</button>
              </div>
            </div>

            {agent && baum ? (
              <div className="wow-card" style={{ padding: 14 }}>
                <RedAgentPanel root={handle} baum={baum} onOeffne={(p) => { setAgent(false); oeffneDatei(p); }} onAnlegen={agentAnlegen} />
              </div>
            ) : analyse && baum ? (
              <div className="wow-card" style={{ padding: 14 }}>
                <CodeIndexPanel root={handle} baum={baum} onOeffne={(p) => { setAnalyse(false); oeffneDatei(p); }} />
              </div>
            ) : (
            <>
            <div className="wow-card" style={{ padding: "10px 14px", display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
              <input
                value={suche}
                onChange={(e) => {
                  setSuche(e.target.value);
                  try { localStorage.setItem("redCode.suche", e.target.value); } catch { /* egal */ } // 500er #404
                }}
                onKeyDown={(e) => e.key === "Enter" && suchen()}
                placeholder="🔎 Im ganzen Projekt suchen…" aria-label="Im ganzen Projekt suchen"
                style={{ flex: 1 }}
              />
              <button className="wow-btn" onClick={suchen} disabled={suchBusy || !suche.trim()}>{suchBusy ? "Sucht…" : "Suchen"}</button>
              {treffer && <button className="wow-chip" aria-label="Schließen" title="Schließen" onClick={() => setTreffer(null)}>✕</button>}
            </div>
            {/* 🕘 500er #405: Zuletzt-geöffnet-Leiste */}
            {zuletzt.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }} aria-label="Zuletzt geöffnete Dateien">
                <span style={{ fontSize: 11, opacity: 0.5, alignSelf: "center" }}>🕘 Zuletzt:</span>
                {zuletzt.map((p) => (
                  <button key={p} className="wow-chip" style={{ fontSize: 11, fontWeight: aktivPfad === p ? 700 : 400 }}
                    title={p} onClick={() => oeffneDatei(p)}>
                    {p.split("/").pop()}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 320px) minmax(0, 1fr)", gap: 10, alignItems: "start" }}>
              {/* Baum / Treffer / Papierkorb */}
              <div className="wow-card" style={{ padding: 10, maxHeight: "70vh", overflow: "auto" }}>
                {papier ? (
                  <div>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
                      <b style={{ fontSize: 12.5 }}>🗑 Papierkorb</b>
                      <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={() => setPapier(null)}>Baum</button>
                    </div>
                    {papier.length === 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>Leer.</div>}
                    {papier.map((v) => (
                      <div key={v.id} style={{ padding: "4px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                        <div style={{ fontSize: 11.5, opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.pfad}</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 10.5, opacity: 0.55 }}>{new Date(v.ts).toLocaleString("de-CH")} · {formatBytes(v.groesse)}</span>
                          <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 11 }} onClick={() => stelleWiederHer(v)}>Wiederherstellen</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : treffer ? (
                  <div>
                    <div role="status" style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>{treffer.length} Treffer</div>
                    {treffer.length === 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>Nichts gefunden.</div>}
                    {treffer.map((t, i) => (
                      <button key={i} onClick={() => oeffneDatei(t.pfad)} style={trefferBtn}>
                        <div style={{ fontSize: 11.5, opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.pfad}:{t.zeile}</div>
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

              {/* Datei-Ansicht / Editor / Diff */}
              <div className="wow-card" style={{ padding: 12, maxHeight: "70vh", overflow: "auto" }}>
                {!aktivPfad ? (
                  <div style={{ fontSize: 13, opacity: 0.55, textAlign: "center", padding: "40px 10px" }}>Wähle links eine Datei.</div>
                ) : (
                  <>
                    <div style={{ fontSize: 12.5, fontWeight: 600, wordBreak: "break-all", marginBottom: 6 }}>{aktivPfad}{dirty ? " ●" : ""}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                      {!inhaltBinaer && modus === "ansicht" && (
                        <>
                          <button className="wow-chip" onClick={() => setModus("bearbeiten")}>✏️ Bearbeiten</button>
                          <button className="wow-chip" style={kiOffen ? { background: "rgba(245,158,11,.22)" } : undefined} onClick={() => { setKiOffen((k) => !k); setVerList(null); }}>🦁 KI</button>
                          <button className="wow-chip" onClick={zeigeVersionen}>🕘 Versionen</button>
                        </>
                      )}
                      {modus === "bearbeiten" && (
                        <>
                          <button className="wow-chip" onClick={() => setModus("diff")}>± Diff {diffStat.hinzu + diffStat.weg > 0 ? `(+${diffStat.hinzu}/−${diffStat.weg})` : ""}</button>
                          <button className="wow-btn" onClick={speichern} disabled={!dirty}>💾 Speichern</button>
                          <button className="wow-chip" onClick={() => { setEntwurf(original); setModus("ansicht"); }}>Abbrechen</button>
                        </>
                      )}
                      {modus === "diff" && <button className="wow-chip" onClick={() => setModus("bearbeiten")}>← Editor</button>}
                      {!inhaltBinaer && (
                        <>
                          <button className="wow-chip" onClick={umbenennen} aria-label="Datei umbenennen" title="Datei umbenennen">🔀</button>
                          <button className="wow-chip" onClick={loeschen} aria-label="Datei löschen" title="Datei löschen">🗑</button>
                        </>
                      )}
                    </div>

                    {inhaltBinaer ? (
                      <div style={{ fontSize: 12.5, opacity: 0.6 }}>🗂 Binärdatei — keine Textbearbeitung.</div>
                    ) : kiOffen ? (
                      <RedCodeAiPanel
                        pfad={aktivPfad}
                        code={modus === "bearbeiten" ? entwurf : original}
                        onAnwenden={kiAnwenden}
                        onTestdatei={kiTestdatei}
                        onNavigate={onNavigate}
                        onSchliessen={() => setKiOffen(false)}
                      />
                    ) : verList ? (
                      <VersionenPanel liste={verList} onSchliessen={() => setVerList(null)} onWieder={stelleWiederHer} aktuell={entwurf} />
                    ) : modus === "diff" ? (
                      <DiffAnsicht zeilen={diffZeilen} />
                    ) : modus === "bearbeiten" ? (
                      <textarea
                        value={entwurf}
                        onChange={(e) => setEntwurf(e.target.value)}
                        aria-label="Code-Editor"
                        spellCheck={false}
                        style={{ width: "100%", minHeight: "58vh", fontSize: 12.5, lineHeight: 1.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", resize: "vertical", background: "rgba(0,0,0,.25)", color: "inherit", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8, padding: 10 }}
                      />
                    ) : (
                      <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{original || "(leer)"}</pre>
                    )}
                  </>
                )}
              </div>
            </div>
            </>
            )}
          </>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED läuft nicht als Server. Jede Änderung wird vorher lokal gesichert — nichts verlässt deinen Rechner.
        </div>
      </div>

      {eingabe && <EingabeModal eingabe={eingabe} onSchliessen={() => setEingabe(null)} />}
      {bestaetigung && (
        <Modal onSchliessen={() => setBestaetigung(null)}>
          <div style={{ fontSize: 13.5, marginBottom: 14 }}>{bestaetigung.text}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button className="wow-chip" onClick={() => setBestaetigung(null)}>Abbrechen</button>
            <button className="wow-btn" onClick={() => { const f = bestaetigung.onJa; setBestaetigung(null); f(); }}>Ja, ausführen</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const trefferBtn = { display: "block", width: "100%", textAlign: "left" as const, background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" };

/* ===== Diff-Ansicht ===== */
function DiffAnsicht({ zeilen }: { zeilen: DiffZeile[] }) {
  const farbe = (a: DiffZeile["art"]) => (a === "hinzu" ? "rgba(52,211,153,.16)" : a === "weg" ? "rgba(248,113,113,.16)" : "transparent");
  const zeichen = (a: DiffZeile["art"]) => (a === "hinzu" ? "+" : a === "weg" ? "−" : " ");
  return (
    <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, lineHeight: 1.5 }}>
      {zeilen.map((z, i) => (
        <div key={i} style={{ background: farbe(z.art), whiteSpace: "pre-wrap", wordBreak: "break-word", padding: "0 4px" }}>
          <span style={{ opacity: 0.5, userSelect: "none" }}>{zeichen(z.art)} </span>
          {z.text}
        </div>
      ))}
      {zeilen.every((z) => z.art === "gleich") && <div style={{ opacity: 0.55, fontSize: 12 }}>Keine Änderungen.</div>}
    </div>
  );
}

/* ===== Versionen-Panel ===== */
function VersionenPanel({ liste, onSchliessen, onWieder, aktuell }: { liste: VersionMeta[]; onSchliessen: () => void; onWieder: (v: VersionMeta) => void; aktuell: string }) {
  const [offen, setOffen] = useState<string | null>(null);
  const [text, setText] = useState("");
  const oeffne = async (v: VersionMeta) => {
    if (offen === v.id) { setOffen(null); return; }
    setOffen(v.id);
    setText(await versionText(v.id));
  };
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
        <b style={{ fontSize: 12.5 }}>🕘 Versionen ({liste.length})</b>
        <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={onSchliessen}>Zurück</button>
      </div>
      {liste.length === 0 && <div style={{ fontSize: 12, opacity: 0.6 }}>Noch keine Snapshots — sie entstehen beim Speichern/Löschen.</div>}
      {liste.map((v) => (
        <div key={v.id} style={{ borderBottom: "1px solid rgba(255,255,255,.06)", padding: "4px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button className="wow-chip" style={{ fontSize: 11 }} aria-label="Ein-/Ausklappen" title="Ein-/Ausklappen" aria-expanded={offen === v.id} onClick={() => oeffne(v)}>{offen === v.id ? "▾" : "▸"}</button>
            <span style={{ fontSize: 11.5, opacity: 0.8 }}>{new Date(v.ts).toLocaleString("de-CH")}</span>
            {v.art === "geloescht" && <span style={{ fontSize: 10, opacity: 0.6 }}>🗑</span>}
            <span style={{ fontSize: 10.5, opacity: 0.5 }}>{formatMini(v.groesse)}</span>
            <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 11 }} onClick={() => onWieder(v)}>Wiederherstellen</button>
          </div>
          {offen === v.id && (
            <DiffAnsicht zeilen={zeilenDiff(text, aktuell)} />
          )}
        </div>
      ))}
    </div>
  );
}
function formatMini(b: number) {
  return b < 1024 ? `${b} B` : `${(b / 1024).toFixed(0)} KB`;
}

/* ===== Modale ===== */
function Modal({ children, onSchliessen }: { children: ReactNode; onSchliessen: () => void }) {
  const trapRef = useFocusTrap<HTMLDivElement>(true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onSchliessen(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSchliessen]);
  return (
    <div onClick={onSchliessen} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999 }}>
      <div ref={trapRef} role="dialog" aria-modal="true" aria-label="Dialog" onClick={(e) => e.stopPropagation()} className="wow-card" style={{ padding: 20, maxWidth: 460, width: "90%" }}>{children}</div>
    </div>
  );
}
function EingabeModal({ eingabe, onSchliessen }: { eingabe: NonNullable<Eingabe>; onSchliessen: () => void }) {
  const [wert, setWert] = useState(eingabe.wert);
  const ok = () => { onSchliessen(); eingabe.onOk(wert); };
  return (
    <Modal onSchliessen={onSchliessen}>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>{eingabe.titel}</div>
      <input autoFocus value={wert} onChange={(e) => setWert(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ok()} placeholder={eingabe.platzhalter} aria-label="Eingabe" style={{ width: "100%", marginBottom: 14 }} />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button className="wow-chip" onClick={onSchliessen}>Abbrechen</button>
        <button className="wow-btn" onClick={ok}>Bestätigen</button>
      </div>
    </Modal>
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
            style={{ display: "block", width: "100%", textAlign: "left", cursor: "pointer", background: aktiv === n.pfad ? "rgba(245,158,11,.16)" : "none", border: "none", color: "inherit", padding: "2px 4px", borderRadius: 4, paddingLeft: 6 + tiefe * 12, fontSize: 12.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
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
      <button onClick={() => setOffen((o) => !o)} style={{ display: "block", width: "100%", textAlign: "left", cursor: "pointer", background: "none", border: "none", color: "inherit", padding: "2px 4px", paddingLeft: 6 + tiefe * 12, fontSize: 12.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={knoten.pfad}>
        {offen ? "📂" : "📁"} {knoten.name}
      </button>
      {offen && knoten.kinder && <Baum knoten={knoten.kinder} aktiv={aktiv} onOeffne={onOeffne} tiefe={tiefe + 1} />}
    </div>
  );
}
