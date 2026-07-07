import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export function saveTagebuch(mood: string, text: string, dank: string) {
  return (db: DB) => {
    const today = iso(new Date());
    const i = db.tagebuch.findIndex((e) => e.date === today);
    const entry = { id: uid(), date: today, mood, text, dank };
    if (i >= 0) db.tagebuch[i] = entry;
    else db.tagebuch.push(entry);
  };
}
