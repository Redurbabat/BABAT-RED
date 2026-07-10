import { useEffect, useRef, useState } from "react";
import { glaettung, hash } from "../../../../utils/canvas";
import { iso } from "../../../../utils/date";
import { useReducedMotion } from "motion/react";
import type { LexisWort } from "../../../../database/schema";
import { basisLexikonSync, ladeBasisLexikon } from "../services/LexikonService";
import type { LexikonEintrag } from "../services/LexikonService";

/* 🗺 Wissenskarte (Vision 2.0, Säule 14 — „Google Maps für Sprache").
 *
 * Zwei Zoom-Ebenen auf einem Canvas:
 *  Ebene 1 „Kontinent": Themen als Inseln — Größe = Wortzahl, grüner
 *    Fortschritts-Ring = gelernt-Anteil. Sanfter Kamera-Drift.
 *  Ebene 2 „Insel": Klick zoomt hinein (zeitbasierter Lerp, Muster
 *    Wissenswelt) — Wörter des Themas als Sterne, Farbe nach Status
 *    (gelernt grün · fällig gold · neu grau · 📚 Basis gedimmt),
 *    ⭐-Ring für Favoriten. Klick auf einen Stern öffnet die Wortseite.
 *
 * Datenquelle ehrlich: persönliche Wörter (alle) + Basis-Einträge MIT
 * Thema (die kuratierten). Basis-Wörter ohne Thema erscheinen erst nach
 * der Übernahme ins persönliche Wörterbuch.
 * Deterministisch (FNV-Hash, kein Zufall) · Debug-Handle __wissensKarte. */


type KarteStern = {
  label: string;
  status: "gelernt" | "faellig" | "neu" | "basis";
  favorit: boolean;
  wort?: LexisWort;
  eintrag?: LexikonEintrag;
  wx: number; wy: number;   // Welt-Koordinaten
  sx: number; sy: number;   // Screen-Koordinaten (je Frame)
};

type KarteInsel = {
  thema: string;
  anzahl: number;
  gelernt: number;
  wx: number; wy: number; r: number;
  farbe: string;
  sterne: KarteStern[];
  sx: number; sy: number; sr: number; // Screen (je Frame)
};

