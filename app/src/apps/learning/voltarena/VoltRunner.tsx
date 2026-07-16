import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { fragenPool, type ElPruefungFrage } from "../elektriker/services/ElektrikerService";
import { elektroXp, merkeBestwert } from "../schaltsim/services/SchaltSimService";
import { holeTagesBonus, merkeArenaLauf } from "./services/ArenaVerlauf";

/* ============================================================
 * ⚡ VOLT RUNNER — Endless-Runner auf der Stromtrasse (Canvas,
 * Pseudo-3D mit Fluchtpunkt-Perspektive; Muster RedArena/RedRealm:
 * Spielzustand in Refs, dt-basierte Bewegung, kein three.js).
 * Hindernisse ausweichen; an QUIZ-TOREN zählt die Spur: nimm die
 * Spur mit der richtigen Antwort. XP → db.elektriker.xp.
 * ============================================================ */

interface Hindernis { lane: number; z: number }
interface Tor { z: number; frage: ElPruefungFrage; antworten: string[]; richtigLane: number; gewertet: boolean }

interface RunnerState {
  lane: number;
  laneX: number;        // geglättete Anzeige-Position
  z: number;            // Streckenfortschritt (für Streifen-Animation)
  tempo: number;
  score: number;
  leben: number;
  invuln: number;
  hindernisse: Hindernis[];
  tore: Tor[];
  spawnCd: number;
  torCd: number;
  blitz: number;        // Treffer-Feedback (Sekunden)
  gruen: number;        // Richtig-Feedback
  richtigAnz: number;   // 📜 Arena-Verlauf: richtige Quiz-Tore
  falschAnz: number;    // 📜 Arena-Verlauf: falsche Quiz-Tore
}

const W = 480, H = 420, HORIZONT = 130;

function neuerLauf(): RunnerState {
  return {
    lane: 1, laneX: 1, z: 0, tempo: 0.55, score: 0, leben: 3, invuln: 0,
    hindernisse: [], tore: [], spawnCd: 1.4, torCd: 5, blitz: 0, gruen: 0, richtigAnz: 0, falschAnz: 0,
  };
}

/** Spur-Mittelpunkt in Bildkoordinaten bei Tiefe t (0 = Horizont, 1 = vorn). */
function spurX(lane: number, t: number): number {
  const spreizVorn = W / 3.2, spreizHinten = W / 14;
  const spreiz = spreizHinten + (spreizVorn - spreizHinten) * t;
  return W / 2 + (lane - 1) * spreiz;
}

