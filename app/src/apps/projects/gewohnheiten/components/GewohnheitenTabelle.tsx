import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { Gewohnheit } from "../../../../database/schema";
import { calcStreak, bestStreak, rate30 } from "../services/GewohnheitenService";
import { ladeCsvHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📋 Gewohnheiten-Tabelle (Notion-artige Datenbank-Ansicht):
 * je Gewohnheit aktuelle Streak, beste Streak, 30-Tage-Quote — sortierbar,
 * mit CSV-Export. Rein abgeleitet aus den vorhandenen Service-Helfern.
 * ============================================================ */

type SortFeld = "name" | "streak" | "best" | "rate";
interface Zeile { g: Gewohnheit; streak: number; best: number; rate: number }

export function GewohnheitenTabelle({ gwh, heute }: { gwh: Gewohnheit[]; heute: string }) {
  const [sortFeld, setSortFeld] = useState<SortFeld>("streak");
  const [asc, setAsc] = useState(false);

  const zeilen = useMemo<Zeile[]>(() => {
    const r = gwh.map((g) => ({ g, streak: calcStreak(g), best: bestStreak(g), rate: rate30(g) }));
    const dir = asc ? 1 : -1;
    return r.sort((a, b) => {
      let v = 0;
      if (sortFeld === "name") v = a.g.name.localeCompare(b.g.name);
      else v = (a[sortFeld] as number) - (b[sortFeld] as number);
      return v * dir;
    });
  }, [gwh, sortFeld, asc]);

  const sortieren = (f: SortFeld) => { if (f === sortFeld) setAsc((a) => !a); else { setSortFeld(f); setAsc(f === "name"); } };
  const pfeil = (f: SortFeld) => (f === sortFeld ? (asc ? " ▲" : " ▼") : "");

  const heuteOffen = (g: Gewohnheit) => !(g.checks || []).includes(heute);
  const rateFarbe = (r: number) => (r >= 80 ? "#3fb950" : r >= 50 ? "#c9a76a" : "#b5675f");

  const exportCsv = () => ladeCsvHerunter(
    "red-gewohnheiten.csv",
    ["Gewohnheit", "Aktuelle Streak", "Beste Streak", "30-Tage-Quote (%)", "Heute"],
    zeilen.map((z) => [z.g.name, String(z.streak), String(z.best), String(z.rate), heuteOffen(z.g) ? "offen" : "erledigt"]),
  );

  const z: CSSProperties = { padding: "7px 10px", fontSize: 13 };
  const k: CSSProperties = { ...z, cursor: "pointer", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", fontWeight: 700, userSelect: "none" };

  if (!gwh.length) return <p style={{ opacity: 0.7 }}>Noch keine Gewohnheiten angelegt.</p>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ fontSize: 13, color: "var(--muted-c)" }} role="status">{zeilen.length} Gewohnheiten</span>
        <button className="wow-chip" onClick={exportCsv} title="Als CSV exportieren" style={{ marginLeft: "auto" }}>⬇ CSV</button>
      </div>
      <div className="wow-card" style={{ padding: 0, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 460 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border-c)" }}>
              <th scope="col" style={k} onClick={() => sortieren("name")}>Gewohnheit{pfeil("name")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("streak")}>🔥 Streak{pfeil("streak")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("best")}>🏅 Beste{pfeil("best")}</th>
              <th scope="col" style={{ ...k, textAlign: "right" }} onClick={() => sortieren("rate")}>30 Tage{pfeil("rate")}</th>
            </tr>
          </thead>
          <tbody>
            {zeilen.map(({ g, streak, best, rate }) => (
              <tr key={g.id} style={{ borderBottom: "1px solid var(--border-c)" }}>
                <td style={{ ...z, fontWeight: 550 }}>
                  {g.ico ? `${g.ico} ` : ""}{g.name}
                  {heuteOffen(g) && <span style={{ marginLeft: 6, fontSize: 10.5, opacity: 0.6 }}>· heute offen</span>}
                </td>
                <td style={{ ...z, textAlign: "right", fontWeight: 700 }}>{streak}</td>
                <td style={{ ...z, textAlign: "right", opacity: 0.8 }}>{best}</td>
                <td style={{ ...z, textAlign: "right", fontWeight: 700, color: rateFarbe(rate) }}>{rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
