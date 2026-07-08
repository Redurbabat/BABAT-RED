import { useState } from "react";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AKTIONEN, entwicklerAktion, testPfadVorschlag, type KiAktion, type KiErgebnis } from "./services/RedCodeAiService";
import { zeilenDiff, diffStatistik } from "./services/diff";

/* ============================================================
 * 🦁 Developer-KI-Panel für die aktive Datei. Aktionen: erklären,
 * verbessern, refaktorieren, kommentieren, Tests. Code-Ergebnisse werden
 * als Diff gezeigt und erst nach „Anwenden" geschrieben (mit Snapshot).
 * ============================================================ */
export function RedCodeAiPanel({
  pfad,
  code,
  onAnwenden,
  onTestdatei,
  onNavigate,
  onSchliessen,
}: {
  pfad: string;
  code: string;
  onAnwenden: (neuerCode: string) => Promise<void>;
  onTestdatei: (vorschlagPfad: string, code: string) => Promise<void>;
  onNavigate: (t: TabId) => void;
  onSchliessen: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [stream, setStream] = useState("");
  const [erg, setErg] = useState<KiErgebnis | null>(null);
  const [fehler, setFehler] = useState("");

  const starte = async (aktion: KiAktion) => {
    setBusy(true);
    setErg(null);
    setStream("");
    setFehler("");
    try {
      const r = await entwicklerAktion(dbStore.getSnapshot(), aktion, pfad, code, (bisher) => setStream(bisher));
      setErg(r);
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "KI-Aufruf fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };

  const diff = erg?.neuerCode ? zeilenDiff(code, erg.neuerCode) : [];
  const stat = diffStatistik(diff);
  const istTest = erg?.aktion === "tests";

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <b style={{ fontSize: 13.5 }}>🦁 Developer-KI</b>
        <span style={{ fontSize: 11, opacity: 0.55 }}>für {pfad}</span>
        <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={onSchliessen}>Schließen</button>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {AKTIONEN.map((a) => (
          <button key={a.id} className="wow-chip" onClick={() => starte(a.id)} disabled={busy}>{a.icon} {a.label}</button>
        ))}
      </div>

      {busy && <div style={{ fontSize: 12, opacity: 0.75 }}>KI denkt…{stream ? "" : " (kann bei großen Dateien dauern)"}</div>}
      {busy && stream && (
        <pre style={preStil}>{stream.slice(-4000)}</pre>
      )}

      {fehler && (
        <div className="wow-card" style={{ padding: 12, color: "#f7a8cf" }}>
          ⚠️ {fehler}
          <div style={{ marginTop: 8 }}>
            <button className="wow-chip" onClick={() => onNavigate("redai")}>🦁 KI einrichten (RED AI)</button>
          </div>
        </div>
      )}

      {erg && !busy && (
        <div>
          {erg.text && (
            <div className="wow-card" style={{ padding: 12, marginBottom: 10 }}>
              <pre style={{ ...preStil, maxHeight: 220 }}>{erg.text}</pre>
            </div>
          )}

          {erg.neuerCode && !istTest && (
            <div className="wow-card" style={{ padding: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <b style={{ fontSize: 12.5 }}>Vorschlag (Diff +{stat.hinzu}/−{stat.weg})</b>
                <button className="wow-btn" style={{ marginLeft: "auto" }} onClick={() => onAnwenden(erg.neuerCode!)}>✓ Anwenden (mit Backup)</button>
              </div>
              <DiffMini zeilen={diff} />
            </div>
          )}

          {erg.neuerCode && istTest && (
            <div className="wow-card" style={{ padding: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <b style={{ fontSize: 12.5 }}>Test-Vorschlag</b>
                <button className="wow-btn" style={{ marginLeft: "auto" }} onClick={() => onTestdatei(testPfadVorschlag(pfad), erg.neuerCode!)}>＋ Als Testdatei speichern</button>
              </div>
              <pre style={preStil}>{erg.neuerCode}</pre>
            </div>
          )}

          {!erg.neuerCode && erg.aktion !== "erklaeren" && (
            <div style={{ fontSize: 11.5, opacity: 0.6 }}>Kein Codeblock in der Antwort erkannt — siehe Text oben.</div>
          )}
        </div>
      )}

      <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 10 }}>
        Nur der Datei-Inhalt wird gesendet — an deinen konfigurierten KI-Anbieter. Tresor/Tagebuch/Keys nie.
      </div>
    </div>
  );
}

const preStil = { margin: 0, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap" as const, wordBreak: "break-word" as const, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", maxHeight: 360, overflow: "auto" as const };

function DiffMini({ zeilen }: { zeilen: ReturnType<typeof zeilenDiff> }) {
  const farbe = (a: string) => (a === "hinzu" ? "rgba(52,211,153,.16)" : a === "weg" ? "rgba(248,113,113,.16)" : "transparent");
  const z = (a: string) => (a === "hinzu" ? "+" : a === "weg" ? "−" : " ");
  return (
    <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, lineHeight: 1.5, maxHeight: 340, overflow: "auto" }}>
      {zeilen.map((r, i) => (
        <div key={i} style={{ background: farbe(r.art), whiteSpace: "pre-wrap", wordBreak: "break-word", padding: "0 4px" }}>
          <span style={{ opacity: 0.5, userSelect: "none" }}>{z(r.art)} </span>
          {r.text}
        </div>
      ))}
    </div>
  );
}
