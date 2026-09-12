import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { findeWissensluecken, fuelleGhost } from "./services/MissingKnowledgeService";

/* ============================================================
 * 🧭 RED Missing Knowledge — „Was solltest du wissen?" Wissenslücken aus
 * deinen eigenen Notizen: Ghost-Links, dünne Themen, offene Fragen,
 * wichtige-aber-verstaubte Notizen, isolierte Inseln.
 * ============================================================ */

const AKZENT = "#e0404d";

export function RedMissingKnowledge({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const l = useMemo(() => findeWissensluecken(db), [db]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧭 Wissenslücken</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Nicht „was weißt du?", sondern <b>was solltest du wissen?</b> — Lücken, die deine eigenen Notizen verraten.
          </div>
        </div>

        {l.gesamt === 0 ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.75 }}>
            Keine offenen Lücken gefunden — dein Second Brain ist erstaunlich rund. ✨
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
            {/* Ghost-Links */}
            {l.ghosts.length > 0 && (
              <Panel titel="👻 Fehlende Notizen" hint="verwiesen, aber nie geschrieben">
                {l.ghosts.map((g) => (
                  <div key={g.ziel} style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "space-between", padding: "4px 0" }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>[[{g.ziel}]]</div>
                      <div style={{ fontSize: 10.5, opacity: 0.55 }}>{g.referenzen}× erwähnt · {g.vonTiteln.slice(0, 2).join(", ")}</div>
                    </div>
                    <button className="wow-btn" style={{ fontSize: 11.5, flexShrink: 0 }}
                      onClick={() => { update(fuelleGhost(g.ziel)); showToast(`✍️ Notiz „${g.ziel}" angelegt.`); onNavigate("wissen"); }}>
                      + anlegen
                    </button>
                  </div>
                ))}
              </Panel>
            )}

            {/* Offene Fragen */}
            {l.offeneFragen.length > 0 && (
              <Panel titel="❓ Offene Fragen" hint="in deinen Notizen, noch unbeantwortet">
                {l.offeneFragen.slice(0, 12).map((f, i) => (
                  <button key={i} className="wow-chip" style={{ textAlign: "left", fontSize: 12, width: "100%", marginBottom: 5 }}
                    onClick={() => { showToast(`aus „${f.notizTitel}"`); onNavigate("wissen"); }}>
                    {f.frage} <span style={{ opacity: 0.5 }}>— {f.notizTitel}</span>
                  </button>
                ))}
              </Panel>
            )}

            {/* Wichtig aber verstaubt */}
            {l.verstaubt.length > 0 && (
              <Panel titel="🕰 Wichtig, aber verstaubt" hint="hoher Rang, lange nicht angefasst — auffrischen?">
                {l.verstaubt.map((s) => (
                  <button key={s.notizId} className="wow-chip" style={{ textAlign: "left", fontSize: 12.5, width: "100%", marginBottom: 5, display: "flex", justifyContent: "space-between", gap: 8 }}
                    onClick={() => { showToast(`„${s.titel}"`); onNavigate("wissen"); }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.titel}</span>
                    <span style={{ opacity: 0.6, flexShrink: 0 }}>Rang {s.score} · {s.tage} T.</span>
                  </button>
                ))}
              </Panel>
            )}

            {/* Dünne Themen */}
            {l.duenneThemen.length > 0 && (
              <Panel titel="🌱 Dünne Themen" hint="nur einmal berührt — vertiefen?">
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {l.duenneThemen.map((t) => <span key={t.tag} className="wow-chip" style={{ fontSize: 12 }}>#{t.tag}</span>)}
                </div>
              </Panel>
            )}

            {/* Isolierte Inseln */}
            {l.inseln.length > 0 && (
              <Panel titel="🏝 Isolierte Notizen" hint="keine Verbindung — verlinken">
                {l.inseln.map((n) => (
                  <button key={n.id} className="wow-chip" style={{ textAlign: "left", fontSize: 12, width: "100%", marginBottom: 5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    onClick={() => { showToast(`„${n.titel}"`); onNavigate("verbindungen"); }}>
                    {n.titel}
                  </button>
                ))}
                <button className="wow-chip" style={{ fontSize: 11.5, marginTop: 4 }} onClick={() => onNavigate("verbindungen")}>
                  🔗 Verbindungen vorschlagen →
                </button>
              </Panel>
            )}
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          Alles lokal aus deinen Notizen abgeleitet — nichts verlässt das Gerät.
        </div>
      </div>
    </div>
  );
}

function Panel({ titel, hint, children }: { titel: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ fontWeight: 700 }}>{titel}</div>
      <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 10 }}>{hint}</div>
      {children}
    </div>
  );
}
