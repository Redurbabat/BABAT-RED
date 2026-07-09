export interface EventVorlage {
  id: string;
  icon: string;
  label: string;
  titelVorschlag: string;
  dauerMin: number;
  notizVorschlag: string;
}

export const VORLAGEN: EventVorlage[] = [
  {
    id: "meeting",
    icon: "💼",
    label: "Meeting",
    titelVorschlag: "Meeting",
    dauerMin: 60,
    notizVorschlag: "Agenda vorbereiten und Teilnehmer einladen.",
  },
  {
    id: "sport",
    icon: "🏃",
    label: "Sport",
    titelVorschlag: "Sporttermin",
    dauerMin: 60,
    notizVorschlag: "Sportkleidung und Trinkflasche nicht vergessen.",
  },
  {
    id: "arzt",
    icon: "🩺",
    label: "Arzt",
    titelVorschlag: "Arzttermin",
    dauerMin: 30,
    notizVorschlag: "Versicherungskarte und Unterlagen mitnehmen.",
  },
  {
    id: "reise",
    icon: "✈️",
    label: "Reise",
    titelVorschlag: "Reise",
    dauerMin: 480,
    notizVorschlag: "Pass, Tickets und Gepäck rechtzeitig bereitlegen.",
  },
  {
    id: "meilenstein",
    icon: "🎯",
    label: "Projekt-Meilenstein",
    titelVorschlag: "Meilenstein",
    dauerMin: 0,
    notizVorschlag: "Fortschritt prüfen und nächste Schritte festlegen.",
  },
  {
    id: "lernblock",
    icon: "📚",
    label: "Lernblock",
    titelVorschlag: "Lernblock",
    dauerMin: 90,
    notizVorschlag: "Störungsfreie Umgebung schaffen und Ziel des Blocks notieren.",
  },
  {
    id: "familienzeit",
    icon: "👪",
    label: "Familienzeit",
    titelVorschlag: "Familienzeit",
    dauerMin: 120,
    notizVorschlag: "Gemeinsame Aktivität planen, Handys weglegen.",
  },
  {
    id: "feier",
    icon: "🎉",
    label: "Feier",
    titelVorschlag: "Feier",
    dauerMin: 180,
    notizVorschlag: "Einladungen, Deko und Verpflegung organisieren.",
  },
];

function addMinuten(zeit: string, minuten: number): string {
  const [h, m] = zeit.split(":").map((n) => parseInt(n, 10));
  const gesamt = h * 60 + m + minuten;
  const stunden = Math.floor(((gesamt % 1440) + 1440) % 1440 / 60);
  const rest = ((gesamt % 60) + 60) % 60;
  return `${String(stunden).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function anwenden(
  vorlage: EventVorlage,
  date: string,
  startZeit?: string
): Partial<{ title: string; date: string; time: string; endTime: string; note: string }> {
  if (vorlage.dauerMin === 0) {
    return {
      title: vorlage.titelVorschlag,
      date,
      time: "",
      endTime: "",
      note: vorlage.notizVorschlag,
    };
  }

  const start = startZeit && startZeit.trim() ? startZeit : "09:00";
  const ende = addMinuten(start, vorlage.dauerMin);

  return {
    title: vorlage.titelVorschlag,
    date,
    time: start,
    endTime: ende,
    note: vorlage.notizVorschlag,
  };
}
