import type { DB, TwinObjekt } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { ros, leseRedOs } from "../../../../features/wissen/services/WissenService";

/* ============================================================
 * 🪞 RED Digital Twin — Objekte deiner persönlichen Szene.
 * Selbstheilender Sub-State (Muster ros()/lex()). Liegt unter `redOs` → privat,
 * nie im KI-/Datenpaket-Export. Objekte selbst angelegt; Positionen deterministisch.
 * ============================================================ */

export function defaultTwin(): { objekte: TwinObjekt[] } {
  return { objekte: [] };
}

/** Mutator-Zugriff: stellt redOs.twin sicher. */
export function twin(db: DB): { objekte: TwinObjekt[] } {
  const r = ros(db);
  if (!r.twin) r.twin = defaultTwin();
  if (!r.twin.objekte) r.twin.objekte = [];
  return r.twin;
}

/** Read-only-Sicht für Komponenten. */
export function leseTwin(db: DB): { objekte: TwinObjekt[] } {
  return leseRedOs(db).twin ?? defaultTwin();
}

// deterministische Streuung neuer Objekte auf einer Fläche (kein Math.random)
function streu(n: number): { x: number; y: number; z: number } {
  const g = 0.61803398875; // goldener Winkel-Faktor
  const a = (n * g) % 1;
  const b = (n * g * 2.5) % 1;
  return {
    x: (a - 0.5) * 1.6,
    y: 0.5 - ((n % 3) * 0.45),
    z: (b - 0.5) * 1.4,
  };
}

/* ===== Mutatoren ===== */

export function addTwinObjekt(label: string, icon: string, kategorie: string) {
  return (db: DB) => {
    const t = twin(db);
    const p = streu(t.objekte.length + 1);
    t.objekte = [...t.objekte, { id: uid(), label, icon, kategorie, x: p.x, y: p.y, z: p.z }];
  };
}

export function loescheTwinObjekt(id: string) {
  return (db: DB) => {
    const t = twin(db);
    t.objekte = t.objekte.filter((o) => o.id !== id);
  };
}

export function setzeTwinInfo(id: string, info: string) {
  return (db: DB) => {
    const o = twin(db).objekte.find((x) => x.id === id);
    if (o) o.info = info;
  };
}

export function toggleTwinVerknuepfung(id: string) {
  return (db: DB) => {
    const o = twin(db).objekte.find((x) => x.id === id);
    if (o) o.verknuepft = !o.verknuepft;
  };
}
