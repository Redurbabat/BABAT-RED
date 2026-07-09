import { useMemo } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { baueLexisStatistik } from "./services/LexisStatistikService";
import { exportiereEigeneCsv, importiereCsv } from "./services/LexisCsvService";
import { PortabelLeiste } from "../../../components/standard/ModulStandard";
import { leseLernConfig, setzeLernConfig } from "../lexis/services/LexisService";
import { addErinnerung } from "../../projects/erinnerungen/services/ErinnerungenService";
import { leseChallenges, starteChallenge } from "../challenges/services/ChallengeService";

const AKZENT = "#f0a675";

function Zahl({ label, wert, farbe }: { label: string; wert: string | number; farbe?: string }) {
  return (
    <div className="wow-card" style={{ padding: "10px 14px", textAlign: "center", minWidth: 90, flex: 1 }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: farbe ?? "inherit" }}>{wert}</div>
      <div style={{ fontSize: 10.5, opacity: 0.6 }}>{label}</div>
    </div>
  );
}

export function RedLexisStatistik({ onNavigate, showToast }: { onNavigate: (t: TabId) => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const s = useMemo(() => baueLexisStatistik(db), [db]);
  const maxTag = Math.max(1, ...s.verlauf.map((v) => v.anzahl));

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📊 Lexis-Statistik</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Dein Lernfortschritt ({s.sprache}) — rein lokal berechnet, ohne KI.</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <PortabelLeiste showToast={showToast}
              onExport={() => { const n = exportiereEigeneCsv(db); showToast(`${n} eigene Wörter als CSV exportiert`); }}
              onImport={(text) => { const { mutator, anzahl } = importiereCsv(text); update(mutator); return `${anzahl} Zeilen importiert (Duplikate übersprungen)`; }} />
            {/* LX-040: tägliche Lern-Erinnerung über das bestehende Erinnerungs-System */}
            <button className="wow-btn" data-e2e="lern-erinnerung" onClick={() => {
              if ((db.erinnerungen ?? []).some((e) => !e.erledigt && e.text.includes("Lexis"))) { showToast("⏰ Lexis-Erinnerung existiert schon"); return; }
              update(addErinnerung("🗣 Lexis: heutige Wörter lernen", new Date().toISOString().slice(0, 10), "18:00", "taeglich"));
              showToast("⏰ Tägliche Erinnerung um 18:00 angelegt");
            }}>⏰ Erinnerung</button>
            {/* LX-044: 1-Klick-Challenge — Systeme greifen ineinander */}
            <button className="wow-btn" data-e2e="lexis-challenge" onClick={() => {
              if (leseChallenges(db).some((c) => !c.beendet && c.titel.includes("Lexis"))) { showToast("🏁 Lexis-Challenge läuft schon"); onNavigate("challenges"); return; }
              update(starteChallenge("30 Tage Lexis", "🗣", 30));
              showToast("🏁 „30 Tage Lexis“ gestartet — täglich lernen + abhaken!");
            }}>🏁 30-Tage-Challenge</button>
            <button className="wow-btn" onClick={() => onNavigate("lexis")}>🗣 Zu RED Lexis</button>
          </div>
        </div>

        {/* LX-041: Wochenziel — geübte Wörter diese Woche vs. selbst gesetztes Ziel */}
        <div className="wow-card" style={{ padding: 12, marginBottom: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }} data-e2e="wochenziel">
          <b style={{ fontSize: 12.5 }}>🎯 Wochenziel</b>
          <input type="number" min={0} max={999} value={leseLernConfig(db).proWoche ?? 0} aria-label="Wochenziel"
            onChange={(e) => update(setzeLernConfig({ proWoche: Math.max(0, Number(e.target.value) || 0) }))}
            style={{ width: 70, padding: "4px 8px", borderRadius: 8, fontSize: 13 }} />
          <span style={{ fontSize: 12, opacity: 0.7 }}>Wörter/Woche</span>
          {(leseLernConfig(db).proWoche ?? 0) > 0 && (
            <div style={{ flex: 1, minWidth: 160, display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (s.woche / (leseLernConfig(db).proWoche || 1)) * 100)}%`, background: s.woche >= (leseLernConfig(db).proWoche ?? 0) ? "#34d399" : AKZENT }} />
              </div>
              <span style={{ fontSize: 12, opacity: 0.7 }}>{s.woche}/{leseLernConfig(db).proWoche}{s.woche >= (leseLernConfig(db).proWoche ?? 0) ? " ✅" : ""}</span>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <Zahl label="Wörter" wert={s.gesamt} />
          <Zahl label="Gefestigt" wert={s.gefestigt} farbe="#34d399" />
          <Zahl label="In Arbeit" wert={s.inArbeit} farbe="#fbbf24" />
          <Zahl label="Neu" wert={s.neu} />
          <Zahl label="Fällig heute" wert={s.faelligHeute} farbe={s.faelligHeute ? AKZENT : undefined} />
          <Zahl label="🔥 Streak" wert={s.streak} />
          <Zahl label="XP" wert={s.xp} />
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.75, marginBottom: 8 }}>
            <b>Aktivität — letzte 28 Tage</b>
            <span>Heute {s.heute} · Woche {s.woche} · Monat {s.monat}{s.rekordTag && s.rekordTag.anzahl > 0 ? ` · Rekord ${s.rekordTag.anzahl} (${s.rekordTag.datum.slice(5)})` : ""}</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 64 }}>
            {s.verlauf.map((v) => (
              <div key={v.datum} title={`${v.datum}: ${v.anzahl}`}
                style={{ flex: 1, minWidth: 4, height: `${Math.max(4, (v.anzahl / maxTag) * 100)}%`,
                  background: v.anzahl ? AKZENT : "rgba(255,255,255,0.08)", borderRadius: 2 }} />
            ))}
          </div>
        </div>

        {s.themen.length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
            <b style={{ fontSize: 12.5 }}>Themen</b>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {s.themen.map((t) => (
                <div key={t.thema} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  <span style={{ width: 120, opacity: 0.75, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.thema}</span>
                  <div style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(t.gefestigt / Math.max(1, t.anzahl)) * 100}%`, background: "#34d399" }} />
                  </div>
                  <span style={{ opacity: 0.55, width: 70, textAlign: "right" }}>{t.gefestigt}/{t.anzahl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {s.schwierige.length > 0 && (
          <div className="wow-card" style={{ padding: 14 }}>
            <b style={{ fontSize: 12.5 }}>🧗 Schwierige Wörter (zuletzt falsch)</b>
            <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {s.schwierige.map((w) => (
                <span key={w.id} className="wow-chip" title={w.uebers}>{w.wort} — {w.uebers}</span>
              ))}
            </div>
          </div>
        )}

        {s.gesamt === 0 && (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.72 }}>
            Noch keine Wörter in dieser Sprache — starte in RED Lexis, dann wächst hier deine Statistik.
          </div>
        )}
      </div>
    </div>
  );
}