const STATUS_FARBE: Record<KarteStern["status"], string> = {
  gelernt: "#34d399", faellig: "#f59e0b", neu: "#94a3b8", basis: "#5b6b84",
};
const INSEL_FARBEN = ["#f59e0b", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#facc15", "#4ade80", "#22d3ee"];
const MAX_STERNE = 48;

/** Inseln deterministisch platzieren: größte zuerst, Goldwinkel-Spirale,
 * bei Überlappung weiter nach außen schieben. */
function platziereInseln(inseln: KarteInsel[]): void {
  const sortiert = [...inseln].sort((a, b) => b.anzahl - a.anzahl);
  const fertig: KarteInsel[] = [];
  sortiert.forEach((ins, i) => {
    if (i === 0) { ins.wx = 0; ins.wy = 0; fertig.push(ins); return; }
    const winkel = i * 2.399963 + hash(ins.thema) * 0.6;
    let dist = 60 + 34 * Math.sqrt(i);
    for (let schritt = 0; schritt < 60; schritt++) {
      ins.wx = Math.cos(winkel) * dist;
      ins.wy = Math.sin(winkel) * dist * 0.72;      // leicht elliptisch (Karten-Look)
      const kollidiert = fertig.some((f) => {
        const d = Math.hypot(f.wx - ins.wx, f.wy - ins.wy);
        return d < f.r + ins.r + 26;
      });
      if (!kollidiert) break;
      dist += 18;
    }
    fertig.push(ins);
  });
}

export function WissensKarte({ woerter, onWort, onBasisWort, mitBasis = true }: {
  woerter: LexisWort[];
  onWort: (w: LexisWort) => void;
  onBasisWort: (e: LexikonEintrag) => void;
  /** Basis-Lexikon-Sterne einblenden (nur Kurmancî sinnvoll). */
  mitBasis?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const [ebene, setEbene] = useState<1 | 2>(1);
  const [fokusThema, setFokusThema] = useState<string | null>(null);
  const [, tick] = useState(0);
  const steuerRef = useRef<{ zurueck: () => void }>({ zurueck: () => {} });

  useEffect(() => {
    if (!mitBasis) return;
    let aktiv = true;
    ladeBasisLexikon("ku").then((d) => { if (aktiv && d) tick((t) => t + 1); });
    return () => { aktiv = false; };
  }, [mitBasis]);

  const basis = mitBasis ? basisLexikonSync("ku") : null;
  const gelerntAnzahl = woerter.filter((w) => w.srsWdh !== undefined).length;
  const datenSig = `${woerter.length}|${gelerntAnzahl}|${basis ? basis.meta.anzahl : 0}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    /* ---------- Daten → Inseln + Sterne (deterministisch) ---------- */
    // iso() = LOKALE Tagesgrenze, konsistent mit srsFaellig-Speicherung.
    const heuteIso = iso(new Date());
    const statusVon = (w: LexisWort): KarteStern["status"] => {
      if (w.srsWdh === undefined) return "neu";
      return (!w.srsFaellig || w.srsFaellig <= heuteIso) ? "faellig" : "gelernt";
    };
    const drin = new Set(woerter.map((w) => w.wort.toLowerCase()));
    const proThema = new Map<string, KarteStern[]>();
    for (const w of woerter) {
      const liste = proThema.get(w.thema) ?? [];
      liste.push({ label: w.wort, status: statusVon(w), favorit: w.favorit, wort: w, wx: 0, wy: 0, sx: 0, sy: 0 });
      proThema.set(w.thema, liste);
    }
    for (const e of (mitBasis ? basisLexikonSync("ku")?.eintraege : null) ?? []) {
      if (!e.thema || !e.ue.length) continue;
      if (drin.has(e.w.toLowerCase())) continue;
      const liste = proThema.get(e.thema) ?? [];
      liste.push({ label: e.w, status: "basis", favorit: false, eintrag: e, wx: 0, wy: 0, sx: 0, sy: 0 });
      proThema.set(e.thema, liste);
    }
    const inseln: KarteInsel[] = [...proThema.entries()].map(([thema, sterne], i) => ({
      thema,
      anzahl: sterne.length,
      gelernt: sterne.filter((s) => s.status === "gelernt" || s.status === "faellig").length,
      wx: 0, wy: 0,
      r: Math.min(64, 20 + Math.sqrt(sterne.length) * 7),
      farbe: INSEL_FARBEN[(i + Math.floor(hash(thema) * 8)) % INSEL_FARBEN.length],
      sterne: sterne.slice(0, MAX_STERNE),
      sx: 0, sy: 0, sr: 0,
    }));
    platziereInseln(inseln);
    for (const ins of inseln) {
      ins.sterne.forEach((s, j) => {
        const key = ins.thema + s.label + j;
        const wk = hash(key) * Math.PI * 2;
        const d = Math.sqrt(hash(key + "d")) * ins.r * 0.78;
        s.wx = ins.wx + Math.cos(wk) * d;
        s.wy = ins.wy + Math.sin(wk) * d;
      });
    }

    /* ---------- Canvas + Kamera ---------- */
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = 440;
    canvas.style.height = `${h}px`;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rand = inseln.reduce((m, i) => Math.max(m, Math.hypot(i.wx, i.wy) + i.r), 80);
    const s0 = Math.min(w, h) / (2 * rand * 1.12);
    const kam = { x: 0, y: 0, s: s0 };
    const ziel = { x: 0, y: 0, s: s0 };
    let modus: 1 | 2 = 1;
    let fokus: KarteInsel | null = null;

    const zoomAuf = (ins: KarteInsel) => {
      fokus = ins;
      modus = 2;
      ziel.x = ins.wx; ziel.y = ins.wy;
      ziel.s = Math.min(w, h) / (2.5 * ins.r);
      setEbene(2);
      setFokusThema(ins.thema);
    };
    steuerRef.current.zurueck = () => {
      fokus = null;
      modus = 1;
      ziel.x = 0; ziel.y = 0; ziel.s = s0;
      setEbene(1);
      setFokusThema(null);
    };

    const screenX = (wx: number) => w / 2 + (wx - kam.x) * kam.s;
    const screenY = (wy: number) => h / 2 + (wy - kam.y) * kam.s;

    /* ---------- Zeichnen ---------- */
    let letzt = 0;
    const zeichne = (t: number) => {
      const dt = Math.min(50, letzt ? t - letzt : 16.7);
      letzt = t;
      // Kamera: zeitbasierter Lerp (fps-unabhängig — Muster Wissenswelt)
      const glatt = reduce ? 1 : glaettung(dt);
      const driftX = modus === 1 && !reduce ? Math.sin(t * 0.00005) * 10 : 0;
      const driftY = modus === 1 && !reduce ? Math.cos(t * 0.00004) * 7 : 0;
      kam.x += (ziel.x + driftX - kam.x) * glatt;
      kam.y += (ziel.y + driftY - kam.y) * glatt;
      kam.s += (ziel.s - kam.s) * glatt;

      ctx.clearRect(0, 0, w, h);
      // „Meer": dezente Tiefen-Punkte
      ctx.fillStyle = "rgba(56,189,248,0.06)";
      for (let i = 0; i < 40; i++) {
        const px = (hash("m" + i) * 1.6 - 0.3) * w;
        const py = (hash("n" + i) * 1.6 - 0.3) * h;
        ctx.fillRect(px, py, 2, 2);
      }

      for (const ins of inseln) {
        ins.sx = screenX(ins.wx);
        ins.sy = screenY(ins.wy);
        ins.sr = ins.r * kam.s;
        if (ins.sx < -ins.sr - 60 || ins.sx > w + ins.sr + 60 || ins.sy < -ins.sr - 60 || ins.sy > h + ins.sr + 60) continue;
        const istFokus = fokus === ins;
        // Insel-Körper
        const g = ctx.createRadialGradient(ins.sx, ins.sy, 0, ins.sx, ins.sy, ins.sr);
        g.addColorStop(0, ins.farbe + (istFokus ? "3d" : "30"));
        g.addColorStop(1, ins.farbe + "0a");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ins.sx, ins.sy, ins.sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ins.farbe + "55";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Fortschritts-Ring (gelernt-Anteil)
        if (ins.gelernt > 0) {
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = Math.max(2, Math.min(4, ins.sr * 0.05));
          ctx.beginPath();
          ctx.arc(ins.sx, ins.sy, ins.sr + 4, -Math.PI / 2, -Math.PI / 2 + (ins.gelernt / ins.anzahl) * Math.PI * 2);
          ctx.stroke();
        }
        // Beschriftung (Ebene 1 bzw. nicht-fokussierte Inseln)
        if (!istFokus || kam.s < ziel.s * 0.7) {
          ctx.fillStyle = "#e6eaf5";
          ctx.font = `600 ${Math.max(11, Math.min(14, ins.sr * 0.24))}px system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText(ins.thema, ins.sx, ins.sy - 2);
          ctx.fillStyle = "rgba(230,234,245,0.6)";
          ctx.font = "10.5px ui-monospace, monospace";
          ctx.fillText(`${ins.gelernt}/${ins.anzahl}`, ins.sx, ins.sy + 12);
        }
        // Sterne: erst sichtbar, wenn nah genug herangezoomt
        if (istFokus && kam.s > s0 * 2.2) {
          for (const st of ins.sterne) {
            st.sx = screenX(st.wx);
            st.sy = screenY(st.wy);
            const farbe = STATUS_FARBE[st.status];
            if (st.favorit) {
              ctx.strokeStyle = "#facc15";
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(st.sx, st.sy, 7.5, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = farbe;
            ctx.shadowColor = farbe;
            ctx.shadowBlur = st.status === "basis" ? 0 : 6;
            ctx.beginPath();
            ctx.arc(st.sx, st.sy, st.status === "basis" ? 3.2 : 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = st.status === "basis" ? "rgba(230,234,245,0.55)" : "#e6eaf5";
            ctx.font = "10px ui-monospace, monospace";
            ctx.textAlign = "center";
            ctx.fillText(st.label.length > 14 ? st.label.slice(0, 13) + "…" : st.label, st.sx, st.sy - 9);
          }
          if (ins.anzahl > ins.sterne.length) {
            ctx.fillStyle = "rgba(230,234,245,0.5)";
            ctx.font = "11px system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`+ ${ins.anzahl - ins.sterne.length} weitere — über die 🔍 Suche erreichbar`, ins.sx, ins.sy + ins.sr + 18);
          }
        }
      }

      // Debug-/Test-Handle (messbare Geometrie)
      (window as unknown as { __wissensKarte?: unknown }).__wissensKarte = {
        ebene: modus,
        inseln: inseln.map((i) => ({ thema: i.thema, x: i.sx, y: i.sy, r: i.sr, anzahl: i.anzahl, gelernt: i.gelernt })),
        sterne: fokus
          ? fokus.sterne.map((s) => ({ wort: s.label, sx: s.sx, sy: s.sy, status: s.status }))
          : [],
      };
    };

    let raf = 0;
    if (reduce) {
      zeichne(0);
      // Bei reduzierter Bewegung nach Interaktion einmalig neu zeichnen
      const iv = window.setInterval(() => zeichne(performance.now()), 400);
      raf = -iv;
    } else {
      const loop = (t: number) => { zeichne(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      if (modus === 2 && fokus) {
        let best: KarteStern | null = null;
        let bestD = 16 * 16;
        for (const st of fokus.sterne) {
          const d = (st.sx - mx) ** 2 + (st.sy - my) ** 2;
          if (d < bestD) { bestD = d; best = st; }
        }
        if (best) {
          if (best.wort) onWort(best.wort);
          else if (best.eintrag) onBasisWort(best.eintrag);
          return;
        }
      }
      // Insel-Treffer (Ebene 1 — oder Insel-Wechsel aus Ebene 2)
      for (const ins of inseln) {
        if (Math.hypot(ins.sx - mx, ins.sy - my) <= Math.max(ins.sr, 18)) {
          if (fokus !== ins) zoomAuf(ins);
          return;
        }
      }
    };
    canvas.addEventListener("click", onClick);
    return () => {
      if (raf < 0) window.clearInterval(-raf);
      else cancelAnimationFrame(raf);
      canvas.removeEventListener("click", onClick);
    };
    // datenSig deckt Wörterzahl, Lernfortschritt und Basis-Ladezustand ab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datenSig, reduce, onWort, onBasisWort]);

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        {ebene === 2 ? (
          <button onClick={() => steuerRef.current.zurueck()} style={{ fontWeight: 600 }}>← Karte</button>
        ) : (
          <span style={{ fontSize: 13, opacity: 0.8 }}>🗺 Themen-Karte deines Wortschatzes — Klick auf eine Insel zoomt hinein</span>
        )}
        {ebene === 2 && fokusThema && <strong>🏝 {fokusThema}</strong>}
        <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: "auto" }}>
          <span style={{ color: "#34d399" }}>●</span> gelernt ·{" "}
          <span style={{ color: "#f59e0b" }}>●</span> fällig ·{" "}
          <span style={{ color: "#94a3b8" }}>●</span> neu ·{" "}
          <span style={{ color: "#5b6b84" }}>●</span> 📚 Basis
        </span>
      </div>
      <canvas ref={canvasRef} data-wissenskarte="1"
        role="img" aria-label="Wissenskarte: Themen als Inseln, Wörter als Sterne — die Wortliste findest du im Wörterbuch"
        style={{ width: "100%", display: "block", cursor: "pointer", borderRadius: 14, background: "radial-gradient(ellipse at 50% 40%, rgba(14,22,44,0.9), rgba(5,8,18,0.95))" }} />
      <p style={{ fontSize: 11, opacity: 0.5, margin: 0 }}>
        Inseln = Themen (Größe = Wortzahl, grüner Ring = Lernfortschritt) ·
        Sterne = Wörter · Basis-Wörter ohne Thema erscheinen nach der Übernahme
        in dein Wörterbuch.
      </p>
    </div>
  );
}
