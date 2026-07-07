import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { wochenFilm } from "./WochenfilmService";

/* 📊 RED Wochenrückblick-Film — spielt die Woche als animierte Slides ab. */
export function RedWochenfilm() {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const { slides } = wochenFilm(db);
  const [i, setI] = useState(0);
  const [spielt, setSpielt] = useState(false);
  const aktuell = slides[i];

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
      </div>
      <p style={{ textAlign: "center", color: "var(--wow-muted)", fontSize: 12, marginTop: 8 }}>
        Slide {i + 1}/{slides.length} · alles aus deinen echten Daten der letzten 7 Tage
      </p>
    </div>
  );
}
