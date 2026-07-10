import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDB } from "../../../hooks/useDB";
import { EL_THEMEN } from "../elektriker/data/elektrikerData";
import { ELEKTRO_QUIZ } from "../elektriker/data/elektroQuiz";
import type { ElUebung } from "../elektriker/data/elektrikerData";
import { elektroXp, merkeBestwert } from "../schaltsim/services/SchaltSimService";

/* ============================================================
 * 👾 BOSS-RUSH — die 14 Elektro-Themen als Gegner (Block 5).
 * Jeder Boss = 1 Thema, 3 Treffer nötig (3 richtige Antworten aus
 * dessen 10-Fragen-Pool). Falsch = 1 Herz weg + Erklärung.
 * Canvas-Puls-Aura + CSS-Shake statt three.js (bewusst, s. Report).
 * XP → db.elektriker.xp (8 je Boss + 20 Sieg-Bonus).
 * ============================================================ */

const BOSS_HP = 3;
const SPIELER_HP = 3;

interface Kampf {
  bossIndex: number;
  bossHp: number;
  spielerHp: number;
  fragen: ElUebung[];
  frageIndex: number;
  besiegte: number;
}

function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function neuerKampf(bossIndex: number, besiegte: number, spielerHp: number): Kampf {
  const thema = EL_THEMEN[bossIndex];
  return {
    bossIndex,
    bossHp: BOSS_HP,
    spielerHp,
    fragen: mischen(ELEKTRO_QUIZ[thema.id] || [thema.uebung]),
    frageIndex: 0,
    besiegte,
  };
}

type Phase = "bereit" | "kampf" | "sieg" | "aus";

