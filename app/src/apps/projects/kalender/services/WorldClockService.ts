// RED Weltuhr — einfache, deterministische Zeitzonen-Hilfe.
//
// ⚠️ EINSCHRÄNKUNG (bewusst): Es gibt KEINE Zeitzonen-Datenbank und KEINE
// Sommerzeit-Behandlung (DST). Jede Stadt hat einen FIXEN UTC-Offset
// (`offsetStunden`), der ganzjährig gleich bleibt. Das ist also eine simple
// Minuten-Verschiebung, KEINE echte zeitzonenbewusste Datumsrechnung
// (z. B. Zürich bleibt hier immer "+1", auch im Sommer, wo real +2 gilt).

export interface Weltstadt {
  stadt: string;
  offsetStunden: number;
}

export const WELTSTAEDTE: Weltstadt[] = [
  { stadt: "Zürich", offsetStunden: 1 },
  { stadt: "London", offsetStunden: 0 },
  { stadt: "New York", offsetStunden: -5 },
  { stadt: "Tokio", offsetStunden: 9 },
  { stadt: "Sydney", offsetStunden: 10 },
  { stadt: "Dubai", offsetStunden: 4 },
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Berechnet die Uhrzeit in `stadt`, ausgehend von einem lokalen Datum+Zeit,
 * das bereits bei `basisOffsetStunden` gegenüber UTC liegt (Standard +1 =
 * Zürich ohne Sommerzeit). Reine Minuten-Verschiebung inkl. Tages-Rollover —
 * KEINE echte Zeitzonen-/Kalenderrechnung (siehe Datei-Kommentar oben).
 */
export function zeitInStadt(
  dateIso: string,
  zeitHm: string,
  stadt: Weltstadt,
  basisOffsetStunden = 1
): { datum: string; zeit: string } | null {
  if (!zeitHm || !/^\d{2}:\d{2}$/.test(zeitHm)) return null;

  const [hhStr, mmStr] = zeitHm.split(":");
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (!Number.isFinite(hh) || !Number.isFinite(mm) || hh > 23 || mm > 59) return null;

  const basisDatum = new Date(`${dateIso}T00:00:00Z`);
  if (Number.isNaN(basisDatum.getTime())) return null;

  const verschiebungMinuten = (stadt.offsetStunden - basisOffsetStunden) * 60;
  const gesamtMinuten = hh * 60 + mm + verschiebungMinuten;

  const tagesVerschiebung = Math.floor(gesamtMinuten / 1440);
  const minutenImTag = ((gesamtMinuten % 1440) + 1440) % 1440;

  const ergebnisDatum = new Date(basisDatum.getTime() + tagesVerschiebung * 86400000);

  const datum = ergebnisDatum.toISOString().slice(0, 10);
  const zeit = `${pad2(Math.floor(minutenImTag / 60))}:${pad2(minutenImTag % 60)}`;

  return { datum, zeit };
}
