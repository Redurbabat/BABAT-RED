/* ============================================================
 * RED Atlas — Sonnenstand & Tag/Nacht-Terminator (AT-024).
 * Standard-Astronomie-Formeln (gemeinfrei, kein Fremdcode):
 * Julianisches Datum → GMST → Sonnen-Ekliptik → Äquator →
 * Terminator-Breite je Längengrad. Deterministisch aus dem
 * übergebenen Datum — keine Math.random, keine externe Quelle.
 * ============================================================ */

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

function julian(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/** Greenwich Mean Sidereal Time in Stunden (0–24). */
function gmst(jd: number): number {
  const d = jd - 2451545.0;
  return ((18.697374558 + 24.06570982441908 * d) % 24 + 24) % 24;
}

/** Ekliptikale Sonnenlänge λ (Grad). */
function sonnenLaenge(jd: number): number {
  const n = jd - 2451545.0;
  let L = (280.46 + 0.9856474 * n) % 360;
  let g = (357.528 + 0.9856003 * n) % 360;
  L = (L + 360) % 360;
  g = (g + 360) % 360;
  return L + 1.915 * Math.sin(g * D2R) + 0.02 * Math.sin(2 * g * D2R);
}

/** Ekliptik-Schiefe ε (Grad). */
function schiefe(jd: number): number {
  const n = jd - 2451545.0;
  return 23.4393 - 0.0000004 * n;
}

/** Sonnen-Rektaszension α und Deklination δ (Grad). */
export function sonnenAequator(date: Date): { alpha: number; delta: number } {
  const jd = julian(date);
  const lambda = sonnenLaenge(jd);
  const eps = schiefe(jd);
  const alpha = Math.atan2(Math.cos(eps * D2R) * Math.sin(lambda * D2R), Math.cos(lambda * D2R)) * R2D;
  const delta = Math.asin(Math.sin(eps * D2R) * Math.sin(lambda * D2R)) * R2D;
  return { alpha, delta };
}

/** Subsolarer Punkt (Sonne im Zenit) als [lon, lat]. */
export function subsolarPunkt(date: Date): [number, number] {
  const jd = julian(date);
  const { alpha, delta } = sonnenAequator(date);
  // Greenwich hour angle der Sonne → subsolare Länge
  let lon = alpha - gmst(jd) * 15;
  lon = ((lon + 180) % 360 + 360) % 360 - 180;
  return [lon, delta];
}

/**
 * Terminator-Polygon als GeoJSON-Koordinatenring [[lon,lat],…].
 * Deckt die Nacht-Hemisphäre ab (dunkle Fläche über der Kugel).
 * Klassischer Algorithmus: Terminator-Breite je Längengrad,
 * Schließen zum jeweils dunklen Pol (abhängig vom Vorzeichen von δ).
 */
export function terminatorPolygon(date: Date): number[][] {
  const jd = julian(date);
  const { alpha, delta } = sonnenAequator(date);
  const g = gmst(jd);
  const ring: number[][] = [];
  const tanDelta = Math.tan(delta * D2R);
  for (let lon = -180; lon <= 180; lon += 2) {
    const lst = g + lon / 15;
    const ha = lst * 15 - alpha; // Stundenwinkel in Grad
    const lat = Math.atan(-Math.cos(ha * D2R) / tanDelta) * R2D;
    ring.push([lon, lat]);
  }
  // Zum dunklen Pol schließen: δ>0 → Norden ist Tag, Nacht am Südpol.
  const dunklerPol = delta > 0 ? -90 : 90;
  ring.push([180, dunklerPol]);
  ring.push([-180, dunklerPol]);
  ring.push([ring[0][0], ring[0][1]]);
  return ring;
}
