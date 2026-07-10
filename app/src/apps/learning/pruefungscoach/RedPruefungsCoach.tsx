import { useDB } from "../../../hooks/useDB";
import { fmtDate } from "../../../utils/date";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../components/wow/TiltCard";
import { GlowRing } from "../../../components/wow/WowBits";
import { coachPruefungen } from "./PruefungsCoachService";
import type { TabId } from "../../../app/redOsSpaces";

const FARBE = { rot: "#fb7185", gelb: "#f59f00", gruen: "#37b24d" } as const;

/* 🧑‍🏫 RED Prüfungs-Coach — Countdown + adaptiver Lernplan je Prüfung. */
export function RedPruefungsCoach({ onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db] = useDB();
  const pruefungen = coachPruefungen(db);
  const naechste = pruefungen[0];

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

      <h3 className="wow-section-title" style={{ marginTop: 24 }}>🗓 Anstehende Prüfungen · {pruefungen.length}</h3>
      {!pruefungen.length && <p style={{ color: "var(--wow-muted)" }}>Keine Prüfungen eingetragen. Leg sie im Schule-Bereich an.</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {pruefungen.map((p) => (
          <TiltCard key={p.id} intensity={5} glow={false} style={{ ["--wow-card-accent" as string]: FARBE[p.dringlichkeit] }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 26 }}>{p.dringlichkeit === "rot" ? "🔥" : "📘"}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 15 }}>{p.fachName}: {p.titel}</strong>
                <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>
                  {fmtDate(p.date)} · {p.kartenGesamt} Karte(n) im Fach{p.gew ? ` · Gewicht ${p.gew}` : ""}
                  {/* 500er #166: letzte Quiz-Quote ehrlich dazu */}
                  {p.letzteQuote && (
                    <span data-e2e="letzte-quote" style={{ color: p.letzteQuote.richtig / p.letzteQuote.gesamt >= 0.7 ? "#37b24d" : "#f59f00" }}>
                      {" "}· letztes Quiz {p.letzteQuote.richtig}/{p.letzteQuote.gesamt} ({fmtDate(p.letzteQuote.datum)})
                    </span>
                  )}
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
          </TiltCard>
        ))}
      </div>
    </div>
  );
}
