import { useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { leseGamification } from "../missionen/MissionService";
import { leseRedOs } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🖼 Jahres-Poster (500er #368): 365-Punkte-Grafik aller Aktivitäten
 * als PNG-Download. Rein abgeleitet (Gewohnheiten, Missionen, Notizen,
 * Finanzen, Gesundheit) — Canvas 2D, kein Fremdpaket.
 * ============================================================ */

/** Aktivität je Tag des Jahres zählen (mehrere Quellen = intensiver). */
function aktivitaetProTag(db: DB, jahr: number): Map<string, number> {
  const zaehle = new Map<string, number>();
  const plus = (datum?: string) => {
    if (datum && datum.startsWith(String(jahr))) zaehle.set(datum, (zaehle.get(datum) || 0) + 1);
  };
  for (const g of db.gewohnheiten || []) (g.checks || []).forEach((c) => plus(c));
  for (const k of leseGamification(db).claims) plus(k.split(":")[0]);
  for (const n of leseRedOs(db).notizen) plus((n.geaendert || "").slice(0, 10));
  for (const e of db.finanzen.eintraege) plus(e.date);
  for (const w of db.gesundheit.wasser) plus(w.date);
  for (const s of db.gesundheit.schlaf) plus(s.date);
  return zaehle;
}

export function JahresPoster() {
  const [db] = useDB();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("");
  const jahr = new Date().getFullYear();

  function zeichneUndLade() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const daten = aktivitaetProTag(db, jahr);
    const max = Math.max(1, ...daten.values());
    const zelle = 22, rand = 60;
    canvas.width = rand * 2 + 53 * zelle;
    canvas.height = rand * 2 + 7 * zelle + 60;

    ctx.fillStyle = "#0b0e14";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#e6e8ee";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.fillText(`BABAT RED · ${jahr}`, rand, 42);
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillStyle = "#8a93a5";
    ctx.fillText(`${daten.size} aktive Tage — Gewohnheiten, Missionen, Notizen, Finanzen, Gesundheit`, rand, canvas.height - 22);

    // 1. Januar → Spalte/Zeile (Montag oben, Muster GitHub-Heatmap)
    const start = new Date(jahr, 0, 1);
    const startOffset = (start.getDay() + 6) % 7;
    for (let tag = 0; tag < 366; tag++) {
      const d = new Date(jahr, 0, 1 + tag);
      if (d.getFullYear() !== jahr) break;
      const idx = tag + startOffset;
      const spalte = Math.floor(idx / 7);
      const zeile = idx % 7;
      const n = daten.get(iso(d)) || 0;
      const alpha = n === 0 ? 0.08 : 0.25 + 0.75 * Math.min(1, n / max);
      ctx.fillStyle = n === 0 ? `rgba(138,147,165,${alpha})` : `rgba(244,63,94,${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(rand + spalte * zelle + zelle / 2, 70 + zeile * zelle + zelle / 2, zelle * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    canvas.toBlob((blob) => {
      if (!blob) { setStatus("❌ Export fehlgeschlagen."); return; }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `red-jahresposter-${jahr}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setStatus(`✅ Poster ${jahr} heruntergeladen (${daten.size} aktive Tage).`);
    }, "image/png");
  }

  return (
    <div className="wow-card" style={{ padding: 14, marginTop: 20 }} data-e2e="jahres-poster">
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 26 }}>🖼</span>
        <div style={{ flex: 1 }}>
          <strong style={{ fontSize: 15 }}>Jahres-Poster {jahr}</strong>
          <p style={{ color: "var(--wow-muted)", fontSize: 12, margin: "2px 0 0" }}>
            Dein Jahr als 365-Punkte-Grafik (alle Aktivitäten) — als PNG zum Ausdrucken.
          </p>
        </div>
        <button className="wow-btn" onClick={zeichneUndLade}>⬇ PNG erstellen</button>
      </div>
      {status && <div style={{ fontSize: 12, marginTop: 8, color: "#6ee7a8" }}>{status}</div>}
      <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />
    </div>
  );
}
