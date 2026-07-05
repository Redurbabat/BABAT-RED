import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useDB } from "../../hooks/useDB";
import { baueUniversum } from "./UniversumGraph";
import type { UniKnoten } from "./UniversumGraph";
import type { TabId } from "../../app/redOsSpaces";

/* ============================================================
 * 🕳 GARGANTUA — der Ereignishorizont deiner Daten (Kino-Ansicht).
 * Nutzer-Referenz: das Interstellar-Schwarzloch-Reel (riesiger
 * Horizont, dünner Photonenring, warmes Glühen auf einer Seite,
 * blaue Plasma-Ströme auf der anderen) kombiniert mit dem
 * Obsidian-Graph-Look (feine „Pusteblumen"-Cluster aus Punkten).
 *
 * ALLE Daten (via baueUniversum — dieselbe Quelle wie Graph 3D)
 * kreisen als Staub-Cluster auf Orbitalringen um das Loch:
 * innere Ringe schneller (Kepler-Gefühl). Hover zeigt den Eintrag,
 * Klick öffnet den Bereich. Canvas 2D, keine Pakete; bei
 * prefers-reduced-motion/„Animation aus" steht das Bild als
 * einzelnes Filmstill. Der bestehende Graph 3D bleibt unberührt —
 * das hier ist bewusst ein EIGENER Bereich daneben.
 * ============================================================ */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

type OrbitKnoten = {
  k: UniKnoten;
  ring: number;      // Basis-Radius (relativ zum Horizont)
  winkel0: number;   // Startwinkel des Cluster-Ankers
  ausR: number;      // Streu-Offset radial (Pusteblume)
  ausW: number;      // Streu-Offset im Winkel
  hoehe: number;     // leichte Dicke der Scheibe
  groesse: number;
};

