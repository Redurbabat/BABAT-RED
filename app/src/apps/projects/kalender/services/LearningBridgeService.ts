import type { DB, KalenderEvent } from "../../../../database/schema";

function schoolCategory(db: DB): string {
  return db.kategorien.find((category) => category.name.toLowerCase().includes("schule"))?.id ?? "k3";
}

export function learningDatesAsEvents(db: DB): KalenderEvent[] {
  const catId = schoolCategory(db);
  const exams = (db.pruefungen ?? []).map<KalenderEvent>((exam) => ({
    id: `pruefung_${exam.id}`,
    title: `Prüfung · ${exam.titel}`,
    date: exam.date,
    endDate: exam.date,
    time: "",
    endTime: "",
    ort: "",
    catId,
    recur: "none",
    recurUntil: "",
    note: "Aus dem Learning Space verbunden.",
  }));

  const homework = (db.hausaufgaben ?? [])
    .filter((item) => !item.done && item.faellig)
    .map<KalenderEvent>((item) => ({
      id: `hausaufgabe_${item.id}`,
      title: `Abgabe · ${item.titel}`,
      date: item.faellig,
      endDate: item.faellig,
      time: "",
      endTime: "",
      ort: "",
      catId,
      recur: "none",
      recurUntil: "",
      note: "Offene Aufgabe aus dem Learning Space.",
    }));

  return [...exams, ...homework];
}
