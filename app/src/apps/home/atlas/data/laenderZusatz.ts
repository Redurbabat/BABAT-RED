/* ============================================================
 * RED Atlas — kuratierte Zusatzfakten je Land (AT-038):
 * Amtssprache(n) + Währung (Name + ISO-4217-Code).
 * Handverlesen für die wichtigsten Länder; nicht abgedeckte
 * Länder zeigen die Fakten schlicht nicht an (ehrlich, kein Rat).
 * Quelle: Allgemeinwissen / ISO 4217 (gemeinfrei). Keine Bilddaten.
 * Schlüssel = ISO3 (wie WELT_LAENDER).
 * ============================================================ */
export interface LandZusatz {
  sprachen: string[];
  waehrung: string;
  code: string; // ISO-4217
}

export const LAENDER_ZUSATZ: Record<string, LandZusatz> = {
  // ---- Europa ----
  CHE: { sprachen: ["Deutsch", "Französisch", "Italienisch", "Rätoromanisch"], waehrung: "Schweizer Franken", code: "CHF" },
  DEU: { sprachen: ["Deutsch"], waehrung: "Euro", code: "EUR" },
  AUT: { sprachen: ["Deutsch"], waehrung: "Euro", code: "EUR" },
  FRA: { sprachen: ["Französisch"], waehrung: "Euro", code: "EUR" },
  ITA: { sprachen: ["Italienisch"], waehrung: "Euro", code: "EUR" },
  ESP: { sprachen: ["Spanisch"], waehrung: "Euro", code: "EUR" },
  PRT: { sprachen: ["Portugiesisch"], waehrung: "Euro", code: "EUR" },
  NLD: { sprachen: ["Niederländisch"], waehrung: "Euro", code: "EUR" },
  BEL: { sprachen: ["Niederländisch", "Französisch", "Deutsch"], waehrung: "Euro", code: "EUR" },
  LUX: { sprachen: ["Luxemburgisch", "Französisch", "Deutsch"], waehrung: "Euro", code: "EUR" },
  IRL: { sprachen: ["Irisch", "Englisch"], waehrung: "Euro", code: "EUR" },
  GBR: { sprachen: ["Englisch"], waehrung: "Pfund Sterling", code: "GBP" },
  DNK: { sprachen: ["Dänisch"], waehrung: "Dänische Krone", code: "DKK" },
  SWE: { sprachen: ["Schwedisch"], waehrung: "Schwedische Krone", code: "SEK" },
  NOR: { sprachen: ["Norwegisch"], waehrung: "Norwegische Krone", code: "NOK" },
  FIN: { sprachen: ["Finnisch", "Schwedisch"], waehrung: "Euro", code: "EUR" },
  ISL: { sprachen: ["Isländisch"], waehrung: "Isländische Krone", code: "ISK" },
  POL: { sprachen: ["Polnisch"], waehrung: "Złoty", code: "PLN" },
  CZE: { sprachen: ["Tschechisch"], waehrung: "Tschechische Krone", code: "CZK" },
  SVK: { sprachen: ["Slowakisch"], waehrung: "Euro", code: "EUR" },
  HUN: { sprachen: ["Ungarisch"], waehrung: "Forint", code: "HUF" },
  ROU: { sprachen: ["Rumänisch"], waehrung: "Rumänischer Leu", code: "RON" },
  BGR: { sprachen: ["Bulgarisch"], waehrung: "Lew", code: "BGN" },
  GRC: { sprachen: ["Griechisch"], waehrung: "Euro", code: "EUR" },
  HRV: { sprachen: ["Kroatisch"], waehrung: "Euro", code: "EUR" },
  SVN: { sprachen: ["Slowenisch"], waehrung: "Euro", code: "EUR" },
  SRB: { sprachen: ["Serbisch"], waehrung: "Serbischer Dinar", code: "RSD" },
  UKR: { sprachen: ["Ukrainisch"], waehrung: "Hrywnja", code: "UAH" },
  RUS: { sprachen: ["Russisch"], waehrung: "Russischer Rubel", code: "RUB" },
  BLR: { sprachen: ["Belarussisch", "Russisch"], waehrung: "Belarussischer Rubel", code: "BYN" },
  EST: { sprachen: ["Estnisch"], waehrung: "Euro", code: "EUR" },
  LVA: { sprachen: ["Lettisch"], waehrung: "Euro", code: "EUR" },
  LTU: { sprachen: ["Litauisch"], waehrung: "Euro", code: "EUR" },

  // ---- Asien ----
  TUR: { sprachen: ["Türkisch"], waehrung: "Türkische Lira", code: "TRY" },
  CHN: { sprachen: ["Chinesisch (Mandarin)"], waehrung: "Renminbi Yuan", code: "CNY" },
  JPN: { sprachen: ["Japanisch"], waehrung: "Yen", code: "JPY" },
  KOR: { sprachen: ["Koreanisch"], waehrung: "Südkoreanischer Won", code: "KRW" },
  IND: { sprachen: ["Hindi", "Englisch"], waehrung: "Indische Rupie", code: "INR" },
  PAK: { sprachen: ["Urdu", "Englisch"], waehrung: "Pakistanische Rupie", code: "PKR" },
  BGD: { sprachen: ["Bengalisch"], waehrung: "Taka", code: "BDT" },
  IDN: { sprachen: ["Indonesisch"], waehrung: "Rupiah", code: "IDR" },
  THA: { sprachen: ["Thai"], waehrung: "Baht", code: "THB" },
  VNM: { sprachen: ["Vietnamesisch"], waehrung: "Đồng", code: "VND" },
  PHL: { sprachen: ["Filipino", "Englisch"], waehrung: "Philippinischer Peso", code: "PHP" },
  MYS: { sprachen: ["Malaiisch"], waehrung: "Ringgit", code: "MYR" },
  SGP: { sprachen: ["Englisch", "Malaiisch", "Mandarin", "Tamil"], waehrung: "Singapur-Dollar", code: "SGD" },
  IRN: { sprachen: ["Persisch"], waehrung: "Iranischer Rial", code: "IRR" },
  IRQ: { sprachen: ["Arabisch", "Kurdisch"], waehrung: "Irakischer Dinar", code: "IQD" },
  SAU: { sprachen: ["Arabisch"], waehrung: "Saudi-Riyal", code: "SAR" },
  ARE: { sprachen: ["Arabisch"], waehrung: "UAE-Dirham", code: "AED" },
  ISR: { sprachen: ["Hebräisch", "Arabisch"], waehrung: "Schekel", code: "ILS" },
  KAZ: { sprachen: ["Kasachisch", "Russisch"], waehrung: "Tenge", code: "KZT" },
  AFG: { sprachen: ["Paschtu", "Dari"], waehrung: "Afghani", code: "AFN" },
  SYR: { sprachen: ["Arabisch"], waehrung: "Syrisches Pfund", code: "SYP" },
  JOR: { sprachen: ["Arabisch"], waehrung: "Jordanischer Dinar", code: "JOD" },
  LBN: { sprachen: ["Arabisch"], waehrung: "Libanesisches Pfund", code: "LBP" },

  // ---- Afrika ----
  EGY: { sprachen: ["Arabisch"], waehrung: "Ägyptisches Pfund", code: "EGP" },
  MAR: { sprachen: ["Arabisch", "Berberisch"], waehrung: "Marokkanischer Dirham", code: "MAD" },
  DZA: { sprachen: ["Arabisch", "Berberisch"], waehrung: "Algerischer Dinar", code: "DZD" },
  TUN: { sprachen: ["Arabisch"], waehrung: "Tunesischer Dinar", code: "TND" },
  NGA: { sprachen: ["Englisch"], waehrung: "Naira", code: "NGN" },
  ZAF: { sprachen: ["Afrikaans", "Englisch", "Zulu", "Xhosa"], waehrung: "Rand", code: "ZAR" },
  KEN: { sprachen: ["Swahili", "Englisch"], waehrung: "Kenia-Schilling", code: "KES" },
  ETH: { sprachen: ["Amharisch"], waehrung: "Birr", code: "ETB" },
  GHA: { sprachen: ["Englisch"], waehrung: "Cedi", code: "GHS" },
  TZA: { sprachen: ["Swahili", "Englisch"], waehrung: "Tansania-Schilling", code: "TZS" },
  UGA: { sprachen: ["Englisch", "Swahili"], waehrung: "Uganda-Schilling", code: "UGX" },
  SEN: { sprachen: ["Französisch"], waehrung: "CFA-Franc (West)", code: "XOF" },
  CIV: { sprachen: ["Französisch"], waehrung: "CFA-Franc (West)", code: "XOF" },
  CMR: { sprachen: ["Französisch", "Englisch"], waehrung: "CFA-Franc (Zentral)", code: "XAF" },

  // ---- Nord- & Mittelamerika ----
  USA: { sprachen: ["Englisch"], waehrung: "US-Dollar", code: "USD" },
  CAN: { sprachen: ["Englisch", "Französisch"], waehrung: "Kanadischer Dollar", code: "CAD" },
  MEX: { sprachen: ["Spanisch"], waehrung: "Mexikanischer Peso", code: "MXN" },
  GTM: { sprachen: ["Spanisch"], waehrung: "Quetzal", code: "GTQ" },
  CUB: { sprachen: ["Spanisch"], waehrung: "Kubanischer Peso", code: "CUP" },
  CRI: { sprachen: ["Spanisch"], waehrung: "Costa-Rica-Colón", code: "CRC" },
  PAN: { sprachen: ["Spanisch"], waehrung: "Balboa / US-Dollar", code: "PAB" },
  DOM: { sprachen: ["Spanisch"], waehrung: "Dominikanischer Peso", code: "DOP" },

  // ---- Südamerika ----
  BRA: { sprachen: ["Portugiesisch"], waehrung: "Real", code: "BRL" },
  ARG: { sprachen: ["Spanisch"], waehrung: "Argentinischer Peso", code: "ARS" },
  CHL: { sprachen: ["Spanisch"], waehrung: "Chilenischer Peso", code: "CLP" },
  COL: { sprachen: ["Spanisch"], waehrung: "Kolumbianischer Peso", code: "COP" },
  PER: { sprachen: ["Spanisch", "Quechua"], waehrung: "Sol", code: "PEN" },
  VEN: { sprachen: ["Spanisch"], waehrung: "Bolívar", code: "VES" },
  ECU: { sprachen: ["Spanisch"], waehrung: "US-Dollar", code: "USD" },
  BOL: { sprachen: ["Spanisch", "Quechua", "Aymara"], waehrung: "Boliviano", code: "BOB" },
  PRY: { sprachen: ["Spanisch", "Guaraní"], waehrung: "Guaraní", code: "PYG" },
  URY: { sprachen: ["Spanisch"], waehrung: "Uruguayischer Peso", code: "UYU" },

  // ---- Ozeanien ----
  AUS: { sprachen: ["Englisch"], waehrung: "Australischer Dollar", code: "AUD" },
  NZL: { sprachen: ["Englisch", "Māori"], waehrung: "Neuseeland-Dollar", code: "NZD" },
  FJI: { sprachen: ["Englisch", "Fidschi", "Hindi"], waehrung: "Fidschi-Dollar", code: "FJD" },
  PNG: { sprachen: ["Englisch", "Tok Pisin"], waehrung: "Kina", code: "PGK" },
};

export function landZusatz(iso3: string): LandZusatz | null {
  return LAENDER_ZUSATZ[iso3] ?? null;
}
