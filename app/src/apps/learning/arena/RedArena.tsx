import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { dbStore } from "../../../database/store";
import { leseArena, spielKarten, beendeSpiel, type ArenaFrage } from "./services/ArenaService";
import { arenaRang, spielFazit, erfolge, RANG_STUFEN } from "./services/ArenaAuswertung";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";

/* ============================================================
 * 🎮 RED Arena — echtes Wissens-Roguelike auf Canvas 2D.
 * Top-down Survival: Gegner in Wellen, Schießen per Klick/Leertaste,
 * Bewegung WASD/Pfeile/Touch. Nach jeder Welle öffnet sich ein
 * „Wissens-Tor": eine Frage aus DEINEN Karten/Wörtern — richtig = heilen
 * + Power-up, falsch = Extra-Gegner. Prozedural, offline, ohne Assets.
 * Klont das RedRealm-Engine-Skelett (Canvas-useEffect + Refs + dt-Bewegung).
 * ============================================================ */

const AKZENT = "#8faab5";

type Phase = "bereit" | "laeuft" | "tor" | "aus";
type Schwierigkeit = "leicht" | "normal" | "hart";

interface Gegner { x: number; y: number; hp: number; r: number; boss: boolean; tempo: number }
interface Schuss { x: number; y: number; vx: number; vy: number }
interface Spieler { x: number; y: number; hp: number; maxHp: number }

interface GameState {
  spieler: Spieler;
  gegner: Gegner[];
  schuesse: Schuss[];
  welle: number;
  kills: number;
  score: number;
  leben: number;
  phase: Phase;
  spawnRest: number;
  spawnCd: number;
  fireCd: number;
  power: { rate: number; dmg: number };
  invuln: number;
  aim: { x: number; y: number };
}

const SCHWER: Record<Schwierigkeit, { hp: number; tempo: number; spawn: number }> = {
  leicht: { hp: 120, tempo: 0.9, spawn: 1.2 },
  normal: { hp: 100, tempo: 1.0, spawn: 1.0 },
  hart: { hp: 80, tempo: 1.25, spawn: 0.8 },
};

