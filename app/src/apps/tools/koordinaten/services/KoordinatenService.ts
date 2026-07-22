/* ============================================================
 * 🗺 RED Koordinaten — GPS-Umrechnung & Distanz (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Formatiert eine Zahl mit de-CH-Trennung. */
export function fmt(n: number, d = 2): string {
  if (!Number.isFinite(n)) return "–";
  return n.toLocaleString("de-CH", { maximumFractionDigits: d });
}

/**
 * Wandelt Dezimalgrad in Grad/Minute/Sekunde um.
 * @param dezimalgrad z.B. 47.3769
 * @param istBreite true → N/S, false → E/W. Vorzeichen bestimmt die Himmelsrichtung.
 * @returns z.B. "47°22'36.84\"N"
 */
export function ddZuDms(dezimalgrad: number, istBreite: boolean): string {
  if (!Number.isFinite(dezimalgrad)) return "–";
  const negativ = dezimalgrad < 0;
  const abs = Math.abs(dezimalgrad);
  let grad = Math.floor(abs);
  const restMinuten = (abs - grad) * 60;
  let minute = Math.floor(restMinuten);
  let sekunde = (restMinuten - minute) * 60;
  // Rundungs-Überlauf auffangen (z.B. 59.9999" → 60")
  sekunde = Math.round(sekunde * 100) / 100;
  if (sekunde >= 60) {
    sekunde -= 60;
    minute += 1;
  }
  if (minute >= 60) {
    minute -= 60;
    grad += 1;
  }
  const richtung = istBreite ? (negativ ? "S" : "N") : (negativ ? "W" : "E");
  const sekStr = sekunde.toFixed(2);
  return `${grad}°${minute}'${sekStr}"${richtung}`;
}

/**
 * Wandelt Grad/Minute/Sekunde in Dezimalgrad um.
 * Richtung S/W ergibt einen negativen Wert.
 */
export function dmsZuDd(
  grad: number,
  minute: number,
  sekunde: number,
  richtung: "N" | "S" | "E" | "W",
): number {
  if (![grad, minute, sekunde].every(Number.isFinite)) return NaN;
  const betrag = Math.abs(grad) + Math.abs(minute) / 60 + Math.abs(sekunde) / 3600;
  const negativ = richtung === "S" || richtung === "W";
  return negativ ? -betrag : betrag;
}

/**
 * Distanz zwischen zwei GPS-Punkten (Haversine-Formel, Erdradius 6371 km).
 * @returns Distanz in Kilometern.
 */
export function distanzKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return NaN;
  const R = 6371;
  const rad = (g: number): number => (g * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
