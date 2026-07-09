export interface RoutineSchritt {
  titel: string;
  offsetMin: number;
  dauerMin: number;
}

export interface Routine {
  id: string;
  icon: string;
  label: string;
  startZeit: string;
  schritte: RoutineSchritt[];
}

export const ROUTINEN: Routine[] = [
  {
    id: "morgenroutine",
    icon: "🌅",
    label: "Morgenroutine",
    startZeit: "06:30",
    schritte: [
      { titel: "Aufwachen + Dehnen", offsetMin: 0, dauerMin: 15 },
      { titel: "Frühstück", offsetMin: 20, dauerMin: 20 },
      { titel: "Vorbereitung", offsetMin: 45, dauerMin: 15 },
    ],
  },
  {
    id: "abendroutine",
    icon: "🌙",
    label: "Abendroutine",
    startZeit: "21:00",
    schritte: [
      { titel: "Abschalten / Bildschirmzeit beenden", offsetMin: 0, dauerMin: 20 },
      { titel: "Lesen", offsetMin: 25, dauerMin: 20 },
      { titel: "Schlafvorbereitung", offsetMin: 50, dauerMin: 10 },
    ],
  },
  {
    id: "wocheneinstieg",
    icon: "📋",
    label: "Wocheneinstieg",
    startZeit: "08:00",
    schritte: [
      { titel: "Wochenplanung", offsetMin: 0, dauerMin: 30 },
      { titel: "Prioritäten setzen", offsetMin: 35, dauerMin: 15 },
    ],
  },
];

function addMinuten(zeit: string, minuten: number): string {
  const [h, m] = zeit.split(":").map((n) => parseInt(n, 10));
  const gesamt = h * 60 + m + minuten;
  const stunden = Math.floor((((gesamt % 1440) + 1440) % 1440) / 60);
  const rest = ((gesamt % 60) + 60) % 60;
  return `${String(stunden).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function anwendenRoutine(
  routine: Routine,
  date: string
): Partial<{ title: string; date: string; time: string; endTime: string }>[] {
  return routine.schritte.map((schritt) => {
    const start = addMinuten(routine.startZeit, schritt.offsetMin);
    const ende = addMinuten(start, schritt.dauerMin);
    return {
      title: schritt.titel,
      date,
      time: start,
      endTime: ende,
    };
  });
}
