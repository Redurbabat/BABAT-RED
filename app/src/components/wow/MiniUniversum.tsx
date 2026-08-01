import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../hooks/useDB";
import { baueUniversum } from "../../apps/brain/wissensgraph/UniversumGraph";
import { adaptiveCanvasDprForBrowser } from "../../settings/adaptiveExperience";

/* ============================================================
 * 🌌 Mini-Universum — kleines Dashboard-Widget: dein Daten-Universum
 * als schwarzes Loch mit kreisenden Lichtern (ein Licht pro Hub,
 * Größe nach Anzahl Einträge). Klick öffnet den großen
 * Universum-Graph. Canvas 2D, statisches Bild bei reduced-motion.
 * ============================================================ */
export function MiniUniversum({ onOeffnen }: { onOeffnen: () => void }) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);

  const { hubs, eintraege, verbindungen } = useMemo(() => {
    const { knoten, kanten } = baueUniversum(db);
    const daten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
    const jeHub = new Map<string, number>();
    daten.forEach((k) => jeHub.set(k.hub, (jeHub.get(k.hub) || 0) + 1));
    return {
      hubs: knoten
        .filter((k) => k.typ === "hub")
        .map((k, i) => ({ farbe: k.farbe, anzahl: jeHub.get(k.id) || 0, phase: i * 1.07 })),
      eintraege: daten.length,
      verbindungen: kanten.length,
    };
  }, [db]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = adaptiveCanvasDprForBrowser(2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const zeichne = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      const R = Math.min(w, h) * 0.16;
      // Sterne (deterministisch)
      for (let i = 0; i < 40; i++) {
        const x = ((i * 97 + 31) % 199) / 199 * w;
        const y = ((i * 61 + 13) % 193) / 193 * h;
        ctx.globalAlpha = 0.2 + ((i * 37) % 50) / 100;
        ctx.fillStyle = "#dfe8ff";
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
      // Aura + Scheibe + Photonenring + Kern
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = "lighter";
      const aura = ctx.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 3);
      aura.addColorStop(0, "rgba(246,182,75,0.3)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, R * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.scale(1, 0.36);
      ctx.rotate(reduce ? 0.6 : t * 0.0004);
      const disk = ctx.createLinearGradient(-R * 2, 0, R * 2, 0);
      disk.addColorStop(0, "rgba(255,244,214,0.95)");
      disk.addColorStop(0.5, "rgba(214,120,40,0.25)");
      disk.addColorStop(1, "rgba(255,214,140,0.7)");
      ctx.strokeStyle = disk;
      ctx.lineWidth = R * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.lineWidth = Math.max(1, R * 0.08);
      ctx.strokeStyle = "rgba(255,248,225,0.95)";
      ctx.shadowColor = "#ffe9bf";
      ctx.shadowBlur = R * 0.7;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
      // Hub-Lichter auf Umlaufbahnen (Größe = Anzahl Einträge)
      hubs.forEach((hub, i) => {
        const bahn = R * (1.9 + i * 0.42);
        ctx.globalAlpha = 0.12;
        ctx.strokeStyle = hub.farbe;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, bahn, bahn * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        const wk = hub.phase + (reduce ? 0 : t * 0.00025 * (1 + i * 0.18));
        const x = Math.cos(wk) * bahn;
        const y = Math.sin(wk) * bahn * 0.45;
        const r = 2.2 + Math.min(5, Math.sqrt(hub.anzahl) * 1.1);
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = hub.farbe;
        ctx.shadowColor = hub.farbe;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    let raf = 0;
    if (reduce) {
      zeichne(0);
    } else {
      const loop = (t: number) => { zeichne(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      window.removeEventListener("resize", resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [hubs, reduce]);

  return (
    <button
      onClick={onOeffnen}
      aria-label="Universum-Graph öffnen"
      title="Universum-Graph öffnen"
      style={{
        position: "relative", display: "block", width: "100%", padding: 0,
        border: "1px solid var(--wow-stroke, rgba(255,255,255,0.1))", borderRadius: 18,
        overflow: "hidden", cursor: "pointer", background: "radial-gradient(120% 120% at 50% 0%, #0b0d16, #05060a)",
        textAlign: "left",
      }}
    >
      <canvas ref={ref} style={{ display: "block", width: "100%", height: 190 }} aria-hidden="true" />
      <span style={{ position: "absolute", left: 14, bottom: 10, display: "block" }}>
        <strong style={{ color: "#e6eaf5", fontSize: 14 }}>🌌 Dein Universum</strong>
        <small style={{ display: "block", color: "#9aa3b5", fontSize: 12 }}>
          {eintraege} Einträge · {verbindungen} Verbindungen — antippen zum Eintauchen
        </small>
      </span>
    </button>
  );
}
