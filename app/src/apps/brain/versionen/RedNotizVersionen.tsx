import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseRedOs, updateNotiz } from "../wissen/services/WissenService";
import { zeilenDiff } from "../../tools/redcode/services/diff";
import { notizenMitVersionen, leseNotizVersionen, loescheNotizVersionen } from "./services/NotizVersionenService";

const AKZENT = "#aa9ab8";

export function RedNotizVersionen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [aktiv, setAktiv] = useState<string | null>(null);
  const [versionIdx, setVersionIdx] = useState(0);
  const [stand, setStand] = useState(0); // Re-Read nach Löschen/Wiederherstellen
  void stand;

  const liste = notizenMitVersionen();
  const notizen = useMemo(() => leseRedOs(db).notizen, [db]);
  const notiz = notizen.find((n) => n.id === aktiv);
  const versionen = aktiv ? leseNotizVersionen(aktiv) : [];
  const version = versionen[versionIdx];
  const diff = useMemo(
    () => (notiz && version ? zeilenDiff(version.inhalt, notiz.inhalt) : []),
    [notiz, version],
  );

  const wiederherstellen = () => {
    if (!notiz || !version) return;
    if (!confirm(`Notiz „${notiz.titel}" auf den Stand von ${version.zeit.slice(0, 16).replace("T", " ")} zurücksetzen? Die aktuelle Fassung wird vorher als Version gesichert.`)) return;
    update(updateNotiz(notiz.id, { inhalt: version.inhalt })); // sichert aktuelle Fassung automatisch
    showToast("Version wiederhergestellt ✓");
    setVersionIdx(0); setStand((s) => s + 1);
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🕰 Notiz-Versionen</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Jede Inhalts-Änderung sichert die alte Fassung (10 je Notiz, nur auf diesem Gerät). Vergleichen &amp; wiederherstellen.
          </div>
        </div>

        {liste.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Versionen — bearbeite eine Notiz im Wissens-Bereich, dann erscheint hier ihre Historie.
          </div>
        ) : !aktiv ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {liste.map((e) => {
              const n = notizen.find((x) => x.id === e.notizId);
              return (
                <button key={e.notizId} className="wow-card" onClick={() => { setAktiv(e.notizId); setVersionIdx(0); }}
                  style={{ padding: 12, textAlign: "left", cursor: "pointer", display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span><b style={{ fontSize: 13.5 }}>{n?.titel ?? e.titel}</b>{!n && <span style={{ fontSize: 11, opacity: 0.5 }}> (Notiz gelöscht)</span>}</span>
                  <span style={{ fontSize: 11.5, opacity: 0.6 }}>{e.anzahl} Version(en) · {e.letzte.slice(0, 16).replace("T", " ")}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
              <button className="wow-btn" onClick={() => setAktiv(null)}>← Zurück</button>
              <b style={{ fontSize: 14 }}>{notiz?.titel ?? "(gelöschte Notiz)"}</b>
              <div style={{ display: "flex", gap: 6 }}>
                {notiz && version && <button className="wow-btn" onClick={wiederherstellen}>↩️ Wiederherstellen</button>}
                <button className="wow-btn" onClick={() => { if (confirm("Alle Versionen dieser Notiz löschen?")) { loescheNotizVersionen(aktiv); setAktiv(null); setStand((s) => s + 1); } }} aria-label="Versionen löschen" title="Versionen löschen">🗑</button>
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {versionen.map((v, i) => (
                <button key={v.zeit} className="wow-chip" onClick={() => setVersionIdx(i)}
                  style={i === versionIdx ? { borderColor: AKZENT, color: AKZENT } : undefined}>
                  {v.zeit.slice(5, 16).replace("T", " ")}
                </button>
              ))}
            </div>
            {version && (
              <div className="wow-card" style={{ padding: 12, fontFamily: "ui-monospace, monospace", fontSize: 12, overflowX: "auto" }}>
                <div style={{ opacity: 0.55, marginBottom: 8 }}>Vergleich: Version {version.zeit.slice(0, 16).replace("T", " ")} → aktuell</div>
                {notiz ? diff.map((z, i) => (
                  <div key={i} style={{
                    whiteSpace: "pre-wrap",
                    background: z.art === "hinzu" ? "rgba(52,211,153,0.12)" : z.art === "weg" ? "rgba(248,113,113,0.12)" : "transparent",
                    color: z.art === "hinzu" ? "var(--red-ink-gut)" : z.art === "weg" ? "var(--red-ink-schlecht)" : "inherit",
                    opacity: z.art === "gleich" ? 0.55 : 1,
                  }}>{z.art === "hinzu" ? "+ " : z.art === "weg" ? "- " : "  "}{z.text}</div>
                )) : <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{version.inhalt}</pre>}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
