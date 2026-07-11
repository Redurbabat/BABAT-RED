import { hash } from "../../../utils/canvas";
import type { GraphStil, UniKnoten } from "./UniversumGraph";

/* ============================================================
 * 🌌 TEAM SYNAPSE — 3D-Welt-Layouts (Ausbau).
 * Reine, deterministische Layout-Funktionen: sie ordnen die
 * Knoten je Welt-Stil im 3D-Raum an (Fibonacci/Parametrik/Raster).
 * Die Render-Engine (RedWissensGraph.tsx) projiziert das Ergebnis.
 * `band` markiert Knoten, die live um die Y-Achse kreisen (Kepler:
 * kleineres Band = schneller) — für Torus/Wirbel/Ringe.
 *
 * Bestehende Welten (galaxy, kugel, neuronal, gehirn, dna, …) bleiben
 * bewusst in RedWissensGraph.tsx — dieses Modul ergänzt NUR die 14
 * neuen Welten, additiv und ohne Risiko für die bewährten Layouts.
 * ============================================================ */

export type P3 = { x: number; y: number; z: number };
const GOLD = Math.PI * (1 + Math.sqrt(5));

/** Die von diesem Modul gelieferten (neuen) Welt-Stile. */
export const NEUE_WELT_IDS = new Set<GraphStil>([
  "torus", "herz", "kristall", "wirbel", "gitter", "ringe", "welle",
  "pyramide", "sanduhr", "mandala", "urknall", "zwiebel", "spirale", "fluss",
]);

/** Positionen für eine der 14 neuen Welten — oder null, wenn `stil`
 * eine der bestehenden Welten ist (dann rechnet die Engine selbst). */
