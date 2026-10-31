import { hash } from "../../../utils/canvas";
import { layoutNeueWelt } from "./graphLayouts";
import type { GraphStil, UniKnoten, UniKante } from "./UniversumGraph";
import type { P3 } from "./graphLayouts";

/** Deterministic layout; no React, storage, DOM or animation lifecycle. */
export function berechneGraphPositionen(knoten: UniKnoten[], kanten: UniKante[], stil: GraphStil) {

  const pos = new Map<string, P3>();
  // 🪐 Band-Map: Knoten mit Band kreisen live um die Y-Achse (Kepler:
  // innere Bänder schneller) — genutzt von Sonnensystem (Planeten-Systeme)
  // und Atom (Elektronen-Schalen).
  const band = new Map<string, number>();
  const hubs = knoten.filter((k) => k.typ === "hub");
  const gold0 = Math.PI * (1 + Math.sqrt(5));
  const datenAlle = () => knoten.filter((k) => k.typ !== "hub" && k.typ !== "zentrum");
  const jeHubMap = () => {
    const m = new Map<string, UniKnoten[]>();
    for (const k of datenAlle()) (m.get(k.hub) ?? m.set(k.hub, []).get(k.hub)!).push(k);
    return m;
  };

  // TEAM SYNAPSE 3D-Ausbau: 14 neue Welten liefert graphLayouts.ts (früher Return)
  const neu = layoutNeueWelt(stil, knoten);
  if (neu) return neu;

  if (stil === "neuronal") {
    // 🧠 Kortikales Netz (TEAM SYNAPSE): Hubs = Areale auf einer Kugelschale,
    // Neuronen dicht darum, dann alle sanft auf eine gefaltete Schale gezogen —
    // wirkt wie ein echtes, dreidimensionales Neuronen-Netz mit Tiefe.
    pos.set("zentrum", { x: 0, y: 0, z: 0 });
    const nH = Math.max(1, hubs.length);
    hubs.forEach((h, i) => {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / nH);
      const phi = gold0 * i;
      pos.set(h.id, { x: Math.sin(theta) * Math.cos(phi) * 0.5, y: Math.cos(theta) * 0.5, z: Math.sin(theta) * Math.sin(phi) * 0.5 });
    });
    for (const [hubId, kinder] of jeHubMap()) {
      const hp = pos.get(hubId) ?? { x: 0, y: 0, z: 0 };
      kinder.forEach((k, i) => {
        const theta = Math.acos(1 - (2 * ((i % 30) + 0.5)) / 30);
        const phi = gold0 * i + hash(k.id) * 6.28;
        const r = 0.2 + hash(k.id + "r") * 0.3;
        let x = hp.x + Math.sin(theta) * Math.cos(phi) * r;
        let y = hp.y + Math.cos(theta) * r;
        let z = hp.z + Math.sin(theta) * Math.sin(phi) * r;
        // auf gefaltete Kugelschale ziehen (Radius 0.78..1.12) → Kortex-Tiefe
        const d = Math.max(0.001, Math.hypot(x, y, z));
        const soll = 0.78 + hash(k.id + "s") * 0.34;
        x += (x / d) * (soll - d) * 0.55;
        y += (y / d) * (soll - d) * 0.55;
        z += (z / d) * (soll - d) * 0.55;
        pos.set(k.id, { x, y, z });
      });
    }
    return { pos, band };
  }

  if (stil === "gehirn") {
    // 🧠 Zwei Hemisphären: Hubs = Hirnareale links/rechts, Zentrum = Hirnstamm
    pos.set("zentrum", { x: 0, y: 0.95, z: 0 });
    const seite = new Map<string, number>();
    hubs.forEach((h, i) => {
      const s = i % 2 === 0 ? -1 : 1;
      seite.set(h.id, s);
      const j = Math.floor(i / 2), n = Math.ceil(hubs.length / 2);
      const wk = ((j + 0.5) / Math.max(1, n)) * Math.PI; // von vorn nach hinten übers Großhirn
      pos.set(h.id, { x: s * (0.35 + 0.25 * Math.sin(wk)), y: -Math.cos(wk) * 0.5 - 0.1, z: Math.sin(wk) * 0.55 - 0.15 });
    });
    datenAlle().forEach((k, i) => {
      const hp = pos.get(k.hub) ?? { x: 0.4, y: 0, z: 0 };
      const s = seite.get(k.hub) ?? 1;
      const theta = Math.acos(1 - (2 * ((i % 40) + 0.5)) / 40);
      const phi = gold0 * i + hash(k.id) * 0.4;
      const r = 0.16 + hash(k.id + "r") * 0.2;
      let x = hp.x + Math.sin(theta) * Math.cos(phi) * r;
      // Hemisphären-Grenze: kein Knoten wechselt die Seite
      if (Math.sign(x) !== s) x = s * (0.08 + Math.abs(x) * 0.4);
      pos.set(k.id, { x, y: hp.y + Math.sin(theta) * Math.sin(phi) * r * 0.8, z: hp.z + Math.cos(theta) * r });
    });
    return { pos, band };
  }

  if (stil === "dna") {
    // 🧬 Doppelhelix entlang X: Einträge alternierend auf zwei Strängen,
    // zwei volle Windungen; Hubs als Beschriftungs-Reihe darüber.
    pos.set("zentrum", { x: -1.45, y: 0, z: 0 });
    hubs.forEach((h, i) => {
      pos.set(h.id, { x: -1.1 + (i / Math.max(1, hubs.length - 1)) * 2.2, y: -0.95, z: 0 });
    });
    const daten = datenAlle();
    const N = Math.max(2, daten.length);
    daten.forEach((k, i) => {
      const u = i / (N - 1);
      const wk = u * Math.PI * 4;
      const strang = i % 2 === 0 ? 1 : -1;
      pos.set(k.id, { x: -1.2 + u * 2.4, y: Math.sin(wk) * 0.42 * strang, z: Math.cos(wk) * 0.42 * strang });
    });
    return { pos, band };
  }

  if (stil === "sonnensystem") {
    // ☀️ Sonne im Zentrum, Hubs = Planeten auf Kreisbahnen, Einträge =
    // Monde ums Planeten-System; das ganze System kreist per Band (Kepler).
    pos.set("zentrum", { x: 0, y: 0, z: 0 });
    hubs.forEach((h, i) => {
      const rr = 0.45 + i * 0.17;
      const wk = hash(h.id) * Math.PI * 2;
      band.set(h.id, i + 1);
      pos.set(h.id, { x: Math.cos(wk) * rr, y: (hash(h.id + "y") - 0.5) * 0.06, z: Math.sin(wk) * rr });
    });
    datenAlle().forEach((k, i) => {
      const hp = pos.get(k.hub) ?? { x: 0.6, y: 0, z: 0 };
      const hubIdx = hubs.findIndex((h) => h.id === k.hub);
      band.set(k.id, (hubIdx < 0 ? hubs.length : hubIdx) + 1);
      const theta = Math.acos(1 - (2 * ((i % 24) + 0.5)) / 24);
      const phi = gold0 * i;
      const r = 0.05 + hash(k.id) * 0.08;
      pos.set(k.id, {
        x: hp.x + Math.sin(theta) * Math.cos(phi) * r,
        y: hp.y + Math.sin(theta) * Math.sin(phi) * r * 0.6,
        z: hp.z + Math.cos(theta) * r,
      });
    });
    return { pos, band };
  }

  if (stil === "spinnennetz") {
    // 🕸 Flaches Netz in der XZ-Ebene: Hubs auf dem Innenring, Einträge auf
    // drei diskreten Außenringen im Winkel-Sektor ihres Hubs.
    pos.set("zentrum", { x: 0, y: 0, z: 0 });
    const nH = Math.max(1, hubs.length);
    hubs.forEach((h, i) => {
      const wk = (i / nH) * Math.PI * 2;
      pos.set(h.id, { x: Math.cos(wk) * 0.45, y: 0, z: Math.sin(wk) * 0.45 });
    });
    const RINGE = [0.75, 1.0, 1.25];
    for (const [hubId, kinder] of jeHubMap()) {
      const hi = Math.max(0, hubs.findIndex((h) => h.id === hubId));
      const basis = (hi / nH) * Math.PI * 2;
      const sektor = (Math.PI * 2) / nH;
      const proRing = Math.ceil(kinder.length / RINGE.length);
      kinder.forEach((k, i) => {
        const ring = RINGE[i % RINGE.length];
        const slot = Math.floor(i / RINGE.length);
        const wk = basis - sektor * 0.42 + ((slot + 0.5) / Math.max(1, proRing)) * sektor * 0.84;
        pos.set(k.id, { x: Math.cos(wk) * ring, y: (hash(k.id) - 0.5) * 0.05, z: Math.sin(wk) * ring });
      });
    }
    return { pos, band };
  }

  if (stil === "atom") {
    // ⚛️ Hubs als Kern-Cluster, Einträge als Elektronen auf drei gekippten
    // Schalen — jede Schale kreist mit eigener Geschwindigkeit (Band).
    pos.set("zentrum", { x: 0, y: 0, z: 0 });
    hubs.forEach((h, i) => {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / Math.max(1, hubs.length));
      const phi = gold0 * i;
      pos.set(h.id, { x: Math.sin(theta) * Math.cos(phi) * 0.18, y: Math.sin(theta) * Math.sin(phi) * 0.18, z: Math.cos(theta) * 0.18 });
    });
    const daten = datenAlle();
    const SCHALEN = [0.55, 0.8, 1.05];
    const proSchale = Math.ceil(daten.length / SCHALEN.length);
    daten.forEach((k, i) => {
      const schale = i % SCHALEN.length;
      const r = SCHALEN[schale];
      const kippe = schale * (Math.PI / 3);
      const slot = Math.floor(i / SCHALEN.length);
      const wk = ((slot + 0.5) / Math.max(1, proSchale)) * Math.PI * 2 + hash(k.id) * 0.2;
      // Kreis in XZ, dann um X gekippt → drei gekreuzte Elektronen-Schalen
      const x = Math.cos(wk) * r, z0 = Math.sin(wk) * r;
      band.set(k.id, schale + 1);
      pos.set(k.id, { x, y: -z0 * Math.sin(kippe), z: z0 * Math.cos(kippe) });
    });
    return { pos, band };
  }

  if (stil === "zeitachse") {
    // ⏳ Chronologisch: X = Datum (nur Notizen tragen `zeit`; alles andere
    // reiht sich ehrlich per Reihenfolge ein), eine Spur je Space.
    pos.set("zentrum", { x: -1.5, y: 0, z: 0 });
    const nH = Math.max(1, hubs.length);
    const spurY = (i: number) => (i / Math.max(1, nH - 1) - 0.5) * 1.7;
    hubs.forEach((h, i) => pos.set(h.id, { x: -1.35, y: spurY(i), z: 0 }));
    const zeiten = knoten.filter((k) => k.zeit).map((k) => Date.parse(k.zeit!)).filter((n) => Number.isFinite(n));
    const minZ = Math.min(...zeiten), maxZ = Math.max(...zeiten);
    for (const [hubId, kinder] of jeHubMap()) {
      const hi = Math.max(0, hubs.findIndex((h) => h.id === hubId));
      kinder.forEach((k, i) => {
        const tz = k.zeit ? Date.parse(k.zeit) : NaN;
        const u = Number.isFinite(tz) && zeiten.length > 1 && maxZ > minZ
          ? (tz - minZ) / (maxZ - minZ)
          : (i + 0.5) / Math.max(1, kinder.length);
        pos.set(k.id, {
          x: -1.2 + u * 2.45,
          y: spurY(hi) + (hash(k.id) - 0.5) * 0.18,
          z: (hash(k.id + "z") - 0.5) * 0.1,
        });
      });
    }
    return { pos, band };
  }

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
    return { pos, band };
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
    return { pos, band };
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
  return { pos, band };

}
