import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  CHALLENGE_VORLAGEN, alleStatus, starteChallenge, hakeHeuteAb,
  aktiviereTeam, hakeHeuteAbB, challengeStatus,
  beendeChallenge, loescheChallenge, type ChallengeStatus,
} from "./services/ChallengeService";
import { iso } from "../../../utils/date";
import { EmptyState } from "../../../shared/ui";
import {
  challengeStatistik, challengeAnalyse, type ChallengeGesamt,
} from "./services/ChallengeStatistik";

const AKZENT = "#8faab5";
const GOLD = "#e0404d";
const GRUEN = "#3fb950";
const ZIEGEL = "#b5675f";

function StatKachel({ label, wert, farbe }: { label: string; wert: string | number; farbe?: string }) {
  return (
    <div className="wow-card" style={{ padding: "8px 12px", minWidth: 90, flex: "1 1 90px", textAlign: "center" }}>
      <div style={{ fontSize: 19, fontWeight: 800, color: farbe ?? "inherit" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.6 }}>{label}</div>
    </div>
  );
}

function StatsLeiste({ g }: { g: ChallengeGesamt }) {
  return (
    <div role="group" aria-label="Challenge-Statistik" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
      <StatKachel label="Aktiv" wert={g.aktiv} />
      <StatKachel label="Abgeschlossen" wert={g.abgeschlossen} farbe={g.abgeschlossen > 0 ? GOLD : undefined} />
      <StatKachel label="Längste Streak" wert={`🔥 ${g.laengsteStreak}`} farbe={g.laengsteStreak > 0 ? GOLD : undefined} />
      <StatKachel label="Heute offen" wert={g.heuteOffen} farbe={g.heuteOffen > 0 ? ZIEGEL : GRUEN} />
      {g.vorbei > 0 && <StatKachel label="Erfolgsquote" wert={`${g.erfolgsquote} %`} farbe={GRUEN} />}
    </div>
  );
}

function Balken({ pct }: { pct: number }) {
  return (
    <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.09)", overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: AKZENT, borderRadius: 3, transition: "width .3s" }} />
    </div>
  );
}

