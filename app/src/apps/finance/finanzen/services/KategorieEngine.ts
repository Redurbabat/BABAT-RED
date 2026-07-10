import type { DB, FinanzenExtra } from "../../../../database/schema";

/** Eigene Kategorisierungs-Regel (Nutzer-definiert, z. B. "enthält 'Migros' → Lebensmittel"). */
export interface FinRegel {
  id: string;
  wert: string;
  operator: "enthaelt" | "beginnt";
  kategorie: string;
  aktiv: boolean;
}

/**
 * Eingebaute Händlererkennung (Schweizer Kontext), portiert aus js/finanzen-pro.js
 * FIN_HAENDLER — EINE Quelle der Wahrheit für Vanilla-Parität und React-Import/Manuell.
 */
export const FIN_HAENDLER: Record<string, string[]> = {
  Lebensmittel: ["migros", "coop", "aldi", "lidl", "denner", "volg", "spar ", "landi", "manor food", "globus food", "avec", "ok.-", "k-kiosk", "biocorner", "reformhaus", "bio am", "frischmarkt", "produce", "market"],
  Transport: ["sbb", "bls ag", "bls bahn", "halbtax", "ga ", "gleis", "bahn", "tram", "bus", "vbz", "rvb", "bvb", "rbs", "sbb cff", "bernmobil", "tpg", "aare seeland", "transn", "postauto", "postbus", "taxi", "uber", "shell", "avia ", "bp ag", "tamoil", "agrola", "socar", "q1 ", "autocenter", "parking", "parkhaus", "garage", "fahrt", "vignette", "autobahn"],
  Restaurant: ["mcdonald", "burger king", "kfc", "subway", "pizza", "döner", "kebab", "restaurant", "café", "starbucks", "coffee", "sushi", "thai", "india", "chinese", "wok", "grill", "brasserie", "bistro", "take away", "takeaway", "migros restaurant", "manor restaurant", "coop restaurant", "five guys", "domino", "hesburger", "nordsee"],
  Elektronik: ["digitec", "galaxus", "mediamarkt", "interdiscount", "apple store", "fnac", "microspot", "bplaced", "bechtle", "dell", "hp ", "lenovo", "samsung", "brack", "amazon"],
  Streaming: ["netflix", "spotify", "disney", "youtube premium", "apple one", "appleone", "sky abo", "dazn", "paramount", "hbo", "amazon prime", "audiobook", "storytel", "blinkist", "kindle"],
  Telekommunikation: ["swisscom", "sunrise", "salt ", "yallo", "wingo", "lebara", "m-budget mobile", "lycamobile", "aldi talk", "digitec connect"],
  Gesundheit: ["apotheke", "drogerie", "dm ", "müller ", "manor drogerie", "helsana", "css versicherung", "sanitas", "concordia", "assura", "swica", "atupri", "visana", "okp", "grundversicherung", "kranken", "arzt", "praxis", "klinik", "spital", "zahnarzt", "optiker", "fielmann", "mp-vision", "alain afflelou"],
  Fitness: ["fitness", "gym", "puregym", "migros sport", "coop sport", "ochsner sport", "dosenbach", "sport check", "intersport", "globetrotter", "aktiv ", "yoga", "crossfit", "swimming", "schwimmbad", "hallenbad"],
  Wohnen: ["miete", "nebenkosten", "strom ", "ewz", "energie", "ikea", "hornbach", "bauhaus", "obi ", "lagerhaus", "denner bau", "jumbo", "castorama", "coop bau", "coop brico", "migros bau"],
  Versicherung: ["zurich", "mobiliar", "helvetia", "allianz", "axa", "generali", "baloise", "vaudoise", "basler", "national suisse", "pax ", "suva", "bvg"],
  Kleidung: ["h&m", "zara", "c&a", "new yorker", "primark", "mango", "pull&bear", "bershka", "reserved", "uniqlo", "manor mode", "breuninger", "peek&cloppenburg", "about you", "zalando", "bonprix", "tchibo", "veromoda", "jackjones", "esprit", "s.oliver", "tom tailor"],
  "Online Shopping": ["amazon.", "ebay", "wish ", "aliexpress", "asos", "otto", "galeria", "shop.ch", "conrad", "distrelec"],
  Bildung: ["bücher", "buchhandlung", "thalia", "ex libris", "orell füssli", "schulgeld", "studiengebühr", "kurs", "schulung", "weiterbildung", "udemy", "coursera", "linkedin learn", "phsg", "fhnw", "eth", "uni ", "hsg"],
  Freizeit: ["kino", "cinerent", "pathé", "arena", "concert", "konzert", "theater", "oper", "museum", "zoo", "zoo zürich", "zoo basel", "playmobil", "legoland", "europapark", "disneyland", "ticketcorner", "ticketmaster", "starticket", "abo"],
  Einkommen: ["lohn", "gehalt", "salary", "zahlung", "lohnzahlung", "arbeitgeber", "bonus", "honorar", "dividende", "rente", "av ", "gutschrift lohn", "geldeingang", "auszahlung", "gutschrift von"],
};

