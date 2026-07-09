/**
 * FocusBlockService
 * Findet zusammenhängende Freizeit-Fenster, die lang genug für konzentrierte
 * Arbeit ("Fokusblöcke") sind, und ordnet ihnen eine Tageszeit zu.
 * Reine Funktionen, keine Seiteneffekte, keine externen Abhängigkeiten.
 */

interface ZeitFenster {
  from: string; // "HH:MM"
  to: string; // "HH:MM"
}

interface Fokusblock {
  from: string;
  to: string;
  dauerMin: number;
  tageszeit: "Morgen" | "Vormittag" | "Nachmittag" | "Abend";
}

function parseMinuten(zeit: string): number {
  const [h, m] = zeit.split(":").map(Number);
  return h * 60 + m;
}

function ermittleTageszeit(startHour: number): Fokusblock["tageszeit"] {
  if (startHour < 9) return "Morgen";
  if (startHour < 12) return "Vormittag";
  if (startHour < 17) return "Nachmittag";
  return "Abend";
}

function findFocusBlocks(
  freieSlots: ZeitFenster[],
  minDauerMin = 90
): Fokusblock[] {
  const bloecke: Fokusblock[] = [];

  for (const slot of freieSlots) {
    const startMin = parseMinuten(slot.from);
    const endMin = parseMinuten(slot.to);
    const dauerMin = endMin - startMin;

    if (dauerMin < minDauerMin) continue;

    const startHour = Math.floor(startMin / 60);

    bloecke.push({
      from: slot.from,
      to: slot.to,
      dauerMin,
      tageszeit: ermittleTageszeit(startHour),
    });
  }

  return bloecke.sort((a, b) => b.dauerMin - a.dauerMin);
}

export type { ZeitFenster, Fokusblock };
export { findFocusBlocks };
