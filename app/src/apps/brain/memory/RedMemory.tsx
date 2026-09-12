import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { sucheAlles, MEM_LABEL, type MemTyp } from "./services/MemorySucheService";

/* ============================================================
 * 🧠 RED Memory — erinnern statt suchen.
 * Eine Suche über alle Bereiche (Tresor & Tagebuch bleiben privat).
 * ============================================================ */

const AKZENT = "#aa9ab8";

export function RedMemory({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [q, setQ] = useState("");
  const [typ, setTyp] = useState<MemTyp | null>(null);
  const erg = useMemo(() => sucheAlles(db, q, typ), [db, q, typ]);

  const typen = (Object.keys(MEM_LABEL) as MemTyp[]).filter((t) => (erg.zahlen[t] ?? 0) > 0);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <GlowRing value={Math.min(100, erg.gesamtDurchsucht)} size={54} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🧠 RED Memory</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Erinnern statt suchen · {erg.gesamtDurchsucht} Einträge durchsuchbar
            </div>
          </div>
        </div>

        <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus
          placeholder="Wonach suchst du? (Name, Wort, Thema …)"
          aria-label="RED Memory durchsuchen"
          style={{ width: "100%", fontSize: 16, padding: "12px 14px", marginBottom: 10 }} />

        {typen.length > 0 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            <button onClick={() => setTyp(null)} className="wow-chip" aria-pressed={!typ} style={{ fontSize: 12, opacity: typ ? 0.55 : 1 }}>Alle</button>
            {typen.map((t) => (
              <button key={t} onClick={() => setTyp(typ === t ? null : t)} className="wow-chip" aria-pressed={typ === t} style={{ fontSize: 12, opacity: typ === t ? 1 : 0.55 }}>
                {MEM_LABEL[t]} ({erg.zahlen[t]})
              </button>
            ))}
          </div>
        )}

        {q && erg.treffer.length === 0 ? (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.75 }}>
            Keine Treffer für „{q}". Tresor & Tagebuch werden bewusst nicht durchsucht.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {erg.treffer.map((m, i) => (
              <button key={`${m.typ}-${i}`} onClick={() => onNavigate(m.zielTab)}
                className="wow-card" style={{ padding: 12, display: "flex", alignItems: "center", gap: 12, textAlign: "left", cursor: "pointer" }}>
                <span style={{ fontSize: 20 }}>{m.icon}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.titel}</span>
                  {m.snippet && <span title={m.snippet} style={{ fontSize: 12, opacity: 0.6, display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.snippet}</span>}
                </span>
                <span className="wow-chip" style={{ fontSize: 10.5 }}>{MEM_LABEL[m.typ]}</span>
              </button>
            ))}
            {!q && (
              <div style={{ fontSize: 12, opacity: 0.55, textAlign: "center", marginTop: 8 }}>
                Tippe etwas ein — RED durchsucht Notizen, Ziele, Kontakte, Bücher, Rezepte, Karten und mehr.
                <br />Tresor & Tagebuch bleiben privat.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