/* 500er #252: Icon je Kategorie (Schlüsselwort-Match, Fallback 📦) —
 * EINE Quelle für Formular-Dropdowns/Listen, keine Datenänderung. */
const KAT_ICONS: [RegExp, string][] = [
  [/lebensmittel|essen|einkauf/i, "🛒"],
  [/restaurant|imbiss|ausgang/i, "🍽"],
  [/transport|auto|benzin|öv|sbb/i, "🚗"],
  [/wohn|miete|haushalt|möbel/i, "🏠"],
  [/gesundheit|arzt|apotheke|versicherung/i, "🩺"],
  [/fitness|sport/i, "🏋️"],
  [/streaming|abo|telekom|handy|internet/i, "📺"],
  [/elektronik|technik|computer/i, "💻"],
  [/kleidung|mode/i, "👕"],
  [/bildung|schule|kurs|buch/i, "📚"],
  [/freizeit|kino|hobby|ferien|reise/i, "🎉"],
  [/einkommen|lohn|gehalt|bonus/i, "💰"],
  [/online|shopping/i, "📦"],
  [/spar|invest/i, "📈"],
];
export function katIcon(kat: string): string {
  for (const [re, ico] of KAT_ICONS) if (re.test(kat)) return ico;
  return "📦";
}

function regelListe(extra: FinanzenExtra): FinRegel[] {
  return ((extra.regeln as FinRegel[] | undefined) || []).filter(
    (r): r is FinRegel => !!r && typeof r === "object" && typeof r.wert === "string"
  );
}

/**
 * Schlägt eine Kategorie für einen Text vor — EINE Quelle der Wahrheit, genutzt von
 * manueller Erfassung UND CSV-Import. Priorität (wie vanilla js/finanzen-pro.js):
 * 1. gelernte Kategorien (Nutzer hat diesen Text schon einmal kategorisiert)
 * 2. eigene Regeln (aktiv, "enthält"/"beginnt")
 * 3. eingebaute Schweizer Händlererkennung
 */
export function erkenneKategorie(text: string, extra: FinanzenExtra): string | null {
  const n = (text || "").toLowerCase().trim();
  if (!n) return null;

  const gelernt = extra.gelerntKats || {};
  for (const [stichwort, kat] of Object.entries(gelernt)) {
    if (stichwort && n.includes(stichwort.toLowerCase())) return kat;
  }

  for (const r of regelListe(extra)) {
    if (!r.aktiv) continue;
    const wert = (r.wert || "").toLowerCase().trim();
    if (!wert) continue;
    if (r.operator === "enthaelt" && n.includes(wert)) return r.kategorie;
    if (r.operator === "beginnt" && n.startsWith(wert)) return r.kategorie;
  }

  for (const [kat, kws] of Object.entries(FIN_HAENDLER)) {
    if (kws.some((k) => n.includes(k))) return kat;
  }

  return null;
}

/**
 * Merkt sich eine Nutzer-Korrektur für künftige Vorschläge (exakter, getrimmter
 * Notiz-Text als Schlüssel — vermeidet False-Positives durch kurze Fragmente).
 */
export function lerneKategorie(text: string, kat: string) {
  return (db: DB) => {
    const stichwort = (text || "").toLowerCase().trim();
    if (!stichwort || stichwort.length < 3 || !kat) return;
    if (!db.finanzenExtra.gelerntKats) db.finanzenExtra.gelerntKats = {};
    db.finanzenExtra.gelerntKats[stichwort] = kat;
  };
}

export function addRegel(regel: Omit<FinRegel, "id">) {
  return (db: DB) => {
    if (!db.finanzenExtra.regeln) db.finanzenExtra.regeln = [];
    (db.finanzenExtra.regeln as FinRegel[]).push({ ...regel, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
  };
}

export function deleteRegel(id: string) {
  return (db: DB) => {
    db.finanzenExtra.regeln = regelListe(db.finanzenExtra).filter((r) => r.id !== id);
  };
}

export function toggleRegel(id: string) {
  return (db: DB) => {
    const r = regelListe(db.finanzenExtra).find((x) => x.id === id);
    if (r) r.aktiv = !r.aktiv;
  };
}

export function getRegeln(extra: FinanzenExtra): FinRegel[] {
  return regelListe(extra);
}
