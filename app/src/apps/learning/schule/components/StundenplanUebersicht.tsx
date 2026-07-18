import { useDB } from "../../../../hooks/useDB";
import {
  tagIndexHeute, naechsteStunde, wochenstundenProFach, belegteStundenGesamt,
  freieStunden, WOCHENTAGE,
} from "../services/StundenplanHelfer";

/* ============================================================
 * 🕐 Stundenplan-Übersicht — kompakte Ableitung über den Stundenplan
 * (nächste Lektion heute, Wochenstunden je Fach). Nutzt StundenplanHelfer.
 * Gold-Graphit-Palette. Additiv über dem Wochenraster.
 * ============================================================ */
export function StundenplanUebersicht() {
  const [db] = useDB();
  const plan = db.stundenplan;
  if (plan.length === 0) return null;

  const heuteTag = tagIndexHeute();
  const jetztStunde = Math.max(1, new Date().getHours() - 7);
  const naechste = heuteTag !== null ? naechsteStunde(plan, heuteTag, jetztStunde) : null;
  const wochenstunden = wochenstundenProFach(plan);
  const gesamt = belegteStundenGesamt(plan);
  const freiHeute = heuteTag !== null ? freieStunden(plan, heuteTag) : [];

  return (
    <div style={{ border: "1px solid var(--border-c)", borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Als Nächstes {heuteTag !== null ? `(${WOCHENTAGE[heuteTag]})` : ""}</div>
          {heuteTag === null ? (
            <div style={{ fontSize: 14, color: "var(--muted-c)" }}>Wochenende — keine Lektionen.</div>
          ) : naechste ? (
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              <span style={{ color: "#c9a76a" }}>{naechste.stunde}. Stunde</span> · {naechste.name}
              {naechste.raum && <span style={{ color: "var(--muted-c)", fontWeight: 400 }}> · {naechste.raum}</span>}
            </div>
          ) : (
            <div style={{ fontSize: 14, color: "var(--muted-c)" }}>Heute keine Lektion mehr.</div>
          )}
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#8fa5ae" }}>{gesamt}</div>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Lektionen/Woche</div>
        </div>
      </div>

      {freiHeute.length > 0 && (
        <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
          Freistunden heute: {freiHeute.map((s) => `${s}.`).join(" · ")}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {wochenstunden.slice(0, 8).map((f) => (
          <span key={f.name} style={{ fontSize: 12, padding: "3px 9px", borderRadius: 999, background: "rgba(201,167,106,0.10)", border: "1px solid var(--border-c)" }}>
            {f.name} <strong>×{f.anzahl}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
