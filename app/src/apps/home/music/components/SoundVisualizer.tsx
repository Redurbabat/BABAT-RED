import { useEffect, useRef, useState } from "react";
import { useVisualizerCanvas, type VisModus } from "./visualizerDraw";
import { mikrofonAn, mikrofonAus, subscribe } from "../services/SoundEngine";

/* ============================================================
 * 🎇 Sound-Visualizer (100er-Liste #56/#57/#64) — 3 Modi: Kugel · Balken · EQ.
 * ⛶ Vollbild (#63) und 🌙 Screensaver (#75, mit Uhr) öffnen dasselbe Overlay;
 * die Zeichen-Logik lebt EINMAL in visualizerDraw.ts. Esc/Klick schließt.
 * ============================================================ */
export function SoundVisualizer({ akzent, showToast }: { akzent: string; showToast?: (m: string) => void }) {
  const [modus, setModus] = useState<VisModus>("kugel");
  const [overlay, setOverlay] = useState<"aus" | "vollbild" | "screensaver">("aus");
  const [mikro, setMikro] = useState(false);
  const [sparmodus, setSparmodus] = useState(false); // K15 #357
  const [sparTrotzdem, setSparTrotzdem] = useState(false);
  useEffect(() => subscribe((s) => setMikro(s.mikro)), []);
  // Mikrofon beim Verlassen des Moduls sicher freigeben.
  useEffect(() => () => mikrofonAus(), []);
  // K15 #357: Akku < 20 % (nicht am Laden) → Visualizer schonen (Muster Akku-Guard Gesten)
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
    nav.getBattery?.().then((b) => { if (b.level < 0.2 && !b.charging) setSparmodus(true); }).catch(() => undefined);
  }, []);

  const chip = (m: VisModus, label: string, titel?: string) => (
    <button className="wow-chip" title={titel} style={{ fontSize: 10.5, background: modus === m ? "rgba(30,215,96,.18)" : undefined }} onClick={() => setModus(m)}>{label}</button>
  );

  const mikroToggle = async () => {
    if (mikro) { mikrofonAus(); return; }
    const ok = await mikrofonAn();
    showToast?.(ok ? "🎙 Mikrofon-Ambient an — bleibt lokal, nichts wird aufgenommen" : "Mikrofon nicht verfügbar / abgelehnt");
  };

  return (
    <div className="wow-card" style={{ padding: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
        <b style={{ fontSize: 12 }}>🎇 Visualizer</b>
        <span style={{ marginLeft: "auto", display: "flex", gap: 5, flexWrap: "wrap" }}>
          {chip("kugel", "🔮", "Kugel")}
          {chip("balken", "📊", "Balken")}
          {chip("eq", "🎚", "Equalizer")}
          {chip("kassette", "📼", "Kassette")}
          {chip("vinyl", "💿", "Vinyl")}
          {chip("welle", "〰", "Wellenform")}
          {chip("partikel", "✨", "Bass-Partikel")}
          {chip("linien3d", "🌊", "3D-Linien (tanzen zum Rhythmus)")}
          {chip("landschaft", "🏔", "3D-Frequenz-Landschaft")}
          {chip("tunnel", "🕳", "3D-Wellenform-Tunnel")}
          {chip("sterne", "🌟", "Sternenfeld (pulsiert)")}
          <button className="wow-chip" data-e2e="vis-mikro" onClick={mikroToggle}
            title="Mikrofon-Ambient: Visualizer reagiert auf den Raum — nur lokal, keine Aufnahme"
            style={{ fontSize: 10.5, background: mikro ? "rgba(239,68,68,.22)" : undefined }}>🎙{mikro ? " an" : ""}</button>
          <button className="wow-chip" style={{ fontSize: 10.5 }} aria-label="Vollbild" title="Vollbild" data-e2e="vis-vollbild" onClick={() => setOverlay("vollbild")}>⛶</button>
          <button className="wow-chip" style={{ fontSize: 10.5 }} aria-label="Screensaver" title="Screensaver (mit Uhr)" data-e2e="vis-screensaver" onClick={() => setOverlay("screensaver")}>🌙</button>
        </span>
      </div>
      {sparmodus && !sparTrotzdem ? (
        <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 11.5, opacity: 0.7 }} data-e2e="vis-sparmodus">
          🔋 Akku unter 20 % — Visualizer pausiert (spart Strom).{" "}
          <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => setSparTrotzdem(true)}>Trotzdem zeigen</button>
        </div>
      ) : (
        <PanelCanvas modus={modus} akzent={akzent} />
      )}
      {mikro && <div style={{ fontSize: 10, opacity: 0.55, marginTop: 4 }}>🎙 Mikrofon-Ambient aktiv — der Stream geht nur in den lokalen Analyser, wird nie aufgenommen oder gesendet.</div>}
      {overlay !== "aus" && <VollbildVisualizer modus={modus} akzent={akzent} uhr={overlay === "screensaver"} onClose={() => setOverlay("aus")} />}
    </div>
  );
}

/** Panel-Canvas als eigene Komponente: der Zeichen-Hook startet beim Mount —
 * so funktioniert auch „Trotzdem zeigen" nach dem Akku-Sparmodus (#357). */
function PanelCanvas({ modus, akzent }: { modus: VisModus; akzent: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useVisualizerCanvas(ref, modus, akzent);
  return <canvas ref={ref} width={640} height={180} data-visualizer="1" aria-hidden="true" style={{ width: "100%", height: 150, display: "block", borderRadius: 8 }} />;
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
      <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", fontSize: 11, color: "rgba(255,255,255,.35)" }}>
        Esc oder Klick zum Schließen
      </div>
    </div>
  );
}
