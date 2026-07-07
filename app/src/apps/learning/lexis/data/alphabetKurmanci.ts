/* 🔤 Das Hawar-Alphabet (Kurmancî) — 31 Buchstaben.
 * Aussprache-Beschreibung mit deutschen Vergleichslauten (Text, ehrlich:
 * echtes Audio kommt in einer späteren Stufe). */

export type LexisBuchstabe = {
  zeichen: string;
  gross: string;
  /** Aussprache-Beschreibung mit deutschem Vergleich. */
  laut: string;
  /** Beispielwort + Übersetzung. */
  beispiel: string;
  beispielUebers: string;
};

export const ALPHABET_KURMANCI: LexisBuchstabe[] = [
  { zeichen: "a", gross: "A", laut: "langes a wie in „Vater“", beispiel: "av", beispielUebers: "Wasser" },
  { zeichen: "b", gross: "B", laut: "wie deutsches b", beispiel: "bav", beispielUebers: "Vater" },
  { zeichen: "c", gross: "C", laut: "dsch wie in „Dschungel“", beispiel: "cîran", beispielUebers: "Nachbar" },
  { zeichen: "ç", gross: "Ç", laut: "tsch wie in „Tschüss“", beispiel: "çav", beispielUebers: "Auge" },
  { zeichen: "d", gross: "D", laut: "wie deutsches d", beispiel: "dil", beispielUebers: "Herz" },
  { zeichen: "e", gross: "E", laut: "offenes e, fast wie ä in „Männer“", beispiel: "ez", beispielUebers: "ich" },
  { zeichen: "ê", gross: "Ê", laut: "langes geschlossenes e wie in „See“", beispiel: "êvar", beispielUebers: "Abend" },
  { zeichen: "f", gross: "F", laut: "wie deutsches f", beispiel: "firavîn", beispielUebers: "Mittagessen" },
  { zeichen: "g", gross: "G", laut: "wie deutsches g in „gut“", beispiel: "gund", beispielUebers: "Dorf" },
  { zeichen: "h", gross: "H", laut: "wie deutsches h in „Haus“", beispiel: "heval", beispielUebers: "Freund" },
  { zeichen: "i", gross: "I", laut: "kurzer Murmellaut, wie das e in „bitte“", beispiel: "dil", beispielUebers: "Herz" },
  { zeichen: "î", gross: "Î", laut: "langes i wie in „Liebe“", beispiel: "îro", beispielUebers: "heute" },
  { zeichen: "j", gross: "J", laut: "weiches sch wie in „Journal“", beispiel: "jin", beispielUebers: "Frau" },
  { zeichen: "k", gross: "K", laut: "wie deutsches k", beispiel: "kur", beispielUebers: "Sohn" },
  { zeichen: "l", gross: "L", laut: "wie deutsches l", beispiel: "ling", beispielUebers: "Bein" },
  { zeichen: "m", gross: "M", laut: "wie deutsches m", beispiel: "mal", beispielUebers: "Haus" },
  { zeichen: "n", gross: "N", laut: "wie deutsches n", beispiel: "nan", beispielUebers: "Brot" },
  { zeichen: "o", gross: "O", laut: "langes o wie in „Boot“", beispiel: "ode", beispielUebers: "Zimmer" },
  { zeichen: "p", gross: "P", laut: "wie deutsches p", beispiel: "pirtûk", beispielUebers: "Buch" },
  { zeichen: "q", gross: "Q", laut: "kehliges k, tief im Rachen (wie arabisches ق)", beispiel: "qehwe", beispielUebers: "Kaffee" },
  { zeichen: "r", gross: "R", laut: "gerolltes Zungen-r", beispiel: "roj", beispielUebers: "Tag, Sonne" },
  { zeichen: "s", gross: "S", laut: "scharfes s wie in „Bus“", beispiel: "sêv", beispielUebers: "Apfel" },
  { zeichen: "ş", gross: "Ş", laut: "sch wie in „Schule“", beispiel: "şev", beispielUebers: "Nacht" },
  { zeichen: "t", gross: "T", laut: "wie deutsches t", beispiel: "trên", beispielUebers: "Zug" },
  { zeichen: "u", gross: "U", laut: "kurzes u wie in „Butter“ (leicht Richtung ü)", beispiel: "gund", beispielUebers: "Dorf" },
  { zeichen: "û", gross: "Û", laut: "langes u wie in „Schule“", beispiel: "dûr", beispielUebers: "weit" },
  { zeichen: "v", gross: "V", laut: "wie deutsches w in „Wein“", beispiel: "vexwarin", beispielUebers: "trinken" },
  { zeichen: "w", gross: "W", laut: "wie englisches w in „water“ (mit runden Lippen)", beispiel: "welat", beispielUebers: "Heimat" },
  { zeichen: "x", gross: "X", laut: "ch wie in „Bach“ (rau, hinten)", beispiel: "xwişk", beispielUebers: "Schwester" },
  { zeichen: "y", gross: "Y", laut: "j wie in „ja“", beispiel: "yek", beispielUebers: "eins" },
  { zeichen: "z", gross: "Z", laut: "stimmhaftes s wie in „Sonne“", beispiel: "zarok", beispielUebers: "Kind" },
];