export function BossRush({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [, update] = useDB();
  const [phase, setPhase] = useState<Phase>("bereit");
  const [kampf, setKampf] = useState<Kampf | null>(null);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [anim, setAnim] = useState<"" | "boss-treffer" | "spieler-treffer">("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beendetRef = useRef(false);

  const boss = kampf ? EL_THEMEN[kampf.bossIndex] : null;
  const frage = kampf ? kampf.fragen[kampf.frageIndex % kampf.fragen.length] : null;

  // Aura-Canvas: pulsierender Energie-Ring hinter dem Boss
  useEffect(() => {
    if (phase !== "kampf" || !boss) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    const start = performance.now();
    const zeichne = () => {
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2, cy = canvas.height / 2;
      for (let i = 0; i < 3; i++) {
        const r = 34 + i * 16 + Math.sin(t * 2 + i) * 6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = boss.farbe;
        ctx.globalAlpha = 0.35 - i * 0.09;
        ctx.lineWidth = 3 - i * 0.7;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(zeichne);
    };
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mql.matches) raf = requestAnimationFrame(zeichne);
    return () => cancelAnimationFrame(raf);
  }, [phase, boss]);

  const starte = () => {
    beendetRef.current = false;
    setKampf(neuerKampf(0, 0, SPIELER_HP));
    setGewaehlt(null);
    setPhase("kampf");
  };

  const beende = (k: Kampf, sieg: boolean) => {
    if (beendetRef.current) return;
    beendetRef.current = true;
    const xp = k.besiegte * 8 + (sieg ? 20 : 0);
    if (xp > 0) update(elektroXp(xp, k.besiegte * 2));
    update(merkeBestwert("bossBest", k.besiegte));
    showToast(sieg ? `🏆 Alle 14 Bosse besiegt — +${xp} XP!` : `👾 ${k.besiegte} Bosse besiegt — +${xp} XP`);
    setPhase(sieg ? "sieg" : "aus");
  };

  const antworte = (i: number) => {
    if (!kampf || !frage || gewaehlt != null) return;
    setGewaehlt(i);
    const richtig = i === frage.richtig;
    setAnim(richtig ? "boss-treffer" : "spieler-treffer");
    window.setTimeout(() => setAnim(""), 450);
    window.setTimeout(() => {
      setGewaehlt(null);
      setKampf((k) => {
        if (!k) return k;
        const neu = { ...k };
        if (richtig) {
          neu.bossHp -= 1;
          if (neu.bossHp <= 0) {
            neu.besiegte += 1;
            if (neu.bossIndex + 1 >= EL_THEMEN.length) { beende(neu, true); return neu; }
            return neuerKampf(neu.bossIndex + 1, neu.besiegte, neu.spielerHp);
          }
        } else {
          neu.spielerHp -= 1;
          if (neu.spielerHp <= 0) { beende(neu, false); return neu; }
        }
        neu.frageIndex = k.frageIndex + 1;
        return neu;
      });
    }, richtig ? 700 : 2400);
  };

  if (phase === "bereit" || phase === "sieg" || phase === "aus") {
    return (
      <div>
        <button onClick={onZurueck}>← Volt Arena</button>
        <h2 style={{ margin: "10px 0 8px" }}>👾 Boss-Rush</h2>
        {phase === "sieg" && (
          <div style={{ padding: 14, borderRadius: 10, background: "rgba(63,185,80,.18)", marginBottom: 10 }} data-e2e="boss-sieg">
            🏆 <strong>ALLE 14 THEMEN-BOSSE BESIEGT!</strong> Du bist bereit für die Prüfung.
          </div>
        )}
        {phase === "aus" && kampf && (
          <div style={{ padding: 14, borderRadius: 10, background: "rgba(245,158,11,.16)", marginBottom: 10 }}>
            💀 Bei Boss {kampf.besiegte + 1} ({EL_THEMEN[kampf.bossIndex].titel}) erwischt — {kampf.besiegte}/14 besiegt.
          </div>
        )}
        <div style={{ marginBottom: 10, fontSize: 14, color: "var(--muted-c)" }}>
          14 Bosse — einer je Elektrotechnik-Thema. Jede richtige Antwort ist ein Treffer (3 nötig),
          jede falsche kostet dich ein Herz (3 für den ganzen Lauf!).
        </div>
        <button onClick={starte} style={{ fontWeight: 700, fontSize: 16 }} data-e2e="boss-start">
          {phase === "bereit" ? "▶ Kampf beginnen" : "🔄 Neuer Versuch"}
        </button>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
          {EL_THEMEN.map((t, i) => (
            <span key={t.id} style={{ fontSize: 12, padding: "3px 8px", borderRadius: 999, border: "1px solid var(--border-c)", opacity: phase !== "bereit" && kampf && i < kampf.besiegte ? 1 : 0.55 }}>
              {phase !== "bereit" && kampf && i < kampf.besiegte ? "✅" : t.ico} {t.titel}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (!kampf || !boss || !frage) return null;

  return (
    <div>
      <button onClick={onZurueck}>← Volt Arena</button>
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .boss-treffer { animation: bossShake .45s; }
          .spieler-treffer { animation: spielerBlitz .45s; }
          @keyframes bossShake { 25% { transform: translateX(-8px) rotate(-4deg); } 60% { transform: translateX(7px) rotate(3deg); } }
          @keyframes spielerBlitz { 30% { filter: drop-shadow(0 0 18px #ef4444); } }
        }
      `}</style>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "10px 0 4px", fontSize: 14 }}>
        <span>Boss {kampf.besiegte + 1}/14</span>
        <span>Du: {"❤️".repeat(kampf.spielerHp)}{"🖤".repeat(SPIELER_HP - kampf.spielerHp)}</span>
      </div>

      {/* Boss-Bühne */}
      <div className={anim} style={{ position: "relative", height: 150, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--border-c)", borderRadius: 12, marginBottom: 8, overflow: "hidden" }}>
        <canvas ref={canvasRef} width={300} height={150} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
        <div style={{ position: "relative", textAlign: "center" }}>
          <div style={{ fontSize: 52, filter: `drop-shadow(0 0 14px ${boss.farbe})` }}>{boss.ico}</div>
          <div style={{ fontWeight: 700, color: boss.farbe }}>{boss.titel}</div>
          <div style={{ fontSize: 15, letterSpacing: 2 }} data-e2e="boss-hp">
            {"🟪".repeat(kampf.bossHp)}{"▫️".repeat(BOSS_HP - kampf.bossHp)}
          </div>
        </div>
      </div>

      {/* Frage */}
      <div style={{ padding: 10, borderRadius: 10, background: "rgba(148,163,184,.10)", marginBottom: 8, fontSize: 14.5 }} data-e2e="boss-frage">
        ⚔️ {frage.frage}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 8 }}>
        {frage.antworten.map((a, i) => {
          const zeige = gewaehlt != null;
          const stil: CSSProperties = { textAlign: "left", padding: 10 };
          if (zeige && i === frage.richtig) { stil.borderColor = "#3fb950"; stil.fontWeight = 700; }
          if (zeige && i === gewaehlt && i !== frage.richtig) stil.borderColor = "#ef4444";
          return (
            <button key={i} disabled={zeige} style={stil} onClick={() => antworte(i)}>
              {a}
            </button>
          );
        })}
      </div>
      {gewaehlt != null && gewaehlt !== frage.richtig && (
        <div style={{ marginTop: 8, padding: 10, borderRadius: 8, background: "rgba(239,68,68,.14)", fontSize: 13.5 }}>
          💥 Boss-Treffer! {frage.erkl}
        </div>
      )}
    </div>
  );
}
