import { STIMMUNGEN, noteAmBund, noteIndex, noteZuFreq, type Note } from "../services/Musiktheorie";
import { spieleNoten } from "../services/Klang";

/* ============================================================
 * 🎸 Griffbrett-Notenkarte — zeigt, wo die Töne einer Skala/eines Akkords
 * auf einem Saiteninstrument liegen. Reine Musiktheorie (noteAmBund), Klick
 * spielt den Ton über die gemeinsame Klang-Engine.
 * ============================================================ */
const BUENDE = 12;

export function Griffbrett({ aktiv, grund, akzent, stimmungId = "gitarre" }: {
  aktiv: Set<number>; grund: Note; akzent: string; stimmungId?: string;
}) {
  const stimmung = STIMMUNGEN.find((s) => s.id === stimmungId) ?? STIMMUNGEN[0];
  const saiten = [...stimmung.saiten].reverse(); // hohe Saite oben
  const grundIdx = noteIndex(grund);

  return (
    <div style={{ marginTop: 16 }} data-e2e="griffbrett">
      <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>🎸 GRIFFBRETT ({stimmung.name})</div>
      <div style={{ overflowX: "auto" }}>
        <div style={{ display: "inline-flex", flexDirection: "column", gap: 3, minWidth: 460 }}>
          {saiten.map((sa, si) => (
            <div key={si} style={{ display: "flex", gap: 3, alignItems: "center" }}>
              <span style={{ width: 26, fontSize: 10, opacity: 0.55, textAlign: "right" }}>{sa.note}{sa.oktave}</span>
              {Array.from({ length: BUENDE + 1 }, (_, bund) => {
                const note = noteAmBund(sa, bund);
                const an = aktiv.has(noteIndex(note));
                const istGrund = noteIndex(note) === grundIdx;
                return (
                  <button key={bund} onClick={() => spieleNoten([note], false, sa.oktave + Math.floor((noteIndex(sa.note) + bund) / 12))}
                    title={`${note} · Bund ${bund}`}
                    style={{
                      width: 30, height: 22, flexShrink: 0, borderRadius: 4, fontSize: 9, fontWeight: 700, cursor: "pointer",
                      border: bund === 0 ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(255,255,255,0.08)",
                      background: an ? (istGrund ? akzent : `${akzent}55`) : "rgba(255,255,255,0.03)",
                      color: an ? (istGrund ? "#04120a" : "#fff") : "rgba(255,255,255,0.35)",
                    }}>
                    {an ? note : ""}
                  </button>
                );
              })}
            </div>
          ))}
          {/* Bund-Marker */}
          <div style={{ display: "flex", gap: 3, marginTop: 2 }}>
            <span style={{ width: 26 }} />
            {Array.from({ length: BUENDE + 1 }, (_, b) => (
              <span key={b} style={{ width: 30, textAlign: "center", fontSize: 9, opacity: [0, 3, 5, 7, 9, 12].includes(b) ? 0.5 : 0.2 }}>{b}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ fontSize: 10.5, opacity: 0.45, marginTop: 4 }}>Grundton hervorgehoben · Klick spielt den Ton · {noteZuFreq(grund, 3).toFixed(0)} Hz</div>
    </div>
  );
}