export function layoutNeueWelt(
  stil: GraphStil,
  knoten: UniKnoten[],
): { pos: Map<string, P3>; band: Map<string, number> } | null {
  if (!NEUE_WELT_IDS.has(stil)) return null;
  const pos = new Map<string, P3>();
  const band = new Map<string, number>();
  const hubs = knoten.filter((k) => k.typ === "hub");
  const daten = knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
  const nH = Math.max(1, hubs.length);
  const nD = Math.max(1, daten.length);
  const jeHub = new Map<string, UniKnoten[]>();
  for (const k of daten) (jeHub.get(k.hub) ?? jeHub.set(k.hub, []).get(k.hub)!).push(k);
  pos.set("zentrum", { x: 0, y: 0, z: 0 });

  switch (stil) {
    case "torus": {
      // 🍩 Donut: Hubs auf dem großen Ring, Einträge über die Torus-Oberfläche
      const R = 0.82, rr = 0.34;
      hubs.forEach((h, i) => {
        const u = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(u) * R, y: 0, z: Math.sin(u) * R });
        band.set(h.id, 1);
      });
      daten.forEach((k, i) => {
        const u = (i / nD) * Math.PI * 6; // mehrfach um den großen Ring
        const v = GOLD * i; // um das Rohr
        pos.set(k.id, {
          x: (R + rr * Math.cos(v)) * Math.cos(u),
          y: rr * Math.sin(v),
          z: (R + rr * Math.cos(v)) * Math.sin(u),
        });
        band.set(k.id, 1);
      });
      break;
    }
    case "herz": {
      // ❤️ Parametrische Herzkurve, mit Tiefe (z) leicht aufgefächert
      const herz = (t: number) => ({
        x: (16 * Math.sin(t) ** 3) / 17,
        y: (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17,
      });
      hubs.forEach((h, i) => {
        const p = herz((i / nH) * Math.PI * 2);
        pos.set(h.id, { x: p.x * 1.05, y: p.y * 1.05, z: 0 });
      });
      daten.forEach((k, i) => {
        const p = herz((i / nD) * Math.PI * 2);
        const s = 0.4 + hash(k.id) * 0.6;
        pos.set(k.id, { x: p.x * s, y: p.y * s + 0.04, z: (hash(k.id + "z") - 0.5) * 0.5 });
      });
      break;
    }
    case "kristall": {
      // 💎 Bipyramide/Diamant: Radius schwillt zur Mitte, spitzt oben & unten zu
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.58, y: 0, z: Math.sin(a) * 0.58 });
      });
      daten.forEach((k, i) => {
        const u = (i + 0.5) / nD;
        const y = (u - 0.5) * 2;
        const rad = (1 - Math.abs(y)) * 0.72;
        const a = GOLD * i;
        pos.set(k.id, { x: Math.cos(a) * rad, y, z: Math.sin(a) * rad });
      });
      break;
    }
    case "wirbel": {
      // 🌪 Tornado: aufsteigende Spirale, Radius wächst nach oben, innen dreht schneller
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.12, y: -1.05, z: Math.sin(a) * 0.12 });
        band.set(h.id, 1);
      });
      daten.forEach((k, i) => {
        const u = (i + 0.5) / nD;
        const y = (u - 0.5) * 2.2;
        const rad = 0.14 + u * 0.9;
        const a = u * Math.PI * 8 + hash(k.id) * 2;
        pos.set(k.id, { x: Math.cos(a) * rad, y, z: Math.sin(a) * rad });
        band.set(k.id, 1 + Math.floor((1 - u) * 2));
      });
      break;
    }
    case "gitter": {
      // 🧊 3D-Würfelgitter: Knoten im kubischen Raster
      const n = Math.max(2, Math.ceil(Math.cbrt(nD)));
      const step = 1.7 / (n - 1);
      daten.forEach((k, i) => {
        const gx = i % n, gy = Math.floor(i / n) % n, gz = Math.floor(i / (n * n)) % n;
        pos.set(k.id, { x: -0.85 + gx * step, y: -0.85 + gy * step, z: -0.85 + gz * step });
      });
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 1.15, y: 1, z: Math.sin(a) * 1.15 });
      });
      break;
    }
    case "ringe": {
      // 🪐 Saturn-Ringe: je Bereich ein flacher, rotierender Ring
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.3, y: 0, z: Math.sin(a) * 0.3 });
      });
      let hi = 0;
      for (const [hubId, kinder] of jeHub) {
        const idx = hubs.findIndex((h) => h.id === hubId);
        const R = 0.55 + (idx < 0 ? hi : idx) * 0.15;
        kinder.forEach((k, i) => {
          const a = (i / Math.max(1, kinder.length)) * Math.PI * 2;
          pos.set(k.id, { x: Math.cos(a) * R, y: (hash(k.id) - 0.5) * 0.04, z: Math.sin(a) * R });
          band.set(k.id, (idx < 0 ? hi : idx) + 1);
        });
        hi++;
      }
      break;
    }
    case "welle": {
      // 🌊 Wellen-Landschaft: Knoten auf einem Sinus-Höhenfeld
      const n = Math.max(2, Math.ceil(Math.sqrt(nD)));
      const step = 1.8 / (n - 1);
      daten.forEach((k, i) => {
        const gx = i % n, gz = Math.floor(i / n);
        const x = -0.9 + gx * step, z = -0.9 + gz * step;
        pos.set(k.id, { x, y: Math.sin(x * 3) * Math.cos(z * 3) * 0.36, z });
      });
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 1.05, y: 0.55, z: Math.sin(a) * 1.05 });
      });
      break;
    }
    case "pyramide": {
      // 🔺 Stufen bis zur Spitze
      daten.forEach((k, i) => {
        const u = (i + 0.5) / nD;
        const y = (u - 0.5) * 1.8;
        const rad = (1 - u) * 0.9;
        const a = GOLD * i;
        pos.set(k.id, { x: Math.cos(a) * rad, y, z: Math.sin(a) * rad });
      });
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.85, y: -0.95, z: Math.sin(a) * 0.85 });
      });
      break;
    }
    case "sanduhr": {
      // ⏳ Zwei Kegel Spitze an Spitze
      daten.forEach((k, i) => {
        const u = (i + 0.5) / nD;
        const y = (u - 0.5) * 2;
        const rad = Math.abs(y) * 0.78;
        const a = GOLD * i;
        pos.set(k.id, { x: Math.cos(a) * rad, y, z: Math.sin(a) * rad });
      });
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.72, y: i % 2 ? 0.95 : -0.95, z: Math.sin(a) * 0.72 });
      });
      break;
    }
    case "mandala": {
      // 🌸 Konzentrische Blüten-Ringe in einer Ebene (leichte Höhen-Textur)
      hubs.forEach((h, i) => {
        const a = (i / nH) * Math.PI * 2;
        pos.set(h.id, { x: Math.cos(a) * 0.2, y: 0.02, z: Math.sin(a) * 0.2 });
      });
      daten.forEach((k, i) => {
        const ring = 1 + Math.floor(i / 8);
        const proRing = 8 + ring * 2;
        const slot = i % proRing;
        const R = 0.32 + ring * 0.17;
        const petal = 1 + 0.14 * Math.sin(slot * 6);
        const a = (slot / proRing) * Math.PI * 2;
        pos.set(k.id, { x: Math.cos(a) * R * petal, y: (hash(k.id) - 0.5) * 0.06, z: Math.sin(a) * R * petal });
      });
      break;
    }
    case "urknall": {
      // 💥 Radiale Explosion: alles strebt vom Zentrum weg (Distanz per Knoten)
      hubs.forEach((h, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / nH);
        const phi = GOLD * i;
        pos.set(h.id, { x: Math.sin(theta) * Math.cos(phi) * 0.3, y: Math.cos(theta) * 0.3, z: Math.sin(theta) * Math.sin(phi) * 0.3 });
      });
      daten.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * (i + 0.5)) / nD);
        const phi = GOLD * i;
        const r = 0.5 + hash(k.id) * 0.85;
        pos.set(k.id, { x: Math.sin(theta) * Math.cos(phi) * r, y: Math.cos(theta) * r, z: Math.sin(theta) * Math.sin(phi) * r });
      });
      break;
    }
    case "zwiebel": {
      // 🧅 Verschachtelte Kugelschalen: je Bereich eine Schale, Hub oben drauf
      let hi = 0;
      for (const [hubId, kinder] of jeHub) {
        const R = 0.42 + hi * 0.16;
        const hub = hubs.find((h) => h.id === hubId);
        if (hub) pos.set(hub.id, { x: 0, y: R, z: 0 });
        kinder.forEach((k, i) => {
          const theta = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, kinder.length));
          const phi = GOLD * i;
          pos.set(k.id, { x: Math.sin(theta) * Math.cos(phi) * R, y: Math.cos(theta) * R, z: Math.sin(theta) * Math.sin(phi) * R });
        });
        hi++;
      }
      // Hubs ohne Kinder trotzdem platzieren
      hubs.forEach((h, i) => { if (!pos.has(h.id)) pos.set(h.id, { x: 0, y: 0.42 + i * 0.16, z: 0 }); });
      break;
    }
    case "spirale": {
      // 🌀 Hohe Einzel-Helix, eine Säule aus Knoten
      hubs.forEach((h, i) => pos.set(h.id, { x: -0.05, y: -1 + (i / Math.max(1, nH - 1)) * 2, z: 0.05 }));
      daten.forEach((k, i) => {
        const u = (i + 0.5) / nD;
        const a = u * Math.PI * 10;
        pos.set(k.id, { x: Math.cos(a) * 0.55, y: (u - 0.5) * 2.2, z: Math.sin(a) * 0.55 });
      });
      break;
    }
    case "fluss": {
      // 💧 Bereichs-Säulen, Einträge strömen herab
      hubs.forEach((h, i) => {
        const x = (i / Math.max(1, nH - 1) - 0.5) * 1.8;
        pos.set(h.id, { x, y: 1, z: 0 });
      });
      for (const [hubId, kinder] of jeHub) {
        const hp = pos.get(hubId) ?? { x: 0, y: 1, z: 0 };
        kinder.forEach((k, i) => {
          const u = (i + 0.5) / Math.max(1, kinder.length);
          pos.set(k.id, { x: hp.x + (hash(k.id) - 0.5) * 0.26, y: 0.8 - u * 1.8, z: (hash(k.id + "z") - 0.5) * 0.4 });
        });
      }
      break;
    }
  }
  return { pos, band };
}
