import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { findeZukunftsnachrichten, type Zukunftsnachricht } from "./services/FutureMemoryService";

const AKZENT = "#e0404d";

function Karte({ z, faellig, onOpen }: { z: Zukunftsnachricht; faellig: boolean; onOpen: () => void }) {
  const label = faellig
    ? (z.tageBis === 0 ? "heute" : `vor ${Math.abs(z.tageBis)} Tag(en) fällig`)
    : (z.tageBis === 1 ? "morgen" : `in ${z.tageBis} Tagen`);
  return (
    <button className="wow-card" onClick={onOpen} style={{ padding: 14, textAlign: "left", cursor: "pointer", display: "block", width: "100%" }}>
      <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 5 }}>📅 {z.datum} · {label} · aus „{z.notiz.titel}"</div>
      <div style={{ fontSize: 13.5, lineHeight: 1.45, opacity: 0.9 }}>{z.text || z.notiz.titel}</div>
    </button>
  );
}

export function RedFutureMemory({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const { faellig, kommend } = useMemo(() => findeZukunftsnachrichten(db), [db]);
  const open = (z: Zukunftsnachricht) => { showToast(`„${z.notiz.titel}"`); onNavigate("wissen"); };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔮 Botschaften aus der Vergangenheit</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Schreib in eine Notiz ein Datum als <code>@2027-01-01</code> — RED holt sie genau dann für dein zukünftiges Ich wieder hervor.</div>
        </div>

        {faellig.length === 0 && kommend.length === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Zeitkapseln. Setze in einer Notiz einen Marker wie <b>@2027-06-01</b> mit einer Nachricht an dein späteres Ich.
          </div>
        ) : (
          <>
            {faellig.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.8, marginBottom: 8, color: AKZENT }}>✨ Jetzt für dich ({faellig.length})</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {faellig.map((z, i) => <Karte key={"f" + i} z={z} faellig onOpen={() => open(z)} />)}
                </div>
              </div>
            )}
            {kommend.length > 0 && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.65, marginBottom: 8 }}>⏳ Unterwegs ({kommend.length})</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {kommend.map((z, i) => <Karte key={"k" + i} z={z} faellig={false} onOpen={() => open(z)} />)}
                </div>
              </div>
            )}
          </>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>Alles lokal aus deinen Notizen. Tagebuch/Tresor/Intima ausgeschlossen.</div>
      </div>
    </div>
  );
}
