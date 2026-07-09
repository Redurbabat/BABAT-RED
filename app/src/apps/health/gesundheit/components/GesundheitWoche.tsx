import { useMemo } from "react";
import type { DB } from "../../../../database/schema";
import { schlafStunden } from "../services/GesundheitService";

/* ============================================================
 * 📈 Wochenanalyse (PDF-Review Gesundheit) — 14-Tage-Verlauf für
 * Wasser & Schlaf + Gewichts-Trend. REIN lesend aus db.gesundheit
 * (Tracking existiert dort längst — hier nur die fehlende
 * Visualisierung, Muster Lexis-Statistik-Balken).
 * ============================================================ */

const iso = (d: Date) => d.toISOString().slice(0, 10);

function Balken({ werte, farbe, einheit, ziel }: { werte: { tag: string; wert: number }[]; farbe: string; einheit: string; ziel?: number }) {
  const max = Math.max(1, ziel ?? 0, ...werte.map((w) => w.wert));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 46 }}>
      {werte.map((w) => (
        <div key={w.tag} title={`${w.tag}: ${w.wert.toFixed(1)} ${einheit}`}
          style={{ flex: 1, minWidth: 6, height: `${Math.max(4, (w.wert / max) * 100)}%`, background: w.wert ? farbe : "rgba(255,255,255,0.08)", borderRadius: 2 }} />
      ))}
    </div>
  );
}

export function GesundheitWoche({ db }: { db: DB }) {
  const daten = useMemo(() => {
    const g = db.gesundheit;
    const tage: string[] = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); tage.push(iso(d)); }
    const wasser = tage.map((tag) => ({
      tag,
      wert: g.wasser.filter((w) => w.date === tag).reduce((a, w) => a + (w.ml ?? 0), 0) / 1000,
    }));
    const schlaf = tage.map((tag) => {
      const s = g.schlaf.find((x) => x.date === tag);
      return { tag, wert: s ? schlafStunden(s) : 0 };
    });
    const gewichte = [...g.gewicht].sort((a, b) => a.date.localeCompare(b.date));
    const erstes = gewichte[Math.max(0, gewichte.length - 8)];
    const letztes = gewichte[gewichte.length - 1];
    const trend = erstes?.kg && letztes?.kg ? letztes.kg - erstes.kg : null;
    return { wasser, schlaf, letztes, trend };
  }, [db]);

  const wasserSchnitt = daten.wasser.reduce((a, w) => a + w.wert, 0) / 14;
  const schlafTage = daten.schlaf.filter((s) => s.wert > 0);
  const schlafSchnitt = schlafTage.length ? schlafTage.reduce((a, s) => a + s.wert, 0) / schlafTage.length : 0;

  return (
    <div className="panel" style={{ marginTop: 14, padding: 14 }}>
      <b style={{ fontSize: 13 }}>📈 Letzte 14 Tage</b>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, marginTop: 10 }}>
        <div>
          <div style={{ fontSize: 11.5, opacity: 0.65, marginBottom: 4 }}>💧 Wasser — Ø {wasserSchnitt.toFixed(1)} L/Tag</div>
          <Balken werte={daten.wasser} farbe="#38bdf8" einheit="L" ziel={2} />
        </div>
        <div>
          <div style={{ fontSize: 11.5, opacity: 0.65, marginBottom: 4 }}>😴 Schlaf — Ø {schlafSchnitt.toFixed(1)} h {schlafSchnitt > 0 && schlafSchnitt < 7 ? "⚠️" : ""}</div>
          <Balken werte={daten.schlaf} farbe="#a78bfa" einheit="h" ziel={8} />
        </div>
        {daten.letztes?.kg && (
          <div style={{ fontSize: 12.5, alignSelf: "center" }}>
            ⚖️ {daten.letztes.kg} kg
            {daten.trend !== null && (
              <span style={{ opacity: 0.7 }}> · {daten.trend > 0 ? "▲" : daten.trend < 0 ? "▼" : "→"} {Math.abs(daten.trend).toFixed(1)} kg (letzte Messungen)</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
