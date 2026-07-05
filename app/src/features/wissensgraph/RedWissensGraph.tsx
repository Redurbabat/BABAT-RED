import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../hooks/useDB";
import { AuroraBackground } from "../../components/wow/AuroraBackground";
import { baueUniversum, GRAPH_STILE, UNI_FARBEN, UNI_TYP_LABEL } from "./UniversumGraph";
import type { GraphStil, UniKnoten, UniTyp } from "./UniversumGraph";
import type { TabId } from "../../app/redOsSpaces";

/* ============================================================
 * 🌌 RED Universum-Graph — das zweite Gehirn in echtem 3D.
 * ALLE Daten (Notizen, Tags, Ziele, Fächer, Karten, Gewohnheiten,
 * Bücher, Rezepte, Kontakte, Orte) als eine verbundene Galaxie:
 * Zentrum „RED OS" → Space-Hubs → Einträge, plus echte Querkanten
 * ([[Wikilinks]], #tags, Tag↔Eintrag-Treffer quer durch die Spaces).
 *
 * Echtes 3D ohne WebGL/Pakete: deterministisches Cluster-Layout auf
 * Kugeln + 3D-Kräfte-Entspannung (einmal vorberechnet), dann
 * Perspektiv-Projektion auf Canvas 2D mit Tiefen-Nebel und Glow.
 * Ziehen dreht (mit Schwung), Mausrad zoomt, Klick springt in den
 * Bereich. Auto-Rotation aus bei prefers-reduced-motion.
 * ============================================================ */

type P3 = { x: number; y: number; z: number };

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

