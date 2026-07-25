import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🧰 RED Werkzeugkasten — kuratierte Kategorisierung aller
 * Alltags-Werkzeug-Bereiche (tools-Domäne). Reine Daten; die
 * Übersicht rendert daraus anklickbare Kacheln.
 * ============================================================ */

export interface Werkzeug { tab: TabId; icon: string; label: string; beschreibung: string; }
export interface WerkzeugKategorie { titel: string; icon: string; werkzeuge: Werkzeug[]; }

export const WERKZEUG_KATEGORIEN: WerkzeugKategorie[] = [
  { titel: "Rechnen", icon: "🔢", werkzeuge: [
    { tab: "rechner", icon: "🧮", label: "Rechner", beschreibung: "Prozente, MwSt, BMI, Trinkgeld, Zinsen und mehr" },
    { tab: "zahlen", icon: "🔢", label: "Zahlen", beschreibung: "Zahlenbasen, Zahl in Worten, Primzahlen, ggT/kgV" },
    { tab: "statrechner", icon: "📊", label: "Statistik-Rechner", beschreibung: "Mittelwert, Median, Streuung und Quartile" },
    { tab: "bruch", icon: "➗", label: "Bruchrechner", beschreibung: "Brüche rechnen, kürzen, in Dezimal/Prozent" },
    { tab: "kopfrechnen", icon: "🧮", label: "Kopfrechnen", beschreibung: "Kopfrechen-Training mit Stufen und Serie" },
  ] },
  { titel: "Umrechnen & Messen", icon: "📐", werkzeuge: [
    { tab: "umrechner", icon: "📐", label: "Umrechner", beschreibung: "Fläche, Volumen, Datenmengen, Energie, Druck" },
    { tab: "massstab", icon: "📏", label: "Maßstab & Gefälle", beschreibung: "Plan↔Real und Gefälle in % oder Grad" },
    { tab: "koordinaten", icon: "🗺", label: "Koordinaten", beschreibung: "GPS Dezimal↔Grad/Minute/Sekunde, Distanz" },
    { tab: "geometrie", icon: "📐", label: "Geometrie", beschreibung: "Flächen, Umfang, Volumen, Pythagoras" },
  ] },
  { titel: "Zeit & Datum", icon: "⏱", werkzeuge: [
    { tab: "timer", icon: "⏱", label: "Timer", beschreibung: "Stoppuhr, Countdown, Pomodoro" },
    { tab: "datum", icon: "📆", label: "Datum-Rechner", beschreibung: "Tage ±, Wochentag, Alter, Arbeitstage" },
    { tab: "zeitzonen", icon: "🌐", label: "Zeitzonen", beschreibung: "Weltuhr mit Live-Zeit und Differenz" },
  ] },
  { titel: "Text & Code", icon: "🔤", werkzeuge: [
    { tab: "texttools", icon: "🔤", label: "Text-Werkzeuge", beschreibung: "Zählen, sortieren, ersetzen, Slug, Häufigkeit" },
    { tab: "codierer", icon: "🔡", label: "Codierer", beschreibung: "ROT13, Cäsar, Base64, Morse" },
    { tab: "buchstabieren", icon: "📢", label: "Buchstabieren", beschreibung: "NATO- und deutsches Buchstabieralphabet" },
    { tab: "textbausteine", icon: "📝", label: "Textbausteine", beschreibung: "Vorlagen mit Platzhaltern speichern & kopieren" },
    { tab: "codestudio", icon: "💻", label: "Code Studio", beschreibung: "VS-Code-Nachbau im Browser (Monaco-Editor)" },
  ] },
  { titel: "Zufall, Geld & Spiele", icon: "🎲", werkzeuge: [
    { tab: "zufall", icon: "🎲", label: "Zufall & Entscheider", beschreibung: "Würfel, Münze, Auslosen, Teams, Passwort" },
    { tab: "teiler", icon: "🧾", label: "Kosten-Teiler", beschreibung: "Gemeinsame Ausgaben fair aufteilen" },
    { tab: "jass", icon: "🃏", label: "Jass-Zähler", beschreibung: "Digitale Jasstafel bis zum Ziel" },
    { tab: "dart", icon: "🎯", label: "Dart-Zähler", beschreibung: "X01 (301/501) für zwei Spieler mit Bust-Erkennung" },
  ] },
  { titel: "Musik & Kreativ", icon: "🎵", werkzeuge: [
    { tab: "metronom", icon: "🎼", label: "Metronom", beschreibung: "Takt halten mit BPM, Taktart, Tap-Tempo" },
    { tab: "noten", icon: "🎵", label: "Noten & Frequenz", beschreibung: "Ton↔Frequenz, Stimmgerät (A4=440 Hz)" },
    { tab: "farben", icon: "🎨", label: "Farben", beschreibung: "HEX/RGB/HSL, Kontrast-Prüfer, Paletten" },
  ] },
  { titel: "Sicherheit", icon: "🔐", werkzeuge: [
    { tab: "passwortpruefer", icon: "🔐", label: "Passwort-Prüfer", beschreibung: "Stärke & Entropie schätzen, Passphrasen erzeugen" },
    { tab: "iban", icon: "🔢", label: "IBAN-Prüfer", beschreibung: "IBAN-Prüfsumme, Formatierung und Land erkennen" },
  ] },
];

/** Flache Liste aller Werkzeuge. */
export function alleWerkzeuge(): Werkzeug[] {
  return WERKZEUG_KATEGORIEN.flatMap((k) => k.werkzeuge);
}
