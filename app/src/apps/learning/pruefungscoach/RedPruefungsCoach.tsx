import { useDB } from "../../../hooks/useDB";
import { fmtDate } from "../../../utils/date";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing } from "../../../components/wow/WowBits";
import { coachPruefungen } from "./PruefungsCoachService";
import { coachTagesLast, coachProTagBalken, coachBereitschaft, coachAmpelLegende } from "./CoachInsights";
import type { TabId } from "../../../app/redOsSpaces";

const FARBE = { rot: "#e0404d", gelb: "#f59f00", gruen: "#37b24d" } as const;
const SPUR = "rgba(143,165,174,0.16)"; // Stahl-Track für Balken

/* 🧑‍🏫 RED Prüfungs-Coach — Countdown + adaptiver Lernplan je Prüfung. */
export function RedPruefungsCoach({ onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const pruefungen = coachPruefungen(db);
  const naechste = pruefungen[0];
  const last = coachTagesLast(pruefungen);
  const balken = coachProTagBalken(pruefungen);
  const legende = coachAmpelLegende();

  return (
    <div className="wow-view">
      <AuroraBackground accent={naechste ? FARBE[naechste.dringlichkeit] : "#37b24d"} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: naechste ? FARBE[naechste.dringlichkeit] : "#37b24d" }}>🧑‍🏫 PRÜFUNGS-COACH</p>
          <h1>{naechste ? `${naechste.fachName}: ${naechste.titel}` : "Keine Prüfung geplant"}</h1>
          <p>
            {naechste
              ? `${naechste.inTagen === 0 ? "Heute!" : naechste.inTagen === 1 ? "Morgen!" : `Noch ${naechste.inTagen} Tage`} bis zu deiner nächsten Prüfung. RED plant dir die Vorbereitung.`
              : "Trag deine Prüfungen im Schule-Bereich ein — dann macht RED dir einen Countdown und einen Lernplan Richtung Note 6."}
          </p>
          <button className="wow-btn primary" style={{ marginTop: 14 }} onClick={() => onNavigate(naechste ? "lernen" : "schule")}>
            {naechste ? "📇 Jetzt lernen" : "Prüfung eintragen"}
          </button>
          {naechste && (
            <div
              style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 9, padding: "7px 13px", borderRadius: 999, background: "rgba(224,64,77,0.12)", border: "1px solid rgba(224,64,77,0.28)" }}
              aria-label={`Tägliche Lernlast über alle Prüfungen: ${last.proTag} Karten pro Tag. ${last.hinweis}`}
            >
              <span style={{ fontSize: 15 }} aria-hidden="true">⚖️</span>
              <span style={{ fontSize: 12.5, lineHeight: 1.35 }}>
                <strong style={{ color: "var(--red-ink-marke)" }}>{last.proTag} Karten/Tag</strong>
                <span style={{ color: "var(--wow-muted)" }}> · {last.hinweis}</span>
              </span>
            </div>
          )}
        </div>
        {naechste && (
          <div className="wow-scene">
            <TiltCard className="wow-stat" style={{ width: 176, minHeight: 176 }} intensity={16}>
              <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
                <GlowRing
                  value={Math.max(0, 30 - naechste.inTagen)} max={30}
                  color={FARBE[naechste.dringlichkeit]} size={144}
                  label={`${naechste.inTagen}`} sub={naechste.inTagen === 1 ? "Tag" : "Tage"} />
              </div>
            </TiltCard>
          </div>
        )}
      </section>

      {balken.length > 0 && (
        <>
          <h3 className="wow-section-title" style={{ marginTop: 24 }}>📊 Tägliche Lernlast je Fach</h3>
          <p style={{ color: "var(--wow-muted)", fontSize: 12.5, margin: "-4px 0 10px" }}>
            So viele Karten pro Tag verlangt jede Prüfung bei gleichmäßiger Verteilung bis zum Termin.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {balken.map((b) => (
              <div key={b.id}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 4, gap: 10 }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.fachName}: {b.titel}</span>
                  <span style={{ fontWeight: 700, color: FARBE[b.dringlichkeit], whiteSpace: "nowrap" }}>{b.proTag}/Tag</span>
                </div>
                <div
                  role="img"
                  aria-label={`${b.fachName}, ${b.titel}: ${b.proTag} Karten pro Tag`}
                  style={{ height: 8, borderRadius: 6, background: SPUR, overflow: "hidden" }}
                >
                  <div style={{ width: `${Math.max(4, Math.round(b.anteil * 100))}%`, height: "100%", background: FARBE[b.dringlichkeit], borderRadius: 6 }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="wow-section-title" style={{ marginTop: 24 }}>🗓 Anstehende Prüfungen · {pruefungen.length}</h2>
      {!pruefungen.length && <p style={{ color: "var(--wow-muted)" }}>Keine Prüfungen eingetragen. Leg sie im Schule-Bereich an.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {pruefungen.map((p) => {
          const bereit = coachBereitschaft(p);
          return (
          <TiltCard key={p.id} intensity={5} glow={false} style={{ ["--wow-card-accent" as string]: FARBE[p.dringlichkeit] }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>{p.dringlichkeit === "rot" ? "🔥" : "📘"}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 15 }}>{p.fachName}: {p.titel}</strong>
                <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>
                  {fmtDate(p.date)} · {p.kartenGesamt} Karte(n) im Fach{p.gew ? ` · Gewicht ${p.gew}` : ""}
                </p>
              </div>
              <span style={{ fontWeight: 800, color: FARBE[p.dringlichkeit], whiteSpace: "nowrap" }}>
                {p.inTagen === 0 ? "heute" : p.inTagen === 1 ? "morgen" : `${p.inTagen} T.`}
              </span>
            </div>
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
              {p.plan.map((z, i) => (
                <div key={i} className="atlas-ceo-zeile" style={{ padding: "8px 11px", borderRadius: 10 }}>
                  <p style={{ margin: 0, fontSize: 13.5 }}>{z}</p>
                </div>
              ))}
            </div>
            {bereit.gesamt > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4, color: "var(--wow-muted)", gap: 10 }}>
                  <span>Vorbereitung: {bereit.label}</span>
                  <span style={{ whiteSpace: "nowrap" }}>{bereit.gelernt}/{bereit.gesamt} vorausgeplant{bereit.offen ? ` · ${bereit.offen} fällig` : ""}</span>
                </div>
                <div
                  role="img"
                  aria-label={`Vorbereitung ${bereit.prozent} Prozent: ${bereit.gelernt} von ${bereit.gesamt} Karten vorausgeplant, ${bereit.offen} fällig`}
                  style={{ height: 7, borderRadius: 6, background: SPUR, overflow: "hidden" }}
                >
                  <div style={{ width: `${bereit.prozent}%`, height: "100%", background: bereit.prozent >= 100 ? "#3fb950" : "#e0404d", borderRadius: 6 }} />
                </div>
              </div>
            )}
          </TiltCard>
          );
        })}
      </div>

      {pruefungen.length > 0 && (
        <div style={{ marginTop: 22 }} aria-label="Legende der Dringlichkeitsampel">
          <h3 className="wow-section-title">🚦 Ampel-Legende</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 2 }}>
            {legende.map((s) => (
              <div key={s.key} style={{ display: "flex", alignItems: "flex-start", gap: 9, flex: "1 1 210px", minWidth: 190, padding: "9px 12px", borderRadius: 11, background: "rgba(143,165,174,0.08)" }}>
                <span style={{ width: 11, height: 11, borderRadius: 3, background: FARBE[s.key], marginTop: 4, flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <strong style={{ fontSize: 12.5 }}>{s.titel} <span style={{ color: "var(--wow-muted)", fontWeight: 400 }}>· {s.bereich}</span></strong>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--wow-muted)" }}>{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
