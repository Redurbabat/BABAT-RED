import type { TwinObjekt } from "../../../../database/schema";
import type { SzeneModell } from "../../explorer3d/typen";

/* 🪞 Baut aus den selbst angelegten Twin-Objekten eine Explorer-Szene. */

const FARBEN: Record<string, string> = {
  Raum: "#f472b6",
  Gerät: "#38bdf8",
  Werkzeug: "#f59e0b",
  Buch: "#a3e635",
  Sonstiges: "#a78bfa",
};

export function baueTwinSzene(objekte: TwinObjekt[]): SzeneModell {
  const kategorien = Array.from(new Set(objekte.map((o) => o.kategorie)));
  return {
    titel: "RED Digital Twin",
    akzent: "#a78bfa",
    schichten: kategorien.map((k) => ({ id: k, label: k, farbe: FARBEN[k] ?? "#a78bfa" })),
    teile: objekte.map((o) => ({
      id: o.id,
      label: `${o.icon} ${o.label}`,
      pos: { x: o.x, y: o.y, z: o.z },
      farbe: FARBEN[o.kategorie] ?? "#a78bfa",
      schichtId: o.kategorie,
      groesse: 1,
      inhalt: {
        text: o.info || "Noch keine Info hinterlegt. Unten kannst du eine Notiz ergänzen.",
        fakten: [{ label: "Kategorie", wert: o.kategorie }],
        sprung: o.verknuepft ? ("knowledge" as const) : undefined,
      },
    })),
    hinweis: "RED Digital Twin ist deine private Szene — Objekte und Notizen bleiben lokal auf diesem Gerät.",
  };
}