export function VoltRunner({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [, update] = useDB();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gRef = useRef<RunnerState>(neuerLauf());
  const [phase, setPhase] = useState<"bereit" | "laeuft" | "aus">("bereit");
  const phaseRef = useRef(phase);
  const [hud, setHud] = useState({ score: 0, leben: 3 });
  const [frage, setFrage] = useState<Tor | null>(null);
  const poolRef = useRef<ElPruefungFrage[]>([]);

  const starte = () => {
    poolRef.current = [...fragenPool()].sort(() => Math.random() - 0.5);
    gRef.current = neuerLauf();
    setFrage(null);
    setHud({ score: 0, leben: 3 });
    setPhase("laeuft");
  };

  useEffect(() => { phaseRef.current = phase; }, [phase]);

  // Eingabe: Tasten + Touch (linke/rechte Hälfte)
  useEffect(() => {
    const links = () => { const g = gRef.current; g.lane = Math.max(0, g.lane - 1); };
    const rechts = () => { const g = gRef.current; g.lane = Math.min(2, g.lane + 1); };
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current !== "laeuft") return;
      if (e.key === "ArrowLeft" || e.key === "a") { links(); e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "d") { rechts(); e.preventDefault(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Spiel-Loop
  useEffect(() => {
    if (phase !== "laeuft") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let letzter = performance.now();

    const schritt = () => {
      const jetzt = performance.now();
      const dt = Math.min(0.05, (jetzt - letzter) / 1000);
      letzter = jetzt;
      const g = gRef.current;

      // Bewegung
      g.tempo = Math.min(1.4, g.tempo + dt * 0.008);
      g.z += g.tempo * dt * 4;
      g.laneX += (g.lane - g.laneX) * Math.min(1, dt * 12);
      g.invuln = Math.max(0, g.invuln - dt);
      g.blitz = Math.max(0, g.blitz - dt);
      g.gruen = Math.max(0, g.gruen - dt);
      g.score += dt * 10 * g.tempo;

      // Spawns
      g.spawnCd -= dt;
      g.torCd -= dt;
      const naechstesTor = g.tore.find((t) => !t.gewertet);
      if (g.spawnCd <= 0 && (!naechstesTor || naechstesTor.z < 0.55)) {
        g.hindernisse.push({ lane: Math.floor(Math.random() * 3), z: 1 });
        g.spawnCd = Math.max(0.55, 1.5 - g.tempo * 0.55);
      }
      if (g.torCd <= 0 && !naechstesTor) {
        const f = poolRef.current.pop();
        if (f) {
          const falsch = f.antworten.filter((_, i) => i !== f.richtig).sort(() => Math.random() - 0.5).slice(0, 2);
          const richtigLane = Math.floor(Math.random() * 3);
          const antworten = [0, 1, 2].map((l) => (l === richtigLane ? f.antworten[f.richtig] : falsch[l < richtigLane ? l : l - 1] || "—"));
          const tor: Tor = { z: 1, frage: f, antworten, richtigLane, gewertet: false };
          g.tore.push(tor);
          setFrage(tor);
          // Tor braucht freie Bahn: Hindernisse kurz davor entfernen
          g.hindernisse = g.hindernisse.filter((h) => h.z < 0.7);
        }
        g.torCd = 9;
      }

      // Objekte heranholen
      const v = g.tempo * dt * 0.55;
      g.hindernisse.forEach((h) => { h.z -= v; });
      g.tore.forEach((t) => { t.z -= v; });

      // Kollisionen / Wertung
      for (const h of g.hindernisse) {
        if (h.z <= 0.06 && h.z > 0 && h.lane === g.lane && g.invuln <= 0) {
          g.leben -= 1; g.invuln = 1.2; g.blitz = 0.5;
        }
      }
      for (const t of g.tore) {
        if (!t.gewertet && t.z <= 0.06) {
          t.gewertet = true;
          setFrage(null);
          if (g.lane === t.richtigLane) { g.score += 150; g.gruen = 0.6; g.richtigAnz += 1; }
          else { g.leben -= 1; g.blitz = 0.5; g.falschAnz += 1; }
        }
      }
      g.hindernisse = g.hindernisse.filter((h) => h.z > -0.05);
      g.tore = g.tore.filter((t) => t.z > -0.05);

      setHud({ score: Math.floor(g.score), leben: g.leben });

      // ===== Zeichnen =====
      ctx.clearRect(0, 0, W, H);
      // Himmel + Boden
      ctx.fillStyle = "#0b1020"; ctx.fillRect(0, 0, W, HORIZONT);
      ctx.fillStyle = "#101827"; ctx.fillRect(0, HORIZONT, W, H - HORIZONT);
      // Strommasten am Horizont
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const mx = ((i * 137 + Math.floor(g.z * 40) * 7) % (W + 60)) - 30;
        ctx.strokeRect(mx, HORIZONT - 34, 3, 34);
        ctx.beginPath(); ctx.moveTo(mx - 9, HORIZONT - 30); ctx.lineTo(mx + 12, HORIZONT - 30); ctx.stroke();
      }
      // Fahrbahn (Trapez) + Spurlinien
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(spurX(-0.62, 0), HORIZONT);
      ctx.lineTo(spurX(2.62, 0), HORIZONT);
      ctx.lineTo(spurX(2.62, 1), H);
      ctx.lineTo(spurX(-0.62, 1), H);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; ctx.setLineDash([14, 18]);
      ctx.lineDashOffset = -((g.z * 300) % 32);
      for (const grenze of [-0.5, 0.5, 1.5, 2.5]) {
        ctx.beginPath();
        ctx.moveTo(spurX(grenze, 0), HORIZONT);
        ctx.lineTo(spurX(grenze, 1), H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Tore (hinten → vorn), dann Hindernisse
      const tiefe = (z: number) => 1 - z; // 0 hinten … 1 vorn
      for (const t of g.tore) {
        const tt = tiefe(t.z);
        const y = HORIZONT + (H - HORIZONT) * tt;
        const s = 0.25 + tt * 0.75;
        for (let l = 0; l < 3; l++) {
          const x = spurX(l, tt);
          ctx.fillStyle = l === t.richtigLane ? "rgba(63,185,80,.22)" : "rgba(244,63,94,.16)";
          ctx.strokeStyle = "#7dd3fc";
          const bw = 88 * s, bh = 46 * s;
          ctx.fillRect(x - bw / 2, y - bh, bw, bh);
          ctx.strokeRect(x - bw / 2, y - bh, bw, bh);
          ctx.fillStyle = "#e2e8f0";
          ctx.font = `${Math.max(8, 11 * s)}px sans-serif`;
          ctx.textAlign = "center";
          const txt = t.antworten[l];
          ctx.fillText(txt.length > 16 ? txt.slice(0, 15) + "…" : txt, x, y - bh / 2 + 4 * s, bw - 6);
        }
      }
      for (const h of g.hindernisse) {
        const tt = tiefe(h.z);
        const y = HORIZONT + (H - HORIZONT) * tt;
        const s = 0.25 + tt * 0.75;
        const x = spurX(h.lane, tt);
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); // Pylone
        ctx.moveTo(x, y - 34 * s);
        ctx.lineTo(x + 13 * s, y);
        ctx.lineTo(x - 13 * s, y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff7ed";
        ctx.fillRect(x - 8 * s, y - 15 * s, 16 * s, 4 * s);
      }

      // Spieler (Blitz-Läufer)
      const px = spurX(g.laneX, 0.94);
      const py = H - 26;
      if (!(g.invuln > 0 && Math.floor(jetzt / 100) % 2 === 0)) {
        ctx.fillStyle = "#7dd3fc";
        ctx.beginPath(); ctx.arc(px, py - 20, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(px - 7, py - 12, 14, 20);
        ctx.fillStyle = "#facc15";
        ctx.font = "16px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("⚡", px, py - 15);
      }

      // Feedback-Blitze
      if (g.blitz > 0) { ctx.fillStyle = `rgba(239,68,68,${g.blitz * 0.4})`; ctx.fillRect(0, 0, W, H); }
      if (g.gruen > 0) { ctx.fillStyle = `rgba(63,185,80,${g.gruen * 0.3})`; ctx.fillRect(0, 0, W, H); }

      // Ende?
      if (g.leben <= 0) {
        const score = Math.floor(g.score);
        const bonus = holeTagesBonus(); // 🏁 erster Arena-Lauf des Tages
        const xp = Math.max(5, Math.floor(score / 20)) + bonus;
        update(elektroXp(xp, 3));
        update(merkeBestwert("runnerBest", score));
        merkeArenaLauf({ modus: "runner", punkte: score, richtig: g.richtigAnz, falsch: g.falschAnz });
        showToast(`⚡ Volt Runner: ${score} Punkte — +${xp} XP${bonus ? ` (+${bonus} 🏁)` : ""}`);
        setPhase("aus");
        return;
      }
      raf = requestAnimationFrame(schritt);
    };
    raf = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div>
      <button onClick={onZurueck}>← Volt Arena</button>
      <h2 style={{ margin: "10px 0 6px" }}>⚡ Volt Runner</h2>
      <div style={{ display: "flex", gap: 12, fontSize: 14, marginBottom: 6 }}>
        <span>🏅 {hud.score}</span>
        <span>{"❤️".repeat(Math.max(0, hud.leben))}{"🖤".repeat(Math.max(0, 3 - hud.leben))}</span>
      </div>

      {frage && (
        <div style={{ padding: "8px 10px", background: "rgba(125,211,252,.14)", borderRadius: 8, marginBottom: 6, fontSize: 13.5 }} data-e2e="runner-frage">
          ❓ <strong>{frage.frage.frage}</strong>
          <div style={{ display: "flex", gap: 6, marginTop: 4, fontSize: 12 }}>
            {frage.antworten.map((a, l) => (
              <span key={l} style={{ flex: 1, textAlign: "center", padding: "2px 4px", borderRadius: 6, background: "rgba(148,163,184,.15)" }}>
                {l === 0 ? "◀ links" : l === 1 ? "▲ Mitte" : "rechts ▶"}: {a}
              </span>
            ))}
          </div>
        </div>
      )}

      <div style={{ position: "relative", maxWidth: W }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          data-e2e="runner-canvas"
          aria-label="Volt Runner: Spielfeld mit Quiz-Toren"
          style={{ width: "100%", borderRadius: 12, border: "1px solid var(--border-c)", touchAction: "none", display: "block" }}
          onPointerDown={(e) => {
            if (phaseRef.current !== "laeuft") return;
            const rect = (e.target as HTMLElement).getBoundingClientRect();
            const g = gRef.current;
            if (e.clientX - rect.left < rect.width / 2) g.lane = Math.max(0, g.lane - 1);
            else g.lane = Math.min(2, g.lane + 1);
          }}
        />
        {phase !== "laeuft" && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, background: "rgba(2,6,23,.72)", borderRadius: 12 }}>
            {phase === "aus" && <div style={{ fontSize: 18, fontWeight: 700 }}>🏁 Aus! {hud.score} Punkte</div>}
            <button onClick={starte} style={{ fontWeight: 700, fontSize: 16 }} data-e2e="runner-start">
              {phase === "bereit" ? "▶ Lauf starten" : "🔄 Nochmal"}
            </button>
            <div style={{ fontSize: 12.5, color: "#94a3b8", textAlign: "center", maxWidth: 300 }}>
              Pylonen ausweichen (◀▶ / A/D / antippen). An Quiz-Toren: Spur mit der richtigen Antwort nehmen!
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
