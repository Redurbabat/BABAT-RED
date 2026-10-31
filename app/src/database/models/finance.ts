export interface FinanzEintrag {
  id: string;
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  date: string;
  note: string;
  quelle: string;
  /** Konto-Zuordnung (optional — alte Einträge und Einträge ohne Konto-Wahl
   * bleiben gültig, zählen als "kein Konto zugewiesen"). */
  kontoId?: string;
}

export type FinKontoTyp = "giro" | "spar" | "tagesgeld" | "kreditkarte" | "bar" | "wallet";

export interface FinKonto {
  id: string;
  name: string;
  typ: FinKontoTyp;
  /** Saldo zum Zeitpunkt der Konto-Anlage — spätere Ein-/Ausgänge kommen aus
   * den zugeordneten FinanzEintrag-Buchungen dazu. */
  startsaldo: number;
  waehrung: string;
  archiviert?: boolean;
}

/** 📓 Ein Trade im Journal (Blueprint SPC-012, manuell, ohne Live-Kurse). */
export interface TradeEintrag {
  id: string;
  symbol: string;
  richtung: "long" | "short";
  einstieg: number;
  ausstieg: number | null;  // null = noch offen
  menge: number;
  datum: string;            // ISO Einstieg
  datumAusstieg: string;    // ISO oder ""
  grund: string;            // Warum eingestiegen?
  lektion: string;          // Was gelernt?
}

/* ===== 📈 RED Invest AI — persönlicher Investment-Assistent =====
 * WICHTIG: keine Anlageberatung. Alles lokal; KI läuft nur über den vom
 * Nutzer im RED-AI-Panel konfigurierten Anbieter (eigener API-Key). */

export type InvestRisiko = "sehr_sicher" | "ausgewogen" | "wachstum" | "aggressiv" | "spekulativ";

export interface InvestProfil {
  eingerichtet: boolean;
  betrag: number; // Investitionssumme
  rhythmus: "monatlich" | "einmalig";
  waehrung: string; // "CHF" | "EUR" | "USD" …
  risiko: InvestRisiko;
  /** Anlageklassen in %, frei anpassbar (Summe soll 100 ergeben). */
  klassen: { aktien: number; etf: number; krypto: number; gold: number; cash: number };
  maerkte: string[]; // z. B. ["usa","europa","weltweit"]
  branchen: string[]; // z. B. ["ki","energie","medizin"]
  kryptos: string[]; // z. B. ["btc","eth"]
  regeln: string[]; // eigene Regeln in Klartext
  alter?: number;
  horizontJahre?: number;
  maxPositionProzent?: number; // keine Einzelposition über X %
}

export interface InvestWatchItem {
  id: string;
  symbol: string; // "NVDA", "BTC" …
  name: string;
  typ: "aktie" | "etf" | "krypto";
  coingeckoId?: string; // für Live-Kurs (nur Krypto)
  notiz?: string;
  hinzugefuegt: string; // ISO-Datum
  analyse?: InvestAnalyse; // letzte KI-Analyse
}

export interface InvestAnalyse {
  datum: string; // ISO
  score: number; // 0–100
  risiko: string; // "niedrig" | "mittel" | "hoch"
  bewertung: string; // z. B. "etwas teuer"
  langfristig: string;
  kurzfristig: string;
  empfehlung: string; // z. B. "Beobachten, bei Rücksetzer kaufen"
  gruende: string[];
  risiken: string[];
  regelKonflikte: string[]; // Konflikte mit den eigenen Regeln
}

export interface InvestAlarm {
  id: string;
  symbol: string;
  richtung: "unter" | "ueber";
  preis: number;
  waehrung: string;
  ausgeloest?: string; // ISO-Datum, wenn gefeuert
}

export interface InvestPosition {
  id: string;
  symbol: string;
  name: string;
  typ: "aktie" | "etf" | "krypto" | "gold" | "cash";
  branche?: string;
  wert: number; // aktueller Wert in Profil-Währung (manuell gepflegt)
}

