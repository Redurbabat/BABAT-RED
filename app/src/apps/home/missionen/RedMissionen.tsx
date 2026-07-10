import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { iso } from "../../../utils/date";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing } from "../../../components/wow/WowBits";
import {
  badges, entdeckungHeute, evolutionStufe, istEingesammelt, leseGamification, levelFuer,
  sammleEin, seasonInfo, tagesMissionen,
} from "./MissionService";
import { XpHerkunft, QuartalsSeason, BelohnungsRegal } from "./MissionenExtras";

/* 🏆 RED Missionen — tägliche Missionen aus echten Daten, XP & Level,
 * plus Entdeckung des Tages. Alles lokal & deterministisch. */
/* 3-aus-6-Tagesauswahl (500er #361): Geräte-Merker, welche 3 Missionen heute
 * im Fokus stehen — reine Priorisierung, einsammeln kann man weiter alle. */
const WAHL_KEY = "redOs.missionWahl";
function leseWahl(heute: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(WAHL_KEY) || "{}");
    return raw.datum === heute && Array.isArray(raw.ids) ? raw.ids : [];
  } catch { return []; }
}

export function RedMissionen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const heute = iso(new Date());
  const [wahl, setWahl] = useState<string[]>(() => leseWahl(iso(new Date())));
  const missionenRoh = tagesMissionen(db);
  // Gewählte zuerst (stabile Reihenfolge innerhalb der Gruppen)
  const missionen = [...missionenRoh].sort((a, b) => Number(wahl.includes(b.id)) - Number(wahl.includes(a.id)));

  function toggleWahl(id: string) {
    const neu = wahl.includes(id) ? wahl.filter((x) => x !== id) : wahl.length < 3 ? [...wahl, id] : wahl;
    if (!wahl.includes(id) && wahl.length >= 3) { showToast("Maximal 3 Fokus-Missionen — erst eine abwählen."); return; }
    setWahl(neu);
    try { localStorage.setItem(WAHL_KEY, JSON.stringify({ datum: heute, ids: neu })); } catch { /* Anzeige */ }
  }
  const g = leseGamification(db);
  const lvl = levelFuer(g.xp);
  const evo = evolutionStufe(lvl.level);
  const season = seasonInfo(db);
  const abzeichen = badges(db);
  const offen = missionen.filter((m) => m.erfuellt && !istEingesammelt(db, heute, m.id)).length;

  const einsammeln = (id: string) => {
    const m = missionen.find((x) => x.id === id);
    if (!m) return;
    update(sammleEin(m));
    showToast(`🏆 +${m.xp} XP — „${m.titel}" eingesammelt!`);
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#f59f00" />

      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#f59f00" }}>🏆 RED MISSIONEN</p>
          <h1>{evo.ico} {evo.titel} · Level {lvl.level}</h1>
          <p>
            RED macht dir aus deinen echten Daten tägliche Missionen. Erfüll sie, sammle XP und wachse.
            {offen > 0 && <> <strong style={{ color: "#f59f00" }}> {offen} bereit zum Einsammeln!</strong></>}
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <span className="wow-chip" style={{ borderColor: "#fb7185" }}>🔥 {g.streak}-Tage-Streak</span>
            <span className="wow-chip" style={{ borderColor: "#a78bfa" }}>📅 {season.name}: {season.xp} XP</span>
            <span className="wow-chip" style={{ borderColor: "#37b24d" }}>🎖 {abzeichen.filter((b) => b.erreicht).length}/{abzeichen.length} Abzeichen</span>
          </div>
        </div>
        <div className="wow-scene">
          <TiltCard className="wow-stat" style={{ width: 176, minHeight: 176 }} intensity={16}>
            <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
              <GlowRing value={lvl.imLevel} max={lvl.proLevel} color="#f59f00" size={144}
                label={`${g.xp}`} sub={`XP · Level ${lvl.level}`} />
            </div>
          </TiltCard>
        </div>
      </section>

      {/* Entdeckung des Tages */}
      <TiltCard intensity={5} glow={false} style={{ marginTop: 20 }}
        onClick={undefined}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 26 }}>🧭</span>
          <div>
            <p className="wow-hero-eyebrow" style={{ color: "#a78bfa", margin: 0 }}>ENTDECKUNG DES TAGES</p>
            <strong style={{ fontSize: 15 }}>{entdeckungHeute()}</strong>
          </div>
        </div>
      </TiltCard>

      {/* Missionen — mit 3-aus-6-Fokusauswahl (500er #361) */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>
        🎯 Heutige Missionen · {missionen.length}
        <span style={{ fontSize: 12, fontWeight: 400, color: "var(--wow-muted)", marginLeft: 8 }}>
          ⭐ wähle bis zu 3 als Tagesfokus ({wahl.length}/3)
        </span>
      </h3>
      <div className="wow-grid cols-2 wow-scene">
        {missionen.map((m) => {
          const eingesammelt = istEingesammelt(db, heute, m.id);
          const pct = Math.round((m.fortschritt / m.ziel) * 100);
          return (
            <TiltCard key={m.id} intensity={6} glow={false}
              style={{ ["--wow-card-accent" as string]: m.erfuellt ? "#37b24d" : "#f59f00" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 26 }}>{m.ico}</span>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 15 }}>{m.titel}</strong>
                  <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{m.detail}</p>
                </div>
                <button
                  onClick={() => toggleWahl(m.id)}
                  aria-pressed={wahl.includes(m.id)}
                  title={wahl.includes(m.id) ? "Aus dem Tagesfokus nehmen" : "Als Tagesfokus wählen (max. 3)"}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, opacity: wahl.includes(m.id) ? 1 : 0.3 }}
                  data-e2e="mission-stern"
                >⭐</button>
                <span style={{ fontWeight: 800, color: "#f59f00", whiteSpace: "nowrap" }}>+{m.xp} XP</span>
              </div>
              <div style={{ height: 8, borderRadius: 5, background: "rgba(255,255,255,0.08)", marginTop: 12, overflow: "hidden" }}>
                <div style={{ width: `${Math.min(100, pct)}%`, height: "100%", background: m.erfuellt ? "#37b24d" : "linear-gradient(90deg,#f59f00,#fbbf24)" }} />
              </div>
              <div style={{ marginTop: 10 }}>
                {eingesammelt ? (
                  <span className="wow-chip active" style={{ background: "rgba(55,178,77,0.2)", color: "#6ee7a8" }}>✓ Eingesammelt</span>
                ) : m.erfuellt ? (
                  <button className="wow-btn primary" onClick={() => einsammeln(m.id)}>🏆 Einsammeln (+{m.xp} XP)</button>
                ) : (
                  <span className="wow-chip">{pct}% · in Arbeit</span>
                )}
              </div>
            </TiltCard>
          );
        })}
        {!missionen.length && <p style={{ color: "var(--wow-muted)" }}>Noch keine Missionen — leg ein paar Gewohnheiten, Karten oder Ziele an.</p>}
      </div>

      <QuartalsSeason showToast={showToast} />
      <BelohnungsRegal showToast={showToast} />
      <XpHerkunft />

      {/* Abzeichen */}
      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🎖 Abzeichen · {abzeichen.filter((b) => b.erreicht).length}/{abzeichen.length}</h3>
      <div className="wow-grid cols-3 wow-scene">
        {abzeichen.map((b) => (
          <TiltCard key={b.id} intensity={5} glow={false}
            style={{ ["--wow-card-accent" as string]: b.erreicht ? "#f59f00" : "#3a4150", opacity: b.erreicht ? 1 : 0.5 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 30, filter: b.erreicht ? "none" : "grayscale(1)" }}>{b.erreicht ? b.ico : "🔒"}</span>
              <div>
                <strong style={{ fontSize: 15 }}>{b.titel}</strong>
                <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>{b.detail}</p>
              </div>
            </div>
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
