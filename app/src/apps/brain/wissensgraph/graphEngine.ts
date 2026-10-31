import type { RefObject, Dispatch, SetStateAction } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { glaettung, hash } from "../../../utils/canvas";
import { adaptiveCanvasDprForBrowser } from "../../../settings/adaptiveExperience";
import type { GraphPalette, GraphStil, UniKante, UniKnoten, UniTyp } from "./UniversumGraph";
import { UNI_TYP_ICON } from "./UniversumGraph";
import type { Besuche } from "../wissen/services/NotizBesuche";
import type { P3 } from "./graphLayouts";
import { merkeGraphFokus } from "./graphHandoff";
import { graphTraumFaktor } from "./graphTraum";

export type KantenStil = { staerke: number; kurve: number; fluss: boolean; glow: number; strich: "solid" | "dash" | "dot" | "beam" };

export interface GraphEngineContext {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  wrapRef: RefObject<HTMLDivElement | null>;
  setGedrosselt: Dispatch<SetStateAction<boolean>>;
  vollbildRef: RefObject<boolean>;
  stil: GraphStil;
  kameraRef: RefObject<{ stil: string; yaw: number; pitch: number; zoom: number; blick: { x: number; y: number; z: number; }; } | null>;
  knoten: UniKnoten[];
  kanten: UniKante[];
  paletteRef: RefObject<GraphPalette>;
  ausRef: RefObject<Set<UniTyp>>;
  nurBereichRef: RefObject<string>;
  zeitRef: RefObject<number>;
  ultraRef: RefObject<boolean>;
  reduce: boolean | null;
  flachRef: RefObject<boolean>;
  bewegungRef: RefObject<number>;
  traumRef?: RefObject<boolean>;
  iconsRef?: RefObject<boolean>;
  positionen: { pos: Map<string, P3>; band: Map<string, number>; };
  fokusTiefeRef: RefObject<number>;
  relationAusRef: RefObject<Set<"tag" | "struktur" | "link">>;
  kantenRef: RefObject<KantenStil>;
  heatRef: RefObject<boolean>;
  besucheRef: RefObject<{ b: Besuche; max: number; }>;
  kantenGewichtRef: RefObject<boolean>;
  gewichtRef: RefObject<number[]>;
  hoverRef: RefObject<UniKnoten | null>;
  sucheRef: RefObject<string>;
  favRef: RefObject<boolean>;
  pfadAktivRef: RefObject<boolean>;
  pfadKantenRef: RefObject<Set<number>>;
  pauseRef: RefObject<boolean>;
  pfadIdsRef: RefObject<Set<string>>;
  markierRef: RefObject<Set<string>>;
  minimapRef: RefObject<boolean>;
  zurueckFlugRef: RefObject<boolean>;
  historieRef: RefObject<string[]>;
  setHistLen: Dispatch<SetStateAction<number>>;
  setFokusInfo: Dispatch<SetStateAction<UniKnoten | null>>;
  steuerRef: RefObject<{ zentrieren: () => void; fliegeZu: (id: string) => void; zoomen: (faktor: number) => void; } | null>;
  setHoverInfo: Dispatch<SetStateAction<UniKnoten | null>>;
  showToast: (m: string) => void;
  onNavigate: (t: TabId) => void;
}

