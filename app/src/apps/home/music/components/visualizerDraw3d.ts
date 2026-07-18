/* ============================================================
 * 🌌 3D-Visualizer-Modi (MEGA-500 Block F, K6 #126–#130/#149) — pseudo-3D auf
 * Canvas 2D mit eigener Perspektiv-Projektion. BEWUSST kein three.js/R3F
 * (Dependency-Regel; Muster Realm/Arena/Universum). Alle Modi teilen den
 * EINEN Loop aus visualizerDraw.ts.
 * ============================================================ */

export interface Vis3dState {
  t: number; // Zeit/Frame-Zähler
  verlauf: number[][]; // Landschaft: Spektrum-Historie (Zeilen)
  sterne: { x: number; y: number; z: number }[];
  beatGlatt: number; // geglätteter Bass für Beat-Pulse (#128)
}

export function neuerVis3dState(): Vis3dState {
  return { t: 0, verlauf: [], sterne: [], beatGlatt: 0 };
}

/** Perspektiv-Projektion: Weltkoordinaten (x,y,z) → Bildschirm. */
function proj(x: number, y: number, z: number, w: number, h: number): { x: number; y: number; s: number } {
  const f = 1 / (1 + z * 0.55);
  return { x: w / 2 + x * f, y: h / 2 + y * f, s: f };
}

function bassWert(daten: Uint8Array): number {
  let s = 0;
  for (let i = 0; i < 12; i++) s += daten[i];
  return s / 12 / 255;
}

/** 🌊 #126: 3D-Linien, die zum Rhythmus tanzen (Ebenen in der Tiefe). */
export function maleLinien3d(g: CanvasRenderingContext2D, w: number, h: number, akzent: string, daten: Uint8Array, st: Vis3dState) {
  st.t += 0.02;
  const ebenen = 10;
  const punkte = 48;
  for (let e = ebenen - 1; e >= 0; e--) {
    const z = e * 0.6;
    g.beginPath();
    for (let i = 0; i <= punkte; i++) {
      const bin = Math.floor((i / punkte) * (daten.length - 1));
      const v = daten[bin] / 255;
      const wx = (i / punkte - 0.5) * w * 1.6;
      // Welle: Frequenz-Auslenkung + laufende Sinus-Phase je Ebene
      const wy = h * 0.28 - v * h * 0.5 * (1 - e / ebenen) - Math.sin(st.t * 2 + i * 0.35 + e * 0.8) * h * 0.05;
      const p = proj(wx, wy, z, w, h);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    }
    g.strokeStyle = akzent;
    g.globalAlpha = 0.15 + (1 - e / ebenen) * 0.75;
    g.lineWidth = 1 + (1 - e / ebenen) * 1.6;
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** 🏔 #127: Frequenz-Landschaft — Berge = Bässe, Historie zieht nach hinten. */
export function maleLandschaft(g: CanvasRenderingContext2D, w: number, h: number, akzent: string, daten: Uint8Array, st: Vis3dState) {
  const spalten = 32;
  const zeile: number[] = [];
  for (let i = 0; i < spalten; i++) zeile.push(daten[Math.floor((i / spalten) * daten.length * 0.7)] / 255);
  st.verlauf.unshift(zeile);
  if (st.verlauf.length > 22) st.verlauf.length = 22;
  for (let r = st.verlauf.length - 1; r >= 0; r--) {
    const z = r * 0.45;
    const reihe = st.verlauf[r];
    g.beginPath();
    for (let i = 0; i < spalten; i++) {
      const wx = (i / (spalten - 1) - 0.5) * w * 1.7;
      const wy = h * 0.32 - reihe[i] * h * 0.55;
      const p = proj(wx, wy, z, w, h);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    }
    g.strokeStyle = akzent;
    g.globalAlpha = 0.12 + (1 - r / st.verlauf.length) * 0.8;
    g.lineWidth = r === 0 ? 2 : 1;
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** 🕳 #130: Wellenform-Tunnel — Ringe in der Tiefe, Radius folgt dem Klang. */
export function maleTunnel(g: CanvasRenderingContext2D, w: number, h: number, akzent: string, daten: Uint8Array, st: Vis3dState) {
  st.t += 0.015;
  const bass = bassWert(daten);
  st.beatGlatt += (bass - st.beatGlatt) * 0.25;
  const beat = Math.max(0, bass - st.beatGlatt) * 3; // #128 Beat-Pulse
  const ringe = 14;
  for (let r = ringe - 1; r >= 0; r--) {
    const z = ((r + (st.t * 6) % 1) * 0.5);
    const grund = Math.min(w, h) * (0.55 + beat * 0.2);
    const seg = 40;
    g.beginPath();
    for (let i = 0; i <= seg; i++) {
      const wink = (i / seg) * Math.PI * 2 + st.t + r * 0.1;
      const v = daten[Math.floor((i / seg) * (daten.length - 1))] / 255;
      const rad = grund * (0.55 + v * 0.35);
      const p = proj(Math.cos(wink) * rad, Math.sin(wink) * rad * 0.75, z, w, h);
      if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    }
    g.closePath();
    g.strokeStyle = akzent;
    g.globalAlpha = 0.1 + (1 - r / ringe) * 0.7;
    g.lineWidth = 1 + (1 - r / ringe) * 1.5;
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** ✨ #149: Sternenfeld pulsiert — Flug-Geschwindigkeit folgt der Amplitude. */
export function maleSterne(g: CanvasRenderingContext2D, w: number, h: number, akzent: string, daten: Uint8Array, st: Vis3dState) {
  const amp = daten.reduce((s, v) => s + v, 0) / daten.length / 255;
  if (!st.sterne.length) {
    for (let i = 0; i < 140; i++) {
      st.sterne.push({ x: (Math.random() - 0.5) * w * 2, y: (Math.random() - 0.5) * h * 2, z: Math.random() * 5 });
    }
  }
  for (const stern of st.sterne) {
    stern.z -= 0.015 + amp * 0.12; // schneller bei lauter Musik
    if (stern.z <= 0.05) {
      stern.x = (Math.random() - 0.5) * w * 2;
      stern.y = (Math.random() - 0.5) * h * 2;
      stern.z = 5;
    }
    const p = proj(stern.x, stern.y, stern.z, w, h);
    if (p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue;
    g.fillStyle = akzent;
    g.globalAlpha = Math.min(1, (0.25 + amp * 0.9) * p.s * 2.2);
    g.beginPath();
    g.arc(p.x, p.y, Math.max(0.5, p.s * (1.6 + amp * 3)), 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  // Puls-Kern
  g.fillStyle = akzent;
  g.globalAlpha = 0.12 + amp * 0.3;
  g.beginPath();
  g.arc(w / 2, h / 2, 4 + amp * 22, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}
