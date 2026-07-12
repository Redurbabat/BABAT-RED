import { gelerntSet, schwerSet, merkListe, lernAbdeckung } from "../services/LernwerkzeugService";

/* ============================================================
 * 📈 Lern-Abdeckung eines Sprachpakets — gelernt/gemerkt/schwer + Fortschrittsbalken.
 * Reine Anzeige (aggregiert vorhandene localStorage-Zähler), kein neuer Speicher.
 * ============================================================ */
export function AbdeckungPanel({ gesamt, code, akzent }: { gesamt: number; code: string; akzent: string }) {
  const a = lernAbdeckung(gesamt, gelerntSet(code).size, merkListe(code).length, schwerSet(code).size);
  return (
    <div style={{ marginBottom: 14 }} data-e2e="abdeckung">
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Lern-Abdeckung</div>
      <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{ width: `${a.prozent}%`, height: "100%", background: akzent }} />
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 12, opacity: 0.75, marginTop: 6, flexWrap: "wrap" }}>
        <span>✓ {a.gelernt} gelernt ({a.prozent}%)</span>
        <span>★ {a.gemerkt} gemerkt</span>
        <span style={{ color: a.schwer ? "#f87171" : undefined }}>✗ {a.schwer} schwer</span>
        <span style={{ opacity: 0.6 }}>von {a.gesamt}</span>
      </div>
    </div>
  );
}
