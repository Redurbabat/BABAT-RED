import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { wochenFilm } from "./WochenfilmService";

/* 📊 RED Wochenrückblick-Film — spielt die Woche als animierte Slides ab. */
export function RedWochenfilm() {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const { zeitraum, slides } = wochenFilm(db);
  const [i, setI] = useState(0);
  const [spielt, setSpielt] = useState(false);
  const aktuell = slides[i];

  // #493 Titelbild-Generator: zeichnet ein Wochen-Poster (Gold-Graphit) und lädt es als PNG.
  const posterSpeichern = () => {
    const W = 1080, H = 1350;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    if (!g) return;
    // Graphit-Hintergrund mit warmem Glow
    g.fillStyle = "#0b0c0e"; g.fillRect(0, 0, W, H);
    const glow = g.createRadialGradient(W / 2, 330, 40, W / 2, 330, 720);
    glow.addColorStop(0, "rgba(201,167,106,0.16)"); glow.addColorStop(1, "rgba(11,12,14,0)");
    g.fillStyle = glow; g.fillRect(0, 0, W, H);
    g.textAlign = "center";
    // Kopf
    g.fillStyle = "#8fa5ae"; g.font = "700 30px system-ui, sans-serif";
    g.fillText("RED · WOCHENRÜCKBLICK", W / 2, 150);
    g.fillStyle = "#f4f1ea"; g.font = "900 92px system-ui, sans-serif";
    g.fillText("Deine Woche", W / 2, 260);
    g.fillStyle = "#c9a76a"; g.font = "600 34px system-ui, sans-serif";
    g.fillText(zeitraum, W / 2, 320);
    // Stat-Kacheln (die inhaltlichen Slides ohne Intro/Outro)
    const stats = slides.filter((s) => s.wert && s.eyebrow !== "RED WOCHENRÜCKBLICK");
    const startY = 430, rowH = 150;
    stats.slice(0, 5).forEach((s, idx) => {
      const y = startY + idx * rowH;
      g.fillStyle = "rgba(255,255,255,0.04)";
      const rx = 90, rw = W - 180, rh = 124;
      g.beginPath();
      const r = 22;
      g.moveTo(rx + r, y); g.arcTo(rx + rw, y, rx + rw, y + rh, r);
      g.arcTo(rx + rw, y + rh, rx, y + rh, r); g.arcTo(rx, y + rh, rx, y, r);
      g.arcTo(rx, y, rx + rw, y, r); g.closePath(); g.fill();
      g.textAlign = "left";
      g.font = "50px system-ui, sans-serif"; g.fillText(s.ico, rx + 34, y + 78);
      g.fillStyle = "#9aa3ab"; g.font = "600 24px system-ui, sans-serif";
      g.fillText(s.eyebrow, rx + 108, y + 52);
      g.fillStyle = "#f4f1ea"; g.font = "500 30px system-ui, sans-serif";
      g.fillText(s.titel, rx + 108, y + 92);
      g.textAlign = "right";
      g.fillStyle = s.farbe; g.font = "800 46px system-ui, sans-serif";
      g.fillText(s.wert, rx + rw - 30, y + 78);
      g.textAlign = "center";
    });
    // Fuß
    g.fillStyle = "#7c848b"; g.font = "400 26px system-ui, sans-serif";
    g.fillText("erstellt mit BABAT RED · lokal aus echten Daten", W / 2, H - 70);
    c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `RED-Woche-${zeitraum.replace(/[^0-9]/g, "").slice(0, 8) || "poster"}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }, "image/png");
  };

  // Auto-Vorlauf beim Abspielen
  useEffect(() => {
    if (!spielt) return;
    const t = setTimeout(() => {
      setI((cur) => {
        if (cur >= slides.length - 1) { setSpielt(false); return cur; }
        return cur + 1;
      });
    }, 3600);
    return () => clearTimeout(t);
  }, [spielt, i, slides.length]);

  const starte = () => { setI(0); setSpielt(true); };

  return (
    <div className="wow-view">
      <AuroraBackground accent={aktuell.farbe} />

      {/* Kino-Bühne */}
      <div className="uni-scene" style={{ minHeight: "72vh", display: "grid", placeItems: "center", borderRadius: 24, overflow: "hidden", position: "relative" }}>
        <div className="uni-stars" aria-hidden="true" />
        <div className="uni-vignette" aria-hidden="true" />

        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            style={{ textAlign: "center", zIndex: 2, padding: 24, maxWidth: 640 }}
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 1.05, y: -20 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div style={{ fontSize: 68, marginBottom: 8 }}
              animate={reduce ? undefined : { scale: [1, 1.12, 1] }} transition={{ duration: 2.2, repeat: Infinity }}>
              {aktuell.ico}
            </motion.div>
            <p className="wow-hero-eyebrow" style={{ color: aktuell.farbe, letterSpacing: "0.2em" }}>{aktuell.eyebrow}</p>
            {aktuell.wert && (
              <div style={{ fontSize: "clamp(40px, 9vw, 84px)", fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.03em", margin: "6px 0",
                background: `linear-gradient(120deg,#fff,${aktuell.farbe})`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                {aktuell.wert}
              </div>
            )}
            <h1 style={{ fontSize: "clamp(20px,3vw,28px)", fontWeight: 800, margin: aktuell.wert ? "0 0 6px" : "10px 0 6px" }}>{aktuell.titel}</h1>
            <p style={{ color: "var(--wow-muted)", fontSize: 15 }}>{aktuell.detail}</p>
          </motion.div>
        </AnimatePresence>

        {/* Fortschritts-Punkte */}
        <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, display: "flex", gap: 8, justifyContent: "center", zIndex: 3 }}>
          {slides.map((_s, idx) => (
            <button key={idx} aria-label={`Slide ${idx + 1}`} onClick={() => { setSpielt(false); setI(idx); }}
              style={{ width: idx === i ? 26 : 9, height: 9, borderRadius: 5, border: "none", cursor: "pointer",
                background: idx === i ? aktuell.farbe : "rgba(255,255,255,0.25)", transition: "all 0.3s ease" }} />
          ))}
        </div>
      </div>

      {/* Steuerung */}
      <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="wow-btn" onClick={() => { setSpielt(false); setI((c) => Math.max(0, c - 1)); }} disabled={i === 0}>‹ Zurück</button>
        {i >= slides.length - 1
          ? <button className="wow-btn primary" onClick={starte}>↺ Nochmal abspielen</button>
          : <button className="wow-btn primary" onClick={() => setSpielt((s) => !s)}>{spielt ? "⏸ Pause" : "▶ Abspielen"}</button>}
        <button className="wow-btn" onClick={() => { setSpielt(false); setI((c) => Math.min(slides.length - 1, c + 1)); }} disabled={i >= slides.length - 1}>Weiter ›</button>
        <button className="wow-btn" onClick={posterSpeichern} title="Wochen-Poster als Bild speichern">📸 Titelbild</button>
      </div>
      <p style={{ textAlign: "center", color: "var(--wow-muted)", fontSize: 12, marginTop: 8 }}>
        Slide {i + 1}/{slides.length} · alles aus deinen echten Daten der letzten 7 Tage
      </p>
    </div>
  );
}