/** Owns the canvas, animation and pointer lifecycle; returns its complete cleanup. */
export function starteGraphEngine({
  canvasRef,
  wrapRef,
  setGedrosselt,
  vollbildRef,
  stil,
  kameraRef,
  knoten,
  kanten,
  paletteRef,
  ausRef,
  nurBereichRef,
  zeitRef,
  ultraRef,
  reduce,
  flachRef,
  bewegungRef,
  traumRef,
  iconsRef,
  positionen,
  fokusTiefeRef,
  relationAusRef,
  kantenRef,
  heatRef,
  besucheRef,
  kantenGewichtRef,
  gewichtRef,
  hoverRef,
  sucheRef,
  favRef,
  pfadAktivRef,
  pfadKantenRef,
  pauseRef,
  pfadIdsRef,
  markierRef,
  minimapRef,
  zurueckFlugRef,
  historieRef,
  setHistLen,
  setFokusInfo,
  steuerRef,
  setHoverInfo,
  showToast,
  onNavigate
}: GraphEngineContext) {
  const canvas = canvasRef.current, wrap = wrapRef.current;
  if (!canvas || !wrap) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // #244: Drossel-Hinweis beim (Neu-)Start konsistent zurücksetzen (z. B. Welt-Wechsel),
  // damit der Loop-lokale Zustand und das React-Flag nicht auseinanderlaufen.
  setGedrosselt(false);

  let w = 0, h = 0;
  const resize = () => {
    const dpr = adaptiveCanvasDprForBrowser(2);
    w = wrap.clientWidth; h = vollbildRef.current ? Math.max(420, window.innerHeight - 96) : Math.max(420, Math.min(640, window.innerHeight - 320));
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  // DNA/Zeitachse liest man von der Seite → frontale Start-Kamera
  const seitlich = stil === "dna" || stil === "zeitachse";
  const yaw0 = seitlich ? 0.02 : 0.6, pitch0 = seitlich ? -0.1 : -0.28;
  const kameraMerk = kameraRef.current && kameraRef.current.stil === stil ? kameraRef.current : null;
  let yaw = kameraMerk?.yaw ?? yaw0, pitch = kameraMerk?.pitch ?? pitch0, zoom = kameraMerk?.zoom ?? 1;
  // Sim-Zeit: friert bei ⏸ ein (Kamera/Hover laufen weiter)
  let simT = 0, letztesT = 0;
  // #244 FPS-Wächter: gleitende Bildrate + Drossel-Faktor (1 = volle Dichte,
  // <1 = weniger Pulse/Partikel). Rein visuell, verändert die Struktur nicht.
  let fps = 60, fpsUnter = 0, fpsUeber = 0, fpsFaktor = 1, fpsGedrosselt = false;
  const knotenJeHub = new Map<string, number>();
  for (const k of knoten) {
    if (k.typ !== "hub" && k.typ !== "zentrum") knotenJeHub.set(k.hub, (knotenJeHub.get(k.hub) || 0) + 1);
  }
  const totalKanten = Math.max(1, kanten.length);
  const hexA = (hex: string, a: number) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
  };
  // 🧩 #5 Cluster-Färbung: jede Space/Hub-Familie bekommt ihre Hub-Farbe →
  // Themen-Inseln werden auf einen Blick sichtbar.
  const hubFarbe = new Map(knoten.filter((k) => k.typ === "hub").map((h) => [h.id, h.farbe]));
  // 🌈 Palette: färbt Knoten/Kanten live um (Ref → kein Engine-Neustart)
  const farbeVon = (k: UniKnoten) => {
    const p = paletteRef.current;
    if (p === "matrix") return k.typ === "hub" || k.typ === "zentrum" ? "#4ade80" : "#86efac";
    if (p === "mono") return "#e2e8f0";
    if (p === "cluster") return k.typ === "zentrum" ? k.farbe : (hubFarbe.get(k.hub) ?? k.farbe);
    return k.farbe;
  };
  const kantenFarbe = (art: UniKante["art"]) => {
    const p = paletteRef.current;
    if (p === "neon") return art === "link" ? "#22d3ee" : art === "tag" ? "#f472b6" : "#818cf8";
    if (p === "matrix") return "#22c55e";
    if (p === "mono") return "#94a3b8";
    return art === "link" ? "#c4b5fd" : art === "tag" ? "#f0abfc" : "#94a3b8";
  };
  let yawVel = 0, pitchVel = 0;
  let dragging = false, lastX = 0, lastY = 0;
  let mausX = -1, mausY = -1;
  // 🎯 Fokus-Flug: Kamera gleitet zu einem Knoten (Look-at + Zoom)
  let fokus: UniKnoten | null = null;
  let blick = kameraMerk ? { ...kameraMerk.blick } : { x: 0, y: 0, z: 0 };
  let blickZiel = kameraMerk ? { ...kameraMerk.blick } : { x: 0, y: 0, z: 0 };
  let zoomZiel = kameraMerk?.zoom ?? 1;

  // ⏳ Zeitreise: Notizen mit Datum jenseits des Cutoffs verschwinden
  const zeitMs = new Map(knoten.filter((k) => k.zeit).map((k) => [k.id, Date.parse(k.zeit!)]));
  const sichtbar = () => knoten.filter((k) => {
    if (ausRef.current.has(k.typ)) return false;
    // 🧩 #67 Bereich-Fokus: nur der gewählte Hub + seine Kinder (Zentrum bleibt)
    if (nurBereichRef.current && k.typ !== "zentrum" && k.hub !== nurBereichRef.current) return false;
    const zms = zeitMs.get(k.id);
    return !(zms !== undefined && Number.isFinite(zms) && zms > zeitRef.current);
  });

  type Proj = { k: UniKnoten; sx: number; sy: number; depth: number; scale: number };
  let projekte: Proj[] = [];

  // 🧠 Neuronales Feuern (TEAM SYNAPSE): Adjazenz je Knoten, Glüh-/Refraktär-
  // Zeitstempel, geplante Folge-Feuerungen (Kaskade) und Datenknoten-Liste
  // fürs spontane Feuern. Nur aktiv im Neuronal-Modus mit eingeschalteter Bewegung.
  const adj = new Map<string, number[]>();
  kanten.forEach((e, i) => {
    (adj.get(e.von) ?? adj.set(e.von, []).get(e.von)!).push(i);
    (adj.get(e.zu) ?? adj.set(e.zu, []).get(e.zu)!).push(i);
  });
  const glut = new Map<string, number>();
  let geplant: { id: string; zeit: number; hop: number }[] = [];
  let naechsteSpontan = 900;
  const datenIds = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum").map((k) => k.id);

  const projiziere = (t: number) => {
    const R = Math.min(w, h) * 0.42 * zoom;
    // 🌌 Ultra-3D: kleineres f = stärkere Perspektive (dramatischer Tiefen-Sog)
    const cx = w / 2, cy = h / 2, f = ultraRef.current ? 2.05 : 2.7;
    // 🌊 Bewegung an/aus + Intensität (0.4/1/1.8); 🍃 flach = orthografisch
    const bewegt = !reduce && !flachRef.current;
    const mo = bewegungRef.current * graphTraumFaktor(traumRef?.current ?? false);
    const flachN = flachRef.current;
    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const cP = Math.cos(pitch), sP = Math.sin(pitch);
    projekte = [];
    for (const k of sichtbar()) {
      const p = positionen.pos.get(k.id);
      if (!p) continue;
      let x = p.x, y = p.y, z = p.z;
      // 🪐 Band-Rotation (Sonnensystem/Atom): Knoten kreisen um die Y-Achse,
      // innere Bänder schneller (Kepler) — friert mit ⏸/reduced-motion ein.
      const bd = positionen.band.get(k.id);
      if (bd && bewegt) {
        const th = (t * 0.00008 * mo) / Math.pow(bd, 1.5);
        const cB = Math.cos(th), sB = Math.sin(th);
        [x, z] = [x * cB - z * sB, x * sB + z * cB];
      }
      x -= blick.x; y -= blick.y; z -= blick.z;
      // Sanfte Orbital-Drift: alles schwebt minimal ums Zentrum (Intensität skaliert,
      // aus bei reduced-motion und im Leistungs-Modus)
      if (bewegt && k.typ !== "zentrum") {
        const ph = hash(k.id) * Math.PI * 2;
        x += Math.sin(t * 0.00023 + ph) * 0.016 * mo;
        y += Math.cos(t * 0.00019 + ph * 1.7) * 0.012 * mo;
        z += Math.sin(t * 0.00021 + ph * 0.6) * 0.016 * mo;
      }
      [x, z] = [x * cY - z * sY, x * sY + z * cY];
      [y, z] = [y * cP - z * sP, y * sP + z * cP];
      // 🍃 Leistungs-Modus: orthografisch (kein Perspektiv-Scaling) → flach & günstig
      const scale = flachN ? 1 : f / (f - z);
      projekte.push({ k, sx: cx + x * R * scale, sy: cy + y * R * scale, depth: z, scale });
    }
    projekte.sort((a, b) => a.depth - b.depth);
    // Debug-/Test-Handle (wie window.__redAtlasKarte beim Atlas):
    // px/py/pz = rohe Layout-Koordinaten (für messbare Welt-Checks)
    (window as unknown as { __uniGraph?: unknown }).__uniGraph = {
      stil,
      kamera: { blick: { ...blick }, ziel: { ...blickZiel }, zoom, fokusId: fokus?.id ?? null },
      knoten: projekte.map((x) => {
        const p0 = positionen.pos.get(x.k.id);
        return { id: x.k.id, titel: x.k.titel, typ: x.k.typ, hub: x.k.hub, favorit: x.k.favorit, sx: x.sx, sy: x.sy, px: p0?.x, py: p0?.y, pz: p0?.z };
      }),
    };
  };

  const nachbarn = (id: string) => {
    const besucht = new Set<string>([id]);
    let front = [id];
    for (let ebene = 0; ebene < fokusTiefeRef.current; ebene++) {
      const naechste: string[] = [];
      for (const aktuell of front) {
        for (const e of kanten) {
          if (relationAusRef.current.has(e.art)) continue;
          const ziel = e.von === aktuell ? e.zu : e.zu === aktuell ? e.von : null;
          if (ziel && !besucht.has(ziel)) { besucht.add(ziel); naechste.push(ziel); }
        }
      }
      front = naechste;
      if (!front.length) break;
    }
    besucht.delete(id);
    return besucht;
  };

  /* 🕳️ Mini-Gargantua als Galaxie-Zentrum: Aura, gekippte Akkretions-
   * scheibe (rotiert), Photonenring, schwarzer Ereignishorizont. */
  const zeichneSchwarzesLoch = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = dimmen ? 0.35 : 1;
    ctx.globalCompositeOperation = "lighter";
    const aura = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 3.2);
    aura.addColorStop(0, "rgba(246,182,75,0.32)");
    aura.addColorStop(0.6, "rgba(214,120,40,0.10)");
    aura.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3.2, 0, Math.PI * 2);
    ctx.fill();
    // Akkretionsscheibe (gekippt, rotierend, eine Seite heller = Doppler)
    ctx.save();
    ctx.scale(1, 0.36);
    ctx.rotate(reduce ? 0.6 : t * 0.00035);
    const disk = ctx.createLinearGradient(-r * 2.2, 0, r * 2.2, 0);
    disk.addColorStop(0, "rgba(255,244,214,0.95)");
    disk.addColorStop(0.5, "rgba(214,120,40,0.25)");
    disk.addColorStop(1, "rgba(255,214,140,0.7)");
    ctx.strokeStyle = disk;
    ctx.lineWidth = r * 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Photonenring
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.strokeStyle = "rgba(255,248,225,0.95)";
    ctx.shadowColor = "#ffe9bf";
    ctx.shadowBlur = r * 0.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Ereignishorizont
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  /* ☀️ Sonne als Zentrum (Sonnensystem-Welt): glühender Kern, pulsierende
   * Korona, Protuberanzen-Strahlen — statt des schwarzen Lochs. */
  const zeichneSonne = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = dimmen ? 0.35 : 1;
    ctx.globalCompositeOperation = "lighter";
    const puls = reduce ? 1 : 1 + Math.sin(t * 0.0012) * 0.06;
    const korona = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 3.4 * puls);
    korona.addColorStop(0, "rgba(255,240,200,0.9)");
    korona.addColorStop(0.35, "rgba(251,191,36,0.4)");
    korona.addColorStop(0.7, "rgba(249,115,22,0.12)");
    korona.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = korona;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3.4 * puls, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 14; i++) {
      const wk = (i / 14) * Math.PI * 2 + (reduce ? 0 : t * 0.0002);
      const L = r * (1.5 + 0.5 * Math.sin(t * 0.001 + i * 2.3));
      ctx.strokeStyle = "rgba(253,186,116,0.5)";
      ctx.beginPath();
      ctx.moveTo(Math.cos(wk) * r, Math.sin(wk) * r);
      ctx.lineTo(Math.cos(wk) * L, Math.sin(wk) * L);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    const kern = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    kern.addColorStop(0, "#fffbe9");
    kern.addColorStop(1, "#fbbf24");
    ctx.fillStyle = kern;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  /* 🧠 Neuro-Kern (Neuronal-Welt): weich pulsierender violetter Kern statt
   * schwarzem Loch — der „Hirnstamm", von dem das Netz ausgeht. */
  const zeichneNeuroKern = (sx: number, sy: number, r: number, t: number, dimmen: boolean) => {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.globalAlpha = dimmen ? 0.3 : 1;
    ctx.globalCompositeOperation = "lighter";
    const puls = reduce || flachRef.current ? 1 : 1 + Math.sin(t * 0.0011) * 0.12 * bewegungRef.current;
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3 * puls);
    halo.addColorStop(0, "rgba(233,213,255,0.85)");
    halo.addColorStop(0.4, "rgba(167,139,250,0.32)");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3 * puls, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    const kern = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    kern.addColorStop(0, "#f5f3ff");
    kern.addColorStop(1, "#a78bfa");
    ctx.fillStyle = kern;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  /* 🧵 Kanten als gebogene Fasern: deterministische Biegung je Kante,
   * quadratische Bézier-Auswertung für Linie, Partikel und Pulse. */
  const biegung = (i: number) => hash("kante" + i) - 0.5;
  const kurvenPunkt = (a: Proj, b: Proj, i: number, u: number) => {
    const dx = b.sx - a.sx, dy = b.sy - a.sy;
    const d = Math.max(1, Math.hypot(dx, dy));
    const o = biegung(i) * Math.min(70, d * 0.35) * kantenRef.current.kurve;
    const cx2 = (a.sx + b.sx) / 2 + (-dy / d) * o;
    const cy2 = (a.sy + b.sy) / 2 + (dx / d) * o;
    const v = 1 - u;
    return { x: v * v * a.sx + 2 * v * u * cx2 + u * u * b.sx, y: v * v * a.sy + 2 * v * u * cy2 + u * u * b.sy, cx: cx2, cy: cy2 };
  };

  /* 💥 Neuron-Knoten (Nutzer-Referenz „Second Brain"): heller Kern-Glow
   * plus feine Faser-Strahlen, die im Takt der Sim-Zeit atmen. */
  const zeichneNeuron = (pr: Proj, dim: boolean, tSim: number) => {
    const { k, sx, sy, depth, scale } = pr;
    const farbe = farbeVon(k);
    const istHub = k.typ === "hub";
    // 🔥 Feuer-Blitz (seit letztem Feuern) + 🫁 Atmen (Ruhe-Pulsieren, #2⭐)
    const bewegtN = !reduce && !flachRef.current;
    const feuerAlter = tSim - (glut.get(k.id) ?? -1e9);
    const feuert = feuerAlter < 480;
    const atem = bewegtN ? 1 + Math.sin(tSim * 0.0006 + hash(k.id) * 6.28) * 0.05 * bewegungRef.current : 1;
    const r = (istHub ? 7.5 : 3 + Math.min(6, k.grad * 0.8)) * scale * 0.9 * atem
      * (feuert ? 1 + (1 - feuerAlter / 480) * 0.7 : 1);
    const tiefenA = dim ? 0.14 : 0.5 + Math.max(0, depth) * 0.5;
    const ph = hash(k.id) * Math.PI * 2;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const strahlen = istHub ? 16 : k.grad >= 3 ? 10 : 7;
    ctx.lineWidth = 0.8;
    for (let i = 0; i < strahlen; i++) {
      const wk = ph + (i / strahlen) * Math.PI * 2 + Math.sin(tSim * 0.0004 + i) * 0.05;
      const puls = reduce ? 0.75 : 0.55 + 0.45 * Math.sin(tSim * 0.0011 + ph * 3 + i * 1.7);
      const L = r * (1.6 + 1.6 * puls);
      const x2 = sx + Math.cos(wk) * L, y2 = sy + Math.sin(wk) * L;
      ctx.strokeStyle = hexA(farbe, tiefenA * 0.5 * puls);
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(wk) * r * 0.6, sy + Math.sin(wk) * r * 0.6);
      ctx.quadraticCurveTo(sx + Math.cos(wk + 0.18) * L * 0.6, sy + Math.sin(wk + 0.18) * L * 0.6, x2, y2);
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.globalAlpha = tiefenA * puls * 0.9;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x2, y2, 1.2, 1.2);
        ctx.globalAlpha = 1;
      }
    }
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.2);
    g.addColorStop(0, `rgba(255,255,255,${0.85 * tiefenA})`);
    g.addColorStop(0.3, hexA(farbe, 0.75 * tiefenA));
    g.addColorStop(1, hexA(farbe, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    // 🔥 Feuer-Blitz: heller Lichthof, wenn dieses Neuron gerade gefeuert hat
    if (feuert && !dim) {
      const fa = 1 - feuerAlter / 480;
      const fg = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.6);
      fg.addColorStop(0, `rgba(255,255,255,${0.8 * fa})`);
      fg.addColorStop(0.4, hexA(farbe, 0.55 * fa));
      fg.addColorStop(1, hexA(farbe, 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (k.typ === "ghost") {
      ctx.globalAlpha = dim ? 0.15 : 0.7;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = farbe;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    // ⭐ Favoriten-Notiz: goldener Glow-Ring
    if (k.favorit) {
      ctx.globalAlpha = dim ? 0.2 : 0.95;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sx, sy, r + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
    // 🔥 #21 Heatmap: oft geöffnete Notizen glühen warm (Intensität ∝ Besuchszahl)
    if (heatRef.current) {
      const c = besucheRef.current.b[k.id] ?? 0;
      if (c > 0 && !dim) {
        const hot = Math.min(1, c / besucheRef.current.max);
        const rad = r * (2.6 + hot * 3.2);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const hg = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad);
        hg.addColorStop(0, `rgba(255,${Math.round(190 - hot * 130)},50,${0.18 + 0.5 * hot})`);
        hg.addColorStop(1, "rgba(255,70,0,0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // 🔎 Verwaiste Notiz (kaum vernetzt): dünner hohler Ring als „verbinde mich"-Hinweis
    if (k.typ === "notiz" && k.grad <= 1 && !k.favorit) {
      ctx.globalAlpha = dim ? 0.12 : 0.45;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(sx, sy, r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    return r;
  };

  /* ✨ Licht-Pulse: kleine Lichtpunkte wandern über die Kanten —
   * sichtbarer „Datenfluss" durch die Galaxie. Deterministisch geseedet. */
  let pulsSeed = 29;
  const pulsRnd = () => { pulsSeed = (pulsSeed * 16807) % 2147483647; return pulsSeed / 2147483647; };
  type Puls = { kante: number; start: number; dauer: number };
  let pulse: Puls[] = [];
  const fuellePulse = (t: number) => {
    // Ambient-Fluss skaliert mit der Bewegungs-Intensität (TEAM SYNAPSE);
    // #244: FPS-Drossel reduziert die Pulszahl zusätzlich, wenn die Bildrate einbricht.
    const ziel = Math.max(0, Math.min(30, Math.ceil((kanten.length / 3) * bewegungRef.current * graphTraumFaktor(traumRef?.current ?? false) * fpsFaktor)));
    while (pulse.length < ziel) {
      pulse.push({ kante: Math.floor(pulsRnd() * kanten.length), start: t + pulsRnd() * 1200, dauer: 1300 + pulsRnd() * 1800 });
    }
    pulse = pulse.filter((p) => t < p.start + p.dauer);
  };
  /* 🔥 Feuere einen Knoten (TEAM SYNAPSE): seine Synapsen leuchten (Licht-Pulse
   * wandern die Kanten entlang), das Neuron glüht kurz auf, und Nachbarn werden
   * verzögert mit-angeregt → Kaskade (Wahrscheinlichkeit sinkt je Hop + Intensität). */
  const feuere = (id: string, t: number, hop: number) => {
    if (reduce || flachRef.current) return;
    if (t - (glut.get(id) ?? -1e9) < 300) return; // Refraktärzeit
    glut.set(id, t);
    const eIdx = adj.get(id);
    if (!eIdx) return;
    const mo = bewegungRef.current * graphTraumFaktor(traumRef?.current ?? false);
    eIdx.forEach((i, n) => {
      pulse.push({ kante: i, start: t + n * 24, dauer: 560 });
      if (hop <= 1) return;
      const e = kanten[i];
      const nb = e.von === id ? e.zu : e.von;
      if (pulsRnd() < 0.5 * mo * (hop / 3)) {
        geplant.push({ id: nb, zeit: t + 210 + pulsRnd() * 190, hop: hop - 1 });
      }
    });
  };
  /* 💥 Klick-Impuls: Aktivierungswelle — beim Fokus-Klick feuert der Knoten.
   * Im Neuronal-Modus als echte Kaskade, sonst schlichte Pulse über seine Kanten. */
  const impulsAuf = (id: string) => {
    if (reduce || flachRef.current) return;
    if (stil === "neuronal") { feuere(id, simT, 3); return; }
    kanten.forEach((e, i) => {
      if (e.von === id || e.zu === id) pulse.push({ kante: i, start: simT + (i % 5) * 70, dauer: 750 });
    });
  };

  const zeichnePulse = (t: number, projMap: Map<string, Proj>, hoverAktiv: boolean) => {
    for (const p of pulse) {
      if (t < p.start) continue;
      const e = kanten[p.kante];
      if (relationAusRef.current.has(e.art)) continue;
      const a = projMap.get(e.von), b = projMap.get(e.zu);
      if (!a || !b) continue;
      const u0 = (t - p.start) / p.dauer;
      const u = u0 * u0 * (3 - 2 * u0); // ease-in-out
      const pkt = kurvenPunkt(a, b, p.kante, u);
      const x = pkt.x, y = pkt.y;
      const tiefe = a.depth + (b.depth - a.depth) * u;
      const farbe = farbeVon(b.k);
      // #245 Pulsintensität nach Beziehungsstärke (neutral 1.0 bei ausgeschaltetem Regler)
      const pG = kantenGewichtRef.current ? 0.6 + (gewichtRef.current[p.kante] ?? 0.5) * 0.8 : 1;
      ctx.globalAlpha = Math.min(1, (hoverAktiv ? 0.25 : 0.75) * (0.35 + Math.max(0, tiefe) * 0.65) * Math.sin(Math.PI * Math.min(1, u0)) * pG);
      ctx.fillStyle = farbe;
      ctx.shadowColor = farbe;
      ctx.shadowBlur = 9 * pG;
      ctx.beginPath();
      ctx.arc(x, y, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };

  const zeichne = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    const hintergrund = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
    hintergrund.addColorStop(0, "rgba(38,30,75,0.16)");
    hintergrund.addColorStop(0.48, "rgba(8,12,28,0.05)");
    hintergrund.addColorStop(1, "rgba(0,0,0,0.34)");
    ctx.fillStyle = hintergrund;
    ctx.fillRect(0, 0, w, h);
    // Static neutral vignette BEFORE labels and navigation overlays.
    if (traumRef?.current) {
      ctx.save();
      const rand = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.max(w, h) * .72);
      rand.addColorStop(0, "rgba(0,0,0,0)"); rand.addColorStop(1, "rgba(0,0,0,.3)");
      ctx.fillStyle = rand; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = "rgba(167,139,250,0.055)";
    ctx.lineWidth = 1;
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, ring * Math.min(w, h) * 0.105, ring * Math.min(w, h) * 0.055, -0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    const projMap = new Map(projekte.map((p) => [p.k.id, p]));
    const hover = hoverRef.current;
    const anker = hover ?? fokus; // Hover ODER fokussierter Knoten hebt sein Netz hervor
    const nb = anker ? nachbarn(anker.id) : null;
    // 🔍/⭐ Filter: Suchtreffer bzw. Favoriten leuchten, alles andere dimmt
    const q = sucheRef.current.trim().toLowerCase();
    const nurF = favRef.current;
    const passt = (k: UniKnoten) =>
      (!q || k.typ === "zentrum" || k.titel.toLowerCase().includes(q))
      && (!nurF || k.favorit || k.typ === "hub" || k.typ === "zentrum");

    // Kanten: gebogene Fasern + schimmernde Partikel-Strömе entlang der Kurve.
    // 🧵 Nutzer-Einstellungen (Stärke/Strichart/Glow/Fluss) live aus dem Ref.
    const ks = kantenRef.current;
    ctx.setLineDash(ks.strich === "dash" ? [7, 5] : ks.strich === "dot" ? [1.5, 5] : []);
    const beam = ks.strich === "beam";
    const baseBlur = beam ? Math.max(6, ks.glow) : ks.glow;
    ctx.shadowBlur = baseBlur;
    const pfadAn = pfadAktivRef.current;
    kanten.forEach((e, i) => {
      if (relationAusRef.current.has(e.art)) return;
      const a = projMap.get(e.von), b = projMap.get(e.zu);
      if (!a || !b) return;
      const aktiv = anker && (e.von === anker.id || e.zu === anker.id);
      // 🧭 #11 Pfad: die Kanten des kürzesten Pfads leuchten golden, der Rest dimmt
      const aufPfad = pfadAn && pfadKantenRef.current.has(i);
      const tiefe = (a.depth + b.depth) / 2;
      // #245 Beziehungsstärke → dünner/blasser bei schwacher, kräftiger bei starker
      // Verbindung (Gewicht 0..1). Nur auf die Grund-Kante; aktive/Pfad-Kanten
      // behalten ihre Hervorhebung. Bei ausgeschaltetem Regler neutral (1.0).
      const gFaktor = kantenGewichtRef.current ? 0.55 + (gewichtRef.current[i] ?? 0.5) * 0.8 : 1;
      const basisAlpha = aktiv ? 0.8 : Math.max(0.035, 0.055 + tiefe * 0.1) * (anker ? 0.3 : 1);
      const alpha = pfadAn
        ? (aufPfad ? 0.98 : 0.03)
        : basisAlpha * (aktiv ? 1 : gFaktor);
      const farbe = aufPfad ? "#fbbf24" : kantenFarbe(e.art);
      const c = kurvenPunkt(a, b, i, 0.5);
      ctx.strokeStyle = hexA(farbe, alpha * (e.art === "struktur" ? 0.65 : 1));
      if (beam || ks.glow > 0 || aufPfad) ctx.shadowColor = farbe;
      if (aufPfad) ctx.shadowBlur = Math.max(baseBlur, 10);
      // 🧵 Stärke einstellbar; Beam etwas dicker; aktive/Pfad-Kante hervorgehoben;
      // #245: Grund-Kante zusätzlich mit der Beziehungsstärke skaliert.
      ctx.lineWidth = (aufPfad ? 2.4 : aktiv ? 1.4 : 0.7 * gFaktor) * ks.staerke * (beam ? 1.6 : 1);
      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.quadraticCurveTo(c.cx, c.cy, b.sx, b.sy);
      ctx.stroke();
      if (aufPfad) ctx.shadowBlur = baseBlur;
      // Partikel-Faser (Referenz: Ströme aus Lichtpünktchen statt Volltonlinie)
      // #244: FPS-Drossel dünnt die Partikel je Faser aus, wenn die Bildrate einbricht.
      const d = Math.hypot(b.sx - a.sx, b.sy - a.sy);
      const n = Math.min(14, Math.floor((d / 22) * fpsFaktor));
      if (n > 1 && !flachRef.current && ks.fluss && (!pfadAn || aufPfad)) {
        ctx.fillStyle = farbe;
        for (let sIdx = 1; sIdx < n; sIdx++) {
          const u = sIdx / n;
          const pkt = kurvenPunkt(a, b, i, u);
          const schimmer = reduce ? 0.5 : 0.3 + 0.7 * Math.abs(Math.sin(t * 0.0016 + i * 2.1 + sIdx * 0.9));
          ctx.globalAlpha = Math.min(1, alpha * 1.7) * schimmer;
          ctx.fillRect(pkt.x, pkt.y, 1.1, 1.1);
        }
        ctx.globalAlpha = 1;
      }
    });
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Licht-Pulse über den Kanten (aus bei reduced-motion + Leistungs-Modus; ⏸ friert ein)
    if (!reduce && !flachRef.current) {
      if (!pauseRef.current) fuellePulse(t);
      zeichnePulse(t, projMap, !!anker);
    }

    // Knoten (hinten → vorn)
    const pfadNodeAn = pfadAktivRef.current;
    for (const pr of projekte) {
      const { k, sx, sy, depth, scale } = pr;
      const dim0 = (anker && anker.id !== k.id && !nb!.has(k.id)) || !passt(k)
        || (pfadNodeAn && k.typ !== "zentrum" && !pfadIdsRef.current.has(k.id))
        || (markierRef.current.size > 0 && k.typ !== "zentrum" && !markierRef.current.has(k.id));
      if (k.typ === "zentrum") {
        // Das Zentrum ist ein schwarzes Loch — außer Sonnensystem (Sonne) / Neuronal (Neuro-Kern)
        if (stil === "sonnensystem") zeichneSonne(sx, sy, 13 * scale, t, !!dim0);
        else if (stil === "neuronal") zeichneNeuroKern(sx, sy, 12 * scale, t, !!dim0);
        else zeichneSchwarzesLoch(sx, sy, 15 * scale, t, !!dim0);
        ctx.textAlign = "center";
        ctx.globalAlpha = dim0 ? 0.25 : 0.95;
        ctx.fillStyle = "#f5f7ff";
        ctx.font = "700 12px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText("RED OS", sx, sy - 15 * scale - 30);
        ctx.globalAlpha = dim0 ? 0.15 : 0.55;
        ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText(`${knoten.length - 1} KNOTEN · ${kanten.length} FASERN`, sx, sy - 15 * scale - 19);
        ctx.globalAlpha = 1;
        continue;
      }
      const dim = dim0 as boolean;
      const r = zeichneNeuron(pr, !!dim, t);
      if (iconsRef?.current && !dim && k.typ !== "hub" && depth > .05) {
        ctx.save();
        ctx.globalAlpha = .85; ctx.font = `${Math.max(8, 9 * scale)}px system-ui, sans-serif`; ctx.textAlign = "left";
        ctx.fillText(UNI_TYP_ICON[k.typ] ?? "•", sx + r + 3, sy - r - 2);
        ctx.restore();
      }
      // 🔍 Suchtreffer: Cyan-Ring um passende Knoten (Zentrum ist oben schon raus)
      if (q && k.titel.toLowerCase().includes(q)) {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // 🧭 #11 Pfad: goldener Ring um die Knoten des kürzesten Pfads
      if (pfadNodeAn && pfadIdsRef.current.has(k.id)) {
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      // 🩺 Graph-Pflege-Markierung: cyaner Ring um die aus dem Dashboard gezeigten Knoten
      if (markierRef.current.size > 0 && markierRef.current.has(k.id)) {
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx, sy, r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      // Labels im Referenz-Stil: Monospace, Hubs mit echter Statistik
      if (k.typ === "hub") {
        const anzahl = knotenJeHub.get(k.id) || 0;
        const akt = ((k.grad / totalKanten) * 100).toFixed(1);
        ctx.textAlign = "center";
        ctx.globalAlpha = dim ? 0.25 : 0.95;
        ctx.fillStyle = farbeVon(k);
        ctx.font = "700 11px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText(k.titel.toUpperCase(), sx, sy - r * 2.2 - 14);
        ctx.globalAlpha = dim ? 0.15 : 0.6;
        ctx.fillStyle = "#e6eaf5";
        ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
        ctx.fillText(`${anzahl} KNOTEN · AKTIVITÄT ${akt}%`, sx, sy - r * 2.2 - 3);
        ctx.globalAlpha = 1;
      } else if (anker?.id === k.id || (!hover && depth > 0.35 && k.grad >= 3)) {
        ctx.textAlign = "center";
        ctx.globalAlpha = dim ? 0.2 : 0.9;
        ctx.fillStyle = "#e6eaf5";
        ctx.font = "10px ui-monospace, SFMono-Regular, monospace";
        const name = k.titel.length > 24 ? k.titel.slice(0, 23) + "…" : k.titel;
        const tx = `${UNI_TYP_ICON[k.typ]} ${name}`;
        ctx.fillText(tx, sx, sy - r - 7);
        ctx.globalAlpha = 1;
      }
    }

    // 🗺 #13 Mini-Map: kompakte Draufsicht (px/pz) unten rechts — Orientierung
    // im großen Netz; Hubs größer, Pfad-Knoten golden. Auf schmalen Screens aus.
    if (minimapRef.current && w > 560) {
      const mw = 132, mh = 96, pad = 12;
      const ox = w - mw - pad, oy = h - mh - pad;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "rgba(8,12,24,0.72)";
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(ox, oy, mw, mh);
      ctx.fill();
      ctx.stroke();
      const RR = 1.5;
      const mx = (px: number) => ox + mw / 2 + (px / RR) * (mw / 2 - 6);
      const my = (pz: number) => oy + mh / 2 + (pz / RR) * (mh / 2 - 6);
      for (const k of knoten) {
        if (k.typ === "zentrum" || ausRef.current.has(k.typ)) continue;
        const p = positionen.pos.get(k.id);
        if (!p) continue;
        const aufPfad = pfadAktivRef.current && pfadIdsRef.current.has(k.id);
        ctx.fillStyle = aufPfad ? "#fbbf24" : k.typ === "hub" ? farbeVon(k) : hexA(farbeVon(k), 0.7);
        ctx.beginPath();
        ctx.arc(mx(p.x), my(p.z), aufPfad ? 2.6 : k.typ === "hub" ? 2.4 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#94a3b8";
      ctx.font = "8px ui-monospace, SFMono-Regular, monospace";
      ctx.textAlign = "left";
      ctx.fillText("MINI-MAP · DRAUFSICHT", ox + 6, oy + 11);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };

  const findeHover = () => {
    if (mausX < 0) return null;
    let best: Proj | null = null;
    let bestD = 169; // 13px²
    for (const pr of projekte) {
      const dx = pr.sx - mausX, dy = pr.sy - mausY;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = pr; }
    }
    return best?.k ?? null;
  };

  // 🎯 Fokus-Flug auf einen Knoten: Kamera gleitet hin (bandbewusst),
  // Netz leuchtet auf, Aktivierungswelle läuft über seine Kanten.
  const fliegeAn = (k: UniKnoten) => {
    // 500er #227: Ausgangspunkt merken ("" = Übersicht) — außer beim Zurück-Flug selbst
    if (!zurueckFlugRef.current && fokus?.id !== k.id) {
      historieRef.current.push(fokus ? fokus.id : "");
      if (historieRef.current.length > 20) historieRef.current.shift();
      setHistLen(historieRef.current.length);
    }
    zurueckFlugRef.current = false;
    fokus = k;
    const p = positionen.pos.get(k.id);
    if (p) {
      const bd = positionen.band.get(k.id);
      if (bd && !reduce) {
        // kreisende Knoten: Ziel = aktuelle (rotierte) Position
        const th = (simT * 0.00008) / Math.pow(bd, 1.5);
        const cB = Math.cos(th), sB = Math.sin(th);
        blickZiel = { x: p.x * cB - p.z * sB, y: p.y, z: p.x * sB + p.z * cB };
      } else blickZiel = { ...p };
    }
    zoomZiel = k.typ === "zentrum" ? 1.15 : 1.85;
    setFokusInfo(k);
    impulsAuf(k.id);
  };

  // HUD: ◎ Zentrieren setzt Kamera + Fokus zurück (Referenz: CENTER);
  // fliegeZu = Fokus-Flug per Suche (Enter)
  steuerRef.current = {
    zentrieren: () => {
      fokus = null;
      setFokusInfo(null);
      blickZiel = { x: 0, y: 0, z: 0 };
      zoomZiel = 1;
      yaw = yaw0; pitch = pitch0; yawVel = 0; pitchVel = 0;
    },
    fliegeZu: (id: string) => {
      const k = knoten.find((x) => x.id === id);
      if (k) fliegeAn(k);
    },
    // neu #11: Zoom-Buttons — gleiche Grenzen wie das Mausrad
    zoomen: (faktor: number) => { zoomZiel = Math.max(0.55, Math.min(2.6, zoomZiel * faktor)); },
  };

  let raf = 0;
  const loop = (t: number) => {
    const dt = letztesT ? Math.min(250, t - letztesT) : 16; // 250: auch bei <10fps läuft die Sim in Echtzeit
    letztesT = t;
    // #244 FPS-Wächter: gleitende Bildrate (EMA) über alle echten Frames; ein einzelner
    // Ruckler (z. B. Tab-Rückkehr) wird durch EMA + 2,5s-Schwelle nicht zur Fehlauslösung.
    // Bleibt sie ~2,5s unter 30 fps → drosseln, erholt sie sich ~4s über 45 fps → zurück.
    if (dt > 0) {
      fps += (1000 / dt - fps) * 0.1;
      if (fps < 30) { fpsUnter += dt; fpsUeber = 0; }
      else if (fps > 45) { fpsUeber += dt; fpsUnter = 0; }
      else { fpsUnter = 0; fpsUeber = 0; }
      if (!fpsGedrosselt && fpsUnter > 2500) { fpsGedrosselt = true; fpsFaktor = 0.4; setGedrosselt(true); }
      else if (fpsGedrosselt && fpsUeber > 4000) { fpsGedrosselt = false; fpsFaktor = 1; setGedrosselt(false); }
    }
    if (!pauseRef.current) simT += dt; // ⏸ friert Drift/Fasern/Pulse ein
    if (!dragging) {
      yaw += yawVel; pitch += pitchVel;
      yawVel *= 0.95; pitchVel *= 0.95;
      // Auto-Rotation, zeitbasiert (fps-unabhängig), Intensität skaliert — aus bei
      // DNA/Zeitachse (Seitenansicht = Lese-Perspektive), reduced-motion, Leistungs-Modus
      if (!reduce && !flachRef.current && !pauseRef.current && Math.abs(yawVel) < 0.0004
        && stil !== "dna" && stil !== "zeitachse") yaw += 0.00014 * dt * bewegungRef.current * graphTraumFaktor(traumRef?.current ?? false, "rotation");
    }
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
    // Kamera gleitet weich zu Fokus-Ziel und Zoom-Ziel — zeitbasiert,
    // damit der Flug auch bei niedriger fps gleich lang dauert
    const glatt = glaettung(dt);
    blick.x += (blickZiel.x - blick.x) * glatt;
    blick.y += (blickZiel.y - blick.y) * glatt;
    blick.z += (blickZiel.z - blick.z) * glatt;
    zoom += (zoomZiel - zoom) * glatt;
    // 🧠 Neuronale Kaskade: fällige Folge-Feuerungen auslösen; im Neuronal-Modus
    // zusätzlich spontan feuern (Ruhe-Aktivität eines lebenden Netzes). Rate skaliert.
    if (!pauseRef.current && !reduce && !flachRef.current) {
      if (geplant.length) {
        const faellig = geplant.filter((g) => g.zeit <= simT);
        if (faellig.length) {
          geplant = geplant.filter((g) => g.zeit > simT);
          for (const g of faellig) feuere(g.id, simT, g.hop);
        }
      }
      if (stil === "neuronal" && simT >= naechsteSpontan && datenIds.length) {
        feuere(datenIds[Math.floor(pulsRnd() * datenIds.length)], simT, 3);
        naechsteSpontan = simT + (850 + pulsRnd() * 1300) / (bewegungRef.current * graphTraumFaktor(traumRef?.current ?? false));
      }
    }
    projiziere(simT);
    const hv = findeHover();
    if (hv?.id !== hoverRef.current?.id) {
      hoverRef.current = hv;
      setHoverInfo(hv);
    }
    canvas.style.cursor = hv ? "pointer" : dragging ? "grabbing" : "grab";
    zeichne(simT);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  const onDown = (e: PointerEvent) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    mausX = e.clientX - rect.left; mausY = e.clientY - rect.top;
    if (dragging) {
      yawVel = (e.clientX - lastX) * 0.005;
      pitchVel = (e.clientY - lastY) * 0.004;
      yaw += yawVel; pitch += pitchVel;
      lastX = e.clientX; lastY = e.clientY;
    }
  };
  const onUp = () => { dragging = false; };
  const onLeave = () => { mausX = -1; mausY = -1; };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    zoomZiel = Math.max(0.55, Math.min(2.6, zoomZiel * (e.deltaY < 0 ? 1.08 : 0.93)));
  };
  const onClick = (e: MouseEvent) => {
    // Ziel direkt aus den Klick-Koordinaten bestimmen (nicht aus dem
    // Hover-Ref: das hinkt einen Frame hinterher, und Touch hat kein Hover)
    const rect = canvas.getBoundingClientRect();
    mausX = e.clientX - rect.left;
    mausY = e.clientY - rect.top;
    const k = findeHover();
    if (!k) {
      // Klick ins Leere → zurückfliegen
      if (fokus) {
        fokus = null;
        blickZiel = { x: 0, y: 0, z: 0 };
        zoomZiel = 1;
        setFokusInfo(null);
      }
      return;
    }
    if (fokus?.id === k.id) {
      // Zweiter Klick auf den fokussierten Knoten → Bereich öffnen
      if (k.typ === "ghost") {
        showToast(`„${k.titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
        onNavigate("knowledge");
        return;
      }
      merkeGraphFokus(k);
      onNavigate(k.tab);
      return;
    }
    // Erster Klick → Fokus-Flug: Kamera gleitet hin, Netz leuchtet auf,
    // 💥 Aktivierungswelle läuft über die Kanten des Knotens
    letzterKlick = k;
    fliegeAn(k);
  };
  // 500er #246: Doppelklick = Fokus + Öffnen in einem. Fällt der zweite
  // Klick wegen des Kamera-Flugs ins Leere, zählt der zuletzt getroffene Knoten.
  let letzterKlick: UniKnoten | null = null;
  const onDblClick = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    mausX = e.clientX - rect.left;
    mausY = e.clientY - rect.top;
    const k = findeHover() ?? letzterKlick;
    if (!k || k.typ === "zentrum") return;
    if (k.typ === "ghost") {
      showToast(`„${k.titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
      onNavigate("knowledge");
      return;
    }
    merkeGraphFokus(k);
    onNavigate(k.tab);
  };
  canvas.addEventListener("dblclick", onDblClick);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("click", onClick);

  return () => {
    kameraRef.current = { stil, yaw, pitch, zoom, blick: { ...blick } }; // Kamera für den Neustart merken
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    canvas.removeEventListener("dblclick", onDblClick);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("click", onClick);
  };
}
