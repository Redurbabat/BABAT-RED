import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  CHALLENGE_VORLAGEN, alleStatus, starteChallenge, hakeHeuteAb,
  beendeChallenge, loescheChallenge, type ChallengeStatus,
} from "./services/ChallengeService";

const AKZENT = "#7dd3fc";

function Balken({ pct }: { pct: number }) {
  return (
    <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.09)", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: AKZENT, borderRadius: 3, transition: "width .3s" }} />
    </div>
  );
}

function Karte({ s, onCheck, onEnd, onDelete }: {
  s: ChallengeStatus; onCheck: () => void; onEnd: () => void; onDelete: () => void;
}) {
  const { c } = s;
  return (
    <div className="wow-card" style={{ padding: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <div>
          <b style={{ fontSize: 15 }}>{c.icon} {c.titel}</b>
          <div style={{ fontSize: 11.5, opacity: 0.65 }}>
            Tag {Math.min(s.tagNr, c.tage)}/{c.tage} · {s.erledigt} erledigt · 🔥 Streak {s.streak}
          </div>
        </div>
        {!s.vorbei && (
          <button className="wow-btn" onClick={onCheck} aria-pressed={s.heuteAbgehakt}
            style={s.heuteAbgehakt ? { opacity: 0.75 } : { borderColor: AKZENT }}>
            {s.heuteAbgehakt ? "✅ Heute erledigt" : "⬜ Heute abhaken"}
          </button>
        )}
      </div>
      <div style={{ margin: "10px 0 6px" }}><Balken pct={s.pct} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, opacity: 0.55 }}>
        <span>{s.pct} %</span>
        <span>
          {!s.vorbei && <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={onEnd}>Beenden</button>}{" "}
          <button className="wow-btn" aria-label="Challenge löschen" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={onDelete}>🗑</button>
        </span>
      </div>
    </div>
  );
}

export function RedChallenges({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [titel, setTitel] = useState("");
  const [tage, setTage] = useState(30);
  const { aktiv, vorbei } = useMemo(() => alleStatus(db), [db]);

  const starten = (t: string, icon: string, n: number) => {
    update(starteChallenge(t, icon, n));
    showToast(`Challenge gestartet: ${t || n + " Tage"} 🏁`);
    setTitel("");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 860, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🏁 RED Challenges</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>30/60/100-Tage-Challenges — jeden Tag abhaken, Streak halten. Ganz ohne KI.</div>
        </div>

        <div className="wow-card" style={{ padding: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {CHALLENGE_VORLAGEN.map((v) => (
              <button key={v.titel} className="wow-chip" onClick={() => starten(v.titel, v.icon, v.tage)}>
                {v.icon} {v.titel}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input placeholder="Eigene Challenge …" value={titel} onChange={(e) => setTitel(e.target.value)}
              aria-label="Titel der eigenen Challenge" style={{ flex: 1, minWidth: 160 }} />
            <select value={tage} onChange={(e) => setTage(Number(e.target.value))} aria-label="Dauer in Tagen">
              {[30, 60, 100].map((n) => <option key={n} value={n}>{n} Tage</option>)}
            </select>
            <button className="wow-btn" onClick={() => titel.trim() ? starten(titel, "🏁", tage) : showToast("Titel fehlt")}>▶ Starten</button>
          </div>
        </div>

        {aktiv.length === 0 && vorbei.length === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Challenge. Starte mit einer Vorlage — z. B. „30 Tage Vokabeln".
          </div>
        )}

        {aktiv.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
            {aktiv.map((s) => (
              <Karte key={s.c.id} s={s}
                onCheck={() => update(hakeHeuteAb(s.c.id))}
                onEnd={() => { update(beendeChallenge(s.c.id)); showToast("Challenge beendet"); }}
                onDelete={() => { if (window.confirm(`„${s.c.titel}" löschen?`)) { update(loescheChallenge(s.c.id)); showToast("Gelöscht"); } }}
              />
            ))}
          </div>
        )}

        {vorbei.length > 0 && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 8 }}>🏆 Abgeschlossen ({vorbei.length})</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {vorbei.map((s) => (
                <div key={s.c.id} className="wow-card" style={{ padding: 10, fontSize: 12.5, opacity: 0.75, display: "flex", justifyContent: "space-between" }}>
                  <span>{s.c.icon} {s.c.titel} — {s.erledigt}/{s.c.tage} Tage ({s.pct} %)</span>
                  <button className="wow-btn" aria-label="Challenge löschen" style={{ fontSize: 10.5, padding: "2px 8px" }}
                    onClick={() => { if (window.confirm(`„${s.c.titel}" löschen?`)) update(loescheChallenge(s.c.id)); }}>🗑</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