/* 🤝 500er #364: gemeinsamer Mini-Kalender — letzte 14 Tage, eine Zeile je Spieler. */
function TeamKalender({ c }: { c: ChallengeStatus["c"] }) {
  if (!c.team) return null;
  const tage = Array.from({ length: 14 }, (_, i) => iso(new Date(Date.now() - (13 - i) * 86_400_000)));
  const zeile = (name: string, checks: string[], farbe: string) => (
    <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
      <span style={{ fontSize: 10, opacity: 0.6, width: 72, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
      {tage.map((t) => (
        <span key={t} title={t} style={{ width: 10, height: 10, borderRadius: 3, background: checks.includes(t) ? farbe : "rgba(255,255,255,0.10)" }} />
      ))}
    </div>
  );
  return (
    <div style={{ display: "grid", gap: 3, marginTop: 8 }} data-e2e="team-kalender" aria-label="Gemeinsamer 14-Tage-Kalender">
      {zeile(c.team.nameA, c.checks, "#8faab5")}
      {zeile(c.team.nameB, c.team.checksB, "#e0404d")}
    </div>
  );
}

function Karte({ s, onCheck, onCheckB, onTeam, onEnd, onDelete }: {
  s: ChallengeStatus; onCheck: () => void; onCheckB: () => void; onTeam: () => void; onEnd: () => void; onDelete: () => void;
}) {
  const { c } = s;
  const a = challengeAnalyse(s);
  const heuteS = iso(new Date());
  const bHeute = !!c.team?.checksB.includes(heuteS);
  const bStatus = c.team ? challengeStatus({ ...c, checks: c.team.checksB }) : null;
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
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button className="wow-btn" onClick={onCheck} style={s.heuteAbgehakt ? { opacity: 0.75 } : { borderColor: AKZENT }}>
              {s.heuteAbgehakt ? "✅" : "⬜"} {c.team ? c.team.nameA : s.heuteAbgehakt ? "Heute erledigt" : "Heute abhaken"}
            </button>
            {/* 🤝 #364: zweiter Haken für Spieler B bzw. Team aktivieren */}
            {c.team ? (
              <button className="wow-btn" onClick={onCheckB} style={bHeute ? { opacity: 0.75 } : { borderColor: GOLD }} data-e2e="team-check-b">
                {bHeute ? "✅" : "⬜"} {c.team.nameB}
              </button>
            ) : (
              <button className="wow-chip" onClick={onTeam} title="Team-Modus: zweite Person auf diesem Gerät hakt mit ab" style={{ fontSize: 11 }}>🤝 Team</button>
            )}
          </div>
        )}
      </div>
      <div style={{ margin: "10px 0 6px" }}><Balken pct={s.pct} /></div>
      {bStatus && (
        <div style={{ fontSize: 11, opacity: 0.65, marginBottom: 4 }}>
          🤝 {c.team!.nameB}: {bStatus.erledigt} erledigt · 🔥 {bStatus.streak}
        </div>
      )}
      <TeamKalender c={c} />
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", fontSize: 11, marginBottom: 4 }}>
        <span style={{ color: a.aufKurs ? GRUEN : ZIEGEL, fontWeight: 700 }}>
          {a.aufKurs ? "✓ Auf Kurs" : "○ Nachlegen"} · {a.konsistenz} % Konsistenz
        </span>
        {a.naechsterMeilenstein != null && (
          <span style={{ opacity: 0.55 }}>Nächste Marke: {a.naechsterMeilenstein} %</span>
        )}
        {a.verbleibendeCheckins > 0 && (
          <span style={{ opacity: 0.55 }}>Noch {a.verbleibendeCheckins} bis Ziel</span>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, opacity: 0.55 }}>
        <span>{s.pct} %</span>
        <span>
          {!s.vorbei && <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={onEnd}>Beenden</button>}{" "}
          <button className="wow-btn" aria-label="Challenge löschen" title="Challenge löschen" style={{ fontSize: 10.5, padding: "2px 8px" }} onClick={onDelete}>🗑</button>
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
  const gesamt = useMemo(() => challengeStatistik(db), [db]);

  const starten = (t: string, icon: string, n: number) => {
    update(starteChallenge(t, icon, n));
    showToast(`Challenge gestartet: ${t || n + " Tage"} 🏁`);
    setTitel("");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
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
            <input placeholder="Eigene Challenge …" aria-label="Eigene Challenge" value={titel} onChange={(e) => setTitel(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
            <select value={tage} onChange={(e) => setTage(Number(e.target.value))} aria-label="Dauer">
              {[30, 60, 100].map((n) => <option key={n} value={n}>{n} Tage</option>)}
            </select>
            <button className="wow-btn" onClick={() => titel.trim() ? starten(titel, "🏁", tage) : showToast("Titel fehlt")}>▶ Starten</button>
          </div>
        </div>

        {(aktiv.length > 0 || vorbei.length > 0) && <StatsLeiste g={gesamt} />}

        {aktiv.length === 0 && vorbei.length === 0 && (
          <EmptyState
            icon="🏁"
            titel="Noch keine Challenge"
            text="Eine Challenge gibt dir ein Ziel mit Frist und zählt deine Serie mit. Starte mit einer Vorlage."
            aktion={{ label: "▶ 30 Tage Vokabeln starten", onClick: () => starten("30 Tage Vokabeln", "🏁", 30) }}
          />
        )}

        {aktiv.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 18 }}>
            {aktiv.map((s) => (
              <Karte key={s.c.id} s={s}
                onCheck={() => update(hakeHeuteAb(s.c.id))}
                onCheckB={() => update(hakeHeuteAbB(s.c.id))}
                onTeam={() => {
                  const a = prompt("Name Spieler A?", "Spieler A"); if (a === null) return;
                  const b = prompt("Name Spieler B?", "Spieler B"); if (b === null) return;
                  update(aktiviereTeam(s.c.id, a, b));
                  showToast("🤝 Team-Modus an — zwei Haken pro Tag.");
                }}
                onEnd={() => { update(beendeChallenge(s.c.id)); showToast("Challenge beendet"); }}
                onDelete={() => { if (confirm(`„${s.c.titel}" löschen?`)) { update(loescheChallenge(s.c.id)); showToast("Gelöscht"); } }}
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
                  <button className="wow-btn" aria-label="Challenge löschen" title="Challenge löschen" style={{ fontSize: 10.5, padding: "2px 8px" }}
                    onClick={() => { if (confirm(`„${s.c.titel}" löschen?`)) update(loescheChallenge(s.c.id)); }}>🗑</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
