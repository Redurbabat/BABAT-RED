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
  { wort: "din", kuBedeutung: "ander/andere — tiştekî din = etwas anderes", deWort: "dein", deBedeutung: "Possessiv", hinweis: "Nicht verwechseln: dîn (mit î) = verrückt bzw. Religion." },
  { wort: "dar", kuBedeutung: "Baum, Holz", deWort: "da(r)", deBedeutung: "Ortsadverb", hinweis: "Dara sêvê = der Apfelbaum." },
  { wort: "ber", kuBedeutung: "vor; Frucht/Ertrag", deWort: "Beere", deBedeutung: "kleine Frucht", hinweis: "Klang-Falle: ber ≠ Beere." },
  { wort: "nav", kuBedeutung: "Name; Mitte", deWort: "Nabe", deBedeutung: "Radmitte", hinweis: "Navê te çi ye? = Wie heißt du?" },
  { wort: "kin", kuBedeutung: "kurz", deWort: "Kinn", deBedeutung: "Gesichtsteil" },
  { wort: "por", kuBedeutung: "Haar", deWort: "Pore", deBedeutung: "Hautöffnung" },
  { wort: "tas", kuBedeutung: "Schale, Becher", deWort: "Tasse", deBedeutung: "Trinkgefäß", hinweis: "Nah verwandt — aber tas ist die Metallschale." },
  /* ===== Inhalts-Welle L13 (2026-07-19): 12 weitere kuratierte Paare ===== */
  { wort: "bîr", kuBedeutung: "Brunnen; Gedächtnis/Erinnerung", deWort: "Bier", deBedeutung: "Getränk", hinweis: "Bi bîr anîn = sich erinnern." },
  { wort: "rast", kuBedeutung: "richtig, wahr; rechts/gerade", deWort: "Rast", deBedeutung: "Pause auf einer Reise", hinweis: "Rast e! = Das stimmt!" },
  { wort: "bend", kuBedeutung: "Seil; Damm; Abschnitt/Paragraf", deWort: "Band", deBedeutung: "Buchband / Musikgruppe / Stoffstreifen" },
  { wort: "hîn", kuBedeutung: "noch; gewohnt — hîn bûn = lernen", deWort: "hin", deBedeutung: "Richtungsadverb (hin und her)", hinweis: "Ez hîn dibim = ich lerne." },
  { wort: "ser", kuBedeutung: "Kopf; auf/über", deWort: "sehr", deBedeutung: "Steigerungswort", hinweis: "Li ser maseyê = auf dem Tisch." },
  { wort: "man", kuBedeutung: "bleiben (Stamm von mayîn)", deWort: "man", deBedeutung: "unpersönliches Pronomen (man sagt)", hinweis: "Ew li malê ma = er/sie blieb zu Hause." },
  { wort: "war", kuBedeutung: "Lagerplatz, Sommerweide-Platz; Heimstätte", deWort: "war", deBedeutung: "Vergangenheit von sein", hinweis: "Warê me = unsere Heimstätte." },
  { wort: "baş", kuBedeutung: "gut", deWort: "Bass", deBedeutung: "tiefe Stimme/Instrument", hinweis: "Klang-Falle: ş wie sch — Tu başî? = Geht es dir gut?" },
  { wort: "pak", kuBedeutung: "sauber, rein", deWort: "Pack", deBedeutung: "Bündel; abwertend: Gruppe", hinweis: "Dilê pak = ein reines Herz." },
  { wort: "kes", kuBedeutung: "Person, jemand — tu kes = niemand", deWort: "kess", deBedeutung: "frech, keck" },
  { wort: "dil", kuBedeutung: "Herz", deWort: "Dill", deBedeutung: "Küchenkraut", hinweis: "Dilê min = mein Herz (auch als Kosewort)." },
  { wort: "çar", kuBedeutung: "vier", deWort: "Zar", deBedeutung: "russischer Herrschertitel", hinweis: "Çar roj = vier Tage; ç wie tsch." },
];
