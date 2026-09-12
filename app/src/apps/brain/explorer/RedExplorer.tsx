import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueUniversum, type UniKnoten } from "../wissensgraph/UniversumGraph";

/* ============================================================
 * 🧭 RED Explorer — geführter Drilldown durch dein Wissen (RED-Max-Idee).
 * Wähle irgendetwas → sieh direkte Verbindungen (1 Hop) → die weitere Welt
 * (2 Hops) → springe hin. Baut auf dem bestehenden Nexus/Universum-Graph auf
 * (baueUniversum), rein lesend.
 * ============================================================ */

const AKZENT = "#e0404d";
const AUSGEBLENDET = new Set(["zentrum", "hub", "ghost", "tag"]);

export function RedExplorer({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [q, setQ] = useState("");
  const [pickId, setPickId] = useState<string | null>(null);

  const graph = useMemo(() => baueUniversum(db), [db]);
  const byId = useMemo(() => new Map(graph.knoten.map((k) => [k.id, k])), [graph]);

  // Nachbarschaft (ungerichtet)
  const nachbarn = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const kn of graph.kanten) {
      (m.get(kn.von) ?? m.set(kn.von, new Set()).get(kn.von)!).add(kn.zu);
      (m.get(kn.zu) ?? m.set(kn.zu, new Set()).get(kn.zu)!).add(kn.von);
    }
    return m;
  }, [graph]);

  const treffer = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [];
    return graph.knoten.filter((k) => !AUSGEBLENDET.has(k.typ) && k.titel.toLowerCase().includes(n)).slice(0, 12);
  }, [q, graph]);

  const pick = pickId ? byId.get(pickId) ?? null : null;
  const hop1 = useMemo(() => {
    if (!pick) return [];
    return [...(nachbarn.get(pick.id) ?? [])].map((id) => byId.get(id)).filter((k): k is UniKnoten => !!k && !AUSGEBLENDET.has(k.typ));
  }, [pick, nachbarn, byId]);
  const hop2 = useMemo(() => {
    if (!pick) return [];
    const h1 = new Set(hop1.map((k) => k.id));
    const out = new Map<string, UniKnoten>();
    for (const a of hop1) for (const id of nachbarn.get(a.id) ?? []) {
      if (id !== pick.id && !h1.has(id)) { const k = byId.get(id); if (k && !AUSGEBLENDET.has(k.typ)) out.set(id, k); }
    }
    return [...out.values()].slice(0, 18);
  }, [pick, hop1, nachbarn, byId]);

  const Knopf = (k: UniKnoten) => (
    <button key={k.id} onClick={() => { setPickId(k.id); }} title={k.typ}
      style={{ fontSize: 12.5, borderColor: k.farbe, display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: k.farbe, display: "inline-block" }} />
      {k.titel}
    </button>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 10 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧭 RED Explorer</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wähle etwas und steig tiefer — Verbindungen, weitere Welt, dann hinspringen. {graph.knoten.length} Knoten · {graph.kanten.length} Verbindungen.
          </div>
        </div>

        <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus
          placeholder="Suche einen Startpunkt (Notiz, Wort, Ziel, Fach, Kontakt …)"
          aria-label="Explorer-Suche" style={{ width: "100%", fontSize: 15, padding: "11px 14px", marginBottom: 10 }} />

        {q && !pick && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {treffer.length ? treffer.map(Knopf) : <span role="status" style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer.</span>}
            </div>
          </div>
        )}

        {pick && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="wow-card" style={{ padding: 18 }}>
              <div style={{ fontSize: 11, opacity: 0.55 }}>{pick.typ} · {hop1.length} direkte Verbindungen</div>
              <h2 style={{ margin: "4px 0 10px", color: pick.farbe }}>{pick.titel}</h2>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={() => onNavigate(pick.tab)} style={{ fontWeight: 600 }}>Öffnen →</button>
                <button onClick={() => { setPickId(null); }} style={{ fontSize: 12.5 }}>← andere Auswahl</button>
              </div>
            </div>

            <div className="wow-card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>🔗 Direkte Verbindungen ({hop1.length})</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {hop1.length ? hop1.map(Knopf) : <span style={{ opacity: 0.6, fontSize: 13 }}>Noch keine Verbindungen — verknüpfe im Brain mit [[…]].</span>}
              </div>
            </div>

            {hop2.length > 0 && (
              <div className="wow-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>🌌 Weitere Welt ({hop2.length})</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{hop2.map(Knopf)}</div>
              </div>
            )}
          </div>
        )}

        {!q && !pick && (
          <div className="wow-card" style={{ padding: 24, textAlign: "center", opacity: 0.75 }}>
            Tippe oben etwas ein — RED Explorer zeigt dir, womit es verbunden ist, und lässt dich von dort weiterziehen.
          </div>
        )}
      </div>
    </div>
  );
}
