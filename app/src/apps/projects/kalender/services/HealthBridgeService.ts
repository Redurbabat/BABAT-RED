import type { DB, KalenderEvent } from "../../../../database/schema";

export function healthDatesAsEvents(db: DB): KalenderEvent[] {
  return (db.gesundheit.arztTermine ?? [])
    .filter((appointment) => !appointment.erledigt && appointment.datum)
    .map<KalenderEvent>((appointment) => ({
      id: `arzt_${appointment.id}`,
      title: `Gesundheit · ${appointment.art}`,
      date: appointment.datum,
      endDate: appointment.datum,
      time: "",
      endTime: "",
      ort: "",
      catId: "k1",
      recur: "none",
      recurUntil: "",
      note: appointment.notiz ?? "Aus RED Health verbunden.",
    }));
}
