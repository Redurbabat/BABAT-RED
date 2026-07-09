// RED Zeitzonen-Konverter — einfache, deterministische Umrechnung.
//
// ⚠️ EINSCHRÄNKUNG (bewusst, wie WorldClockService): Es gibt KEINE echte
// Zeitzonen-Datenbank und KEINE Sommerzeit-Behandlung (DST). Jede Zone hat
// einen FIXEN UTC-Offset (`offsetStunden`), der ganzjährig gleich bleibt.
// Reine Minuten-Arithmetik, kein Date-Objekt nötig.

export interface ZeitzonenOption {
  label: string;
  offsetStunden: number;
}

export const ZEITZONEN_OPTIONEN: ZeitzonenOption[] = [
  { label: "Zürich/Berlin (UTC+1)", offsetStunden: 1 },
  { label: "London (UTC+0)", offsetStunden: 0 },
  { label: "New York (UTC-5)", offsetStunden: -5 },
  { label: "Los Angeles (UTC-8)", offsetStunden: -8 },
  { label: "Dubai (UTC+4)", offsetStunden: 4 },
  { label: "Neu-Delhi (UTC+5:30)", offsetStunden: 5.5 },
  { label: "Tokio (UTC+9)", offsetStunden: 9 },
  { label: "Sydney (UTC+11)", offsetStunden: 11 },
  { label: "Moskau (UTC+3)", offsetStunden: 3 },
  { label: "São Paulo (UTC-3)", offsetStunden: -3 },
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Rechnet `zeit` ("HH:MM", 24h) von `vonOffset` nach `nachOffset` um
 * (beides UTC-Offsets in Stunden, Dezimalstellen erlaubt, z. B. 5.5).
 * Reine Minuten-Arithmetik mit Tages-Rollover (mod 1440) — ein möglicher
 * Tageswechsel wird bewusst NICHT gesondert ausgewiesen, nur die Uhrzeit.
 * Deterministisch, kein Date.now()/kein Date-Objekt.
 */
export function konvertiereZeit(
  zeit: string,
  vonOffset: number,
  nachOffset: number
): string {
  if (!zeit || !/^\d{1,2}:\d{2}$/.test(zeit)) return "--:--";

  const [hhStr, mmStr] = zeit.split(":");
  const hh = Number(hhStr);
  const mm = Number(mmStr);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return "--:--";

  const verschiebungMinuten = Math.round((nachOffset - vonOffset) * 60);
  const gesamtMinuten = hh * 60 + mm + verschiebungMinuten;
  const minutenImTag = ((gesamtMinuten % 1440) + 1440) % 1440;

  return `${pad2(Math.floor(minutenImTag / 60))}:${pad2(minutenImTag % 60)}`;
}
