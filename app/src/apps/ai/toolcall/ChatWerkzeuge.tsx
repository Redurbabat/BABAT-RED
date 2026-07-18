import { useMemo, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { istToolcallAktiv } from "./services/ToolCallSettings";
import { werkzeugeFuerAgent } from "./services/ToolAgentBridge";
import { laufeWerkzeugSchleife, type ToolLaufErgebnis } from "./services/ToolCallRunner";
import { fuehreToolAktionAus, type ToolAktion } from "./services/ToolExecutor";

/* ============================================================
 * 🎛 Chat-Werkzeuge — Tool-Calling im RED-AI-Chat (Anbindung).
 *
 * Erscheint NUR, wenn Tool-Calling eingeschaltet ist (Schalter) UND der aktive Agent
 * laut Capability-Manifest überhaupt Werkzeuge hat. Verwandelt die aktuelle Chat-Frage
 * auf Wunsch in konkrete Aktionen (agent-gescopt über werkzeugeFuerAgent): die KI schlägt
 * vor, der Nutzer bestätigt JEDE einzeln, dann läuft sie durch das RED-Trust-Verify-Gate.
 * Bewusst schlank + in-Modul, damit die große Chat-View minimal berührt wird (eine Zeile).
 * ============================================================ */

const AKZENT = "#c9a76a";
type Status = "offen" | "ok" | "blockiert";

export function ChatWerkzeuge({ agentId, frage, showToast }: {
  agentId: string;
  frage: string;
  showToast: (msg: string) => void;
}) {
  const [db] = useDB();
  const aktiv = istToolcallAktiv(db);
  const werkzeuge = useMemo(() => werkzeugeFuerAgent(agentId), [agentId]);

  const [laeuft, setLaeuft] = useState(false);
  const [ergebnis, setErgebnis] = useState<ToolLaufErgebnis | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const abortRef = useRef<AbortController | null>(null);

  // Nicht rendern, wenn aus oder der Agent keine dieser Werkzeuge nutzen darf.
  if (!aktiv || werkzeuge.length === 0) return null;

  async function pruefen() {
    if (!frage.trim() || laeuft) return;
    setLaeuft(true);
    setErgebnis(null);
    setStatus({});
    abortRef.current = new AbortController();
    const erg = await laufeWerkzeugSchleife(db, frage.trim(), abortRef.current.signal, undefined, werkzeuge);
    setErgebnis(erg);
    setLaeuft(false);
    if (erg.fehler) showToast(`⚠️ ${erg.fehler}`);
    else if (!erg.aktionen.length && !erg.leseErgebnisse.length) showToast("Kein Werkzeug vorgeschlagen.");
  }

  function uebernehmen(aktion: ToolAktion, idx: number) {
    const key = `${idx}-${aktion.toolId}`;
    const erg = fuehreToolAktionAus(aktion);
    setStatus((s) => ({ ...s, [key]: erg.ok ? "ok" : "blockiert" }));
    showToast(erg.ok ? `✓ ${aktion.label}` : `⛔ Blockiert: ${erg.gruende[0] || "abgelehnt"}`);
  }

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className="wow-chip"
          onClick={pruefen}
          disabled={!frage.trim() || laeuft}
          title="Die aktuelle Nachricht als Aktion prüfen (Notiz/Aufgabe/Termin/Buchung anlegen). Du bestätigst jede Aktion einzeln."
        >
          🎛 {laeuft ? "prüft…" : "Als Aktion prüfen"}
        </button>
        {laeuft && (
          <button type="button" className="wow-chip" onClick={() => abortRef.current?.abort()}>⏹ Stopp</button>
        )}
        <span style={{ fontSize: 10.5, opacity: 0.45 }}>{werkzeuge.length} Werkzeuge · jede Aktion bestätigt</span>
      </div>

      {ergebnis && !ergebnis.fehler && (ergebnis.aktionen.length > 0 || ergebnis.leseErgebnisse.length > 0) && (
        <div style={{ marginTop: 8, display: "grid", gap: 6 }}>
          {ergebnis.leseErgebnisse.map((r, i) => (
            <div key={`lese-${i}`} style={{ ...karte, borderColor: "rgba(143,165,174,0.4)" }}>
              <small style={{ opacity: 0.7 }}>🔍 {r.name}</small>
              <div style={{ fontSize: 12.5, whiteSpace: "pre-wrap", marginTop: 3 }}>{r.ergebnis}</div>
            </div>
          ))}
          {ergebnis.aktionen.map((a, i) => {
            const key = `${i}-${a.toolId}`;
            const st = status[key] ?? "offen";
            return (
              <div key={key} style={{ ...karte, opacity: st === "offen" ? 1 : 0.85 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 13 }}>{a.label}</strong>
                    <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2, whiteSpace: "pre-wrap" }}>{a.detail}</div>
                    {a.fehler && <div style={{ fontSize: 11.5, color: "#d98c7a", marginTop: 3 }}>⚠️ {a.fehler}</div>}
                  </div>
                  {st === "offen" ? (
                    <button type="button" className="wow-chip" onClick={() => uebernehmen(a, i)} disabled={!!a.fehler} style={{ whiteSpace: "nowrap" }}>
                      ✓ Übernehmen
                    </button>
                  ) : (
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: st === "ok" ? "#7fb98f" : "#d98c7a", whiteSpace: "nowrap" }}>
                      {st === "ok" ? "✓ übernommen" : "⛔ blockiert"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const karte: React.CSSProperties = {
  background: "rgba(0,0,0,0.22)", border: `1px solid ${AKZENT}33`,
  borderRadius: 9, padding: "8px 10px",
};
