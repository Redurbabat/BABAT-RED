import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔐 RED Datenschutz-/Consent-Center (aus RED-Max-PDF, local-first).
 *
 * „Consent by default": externer KI-Zugriff auf sensible Daten nur mit
 * ausdrücklicher, widerrufbarer Einwilligung (FADP/GDPR Art. 9).
 * HART & unveränderlich: Tresor, Tagebuch und Intima verlassen das Gerät
 * NIE und gehen NIE an eine KI — kein Schalter kann das aufheben.
 * ============================================================ */

export type ConsentKategorie =
  | "allgemein" | "health" | "finanzen" | "intima" | "tresor" | "tagebuch" | "analytics";

export interface ConsentStand {
  aiExtern: boolean;   // Meister-Schalter: externe KI überhaupt nutzen
  health: boolean;     // Gesundheitsdaten an KI (Opt-in)
  finanzen: boolean;   // Finanzdaten an KI (Opt-in)
  analytics: boolean;  // anonyme Nutzungsstatistik (Standard aus)
}

/** Liest den Consent-Stand; spiegelt den alten ceoConsent für Rückwärtskompat. */
export function leseConsent(db: DB): ConsentStand {
  const r = leseRedOs(db);
  const c = r.consent ?? {};
  const ceo = r.ceoConsent ?? { finanzen: true, gesundheit: false };
  return {
    aiExtern: c.aiExtern ?? true,
    health: c.health ?? ceo.gesundheit ?? false,
    finanzen: c.finanzen ?? ceo.finanzen ?? true,
    analytics: c.analytics ?? false,
  };
}

/** Setzt einen Consent-Wert (mutator). Spiegelt health/finanzen zurück in ceoConsent. */
export function setzeConsent(key: keyof ConsentStand, wert: boolean) {
  return (db: DB) => {
    const r = ros(db);
    if (!r.consent) r.consent = {};
    r.consent[key] = wert;
    if (!r.ceoConsent) r.ceoConsent = { finanzen: true, gesundheit: false };
    if (key === "health") r.ceoConsent.gesundheit = wert;
    if (key === "finanzen") r.ceoConsent.finanzen = wert;
  };
}

/**
 * Darf diese Datenklasse an eine EXTERNE KI gehen?
 * Tresor/Tagebuch/Intima → IMMER false (harte Regel). Sonst: Meister-Schalter
 * aiExtern muss an sein, und sensible Klassen brauchen ihr eigenes Opt-in.
 */
export function darfAnKi(db: DB, kat: ConsentKategorie): boolean {
  if (kat === "intima" || kat === "tresor" || kat === "tagebuch") return false;
  const c = leseConsent(db);
  if (!c.aiExtern) return false;
  if (kat === "health") return c.health;
  if (kat === "finanzen") return c.finanzen;
  if (kat === "analytics") return c.analytics;
  return true; // allgemeine, nicht-sensible Daten
}

export type Schutzklasse = "privat" | "optin" | "lokal";

export interface DatenklasseInfo {
  id: string;
  icon: string;
  name: string;
  klasse: Schutzklasse;
  hinweis: string;
}

/** Übersicht aller Datenklassen + ihrer Schutzstufe (für die Anzeige). */
export const DATENKLASSEN: DatenklasseInfo[] = [
  { id: "tresor", icon: "🔒", name: "Passwort-Tresor", klasse: "privat", hinweis: "AES-GCM-verschlüsselt, nie an KI, nie im Klartext-Export." },
  { id: "tagebuch", icon: "📔", name: "Tagebuch", klasse: "privat", hinweis: "Bleibt lokal, nie an KI, nie im Datenpaket." },
  { id: "intima", icon: "❤️", name: "RED Intima (18+)", klasse: "privat", hinweis: "Höchste Schutzklasse (FADP/Art. 9). Reflexionen bleiben lokal, nie an KI." },
  { id: "health", icon: "♡", name: "Gesundheit", klasse: "optin", hinweis: "Besondere Kategorie (Art. 9). Externer KI-Zugriff nur mit Opt-in." },
  { id: "finanzen", icon: "CHF", name: "Finanzen", klasse: "optin", hinweis: "Sensibel — KI-Zugriff nur mit aktiver Freigabe. Für bestehende CEO-Briefings standardmässig erlaubt; abschaltbar." },
  { id: "notizen", icon: "□", name: "Notizen / Wissen", klasse: "lokal", hinweis: "Lokal; gehen nur mit aktivem KI-Master-Schalter an eine KI." },
  { id: "lernen", icon: "🎓", name: "Lernen / Karten", klasse: "lokal", hinweis: "Lokal; für Lernhilfen nutzbar." },
];
