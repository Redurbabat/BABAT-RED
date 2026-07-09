export interface EventVorlage {
  name: string;
  icon: string;
  dauerMin: number;
  catId?: string;
}

export const EVENT_VORLAGEN: EventVorlage[] = [
  { name: "Zahnarzttermin", icon: "🦷", dauerMin: 45 },
  { name: "Meeting", icon: "🗓️", dauerMin: 60 },
  { name: "Sport", icon: "🏃", dauerMin: 60 },
  { name: "Arzttermin", icon: "🩺", dauerMin: 30 },
  { name: "Friseur", icon: "💇", dauerMin: 45 },
  { name: "Elternabend", icon: "🏫", dauerMin: 90 },
  { name: "Geburtstag", icon: "🎂", dauerMin: 0 },
  { name: "Reise", icon: "✈️", dauerMin: 0 },
];

/**
 * Bildet eine Vorlage auf ein generisches Prefill-Objekt ab. Feldnamen sind
 * bewusst generisch (titel/dauerMin/catId), damit der Integrator sie auf die
 * tatsächlichen lokalen Formular-State-Feldnamen mappen kann.
 */
export function wendeVorlageAn(
  vorlage: EventVorlage
): { titel: string; dauerMin: number; catId?: string } {
  return {
    titel: vorlage.name,
    dauerMin: vorlage.dauerMin,
    catId: vorlage.catId,
  };
}
