import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { berechneMemoryRank } from "../memoryrank/services/MemoryRankService";
import { baueKnowledgeDna } from "../dna/services/KnowledgeDnaService";

/* ============================================================
 * 🔺 Memory Compression — 10.000 Notizen → 100 Kernideen → 10 Prinzipien →
 * 1 Philosophie (Nutzer-Vision #23). Verdichtet dein Wissen zur Pyramide.
 * Rein abgeleitet aus MemoryRank + Knowledge DNA. Lokal, deterministisch.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedMemoryCompression({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const daten = useMemo(() => {
    const { eintraege } = berechneMemoryRank(db);
    const dna = baueKnowledgeDna(db);
    const kernZahl = Math.max(1, Math.min(12, Math.round(eintraege.length * 0.1)));
    const kernideen = eintraege.slice(0, kernZahl);
    const prinzipien = dna.themen.slice(0, 7);
    const topThema = prinzipien[0]?.tag;
    const topNote = kernideen[0]?.notiz.titel;
    const philosophie = topThema && topNote
      ? `Dein Denken verdichtet sich auf #${topThema} — verankert in „${topNote}".`
      : "Verlinke deine Notizen — dann verdichtet RED sie zur Essenz.";
    return { gesamt: eintraege.length, kernideen, prinzipien, philosophie };
  }, [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 16 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🔺 Essenz</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Von vielen Notizen zur einen Philosophie — dein Wissen verdichtet.
          </div>
        </div>

        {/* Ebene 1: alle Notizen */}
        <Ebene breite="100%" ton={0.10} label={`${daten.gesamt} Notizen`} sub="alles, was du festgehalten hast">
          <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("wissen")}>ansehen →</button>
        </Ebene>

        {/* Ebene 2: Kernideen */}
        <Ebene breite="82%" ton={0.18} label={`${daten.kernideen.length} Kernideen`} sub="die tragenden Gedanken (Top-MemoryRank)">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center" }}>
            {daten.kernideen.map((e) => (
              <button key={e.notiz.id} className="wow-chip" style={{ fontSize: 11.5 }}
                onClick={() => { showToast(`„${e.notiz.titel}" — Rang ${e.score}`); onNavigate("memoryrank"); }}>
                {e.notiz.titel}
              </button>
            ))}
          </div>
        </Ebene>

        {/* Ebene 3: Prinzipien */}
        <Ebene breite="60%" ton={0.28} label={`${daten.prinzipien.length} Prinzipien`} sub="wiederkehrende Themen deiner DNA">
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center" }}>
            {daten.prinzipien.map((t) => (
              <button key={t.tag} className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("dna")}>#{t.tag}</button>
            ))}
          </div>
        </Ebene>

        {/* Ebene 4: Philosophie */}
        <Ebene breite="40%" ton={0.42} label="1 Philosophie" sub="">
          <div style={{ fontSize: 13.5, fontWeight: 600, textAlign: "center", lineHeight: 1.5 }}>{daten.philosophie}</div>
        </Ebene>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 16 }}>
          Rein aus MemoryRank + Knowledge DNA abgeleitet — nichts verlässt das Gerät.
        </div>
      </div>
    </div>
  );
}

function Ebene({ breite, ton, label, sub, children }: {
  breite: string; ton: number; label: string; sub: string; children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
      <div className="wow-card" style={{
        width: breite, minWidth: 260, padding: 14, textAlign: "center",
        background: `color-mix(in srgb, ${AKZENT} ${Math.round(ton * 100)}%, rgba(10,12,20,0.7))`,
        borderColor: `color-mix(in srgb, ${AKZENT} ${Math.round(20 + ton * 60)}%, transparent)`,
      }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 8 }}>{sub}</div>}
        {children}
      </div>
    </div>
  );
}
