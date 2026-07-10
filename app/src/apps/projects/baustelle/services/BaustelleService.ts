import type { DB, BaustelleEintrag, MaterialPosten } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface NeuerEintrag {
  typ: BaustelleEintrag["typ"];
  datum: string;
  start: string;
  ende: string;
  pause: number;
  baustelleId: string;
  km: number;
  spesen: number;
  wetter: string;
  taetigkeit: string;
  /** 500er #342: Foto als Link. */
  fotoUrl?: string;
}

export function addEintrag(input: NeuerEintrag) {
  return (db: DB) => {
    db.baustelle.push({ id: uid(), ...input });
  };
}

export function deleteEintrag(id: string) {
  return (db: DB) => {
    db.baustelle = db.baustelle.filter((x) => x.id !== id);
  };
}

export function entryHours(e: BaustelleEintrag): number {
  if (!e.start || !e.ende) return 0;
  const [sh, sm] = e.start.split(":").map(Number);
  const [eh, em] = e.ende.split(":").map(Number);
  let mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 0) mins += 1440;
  mins -= e.pause || 0;
  return Math.max(0, mins) / 60;
}

export function addSite(name: string) {
  return (db: DB) => {
    db.baustellen.push({ id: uid(), name });
  };
}

export function renameSite(id: string, name: string) {
  return (db: DB) => {
    const s = db.baustellen.find((x) => x.id === id);
    if (s) s.name = name;
  };
}

export function deleteSite(id: string) {
  return (db: DB) => {
    db.baustellen = db.baustellen.filter((x) => x.id !== id);
  };
}

const STEMPEL_KEY = "babatred_stempel_start";

export function stempelStart(): string {
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  localStorage.setItem(STEMPEL_KEY, time);
  return time;
}

export function stempelEnde(): string | null {
  const start = localStorage.getItem(STEMPEL_KEY);
  if (!start) return null;
  localStorage.removeItem(STEMPEL_KEY);
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function getStempelStart(): string | null {
  return localStorage.getItem(STEMPEL_KEY);
}

/* ===== Material-Liste je Baustelle (500er #343) ===== */

export function material(db: DB, baustelleId?: string): MaterialPosten[] {
  const alle = db.baustellenMaterial || [];
  return baustelleId ? alle.filter((m) => m.baustelleId === baustelleId) : alle;
}

export function addMaterial(baustelleId: string, name: string, menge: string) {
  return (db: DB) => {
    if (!db.baustellenMaterial) db.baustellenMaterial = [];
    db.baustellenMaterial.push({ id: uid(), baustelleId, name: name.trim(), menge: menge.trim(), erledigt: false });
  };
}

export function toggleMaterial(id: string) {
  return (db: DB) => {
    const m = (db.baustellenMaterial || []).find((x) => x.id === id);
    if (m) m.erledigt = !m.erledigt;
  };
}

export function deleteMaterial(id: string) {
  return (db: DB) => {
    db.baustellenMaterial = (db.baustellenMaterial || []).filter((x) => x.id !== id);
  };
}
