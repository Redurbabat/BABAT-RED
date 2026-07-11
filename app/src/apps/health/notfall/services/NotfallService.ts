import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export function addNotfall(name: string, tel: string, rel: string, note: string) {
  return (db: DB) => {
    db.notfallKontakte.push({ id: uid(), name, tel, rel, note });
  };
}

export function deleteNotfall(id: string) {
  return (db: DB) => {
    db.notfallKontakte = db.notfallKontakte.filter((x) => x.id !== id);
  };
}

/* 🆘 500er #287 (team/apps): ICE-Notfallinfo (Blutgruppe/Allergien/Hinweise). */
export function setzeNotfallInfo(patch: { blutgruppe?: string; allergien?: string; hinweise?: string }) {
  return (db: DB) => {
    db.notfallInfo = { ...(db.notfallInfo || {}), ...patch };
  };
}