export function RedArena({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gRef = useRef<GameState | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  // Highscore VOR dieser Runde festhalten, damit „neuer Rekord" ehrlich bleibt
  // (beendeSpiel schreibt den Highscore am Rundenende, bevor Game-Over rendert).
  const vorHighscoreRef = useRef(0);

  const [phase, setPhase] = useState<Phase>("bereit");
  const [frage, setFrage] = useState<ArenaFrage | null>(null);
  const [schwer, setSchwer] = useState<Schwierigkeit>("normal");
  const [, setTick] = useState(0);
  const stand = leseArena(db);

  // Frisches Spiel initialisieren
  function neuesSpiel(): GameState {
    const cv = canvasRef.current;
    const w = cv ? cv.clientWidth : 800;
    const h = cv ? cv.clientHeight : 520;
    return {
      spieler: { x: w / 2, y: h / 2, hp: 100, maxHp: 100 },
      gegner: [], schuesse: [], welle: 0, kills: 0, score: 0, leben: 3,
      phase: "laeuft", spawnRest: 0, spawnCd: 0, fireCd: 0,
      power: { rate: 260, dmg: 34 }, invuln: 0, aim: { x: w / 2, y: 0 },
    };
  }

  function starteWelle(g: GameState) {
    g.welle += 1;
    const basis = 3 + g.welle * 2;
    g.spawnRest = g.welle % 5 === 0 ? basis + 1 : basis; // +Boss-Slot in Boss-Welle
    g.spawnCd = 0;
  }

  function start() {
    vorHighscoreRef.current = leseArena(dbStore.getSnapshot()).highscore;
    const g = neuesSpiel();
    g.spieler.hp = SCHWER[schwer].hp;
    g.spieler.maxHp = SCHWER[schwer].hp;
    starteWelle(g);
    gRef.current = g;
    setFrage(null);
    setPhase("laeuft");
  }

  function oeffneTor() {
    const g = gRef.current;
    if (!g) return;
    g.phase = "tor";
    const pool = spielKarten(dbStore.getSnapshot());
    const f = pool[Math.abs((g.welle * 131 + g.kills * 7)) % pool.length];
    setFrage(f);
    setPhase("tor");
  }

  function beantworte(idx: number) {
    const g = gRef.current;
    if (!g || !frage) return;
    if (idx === frage.richtig) {
      g.spieler.hp = g.spieler.maxHp;
      // Power-up: schneller ODER stärker (abwechselnd nach Welle)
      if (g.welle % 2 === 0) g.power.rate = Math.max(120, g.power.rate - 25);
      else g.power.dmg += 8;
      showToast("Richtig! Voll geheilt + Power-up ⚡");
    } else {
      for (let i = 0; i < 3; i++) spawneGegner(g, false);
      showToast("Daneben — 3 Extra-Gegner!");
    }
    setFrage(null);
    g.phase = "laeuft";
    setPhase("laeuft");
    starteWelle(g);
  }

  function spawneGegner(g: GameState, boss: boolean) {
    const cv = canvasRef.current;
    const w = cv ? cv.clientWidth : 800;
    const h = cv ? cv.clientHeight : 520;
    const kante = Math.floor((g.gegner.length + g.kills) % 4);
    let x = 0, y = 0;
    if (kante === 0) { x = Math.random() * w; y = -20; }
    else if (kante === 1) { x = w + 20; y = Math.random() * h; }
    else if (kante === 2) { x = Math.random() * w; y = h + 20; }
    else { x = -20; y = Math.random() * h; }
    const s = SCHWER[schwer];
    g.gegner.push({
      x, y,
      hp: boss ? 200 + g.welle * 20 : 30 + g.welle * 6,
      r: boss ? 26 : 13,
      boss,
      tempo: (boss ? 0.05 : 0.075) * s.tempo * (1 + g.welle * 0.04),
    });
  }

  function schiesse() {
    const g = gRef.current;
    if (!g || g.phase !== "laeuft" || g.fireCd > 0) return;
    const p = g.spieler;
    let dx = g.aim.x - p.x, dy = g.aim.y - p.y;
    // Ziel: nächster Gegner, wenn kein sinnvolles Aim
    if (Math.hypot(dx, dy) < 8 && g.gegner.length) {
      const n = g.gegner.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a));
      dx = n.x - p.x; dy = n.y - p.y;
    }
    const d = Math.hypot(dx, dy) || 1;
    g.schuesse.push({ x: p.x, y: p.y, vx: (dx / d) * 0.55, vy: (dy / d) * 0.55 });
    g.fireCd = g.power.rate;
  }

  // ===== Engine: Canvas + requestAnimationFrame (RedRealm-Muster) =====
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0, letztesT = 0;

    const resize = () => {
      const dpr = adaptiveCanvasDprForBrowser(2);
      cv.width = cv.clientWidth * dpr;
      cv.height = cv.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = (t: number) => {
      const dt = Math.min(60, t - (letztesT || t));
      letztesT = t;
      const g = gRef.current;
      const w = cv.clientWidth, h = cv.clientHeight;

      // Hintergrund-Gitter
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(10,10,18,0.55)";
      ctx.fillRect(0, 0, w, h);
      if (!reduceRef.current) {
        ctx.strokeStyle = "rgba(244,63,94,0.06)";
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      }

      if (g && g.phase === "laeuft") {
        const p = g.spieler;
        // Bewegung
        const k = keysRef.current;
        let mx = 0, my = 0;
        if (k.has("arrowleft") || k.has("a")) mx -= 1;
        if (k.has("arrowright") || k.has("d")) mx += 1;
        if (k.has("arrowup") || k.has("w")) my -= 1;
        if (k.has("arrowdown") || k.has("s")) my += 1;
        const md = Math.hypot(mx, my) || 1;
        const tempo = 0.32 * dt;
        p.x = Math.max(14, Math.min(w - 14, p.x + (mx / md) * tempo));
        p.y = Math.max(14, Math.min(h - 14, p.y + (my / md) * tempo));

        // Spawnen
        g.fireCd = Math.max(0, g.fireCd - dt);
        g.invuln = Math.max(0, g.invuln - dt);
        if (k.has(" ")) schiesse();
        if (g.spawnRest > 0) {
          g.spawnCd -= dt;
          if (g.spawnCd <= 0) {
            const boss = g.welle % 5 === 0 && g.spawnRest === 1;
            spawneGegner(g, boss);
            g.spawnRest -= 1;
            g.spawnCd = 700 * SCHWER[schwer].spawn;
          }
        }

        // Gegner bewegen + Kollision mit Spieler
        for (const e of g.gegner) {
          const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
          e.x += (dx / d) * e.tempo * dt;
          e.y += (dy / d) * e.tempo * dt;
          if (d < e.r + 12 && g.invuln <= 0) {
            p.hp -= e.boss ? 20 : 10;
            g.invuln = 800;
            if (p.hp <= 0) {
              g.leben -= 1;
              if (g.leben <= 0) {
                g.phase = "aus";
                dbStore.update(beendeSpiel(g.score, g.welle));
                setPhase("aus");
              } else {
                p.hp = p.maxHp; p.x = w / 2; p.y = h / 2; g.invuln = 1200; g.gegner = [];
              }
            }
          }
        }

        // Schüsse bewegen + Treffer
        g.schuesse = g.schuesse.filter((b) => {
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < -10 || b.x > w + 10 || b.y < -10 || b.y > h + 10) return false;
          for (const e of g.gegner) {
            if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 4) {
              e.hp -= g.power.dmg;
              if (e.hp <= 0) { e.hp = -1; g.kills += 1; g.score += e.boss ? 60 : 10; }
              return false;
            }
          }
          return true;
        });
        g.gegner = g.gegner.filter((e) => e.hp > 0);

        // Welle geschafft → Wissens-Tor
        if (g.spawnRest === 0 && g.gegner.length === 0) oeffneTor();
      }

      // Zeichnen
      if (g) {
        // Schüsse
        ctx.fillStyle = "#fde68a";
        for (const b of g.schuesse) { ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, 7); ctx.fill(); }
        // Gegner
        for (const e of g.gegner) {
          ctx.fillStyle = e.boss ? "#b91c1c" : "#f43f5e";
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
          if (e.boss) { ctx.strokeStyle = "#fca5a5"; ctx.lineWidth = 2; ctx.stroke(); }
        }
        // Spieler
        const p = g.spieler;
        ctx.globalAlpha = g.invuln > 0 && Math.floor(g.invuln / 100) % 2 === 0 ? 0.4 : 1;
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Debug-Handle für E2E
      (window as unknown as { __redArena?: unknown }).__redArena = {
        phase: g?.phase, score: g?.score ?? 0, welle: g?.welle ?? 0,
        leben: g?.leben ?? 0, hp: g?.spieler.hp ?? 0, gegner: g?.gegner.length ?? 0,
        spieler: g ? { x: g.spieler.x, y: g.spieler.y } : null,
        start, toetAlle: () => { const gs = gRef.current; if (gs) { gs.kills += gs.gegner.length; gs.score += gs.gegner.length * 10; gs.gegner = []; } },
        naechstesTor: () => { const gs = gRef.current; if (gs && gs.phase === "laeuft") { gs.gegner = []; gs.spawnRest = 0; oeffneTor(); } },
        gameover: () => { const gs = gRef.current; if (gs) { gs.phase = "aus"; dbStore.update(beendeSpiel(gs.score, gs.welle)); setPhase("aus"); } },
        beantworte,
      };

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "w", "a", "s", "d"].includes(key)) e.preventDefault();
      keysRef.current.add(key);
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    const pointer = (e: PointerEvent) => {
      const g = gRef.current; if (!g) return;
      const rect = cv.getBoundingClientRect();
      g.aim = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const pdown = (e: PointerEvent) => { pointer(e); schiesse(); };
    cv.addEventListener("pointermove", pointer);
    cv.addEventListener("pointerdown", pdown);

    // HUD ~8×/s auffrischen (entkoppelt von 60 fps)
    const hudInt = window.setInterval(() => setTick((n) => n + 1), 120);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      cv.removeEventListener("pointermove", pointer);
      cv.removeEventListener("pointerdown", pdown);
      window.clearInterval(hudInt);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const g = gRef.current;
  const hp = g?.spieler.hp ?? 0;
  const maxHp = g?.spieler.maxHp ?? 100;
  const rang = arenaRang(stand.besteWelle);
  const abzeichen = erfolge(stand);
  const fazit = phase === "aus" ? spielFazit(g?.score ?? 0, g?.welle ?? 0, vorHighscoreRef.current) : null;

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, flexWrap: "wrap" }}>
          <GlowRing value={maxHp ? Math.round((hp / maxHp) * 100) : 0} size={52} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🎮 RED Arena</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              <span title={`Rang ${rang.stufe} von ${RANG_STUFEN.length - 1}`} style={{ color: "var(--red-ink-rose)", fontWeight: 600 }}>
                {rang.emoji} {rang.titel}
              </span>
              {" · "}Highscore {stand.highscore} · beste Welle {stand.besteWelle} · {stand.gespielt}× gespielt
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8, fontSize: 13, flexWrap: "wrap" }}>
            <span className="wow-chip">❤️ {Math.max(0, hp)}</span>
            <span className="wow-chip">⭐ {g?.score ?? 0}</span>
            <span className="wow-chip">🌊 Welle {g?.welle ?? 0}</span>
            <span className="wow-chip">🙂 {g?.leben ?? 0} Leben</span>
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <canvas ref={canvasRef} aria-label="RED Arena Spielfeld"
            style={{ width: "100%", height: "min(62vh, 560px)", borderRadius: 16, display: "block", touchAction: "none", background: "#0a0a12", border: "1px solid var(--panel-2)" }} />

          {phase === "bereit" && (
            <Overlay>
              <div style={{ fontSize: 44 }}>🎮</div>
              <h2 style={{ margin: "6px 0" }}>RED Arena</h2>
              <p style={{ opacity: 0.75, fontSize: 13.5, maxWidth: 380, textAlign: "center" }}>
                Überlebe die Wellen. Bewege dich mit <b>WASD/Pfeilen</b>, schieße mit <b>Klick</b> oder <b>Leertaste</b>.
                Nach jeder Welle öffnet sich ein <b>Wissens-Tor</b> — eine Frage aus deinen eigenen Karten.
              </p>
              <div style={{ display: "flex", gap: 8, margin: "8px 0", flexWrap: "wrap", justifyContent: "center" }}>
                {(["leicht", "normal", "hart"] as Schwierigkeit[]).map((s) => (
                  <button key={s} className={schwer === s ? "wow-btn" : "wow-chip"} onClick={() => setSchwer(s)}
                    style={schwer === s ? { fontWeight: 700 } : undefined}>{s}</button>
                ))}
              </div>
              <button className="wow-btn" style={{ fontWeight: 700, fontSize: 15 }} onClick={start}>▶ Spiel starten</button>

              <div style={{ width: "min(420px, 90%)", marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, opacity: 0.75, marginBottom: 4 }}>
                  <span>{rang.emoji} {rang.titel}</span>
                  <span>{rang.naechsterTitel ? `nächster Rang: ${rang.naechsterTitel} (Welle ${rang.naechsteWelle})` : "Höchster Rang erreicht 🌟"}</span>
                </div>
                <div role="progressbar" aria-label={`Rang-Fortschritt: ${rang.titel}`}
                  aria-valuenow={Math.round(rang.fortschritt * 100)} aria-valuemin={0} aria-valuemax={100}
                  style={{ height: 7, borderRadius: 99, background: "rgba(255,255,255,0.10)", overflow: "hidden" }}>
                  <div style={{ width: `${Math.round(rang.fortschritt * 100)}%`, height: "100%", background: "linear-gradient(90deg,#8f2d38,#e0404d)" }} />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginTop: 12 }}>
                  {abzeichen.map((e) => (
                    <span key={e.text} title={e.erreicht ? `Freigeschaltet: ${e.text}` : `Gesperrt: ${e.text}`}
                      className="wow-chip"
                      style={{ fontSize: 11.5, opacity: e.erreicht ? 1 : 0.4, color: e.erreicht ? "var(--red-ink-marke)" : undefined, filter: e.erreicht ? undefined : "grayscale(1)" }}>
                      {e.emoji} {e.text}
                    </span>
                  ))}
                </div>
              </div>
            </Overlay>
          )}

          {phase === "tor" && frage && (
            <Overlay>
              <div style={{ fontSize: 32 }}>🚪</div>
              <div style={{ fontWeight: 700, opacity: 0.8, fontSize: 12 }}>WISSENS-TOR · Welle {g?.welle}</div>
              <h2 style={{ margin: "6px 0 12px", textAlign: "center", maxWidth: 420 }}>{frage.frage}</h2>
              <div style={{ display: "grid", gap: 8, width: "min(420px, 90%)" }}>
                {frage.optionen.map((o, i) => (
                  <button key={i} className="wow-btn" style={{ textAlign: "left" }} onClick={() => beantworte(i)}>{o}</button>
                ))}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.6, marginTop: 10 }}>Richtig = voll heilen + Power-up · Falsch = Extra-Gegner</div>
            </Overlay>
          )}

          {phase === "aus" && (
            <Overlay>
              <div style={{ fontSize: 44 }}>💀</div>
              <h2 style={{ margin: "6px 0" }}>Game Over</h2>
              {fazit && (
                <>
                  <div aria-label={`Bewertung: ${fazit.sterne} von 5 Sternen`} style={{ fontSize: 20, letterSpacing: 2, color: "#e0404d" }}>
                    {"★".repeat(fazit.sterne)}<span style={{ color: "rgba(255,255,255,0.22)" }}>{"★".repeat(5 - fazit.sterne)}</span>
                  </div>
                  <div style={{ fontWeight: 700, color: fazit.rekord ? "#3fb950" : "var(--red-ink-marke)", fontSize: 14 }}>{fazit.note}</div>
                </>
              )}
              <p style={{ opacity: 0.8, fontSize: 15 }}>
                Score <b>{g?.score ?? 0}</b> · Welle <b>{g?.welle ?? 0}</b> · +{Math.floor((g?.score ?? 0) / 10)} XP
              </p>
              <p style={{ fontSize: 12.5, opacity: 0.65 }}>Highscore: {Math.max(stand.highscore, g?.score ?? 0)}</p>
              {fazit && (
                <p style={{ fontSize: 12, opacity: 0.7, maxWidth: 360, textAlign: "center", margin: "2px 0 4px" }}>💡 {fazit.tipp}</p>
              )}
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button className="wow-btn" style={{ fontWeight: 700 }} onClick={start}>🔁 Nochmal</button>
                <button className="wow-chip" onClick={() => onNavigate("dashboard")}>Zum Dashboard</button>
              </div>
            </Overlay>
          )}
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 12 }}>
          Der Kampf wird von deinen echten Lernkarten & LEXIS-Wörtern gespeist. Alles läuft lokal — dein XP fließt ins RED-System.
        </div>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: ReactNode }) {
  return (
    <div style={{
      position: "absolute", inset: 0, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 4,
      background: "var(--wow-flaeche)", backdropFilter: "blur(3px)", borderRadius: 16, padding: 16,
    }}>
      {children}
    </div>
  );
}
