import { useMemo } from "react";
import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { lernAktivitaetProTag } from "../services/LernAktivitaetService";

/* 🔥 Lern-Heatmap (Phase 4): 12 Wochen Tages-Aktivität (Karten + Quiz +
 * LEXIS) als GitHub-Stil-Raster — Learning-Akzent #FFB84D (A3), mobile-first
 * (12 Spalten × 7 Zeilen passen bei 390 px). Rein lesend. */

const AKZENT = "#FFB84D";
const WOCHEN = 12;

function farbe(n: number): string {
  if (n <= 0) return "rgba(148, 163, 184, 0.10)";
  const alpha = n >= 10 ? 1 : n >= 6 ? 0.75 : n >= 3 ? 0.5 : 0.28;
  return `${AKZENT}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
}

export function LernHeatmap({ db, onLeer }: { db: DB; onLeer?: () => void }) {
  const zellen = useMemo(() => {
    const aktivitaet = lernAktivitaetProTag(db);
    // Bis zum Ende der aktuellen Woche (So), zurück über 12 volle Wochen.
    const heute = new Date();
    const ende = new Date(heute);
    ende.setDate(ende.getDate() + ((7 - ende.getDay()) % 7)); // nächster Sonntag (heute, falls So)
    const tage: { iso: string; n: number; zukunft: boolean }[] = [];
    for (let i = WOCHEN * 7 - 1; i >= 0; i--) {
      const d = new Date(ende);
      d.setDate(d.getDate() - i);
      const tag = iso(d);
      tage.push({ iso: tag, n: aktivitaet[tag] ?? 0, zukunft: tag > iso(heute) });
    }
    return tage;
  }, [db]);

  const summe = zellen.reduce((s, z) => s + z.n, 0);

  return (
    <div className="wow-card wow-scene" style={{ padding: 16, marginTop: 20 }} data-e2e="lern-heatmap">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
        <strong>🔥 Lern-Aktivität</strong>
        <span style={{ fontSize: 11.5, opacity: 0.6 }}>{summe} Antworten in {WOCHEN} Wochen · Karten + Quiz + LEXIS</span>
      </div>
      {/* REGEL 36.3: bei 0 Antworten EINE klare Aktion (wenn der Kontext eine anbietet) */}
      {summe === 0 && onLeer && (
        <button className="wow-chip" data-e2e="heatmap-cta" style={{ marginTop: 8 }} onClick={onLeer}>▶ Erste Karte wiederholen →</button>
      )}
      <div role="img" aria-label={`Lern-Aktivität: ${summe} Antworten in ${WOCHEN} Wochen`} style={{
        display: "grid", gridTemplateRows: "repeat(7, 1fr)", gridAutoFlow: "column",
        gap: 3, marginTop: 12, maxWidth: 420,
      }}>
        {zellen.map((z) => (
          <div key={z.iso} title={`${z.iso}: ${z.n} gelernt`} style={{
            aspectRatio: "1", borderRadius: 3, minWidth: 10,
            background: z.zukunft ? "transparent" : farbe(z.n),
          }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 10, fontSize: 10.5, opacity: 0.55 }}>
        wenig
        {[0, 1, 3, 6, 10].map((n) => (
          <span key={n} style={{ width: 10, height: 10, borderRadius: 3, background: farbe(n), display: "inline-block" }} />
        ))}
        viel
      </div>
    </div>
  );
}
