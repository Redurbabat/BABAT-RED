export type Anzeigedichte = "kompakt" | "komfortabel" | "barrierefrei";

export interface DichteEinstellungen {
  schriftgroesseFaktor: number;
  abstandFaktor: number;
}

const DICHTE_MAP: Record<Anzeigedichte, DichteEinstellungen> = {
  kompakt: { schriftgroesseFaktor: 0.9, abstandFaktor: 0.75 },
  komfortabel: { schriftgroesseFaktor: 1, abstandFaktor: 1 },
  barrierefrei: { schriftgroesseFaktor: 1.3, abstandFaktor: 1.4 },
};

export function dichteEinstellungen(dichte: Anzeigedichte): DichteEinstellungen {
  return DICHTE_MAP[dichte];
}