export function RedGargantua({ showToast, onNavigate }: {
  showToast: (m: string) => void;
  onNavigate: (t: TabId) => void;
}) {
  const [db] = useDB();
  const reduce = useReducedMotion();
  const { knoten, kanten } = useMemo(() => baueUniversum(db), [db]);
  const [hoverInfo, setHoverInfo] = useState<UniKnoten | null>(null);

  /* Cluster-Aufbau: jeder Hub bekommt einen Orbital-Anker; seine
   * Einträge streuen als feiner Staub darum (Obsidian-Pusteblume). */
  const orbit = useMemo(() => {
    const hubs = knoten.filter((k) => k.typ === "hub");
    const eintraege = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
    const hubRing = new Map<string, { ring: number; winkel0: number }>();
    hubs.forEach((h, i) => {
      hubRing.set(h.id, { ring: 1.75 + i * 0.42, winkel0: hash(h.id) * Math.PI * 2 });
    });
    const liste: OrbitKnoten[] = [];
    for (const h of hubs) {
      const b = hubRing.get(h.id)!;
      liste.push({ k: h, ring: b.ring, winkel0: b.winkel0, ausR: 0, ausW: 0, hoehe: 0, groesse: 3.4 });
    }
    for (const k of eintraege) {
      const b = hubRing.get(k.hub) ?? { ring: 2.4, winkel0: hash(k.id) * Math.PI * 2 };
      liste.push({
        k,
        ring: b.ring,
        winkel0: b.winkel0,
        ausR: (hash(k.id + "r") - 0.5) * 0.62,
        ausW: (hash(k.id + "w") - 0.5) * 0.5,
        hoehe: (hash(k.id + "h") - 0.5) * 0.22,
        groesse: 1.1 + Math.min(2.2, k.grad * 0.28),
      });
    }
    return liste;
  }, [knoten]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<UniKnoten | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = Math.max(460, Math.min(680, window.innerHeight - 280));
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let zoom = 1, zoomZiel = 1;
    let neigung = 0.3, neigungZiel = 0.3; // Scheiben-Kippung via Maus-Y
    let mausX = -1, mausY = -1;
    let simT = 0, letztesT = 0;

    type Proj = { k: UniKnoten; sx: number; sy: number; vorne: boolean; nah: number; groesse: number };
    let projekte: Proj[] = [];

    const projiziere = (t: number) => {
      const R = Math.min(w, h) * 0.24 * zoom; // Horizont-Radius
      const cx = w * 0.5, cy = h * 0.52;
      projekte = [];
      for (const o of orbit) {
        // Kepler: innen schneller; reduced-motion = Standbild
        const geschw = reduce ? 0 : 0.00006 / Math.pow(o.ring, 1.5) * 1000;
        const a = o.winkel0 + o.ausW + t * geschw * 0.001;
        const r = (o.ring + o.ausR) * R;
        const x = Math.cos(a) * r;
        const zTiefe = Math.sin(a); // -1 hinten … +1 vorn
        const y = Math.sin(a) * r * neigung + o.hoehe * R;
        projekte.push({
          k: o.k,
          sx: cx + x,
          sy: cy + y,
          vorne: zTiefe >= 0,
          nah: 0.5 + zTiefe * 0.5,
          groesse: o.groesse * (0.75 + 0.45 * (0.5 + zTiefe * 0.5)),
        });
      }
      (window as unknown as { __gargantua?: unknown }).__gargantua = {
        knoten: projekte.map((p) => ({ id: p.k.id, titel: p.k.titel, sx: p.sx, sy: p.sy })),
        horizont: { cx, cy, r: R },
      };
      return { R, cx, cy };
    };

    const hexA = (hex: string, a: number) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
    };

    /* Sterne (statisch, deterministisch) */
    const sterne = Array.from({ length: 140 }, (_, i) => ({
      x: ((i * 97 + 31) % 499) / 499, y: ((i * 61 + 13) % 491) / 491, a: 0.15 + ((i * 37) % 60) / 100,
    }));

    const zeichneDaten = (nurVorne: boolean, projMap: Map<string, Proj>) => {
      const hover = hoverRef.current;
      // Feine Kanten (Obsidian-Look): nur wenn beide Enden auf derselben Seite
      ctx.lineWidth = 0.5;
      for (const e of kanten) {
        const a = projMap.get(e.von), b = projMap.get(e.zu);
        if (!a || !b || a.vorne !== nurVorne || b.vorne !== nurVorne) continue;
        const aktiv = hover && (e.von === hover.id || e.zu === hover.id);
        ctx.strokeStyle = aktiv ? "rgba(196,181,253,0.7)" : `rgba(160,170,200,${0.04 + a.nah * 0.05})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      // Staub-Knoten
      for (const p of projekte) {
        if (p.vorne !== nurVorne) continue;
        const dim = hover && hover.id !== p.k.id;
        ctx.globalAlpha = (dim ? 0.3 : 0.55) + p.nah * 0.45;
        ctx.fillStyle = p.k.farbe;
        if (p.k.typ === "hub" || hover?.id === p.k.id) {
          ctx.shadowColor = p.k.farbe;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.groesse, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        if (p.k.typ === "hub") {
          ctx.globalAlpha = dim ? 0.25 : 0.85;
          ctx.fillStyle = hexA(p.k.farbe, 0.95);
          ctx.font = "700 10px ui-monospace, SFMono-Regular, monospace";
          ctx.textAlign = "center";
          ctx.fillText(p.k.titel.toUpperCase(), p.sx, p.sy - p.groesse - 6);
        }
      }
      ctx.globalAlpha = 1;
    };

    const zeichne = (t: number) => {
      const { R, cx, cy } = projiziere(t);
      ctx.clearRect(0, 0, w, h);

      // Weltraum + Sterne
      const bg = ctx.createRadialGradient(cx, cy, R, cx, cy, Math.max(w, h));
      bg.addColorStop(0, "#05060c");
      bg.addColorStop(1, "#010102");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (const s of sterne) {
        ctx.globalAlpha = s.a;
        ctx.fillStyle = "#dfe8ff";
        ctx.fillRect(s.x * w, s.y * h, 1, 1);
      }
      ctx.globalAlpha = 1;

      const projMap = new Map(projekte.map((p) => [p.k.id, p]));

      // 1) Daten HINTER dem Loch
      zeichneDaten(false, projMap);

      // 2) Das Loch selbst — Referenz IMG_3212
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalCompositeOperation = "lighter";
      // warmes Glühen links (rot-orange)
      const warm = ctx.createRadialGradient(-R * 1.1, 0, R * 0.2, -R * 0.6, 0, R * 2.6);
      warm.addColorStop(0, "rgba(255,120,70,0.34)");
      warm.addColorStop(0.5, "rgba(200,60,40,0.12)");
      warm.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = warm;
      ctx.fillRect(-w, -h, 2 * w, 2 * h);
      // kühles Glühen rechts (blau)
      const kalt = ctx.createRadialGradient(R * 1.1, 0, R * 0.2, R * 0.7, 0, R * 2.8);
      kalt.addColorStop(0, "rgba(120,170,255,0.4)");
      kalt.addColorStop(0.5, "rgba(70,110,220,0.14)");
      kalt.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = kalt;
      ctx.fillRect(-w, -h, 2 * w, 2 * h);
      // blaue Plasma-Ströme rechts: vertikale Filamente, die am Horizont vorbeiziehen
      const stroeme = 26;
      for (let i = 0; i < stroeme; i++) {
        const seed = hash("strom" + i);
        const bx = R * (1.02 + seed * 1.5);
        const wob = reduce ? 0 : Math.sin(t * 0.0004 + i * 1.3) * R * 0.08;
        const alpha = 0.05 + seed * 0.1;
        const grad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
        grad.addColorStop(0, "rgba(150,190,255,0)");
        grad.addColorStop(0.5, `rgba(160,200,255,${alpha * 2})`);
        grad.addColorStop(1, "rgba(150,190,255,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.8 + seed * 1.6;
        ctx.beginPath();
        ctx.moveTo(bx + wob, -h * 0.55);
        ctx.bezierCurveTo(bx - R * 0.55 + wob, -R * 0.5, bx - R * 0.55 - wob, R * 0.5, bx + wob * 0.6, h * 0.55);
        ctx.stroke();
      }
      // Photonenring: dünn, gleissend, links warm / rechts kalt
      const ringGrad = ctx.createLinearGradient(-R, 0, R, 0);
      ringGrad.addColorStop(0, "rgba(255,190,150,0.95)");
      ringGrad.addColorStop(0.5, "rgba(255,255,255,0.98)");
      ringGrad.addColorStop(1, "rgba(190,215,255,0.95)");
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = Math.max(1.6, R * 0.028);
      ctx.shadowColor = "#eaf2ff";
      ctx.shadowBlur = R * 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.04, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // Ereignishorizont
      ctx.globalCompositeOperation = "source-over";
      const kern = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R);
      kern.addColorStop(0, "#000");
      kern.addColorStop(0.9, "#010204");
      kern.addColorStop(1, "rgba(2,4,10,0.6)");
      ctx.fillStyle = kern;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3) Daten VOR dem Loch
      zeichneDaten(true, projMap);
    };

    const findeHover = () => {
      if (mausX < 0) return null;
      let best: Proj | null = null, bestD = 144;
      for (const p of projekte) {
        const dx = p.sx - mausX, dy = p.sy - mausY;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = p; }
      }
      return best?.k ?? null;
    };

    let raf = 0;
    const loop = (t: number) => {
      const dt = letztesT ? Math.min(250, t - letztesT) : 16;
      letztesT = t;
      simT += dt;
      zoom += (zoomZiel - zoom) * 0.08;
      neigung += (neigungZiel - neigung) * 0.08;
      const hv = findeHover();
      if (hv?.id !== hoverRef.current?.id) {
        hoverRef.current = hv;
        setHoverInfo(hv);
      }
      canvas.style.cursor = hv ? "pointer" : "default";
      zeichne(simT);
      raf = requestAnimationFrame(loop);
    };
    if (reduce) {
      // Filmstill: ein Frame, keine Schleife
      zeichne(0);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mausX = e.clientX - rect.left;
      mausY = e.clientY - rect.top;
      // Maus-Y kippt die Scheibe leicht (cinematic, kein volles 3D-Steuern)
      neigungZiel = 0.18 + (mausY / Math.max(1, rect.height)) * 0.3;
    };
    const onLeave = () => { mausX = -1; mausY = -1; neigungZiel = 0.3; };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomZiel = Math.max(0.65, Math.min(1.8, zoomZiel * (e.deltaY < 0 ? 1.07 : 0.94)));
    };
    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mausX = e.clientX - rect.left;
      mausY = e.clientY - rect.top;
      const k = findeHover();
      if (!k) return;
      if (k.typ === "ghost") {
        showToast(`„${k.titel}" existiert noch nicht — leg die Notiz im Wissen an.`);
        onNavigate("knowledge");
        return;
      }
      onNavigate(k.tab);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("click", onClick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("click", onClick);
      delete (window as unknown as Record<string, unknown>).__gargantua;
    };
  }, [orbit, kanten, reduce, onNavigate, showToast]);

  const datenKnoten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");

  return (
    <div className="wow-view">
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow" style={{ color: "#93b4ff" }}>🕳 GARGANTUA · KINO-ANSICHT</p>
          <h1>Der Ereignishorizont deiner Daten</h1>
          <p>
            {datenKnoten.length} Einträge kreisen als Staub um das schwarze Loch — innen schneller,
            außen ruhiger (wie bei Kepler). Maus kippt die Scheibe, Scrollen zoomt, Klick öffnet den Eintrag.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button className="wow-chip" onClick={() => onNavigate("wissensgraph")}>🌌 Zur Graph-3D-Ansicht</button>
          </div>
        </div>
      </section>

      <div ref={wrapRef} className="uni-scene" style={{ marginTop: 18, position: "relative", minHeight: 460 }}>
        <canvas ref={canvasRef} style={{ width: "100%", display: "block", position: "relative", zIndex: 1, touchAction: "none" }} />
        {hoverInfo && (
          <div className="wow-card" style={{ position: "absolute", left: 14, bottom: 14, zIndex: 3, padding: "10px 14px", maxWidth: 320, pointerEvents: "none" }}>
            <strong style={{ color: hoverInfo.farbe }}>{hoverInfo.titel}</strong>
            <div style={{ fontSize: 12, color: "var(--wow-muted)" }}>
              {hoverInfo.grad} Verbindung{hoverInfo.grad === 1 ? "" : "en"} · Klick öffnet den Bereich
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
