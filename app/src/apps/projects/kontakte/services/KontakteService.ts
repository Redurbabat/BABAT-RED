import type { DB, Kontakt } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface NeuerKontakt {
  name: string;
  ico: string;
  tel: string;
  email: string;
  geb: string;
  gruppe: string;
  notiz: string;
}

export function addKontakt(input: NeuerKontakt) {
  return (db: DB) => {
    db.kontakte.push({
      id: uid(),
      name: input.name,
      ico: input.ico || "👤",
      tel: input.tel,
      email: input.email,
      geb: input.geb,
      gruppe: input.gruppe || "Sonstige",
      notiz: input.notiz,
    });
  };
}

export function deleteKontakt(id: string) {
  return (db: DB) => {
    db.kontakte = db.kontakte.filter((k) => k.id !== id);
  };
}

export function filterKontakte(kts: Kontakt[], q: string): Kontakt[] {
  if (!q) return kts;
  const s = q.toLowerCase();
  return kts.filter(
    (k) =>
      k.name.toLowerCase().includes(s) ||
      k.tel.toLowerCase().includes(s) ||
      k.email.toLowerCase().includes(s) ||
      k.gruppe.toLowerCase().includes(s),
  );
}

export function groupKontakte(kts: Kontakt[]): Record<string, Kontakt[]> {
  const groups: Record<string, Kontakt[]> = {};
  for (const k of kts) {
    const g = k.gruppe || "Sonstige";
    if (!groups[g]) groups[g] = [];
    groups[g].push(k);
  }
  return groups;
}
