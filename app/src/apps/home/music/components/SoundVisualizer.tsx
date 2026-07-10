import { useEffect, useRef, useState } from "react";
import { useVisualizerCanvas, type VisModus } from "./visualizerDraw";

/* ============================================================
 * 🎇 Sound-Visualizer (100er-Liste #56/#57/#64) — 3 Modi: Kugel · Balken · EQ.
 * ⛶ Vollbild (#63) und 🌙 Screensaver (#75, mit Uhr) öffnen dasselbe Overlay;
 * die Zeichen-Logik lebt EINMAL in visualizerDraw.ts. Esc/Klick schließt.
 * ============================================================ */
export function SoundVisualizer({ akzent }: { akzent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modus, setModus] = useState<VisModus>("kugel");
  const [overlay, setOverlay] = useState<"aus" | "vollbild" | "screensaver">("aus");
  useVisualizerCanvas(canvasRef, modus, akzent);

  const chip = (m: VisModus, label: string) => (
    <button className="wow-chip" style={{ fontSize: 10.5, background: modus === m ? "rgba(30,215,96,.18)" : undefined }} onClick={() => setModus(m)}>{label}</button>
  );

  return (
    <div className="wow-card" style={{ padding: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
        <b style={{ fontSize: 12 }}>🎇 Visualizer</b>
        <span style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          {chip("kugel", "🔮 Kugel")}
          {chip("balken", "📊 Balken")}
          {chip("eq", "🎚 EQ")}
          {chip("kassette", "📼 Tape")}
          <button className="wow-chip" style={{ fontSize: 10.5 }} title="Vollbild" data-e2e="vis-vollbild" onClick={() => setOverlay("vollbild")}>⛶</button>
          <button className="wow-chip" style={{ fontSize: 10.5 }} title="Screensaver (mit Uhr)" data-e2e="vis-screensaver" onClick={() => setOverlay("screensaver")}>🌙</button>
        </span>
      </div>
      <canvas ref={canvasRef} width={640} height={180} data-visualizer="1" style={{ width: "100%", height: 150, display: "block", borderRadius: 8 }} />
      {overlay !== "aus" && <VollbildVisualizer modus={modus} akzent={akzent} uhr={overlay === "screensaver"} onClose={() => setOverlay("aus")} />}
    </div>
  );
}

/** #63/#75: bildschirmfüllendes Overlay (Fullscreen-API, mit Fallback auf
 * fixed-Overlay, falls der Browser Vollbild ablehnt). Esc oder Klick schließt. */
function VollbildVisualizer({ modus, akzent, uhr, onClose }: { modus: VisModus; akzent: string; uhr: boolean; onClose: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useVisualizerCanvas(canvasRef, modus, akzent, uhr);

  useEffect(() => {
    const el = wrapRef.current;
    el?.requestFullscreen?.().catch(() => undefined); // Fallback: fixed-Overlay reicht
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const onFs = () => { if (!document.fullscreenElement) onClose(); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [onClose]);

  // Canvas an die echte Fenstergröße koppeln (scharf statt skaliert)
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const passeAn = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    passeAn();
    window.addEventListener("resize", passeAn);
    return () => window.removeEventListener("resize", passeAn);
  }, []);

  return (
    <div ref={wrapRef} data-e2e="vis-overlay" onClick={onClose} role="dialog" aria-label="Visualizer Vollbild"
      style={{ position: "fixed", inset: 0, zIndex: 5000, background: "#04060b", cursor: "none" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", fontSize: 11, color: "rgba(255,255,255,.35)" }}>
        Esc oder Klick zum Schließen
      </div>
    </div>
  );
}
