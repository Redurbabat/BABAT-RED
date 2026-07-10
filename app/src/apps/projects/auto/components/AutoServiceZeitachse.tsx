import { useDB } from "../../../../hooks/useDB";
import { fmtDate } from "../../../../utils/date";
import { formatCHF } from "../../../../utils/format";

/** 🔧 Service-Historie als Zeitachse (500er #334): alle Werkstatt-Einträge
 * chronologisch mit km-Stand und Kosten — rein lesend aus autoTracking. */
export function AutoServiceZeitachse() {
  const [db] = useDB();
  const services = db.autoTracking.eintraege
    .filter((e) => e.typ === "service")
    .sort((a, b) => b.datum.localeCompare(a.datum));

  if (services.length < 2) return null;

  const kostenGesamt = services.reduce((s, e) => s + (e.kosten || 0), 0);

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }} data-e2e="service-zeitachse">
      <h3 style={{ marginTop: 0 }}>🔧 Service-Historie</h3>
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 10 }}>
        {services.length} Werkstatt-Besuche · zusammen {formatCHF(kostenGesamt)}
      </div>
      <div style={{ borderLeft: "2px solid var(--border-c)", marginLeft: 7, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        {services.map((e, i) => {
          const vorher = services[i + 1];
          const kmDiff = vorher && e.kmStand && vorher.kmStand ? e.kmStand - vorher.kmStand : null;
          return (
            <div key={e.id} style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: -23, top: 3, width: 12, height: 12, borderRadius: 99, background: "#fbbf24", border: "2px solid var(--panel)" }} />
              <div style={{ fontWeight: 650, fontSize: 13.5 }}>
                {fmtDate(e.datum)}{e.notiz ? ` — ${e.notiz}` : ""}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>
                {e.kmStand ? `${e.kmStand.toLocaleString("de-CH")} km` : "km unbekannt"}
                {e.kosten ? ` · ${formatCHF(e.kosten)}` : ""}
                {kmDiff && kmDiff > 0 ? ` · ${kmDiff.toLocaleString("de-CH")} km seit letztem Service` : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
