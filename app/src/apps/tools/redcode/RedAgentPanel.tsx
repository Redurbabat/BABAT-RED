import { useState, type ReactNode } from "react";
import { baueScan, type ScanBefund } from "./services/ScanService";
import { formatBytes, type BaumKnoten, type FsDirHandle } from "./services/FsService";

/* ============================================================
 * 🤖 RED Agent — Scan-Panel. Auf Abruf; schreibt nichts von selbst.
 * Findet TODO/FIXME, fehlende Importe, Dateien ohne Test, große Dateien,
 * verdächtige Exporte. „Datei anlegen" bei fehlendem Import erst nach
 * Bestätigung (über den Aufrufer). Kein Hintergrund-Daemon.
 * ============================================================ */
export function RedAgentPanel({
  root,
  baum,
  onOeffne,
  onAnlegen,
}: {
  root: FsDirHandle;
  baum: BaumKnoten[];
  onOeffne: (p: string) => void;
  onAnlegen: (p: string) => void;
}) {
  const [befund, setBefund] = useState<ScanBefund | null>(null);
  const [busy, setBusy] = useState(false);

  const scan = async () => {
    setBusy(true);
    setBefund(null);
    try {
      setBefund(await baueScan(root, baum));
    } finally {
      setBusy(false);
    }
  };

  const gesamt = befund
    ? befund.todos.length + befund.fehlendeImporte.length + befund.ohneTests.length + befund.grosse.length + befund.ungenutzte.length
    : 0;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
        <b style={{ fontSize: 14 }}>🤖 RED Agent — Scan</b>
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>Auf Abruf. Schreibt nichts von selbst — kein Hintergrund-Daemon.</span>
        <button className="wow-btn" style={{ marginLeft: "auto" }} onClick={scan} disabled={busy}>{busy ? "Scannt…" : befund ? "↻ Neu scannen" : "Scan starten"}</button>
      </div>

      {!befund && !busy && <div style={{ fontSize: 12.5, opacity: 0.6 }}>Starte den Scan, um TODOs, fehlende Importe, Dateien ohne Test u. a. zu finden.</div>}

      {befund && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 12.5, opacity: 0.7 }}>{gesamt} Befunde.</div>

          {befund.fehlendeImporte.length > 0 && (
            <Gruppe titel={`Fehlende referenzierte Dateien — ${befund.fehlendeImporte.length}`}>
              {befund.fehlendeImporte.slice(0, 20).map((f, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                  <span style={{ fontSize: 11.5, cursor: "pointer", ...ellip }} onClick={() => onOeffne(f.pfad)} title={f.pfad}>{f.pfad}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 11, opacity: 0.7 }}>→ {f.spec}</span>
                  <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 11 }} onClick={() => onAnlegen(f.vermutet)}>＋ {f.vermutet.split("/").pop()} anlegen</button>
                </div>
              ))}
            </Gruppe>
          )}

          {befund.todos.length > 0 && (
            <Gruppe titel={`TODO / FIXME — ${befund.todos.length}`}>
              {befund.todos.slice(0, 30).map((t, i) => (
                <Zeile key={i} onClick={() => onOeffne(t.pfad)}>
                  <span className="wow-chip" style={{ fontSize: 10 }}>{t.art}</span>
                  <span style={{ fontSize: 11.5, opacity: 0.85, ...ellip, flex: 1 }}>{t.text || "(ohne Text)"}</span>
                  <span style={{ fontSize: 10.5, opacity: 0.5 }}>{t.pfad.split("/").pop()}:{t.zeile}</span>
                </Zeile>
              ))}
            </Gruppe>
          )}

          {befund.ohneTests.length > 0 && (
            <Gruppe titel={`Quelldateien ohne Test — ${befund.ohneTests.length}`}>
              {befund.ohneTests.slice(0, 20).map((p) => (
                <Zeile key={p} onClick={() => onOeffne(p)}>
                  <span style={{ fontSize: 11.5, ...ellip }}>{p}</span>
                </Zeile>
              ))}
            </Gruppe>
          )}

          {befund.grosse.length > 0 && (
            <Gruppe titel={`Große Dateien (≥ 400 Zeilen) — ${befund.grosse.length}`}>
              {befund.grosse.slice(0, 12).map((d) => (
                <Zeile key={d.pfad} onClick={() => onOeffne(d.pfad)}>
                  <span style={{ fontSize: 11.5, ...ellip, flex: 1 }}>{d.pfad}</span>
                  <span style={{ fontSize: 11, opacity: 0.6 }}>{d.zeilen} Z · {formatBytes(d.bytes)}</span>
                </Zeile>
              ))}
            </Gruppe>
          )}

          {befund.ungenutzte.length > 0 && (
            <Gruppe titel={`Verdächtige Exporte (Heuristik) — ${befund.ungenutzte.length}`}>
              {befund.ungenutzte.slice(0, 20).map((e, i) => (
                <Zeile key={i} onClick={() => onOeffne(e.pfad)}>
                  <span style={{ fontFamily: "monospace", fontSize: 11.5 }}>{e.name}</span>
                  <span style={{ fontSize: 11, opacity: 0.55, ...ellip }}>{e.pfad}</span>
                </Zeile>
              ))}
            </Gruppe>
          )}

          {gesamt === 0 && <div style={{ fontSize: 12.5, opacity: 0.7 }}>✅ Nichts Auffälliges gefunden.</div>}
        </div>
      )}
    </div>
  );
}

const ellip = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" as const };

function Gruppe({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="wow-card" style={{ padding: 12 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>{titel}</div>
      {children}
    </div>
  );
}
function Zeile({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 2px", borderBottom: "1px solid rgba(255,255,255,.06)", cursor: "pointer" }}>
      {children}
    </div>
  );
}
