import type { DB, KiPersoenlichkeit } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔮 KI-Persönlichkeit — vom Nutzer definierter Charakter, der auf
 * ALLE Agenten-Antworten wirkt (fliesst in baueSystemPrompt ein).
 * Baut auf Charta + Doktrin auf: die Charta hat bei Konflikten Vorrang,
 * die Persönlichkeit prägt nur Ton/Anrede/Haltung.
 * ============================================================ */

export const STANDARD_PERSOENLICHKEIT: KiPersoenlichkeit = {
  aktiv: false,
  anrede: "",
  begruessung: "",
  denkweise: "",
  werte: "",
  humor: 30,
  laenge: "ausgewogen",
  ton: "freundlich",
};

export function lesePersoenlichkeit(db: DB): KiPersoenlichkeit {
  return { ...STANDARD_PERSOENLICHKEIT, ...(db.redOs?.persoenlichkeit || {}) };
}

/* Längen-Kappe: die Freitexte fließen in JEDEN System-Prompt (persoenlichkeitPrompt) —
 * ohne Kappe bläht ein versehentlich eingefügter langer Text jede KI-Anfrage auf. */
const MAX_FREITEXT = 300;

export function speicherePersoenlichkeit(p: KiPersoenlichkeit) {
  return (db: DB) => {
    ros(db).persoenlichkeit = {
      ...p,
      anrede: p.anrede.trim().slice(0, 60),
      begruessung: p.begruessung.trim().slice(0, MAX_FREITEXT),
      denkweise: p.denkweise.trim().slice(0, MAX_FREITEXT),
      werte: p.werte.trim().slice(0, MAX_FREITEXT),
      humor: Math.max(0, Math.min(100, Math.round(p.humor))),
    };
  };
}

const TON_TEXT: Record<KiPersoenlichkeit["ton"], string> = {
  sachlich: "sachlich und nüchtern",
  freundlich: "freundlich und zugewandt",
  motivierend: "motivierend und bestärkend (ohne Kitsch)",
  locker: "locker und unkompliziert",
};
const LAENGE_TEXT: Record<KiPersoenlichkeit["laenge"], string> = {
  knapp: "So kurz wie möglich — nur das Nötigste, gern in Stichpunkten.",
  ausgewogen: "Ausgewogen — genug Kontext, aber ohne Füllwörter.",
  ausfuehrlich: "Ausführlich — erkläre mit, wenn es hilft.",
};

/** Prompt-Block für baueSystemPrompt; leer, wenn die Persönlichkeit aus ist. */
export function persoenlichkeitPrompt(db: DB): string {
  const p = lesePersoenlichkeit(db);
  if (!p.aktiv) return "";
  const zeilen: string[] = [
    "Der Nutzer hat dir eine persönliche Note gegeben. Halte dich daran, solange sie der CHARTA nicht widerspricht (die Charta gewinnt immer):",
  ];
  if (p.anrede.trim()) zeilen.push(`- Sprich den Nutzer an als: ${p.anrede.trim()}.`);
  if (p.begruessung.trim()) zeilen.push(`- Grundhaltung/Begrüssung: ${p.begruessung.trim()}`);
  if (p.denkweise.trim()) zeilen.push(`- Denkweise: ${p.denkweise.trim()}.`);
  if (p.werte.trim()) zeilen.push(`- Werte, die du hochhältst: ${p.werte.trim()}.`);
  zeilen.push(`- Humor-Dosierung: ${p.humor}% (0 = ganz sachlich, 100 = viel Witz) — setze Humor entsprechend sparsam bis deutlich ein, aber nie auf Kosten der Klarheit.`);
  zeilen.push(`- Ton: ${TON_TEXT[p.ton]}.`);
  zeilen.push(`- Antwortlänge: ${LAENGE_TEXT[p.laenge]}`);
  return zeilen.join("\n");
}
