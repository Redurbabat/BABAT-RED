/* 🎭 Falsche Freunde (LX-039): Kurmancî-Wörter, die wie deutsche Wörter
 * aussehen oder klingen — kuratiert, nur gesicherte Paare. Die Scanner-
 * Stoppliste (WortScanner) nutzt dieselben Homograph-Fälle. */

export interface FalscherFreund {
  wort: string;        // Kurmancî
  kuBedeutung: string;
  deWort: string;      // ähnliches/gleiches deutsches Wort
  deBedeutung: string;
  hinweis?: string;
}

export const FALSCHE_FREUNDE: FalscherFreund[] = [
  { wort: "mal", kuBedeutung: "Haus, Zuhause", deWort: "Mal", deBedeutung: "Zeitpunkt (das erste Mal)", hinweis: "Mala min = mein Zuhause — nicht „mein Mal“." },
  { wort: "tal", kuBedeutung: "bitter", deWort: "Tal", deBedeutung: "Senke zwischen Bergen", hinweis: "Çaya tal = bitterer Tee." },
  { wort: "bar", kuBedeutung: "Last, Bürde", deWort: "Bar", deBedeutung: "Lokal / bar bezahlen" },
  { wort: "gel", kuBedeutung: "Volk", deWort: "Gel", deBedeutung: "zähflüssige Masse", hinweis: "Gelê Kurd = das kurdische Volk." },
  { wort: "kar", kuBedeutung: "Arbeit; Gewinn", deWort: "Kar", deBedeutung: "Gletschermulde (Geografie)" },
  { wort: "germ", kuBedeutung: "warm", deWort: "Germ", deBedeutung: "Hefe (österr.)", hinweis: "Ava germ = warmes Wasser." },
  { wort: "sal", kuBedeutung: "Jahr", deWort: "Saal", deBedeutung: "großer Raum", hinweis: "Sala nû = das neue Jahr." },
  { wort: "din", kuBedeutung: "verrückt; Religion (dîn)", deWort: "dein", deBedeutung: "Possessiv", hinweis: "Achtung Doppelbedeutung je nach Schreibung (din/dîn)." },
  { wort: "dar", kuBedeutung: "Baum, Holz", deWort: "da(r)", deBedeutung: "Ortsadverb", hinweis: "Dara sêvê = der Apfelbaum." },
  { wort: "ber", kuBedeutung: "vor; Frucht/Ertrag", deWort: "Beere", deBedeutung: "kleine Frucht", hinweis: "Klang-Falle: ber ≠ Beere." },
  { wort: "nav", kuBedeutung: "Name; Mitte", deWort: "Nabe", deBedeutung: "Radmitte", hinweis: "Navê te çi ye? = Wie heißt du?" },
  { wort: "kin", kuBedeutung: "kurz", deWort: "Kinn", deBedeutung: "Gesichtsteil" },
  { wort: "por", kuBedeutung: "Haar", deWort: "Pore", deBedeutung: "Hautöffnung" },
  { wort: "tas", kuBedeutung: "Schale, Becher", deWort: "Tasse", deBedeutung: "Trinkgefäß", hinweis: "Nah verwandt — aber tas ist die Metallschale." },
];