export function RedWissensGraph({ showToast, onNavigate }: {
  showToast: (m: string) => void; onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const { knoten, kanten, gekappt } = useMemo(() => baueUniversum(db), [db]);
  const [aus, setAus] = useState<Set<UniTyp>>(new Set());
  const [hoverInfo, setHoverInfo] = useState<UniKnoten | null>(null);
  const [fokusInfo, setFokusInfo] = useState<UniKnoten | null>(null);
  // ⏸ HUD-Steuerung (wie in der Referenz: PAUSE / CENTER)
  const [pausiert, setPausiert] = useState(false);
  const pauseRef = useRef(false);
  pauseRef.current = pausiert;
  const steuerRef = useRef<{ zentrieren: () => void } | null>(null);
  // 🗺️ Graph-Stil (RED OS S8): Galaxy (Kräfte), Kugel, Scheibe, Baum
  const [stil, setStil] = useState<GraphStil>(() => {
    try {
      const v = localStorage.getItem("redOs.graphStil") as GraphStil | null;
      return v && GRAPH_STILE.some((s) => s.id === v) ? v : "galaxy";
    } catch { return "galaxy"; }
  });
  const stilWechseln = (v: GraphStil) => {
    setStil(v);
    try { localStorage.setItem("redOs.graphStil", v); } catch { /* Session-only */ }
  };

  /* ---------- Layout: Cluster-Kugeln + Kräfte-Entspannung (einmalig) ----------
   * Stil-Varianten: galaxy (Kräfte), scheibe (galaxy, flachgedrückt wie eine
   * Akkretionsscheibe), kugel (alle Daten auf einer Fibonacci-Sphäre),
   * baum (Hierarchie: Zentrum → Hubs → Einträge in Ebenen). */
  const positionen = useMemo(() => {
    const pos = new Map<string, P3>();
    const hubs = knoten.filter((k) => k.typ === "hub");
    const gold0 = Math.PI * (1 + Math.sqrt(5));

    if (stil === "kugel") {
      pos.set("zentrum", { x: 0, y: 0, z: 0 });
      hubs.forEach((h, i) => {
        const phi = (i / Math.max(1, hubs.length)) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(phi) * 0.5, y: (hash(h.id) - 0.5) * 0.4, z: Math.sin(phi) * 0.5 });
      });
      const daten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
      const N = Math.max(1, daten.length);
      daten.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
        const phi = gold0 * i;
        pos.set(k.id, { x: Math.sin(theta) * Math.cos(phi) * 1.05, y: Math.sin(theta) * Math.sin(phi) * 1.05, z: Math.cos(theta) * 1.05 });
      });
      return pos;
    }

    if (stil === "baum") {
      pos.set("zentrum", { x: 0, y: -1.05, z: 0 });
      const nHubs = Math.max(1, hubs.length);
      hubs.forEach((h, i) => {
        pos.set(h.id, { x: (i / (nHubs - 1 || 1) - 0.5) * 2.2, y: -0.35, z: (hash(h.id) - 0.5) * 0.3 });
      });
      const jeHub0 = new Map<string, UniKnoten[]>();
      for (const k of knoten) {
        if (k.typ === "hub" || k.typ === "zentrum") continue;
        (jeHub0.get(k.hub) ?? jeHub0.set(k.hub, []).get(k.hub)!).push(k);
      }
      for (const [hubId, kinder] of jeHub0) {
        const hp = pos.get(hubId) ?? { x: 0, y: -0.35, z: 0 };
        const proZeile = 4;
        kinder.forEach((k, i) => {
          const zeile = Math.floor(i / proZeile);
          const spalte = i % proZeile;
          pos.set(k.id, {
            x: hp.x + (spalte / (proZeile - 1) - 0.5) * 0.75,
            y: 0.25 + zeile * 0.28,
            z: hp.z + (hash(k.id) - 0.5) * 0.35,
          });
        });
      }
      return pos;
    }
    const hubPos = new Map<string, P3>();
    hubs.forEach((h, i) => {
      const phi = (i / Math.max(1, hubs.length)) * Math.PI * 2;
      const y = (hash(h.id) - 0.5) * 0.7;
      const p = { x: Math.cos(phi), y, z: Math.sin(phi) };
      hubPos.set(h.id, p);
      pos.set(h.id, p);
    });
    pos.set("zentrum", { x: 0, y: 0, z: 0 });

    // Kinder um ihren Hub streuen (Fibonacci-Kugel, deterministisch)
    const jeHub = new Map<string, UniKnoten[]>();
    for (const k of knoten) {
      if (k.typ === "hub" || k.typ === "zentrum") continue;
      const liste = jeHub.get(k.hub) || [];
      liste.push(k);
      jeHub.set(k.hub, liste);
    }
    const gold = Math.PI * (1 + Math.sqrt(5));
    for (const [hubId, kinder] of jeHub) {
      const zentrumP = hubPos.get(hubId) || { x: 0, y: 0, z: 0 };
      const N = kinder.length;
      kinder.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / N);
        const phi = gold * i + hash(k.id) * 0.35;
        const r = 0.34 + hash(k.id + "r") * 0.22;
        pos.set(k.id, {
          x: zentrumP.x + Math.sin(theta) * Math.cos(phi) * r,
          y: zentrumP.y + Math.sin(theta) * Math.sin(phi) * r,
          z: zentrumP.z + Math.cos(theta) * r,
        });
      });
    }

    // Kräfte-Entspannung: Federn ziehen Verbundenes zusammen,
    // leichte Abstoßung entzerrt — Querkanten formen so echte Brücken.
    const ids = knoten.map((k) => k.id);
    const index = new Map(ids.map((id, i) => [id, i]));
    const p = ids.map((id) => ({ ...(pos.get(id) || { x: 0, y: 0, z: 0 }) }));
    const fest = new Set([index.get("zentrum") ?? -1]); // Zentrum bleibt im Ursprung
    const kantenIdx = kanten
      .map((e) => [index.get(e.von), index.get(e.zu)] as [number | undefined, number | undefined])
      .filter((e): e is [number, number] => e[0] !== undefined && e[1] !== undefined);
    for (let it = 0; it < 90; it++) {
      // Federn
      for (const [a, b] of kantenIdx) {
        const dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, dz = p[b].z - p[a].z;
        const d = Math.max(0.001, Math.hypot(dx, dy, dz));
        const kraft = (d - 0.42) * 0.02;
        const fx = (dx / d) * kraft, fy = (dy / d) * kraft, fz = (dz / d) * kraft;
        if (!fest.has(a)) { p[a].x += fx; p[a].y += fy; p[a].z += fz; }
        if (!fest.has(b)) { p[b].x -= fx; p[b].y -= fy; p[b].z -= fz; }
      }
      // Abstoßung (alle Paare — n ist gekappt, das bleibt flott);
      // fixierte Knoten (Zentrum) stoßen ab, bewegen sich aber nicht.
      for (let i = 0; i < p.length; i++) {
        for (let j = i + 1; j < p.length; j++) {
          const dx = p[j].x - p[i].x, dy = p[j].y - p[i].y, dz = p[j].z - p[i].z;
          const d2 = Math.max(0.004, dx * dx + dy * dy + dz * dz);
          if (d2 > 1) continue;
          const kraft = 0.0016 / d2;
          const d = Math.sqrt(d2);
          const fx = (dx / d) * kraft, fy = (dy / d) * kraft, fz = (dz / d) * kraft;
          if (!fest.has(i)) { p[i].x -= fx; p[i].y -= fy; p[i].z -= fz; }
          if (!fest.has(j)) { p[j].x += fx; p[j].y += fy; p[j].z += fz; }
        }
      }
      // sanfte Zentrums-Gravitation gegen Wegdriften
      for (let i = 0; i < p.length; i++) {
        if (fest.has(i)) continue;
        p[i].x *= 0.998; p[i].y *= 0.998; p[i].z *= 0.998;
      }
    }
    ids.forEach((id, i) => pos.set(id, p[i]));
    // 💿 Scheibe: das Galaxy-Layout flachdrücken — wie eine Akkretionsscheibe
    if (stil === "scheibe") {
      for (const [id, q] of pos) {
        if (id === "zentrum") continue;
        pos.set(id, { x: q.x * 1.15, y: q.y * 0.1, z: q.z * 1.15 });
      }
    }
    return pos;
  }, [knoten, kanten, stil]);

  /* ---------- Canvas-Renderer mit Interaktion ---------- */
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<UniKnoten | null>(null);
  const ausRef = useRef(aus);
  ausRef.current = aus;

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth; h = Math.max(420, Math.min(640, window.innerHeight - 320));
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let yaw = 0.6, pitch = -0.28, zoom = 1;
    // Sim-Zeit: friert bei ⏸ ein (Kamera/Hover laufen weiter)
    let simT = 0, letztesT = 0;
    const knotenJeHub = new Map<string, number>();
    for (const k of knoten) {
      if (k.typ !== "hub" && k.typ !== "zentrum") knotenJeHub.set(k.hub, (knotenJeHub.get(k.hub) || 0) + 1);
    }
    const totalKanten = Math.max(1, kanten.length);
    const hexA = (hex: string, a: number) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
    };
    let yawVel = 0, pitchVel = 0;
    let dragging = false, lastX = 0, lastY = 0;
    let mausX = -1, mausY = -1;
    // 🎯 Fokus-Flug: Kamera gleitet zu einem Knoten (Look-at + Zoom)
    let fokus: UniKnoten | null = null;
    let blick = { x: 0, y: 0, z: 0 };
    let blickZiel = { x: 0, y: 0, z: 0 };
    let zoomZiel = 1;

    const sichtbar = () => knoten.filter((k) => !ausRef.current.has(k.typ));

    type Proj = { k: UniKnoten; sx: number; sy: number; depth: number; scale: number };
    let projekte: Proj[] = [];

    const projiziere = (t: number) => {
      const R = Math.min(w, h) * 0.42 * zoom;
      const cx = w / 2, cy = h / 2, f = 2.7;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cP = Math.cos(pitch), sP = Math.sin(pitch);
      projekte = [];
      for (const k of sichtbar()) {
        const p = positionen.get(k.id);
        if (!p) continue;
        let x = p.x - blick.x, y = p.y - blick.y, z = p.z - blick.z;
        // Sanfte Orbital-Drift: alles schwebt minimal ums Zentrum (nicht bei reduced-motion)
        if (!reduce && k.typ !== "zentrum") {
          const ph = hash(k.id) * Math.PI * 2;
          x += Math.sin(t * 0.00023 + ph) * 0.016;
          y += Math.cos(t * 0.00019 + ph * 1.7) * 0.012;
          z += Math.sin(t * 0.00021 + ph * 0.6) * 0.016;
        }
        [x, z] = [x * cY - z * sY, x * sY + z * cY];
        [y, z] = [y * cP - z * sP, y * sP + z * cP];
        const scale = f / (f - z);
        projekte.push({ k, sx: cx + x * R * scale, sy: cy + y * R * scale, depth: z, scale });
      }
      projekte.sort((a, b) => a.depth - b.depth);
      // Debug-/Test-Handle (wie window.__redAtlasKarte beim Atlas)
      (window as unknown as { __uniGraph?: unknown }).__uniGraph = {
        knoten: projekte.map((x) => ({ id: x.k.id, titel: x.k.titel, sx: x.sx, sy: x.sy })),
      };
    };

    const nachbarn = (id: string) => {
      const s = new Set<string>();
      for (const e of kanten) { if (e.von === id) s.add(e.zu); if (e.zu === id) s.add(e.von); }
      return s;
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

    /* 🧵 Kanten als gebogene Fasern: deterministische Biegung je Kante,
     * quadratische Bézier-Auswertung für Linie, Partikel und Pulse. */
    const biegung = (i: number) => hash("kante" + i) - 0.5;
    const kurvenPunkt = (a: Proj, b: Proj, i: number, u: number) => {
      const dx = b.sx - a.sx, dy = b.sy - a.sy;
      const d = Math.max(1, Math.hypot(dx, dy));
      const o = biegung(i) * Math.min(70, d * 0.35);
      const cx2 = (a.sx + b.sx) / 2 + (-dy / d) * o;
      const cy2 = (a.sy + b.sy) / 2 + (dx / d) * o;
      const v = 1 - u;
      return { x: v * v * a.sx + 2 * v * u * cx2 + u * u * b.sx, y: v * v * a.sy + 2 * v * u * cy2 + u * u * b.sy, cx: cx2, cy: cy2 };
    };

    /* 💥 Neuron-Knoten (Nutzer-Referenz „Second Brain"): heller Kern-Glow
     * plus feine Faser-Strahlen, die im Takt der Sim-Zeit atmen. */
    const zeichneNeuron = (pr: Proj, dim: boolean, tSim: number) => {
      const { k, sx, sy, depth, scale } = pr;
      const istHub = k.typ === "hub";
      const r = (istHub ? 7.5 : 3 + Math.min(6, k.grad * 0.8)) * scale * 0.9;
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
        ctx.strokeStyle = hexA(k.farbe, tiefenA * 0.5 * puls);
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
      g.addColorStop(0.3, hexA(k.farbe, 0.75 * tiefenA));
      g.addColorStop(1, hexA(k.farbe, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (k.typ === "ghost") {
        ctx.globalAlpha = dim ? 0.15 : 0.7;
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = k.farbe;
        ctx.lineWidth = 1;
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
      const ziel = Math.min(24, Math.ceil(kanten.length / 3));
      while (pulse.length < ziel) {
        pulse.push({ kante: Math.floor(pulsRnd() * kanten.length), start: t + pulsRnd() * 1200, dauer: 1300 + pulsRnd() * 1800 });
      }
      pulse = pulse.filter((p) => t < p.start + p.dauer);
    };
    const zeichnePulse = (t: number, projMap: Map<string, Proj>, hoverAktiv: boolean) => {
      for (const p of pulse) {
        if (t < p.start) continue;
        const e = kanten[p.kante];
        const a = projMap.get(e.von), b = projMap.get(e.zu);
        if (!a || !b) continue;
        const u0 = (t - p.start) / p.dauer;
        const u = u0 * u0 * (3 - 2 * u0); // ease-in-out
        const pkt = kurvenPunkt(a, b, p.kante, u);
        const x = pkt.x, y = pkt.y;
        const tiefe = a.depth + (b.depth - a.depth) * u;
        const farbe = b.k.farbe;
        ctx.globalAlpha = (hoverAktiv ? 0.25 : 0.75) * (0.35 + Math.max(0, tiefe) * 0.65) * Math.sin(Math.PI * Math.min(1, u0));
        ctx.fillStyle = farbe;
        ctx.shadowColor = farbe;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(x, y, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    const zeichne = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const projMap = new Map(projekte.map((p) => [p.k.id, p]));
      const hover = hoverRef.current;
      const anker = hover ?? fokus; // Hover ODER fokussierter Knoten hebt sein Netz hervor
      const nb = anker ? nachbarn(anker.id) : null;

      // Kanten: gebogene Fasern + schimmernde Partikel-Strömе entlang der Kurve
      kanten.forEach((e, i) => {
        const a = projMap.get(e.von), b = projMap.get(e.zu);
        if (!a || !b) return;
        const aktiv = anker && (e.von === anker.id || e.zu === anker.id);
        const tiefe = (a.depth + b.depth) / 2;
        const alpha = aktiv ? 0.8 : Math.max(0.035, 0.055 + tiefe * 0.1) * (anker ? 0.3 : 1);
        const farbe = e.art === "link" ? "#c4b5fd" : e.art === "tag" ? "#f0abfc" : "#94a3b8";
        const c = kurvenPunkt(a, b, i, 0.5);
        ctx.strokeStyle = hexA(farbe, alpha * (e.art === "struktur" ? 0.65 : 1));
        ctx.lineWidth = aktiv ? 1.4 : 0.7;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(c.cx, c.cy, b.sx, b.sy);
        ctx.stroke();
        // Partikel-Faser (Referenz: Ströme aus Lichtpünktchen statt Volltonlinie)
        const d = Math.hypot(b.sx - a.sx, b.sy - a.sy);
        const n = Math.min(14, Math.floor(d / 22));
        if (n > 1) {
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

      // Licht-Pulse über den Kanten (nicht bei reduced-motion; ⏸ friert ein)
      if (!reduce) {
        if (!pauseRef.current) fuellePulse(t);
        zeichnePulse(t, projMap, !!anker);
      }

      // Knoten (hinten → vorn)
      for (const pr of projekte) {
        const { k, sx, sy, depth, scale } = pr;
        const dim0 = anker && anker.id !== k.id && !nb!.has(k.id);
        if (k.typ === "zentrum") {
          // Das Zentrum ist ein schwarzes Loch — alles kreist darum
          zeichneSchwarzesLoch(sx, sy, 15 * scale, t, !!dim0);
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
        // Labels im Referenz-Stil: Monospace, Hubs mit echter Statistik
        if (k.typ === "hub") {
          const anzahl = knotenJeHub.get(k.id) || 0;
          const akt = ((k.grad / totalKanten) * 100).toFixed(1);
          ctx.textAlign = "center";
          ctx.globalAlpha = dim ? 0.25 : 0.95;
          ctx.fillStyle = k.farbe;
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
          const tx = k.titel.length > 24 ? k.titel.slice(0, 23) + "…" : k.titel;
          ctx.fillText(tx, sx, sy - r - 7);
          ctx.globalAlpha = 1;
        }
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

    // HUD: ◎ Zentrieren setzt Kamera + Fokus zurück (Referenz: CENTER)
    steuerRef.current = {
      zentrieren: () => {
        fokus = null;
        setFokusInfo(null);
        blickZiel = { x: 0, y: 0, z: 0 };
        zoomZiel = 1;
        yaw = 0.6; pitch = -0.28; yawVel = 0; pitchVel = 0;
      },
    };

    let raf = 0;
    const loop = (t: number) => {
      const dt = letztesT ? Math.min(250, t - letztesT) : 16; // 250: auch bei <10fps läuft die Sim in Echtzeit
      letztesT = t;
      if (!pauseRef.current) simT += dt; // ⏸ friert Drift/Fasern/Pulse ein
      if (!dragging) {
        yaw += yawVel; pitch += pitchVel;
        yawVel *= 0.95; pitchVel *= 0.95;
        if (!reduce && !pauseRef.current && Math.abs(yawVel) < 0.0004) yaw += 0.00014 * dt; // Auto-Rotation, zeitbasiert (fps-unabhängig)
      }
      pitch = Math.max(-1.2, Math.min(1.2, pitch));
      // Kamera gleitet weich zu Fokus-Ziel und Zoom-Ziel
      blick.x += (blickZiel.x - blick.x) * 0.08;
      blick.y += (blickZiel.y - blick.y) * 0.08;
      blick.z += (blickZiel.z - blick.z) * 0.08;
      zoom += (zoomZiel - zoom) * 0.08;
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
        onNavigate(k.tab);
        return;
      }
      // Erster Klick → Fokus-Flug: Kamera gleitet hin, Netz leuchtet auf
      fokus = k;
      const p = positionen.get(k.id);
      if (p) blickZiel = { ...p };
      zoomZiel = k.typ === "zentrum" ? 1.15 : 1.85;
      setFokusInfo(k);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("click", onClick);
    };
  }, [knoten, kanten, positionen, reduce, onNavigate, showToast]);

  const datenKnoten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
  const typenImGraph = [...new Set(datenKnoten.map((k) => k.typ))]
    .filter((t): t is UniTyp => t in UNI_TYP_LABEL || t === "ghost");

  return (
    <div className="wow-view">
      <AuroraBackground accent="#a78bfa" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#a78bfa" }}>🌌 UNIVERSUM-GRAPH · ZWEITES GEHIRN IN 3D</p>
          <h1>Alles ist verbunden</h1>
          <p>
            {datenKnoten.length} Einträge · {kanten.length} Verbindungen — Notizen, Tags, Ziele, Fächer,
            Gewohnheiten, Bücher, Rezepte, Kontakte und Orte als eine Galaxie ums schwarze Loch.
            Ziehen dreht, Mausrad zoomt — Klick fliegt zum Knoten, zweiter Klick öffnet den Bereich.
            {gekappt.length > 0 && <> (Gezeigt: {gekappt.join(" · ")})</>}
          </p>
        </div>
      </section>

      <div ref={wrapRef} className="uni-scene" style={{ marginTop: 18, position: "relative" }}>
        <div className="uni-stars" aria-hidden="true" />
        {/* HUD wie in der Referenz: PAUSE · CENTER · Zoom-Hinweis */}
        <div style={{ position: "absolute", top: 12, left: 14, zIndex: 3, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button className="wow-chip" onClick={() => setPausiert((v) => !v)} aria-pressed={pausiert}>
            {pausiert ? "▶ Weiter" : "⏸ Pause"}
          </button>
          <button className="wow-chip" onClick={() => steuerRef.current?.zentrieren()}>◎ Zentrieren</button>
          <small style={{ color: "var(--wow-muted)", fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "ui-monospace, monospace" }}>
            Ziehen = drehen · Scrollen = zoomen
          </small>
        </div>
        {datenKnoten.length < 2 ? (
          <p style={{ color: "var(--wow-muted)", zIndex: 2, position: "relative", padding: 40, textAlign: "center" }}>
            Noch fast leer — schreib Notizen mit [[Wikilinks]] und #tags, leg Ziele, Gewohnheiten
            und Bücher an: jede Eingabe wird ein Stern in deiner Galaxie.
          </p>
        ) : (
          <canvas ref={canvasRef} style={{ width: "100%", display: "block", position: "relative", zIndex: 1, touchAction: "none" }} />
        )}
        {(hoverInfo ?? fokusInfo) && (() => {
          const info = (hoverInfo ?? fokusInfo)!;
          const istFokus = fokusInfo?.id === info.id;
          return (
            <div className="wow-card" style={{
              position: "absolute", left: 14, bottom: 14, zIndex: 3, padding: "10px 14px",
              maxWidth: 340, pointerEvents: "none",
            }}>
              <strong style={{ color: info.farbe }}>{istFokus ? "🎯 " : ""}{info.titel}</strong>
              <div style={{ fontSize: 12, color: "var(--wow-muted)" }}>
                {UNI_TYP_LABEL[info.typ] ?? (info.typ === "hub" ? "Space" : info.typ === "zentrum" ? "Zentrum" : "noch nicht angelegt")}
                {" · "}{info.grad} Verbindung{info.grad === 1 ? "" : "en"}
                {" · "}{istFokus ? "nochmal klicken → öffnen · ins Leere klicken → zurück" : "Klick fliegt hin"}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Graph-Stil (RED OS S8) */}
      <div className="atlas-layerbar" style={{ marginTop: 12, justifyContent: "center", flexWrap: "wrap" }}>
        {GRAPH_STILE.map((s) => (
          <button key={s.id} className={`wow-chip${stil === s.id ? " active" : ""}`}
            aria-pressed={stil === s.id}
            style={stil === s.id ? { outline: "2px solid var(--wow-accent)" } : undefined}
            onClick={() => stilWechseln(s.id)}>
            {s.ico} {s.label}
          </button>
        ))}
      </div>

      {/* Filter-Chips: Kategorien ein-/ausblenden */}
      <div className="atlas-layerbar" style={{ marginTop: 12, justifyContent: "center", flexWrap: "wrap" }}>
        {typenImGraph.map((t) => (
          <button key={t} className={`wow-chip${aus.has(t) ? "" : " active"}`}
            style={{ borderColor: UNI_FARBEN[t] }}
            onClick={() => setAus((s) => {
              const n = new Set(s);
              if (n.has(t)) n.delete(t); else n.add(t);
              return n;
            })}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: UNI_FARBEN[t], marginRight: 6 }} />
            {UNI_TYP_LABEL[t] ?? "Geplant"}
          </button>
        ))}
      </div>
    </div>
  );
}