export interface InvestState {
  profil: InvestProfil;
  watchlist: InvestWatchItem[];
  alarme: InvestAlarm[];
  positionen: InvestPosition[];
}

export interface FinanzenState {
  eintraege: FinanzEintrag[];
  budget: number;
  kategorien: string[];
  /** Optional/additiv — alte DBs ohne Konten funktionieren unverändert weiter
   * (Einträge ohne kontoId gelten als "kein Konto zugewiesen"). */
  konten?: FinKonto[];
  /** Kategorien, die als Fixkosten markiert sind (Miete, Versicherung …) —
   * für die Fix-vs-Variabel-Aufteilung in der Analyse. Optional/additiv. */
  kategorienFix?: Record<string, boolean>;
  /** Eigene Kategorien für EINNAHMEN (Gehalt, Dividenden …) — getrennt von
   * den Ausgaben-Kategorien. Optional/additiv; Fallback = EINNAHMEN_STANDARD
   * im FinanzenService (alte Einträge mit Ausgaben-Kategorien bleiben gültig). */
  einnahmenKategorien?: string[];
}

export interface Schuld {
  id: string;
  name: string;
  betrag: number;
  typ: "ich" | "mir";
  date: string;
  bezahlt?: boolean;
  bezahltAm?: string;
}

/** Geplante wiederkehrende Buchung (Miete, Lohn, Abo …). KEIN Automatismus:
 * RED zeigt fällige Posten an, gebucht wird erst per Klick (Geld-Daten werden
 * nie automatisch verändert). Vanilla hat das Feld nur initialisiert, nie
 * befüllt — Typ hier erstmals definiert. */
export interface FinWiederkehrend {
  id: string;
  name: string;
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  /** Fälligkeitstag im Monat (1–31, wird auf Monatsende geklemmt). */
  tagImMonat: number;
  kontoId?: string;
  aktiv: boolean;
  /** "YYYY-MM" der letzten Verbuchung — verhindert Doppel-Buchung im Monat. */
  letzteBuchungYm?: string;
}

/** Echtes Darlehen mit Zins/Tilgungsplan (im Unterschied zu Schuld = private
 * Person-zu-Person-Schuld ohne Zins). Restschuld wird rein aus Startdatum +
 * Annuitätenformel abgeleitet, nicht manuell nachgeführt. */
export interface Kredit {
  id: string;
  name: string;
  betrag: number;
  zinssatzProzent: number;
  laufzeitMonate: number;
  startDatum: string;
  archiviert?: boolean;
}

export interface SparZiel {
  id: string;
  name: string;
  ziel: number;
  aktuell: number;
  /** Sparplan: geplanter Monatsbeitrag (optional/additiv). Kein Automatismus —
   * RED erinnert nur; die Einzahlung bestätigt der Nutzer selbst. */
  monatlich?: number;
  /** "YYYY-MM" der letzten Einzahlung — Anker für den Fällig-Hinweis. */
  letzteEinzahlungYm?: string;
}

export interface InvestKonto {
  betrag: number;
  [key: string]: unknown;
}

export interface InvestEdelmetall {
  gramm: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface InvestAktie {
  stueck: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface InvestKrypto {
  menge: number;
  kaufpreis: number;
  aktuellerPreis?: number;
  [key: string]: unknown;
}

export interface Investitionen {
  aktien: InvestAktie[];
  krypto: InvestKrypto[];
  gold: InvestEdelmetall[];
  konten: InvestKonto[];
}

export interface FinanzenExtra {
  sparZiele: SparZiel[];
  wiederkehrend: FinWiederkehrend[];
  schulden: Schuld[];
  katLimits?: Record<string, number>;
  regeln?: unknown[];
  gelerntKats?: Record<string, string>;
  monatsabschluesse?: unknown[];
  investitionen?: Investitionen;
  kryptoLiveTs?: string | null;
  goldLiveTs?: string | null;
  kredite?: Kredit[];
}
