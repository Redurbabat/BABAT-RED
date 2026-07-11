/* ============================================================
 * 🧊 Explorer-Engine — echte 3D-Grundkörper (Canvas 2D, kein three.js).
 * Liefert für einen SzeneTeil.form ein Netz aus Ecken + Flächen mit
 * Aussen-Normalen im lokalen Raum (schon skaliert + gedreht). Die Engine
 * (Szene3D) verschiebt das Netz an die Teil-Position, projiziert und
 * schattiert die Flächen. Bewusst wenige Segmente = performant auf dem Handy.
 * ============================================================ */

export interface V3 { x: number; y: number; z: number }
export interface FlaeCHE { idx: number[]; n: V3 }
export interface Netz { verts: V3[]; faces: FlaeCHE[] }

export type SzeneFormArt = "box" | "zylinder" | "kugel" | "punkt";
export interface SzeneForm {
  art: SzeneFormArt;
  /** Halb-Abmessungen in Szenen-Einheiten (Welt ~ -1..1). box: x/y/z; zylinder: r/h; kugel: r. */
  masse?: { x?: number; y?: number; z?: number; r?: number; h?: number };
  /** Statische Eigen-Rotation in Radiant um die Achsen. */
  dreh?: { x?: number; y?: number; z?: number };
}

const rotiere = (p: V3, d?: { x?: number; y?: number; z?: number }): V3 => {
  if (!d) return p;
  let { x, y, z } = p;
  if (d.x) { const c = Math.cos(d.x), s = Math.sin(d.x); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (d.y) { const c = Math.cos(d.y), s = Math.sin(d.y); [x, z] = [x * c + z * s, -x * s + z * c]; }
  if (d.z) { const c = Math.cos(d.z), s = Math.sin(d.z); [x, y] = [x * c - y * s, x * s + y * c]; }
  return { x, y, z };
};

const norm = (v: V3): V3 => {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / l, y: v.y / l, z: v.z / l };
};

function box(hx: number, hy: number, hz: number): Netz {
  const verts: V3[] = [
    { x: -hx, y: -hy, z: -hz }, { x: hx, y: -hy, z: -hz }, { x: hx, y: hy, z: -hz }, { x: -hx, y: hy, z: -hz },
    { x: -hx, y: -hy, z: hz }, { x: hx, y: -hy, z: hz }, { x: hx, y: hy, z: hz }, { x: -hx, y: hy, z: hz },
  ];
  const faces: FlaeCHE[] = [
    { idx: [4, 5, 6, 7], n: { x: 0, y: 0, z: 1 } },
    { idx: [1, 0, 3, 2], n: { x: 0, y: 0, z: -1 } },
    { idx: [5, 1, 2, 6], n: { x: 1, y: 0, z: 0 } },
    { idx: [0, 4, 7, 3], n: { x: -1, y: 0, z: 0 } },
    { idx: [7, 6, 2, 3], n: { x: 0, y: 1, z: 0 } },
    { idx: [0, 1, 5, 4], n: { x: 0, y: -1, z: 0 } },
  ];
  return { verts, faces };
}

function zylinder(r: number, h: number, seg = 16): Netz {
  const hh = h / 2;
  const verts: V3[] = [];
  for (let i = 0; i < seg; i++) {
    const a = (2 * Math.PI * i) / seg;
    verts.push({ x: r * Math.cos(a), y: hh, z: r * Math.sin(a) });   // oberer Ring
    verts.push({ x: r * Math.cos(a), y: -hh, z: r * Math.sin(a) });  // unterer Ring
  }
  const faces: FlaeCHE[] = [];
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    const top1 = i * 2, bot1 = i * 2 + 1, top2 = j * 2, bot2 = j * 2 + 1;
    const a = (2 * Math.PI * (i + 0.5)) / seg;
    faces.push({ idx: [bot1, bot2, top2, top1], n: { x: Math.cos(a), y: 0, z: Math.sin(a) } });
  }
  // Deckel
  const oben: number[] = [], unten: number[] = [];
  for (let i = 0; i < seg; i++) { oben.push(i * 2); unten.push(i * 2 + 1); }
  faces.push({ idx: oben, n: { x: 0, y: 1, z: 0 } });
  faces.push({ idx: unten.reverse(), n: { x: 0, y: -1, z: 0 } });
  return { verts, faces };
}

function kugel(r: number, breiten = 7, laengen = 11): Netz {
  const verts: V3[] = [];
  for (let b = 0; b <= breiten; b++) {
    const phi = (Math.PI * b) / breiten;
    for (let l = 0; l < laengen; l++) {
      const th = (2 * Math.PI * l) / laengen;
      verts.push({ x: r * Math.sin(phi) * Math.cos(th), y: r * Math.cos(phi), z: r * Math.sin(phi) * Math.sin(th) });
    }
  }
  const faces: FlaeCHE[] = [];
  const at = (b: number, l: number) => b * laengen + (l % laengen);
  for (let b = 0; b < breiten; b++) {
    for (let l = 0; l < laengen; l++) {
      const idx = [at(b, l), at(b, l + 1), at(b + 1, l + 1), at(b + 1, l)];
      const mid = verts[at(b, l)];
      faces.push({ idx, n: norm(mid) });
    }
  }
  return { verts, faces };
}

/** Lokales Netz für eine Form — schon skaliert (masse) und gedreht (dreh). */
export function lokaleForm(form: SzeneForm): Netz {
  const m = form.masse ?? {};
  let netz: Netz;
  if (form.art === "zylinder") netz = zylinder(m.r ?? 0.12, m.h ?? 0.28);
  else if (form.art === "kugel") netz = kugel(m.r ?? 0.14);
  else netz = box(m.x ?? 0.14, m.y ?? 0.14, m.z ?? 0.14);
  if (form.dreh) {
    netz = {
      verts: netz.verts.map((v) => rotiere(v, form.dreh)),
      faces: netz.faces.map((f) => ({ idx: f.idx, n: rotiere(f.n, form.dreh) })),
    };
  }
  return netz;
}
