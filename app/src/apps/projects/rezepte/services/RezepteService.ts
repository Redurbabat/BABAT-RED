import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface NeuesRezept {
  name: string;
  kat: string;
  port: string;
  zeit: string;
  zutaten: string;
  anleitung: string;
}

export function addRezept(input: NeuesRezept) {
  return (db: DB) => {
    db.rezepte.push({ id: uid(), ...input });
  };
}

export function deleteRezept(id: string) {
  return (db: DB) => {
    db.rezepte = db.rezepte.filter((r) => r.id !== id);
  };
}

/** Portionen-Rechner (500er #331): führende Zahlen je Zutaten-Zeile mit dem
 * Faktor multiplizieren — reine Anzeige, das Rezept bleibt unverändert.
 * "200 g Mehl" ×2 → "400 g Mehl"; Zeilen ohne Zahl bleiben wie sie sind. */
export function skaliereZutaten(zutaten: string, faktor: number): string {
  if (!faktor || faktor === 1) return zutaten;
  return zutaten
    .split("\n")
    .map((zeile) =>
      zeile.replace(/^(\s*)(\d+(?:[.,]\d+)?)/, (_, ws: string, zahl: string) => {
        const n = parseFloat(zahl.replace(",", ".")) * faktor;
        const rund = Math.round(n * 100) / 100;
        return ws + String(rund % 1 === 0 ? rund : rund.toFixed(2).replace(".", ","));
      })
    )
    .join("\n");
}
