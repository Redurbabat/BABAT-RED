import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { heutePlan, leseLexis } from "./LexisService";

/* ============================================================
 * ⏱ LEXIS-AUFTRAG P1 (§8): zeitbasierter Session-Planer.
 *
 * Statt „5/10/20 Wörter" plant der Nutzer MINUTEN (Kurz/Standard/
 * Intensiv) — eine Hör- oder Schreibaufgabe dauert länger als eine
 * Karte, Zeit ist die ehrliche Einheit.
 *
 * Verteilung einer Standard-Sitzung (Auftrag): ~50-65 % fällige
 * Wiederholungen, ~15-25 % neue Wörter, ~15-25 % schwache Wörter
 * (aus dem Fehler-Log). Rückstandsmodus: bei zu vielen fälligen
 * Wiederholungen wird die Sitzung auf die ÜBERFÄLLIGSTEN gekappt
 * und neue Wörter werden reduziert — ein Rückstand darf die
 * Sitzung nicht sprengen.
 * ============================================================ */

/** Kalibrierte Karten-Dauer (Aufdecken + Bewerten + Lesen des Beispiels). */
export const SEK_PRO_KARTE = 25;

export const SESSION_MODI: { id: "kurz" | "standard" | "intensiv"; label: string; minuten: number }[] = [
  { id: "kurz", label: "Kurz", minuten: 5 },
  { id: "standard", label: "Standard", minuten: 10 },
  { id: "intensiv", label: "Intensiv", minuten: 20 },
];

export interface SessionPlan {
  wortIds: string[];
  minuten: number;
  /** Anzahl aller heute fälligen Wiederholungen (vor der Kappung). */
  faelligGesamt: number;
  /** true = Rückstandsmodus: gekappt auf die überfälligsten, neue reduziert. */
  rueckstandsModus: boolean;
  anteile: { wdh: number; neu: number; schwach: number };
}

/** Gleichmässig einstreuen statt Block an Block (Auftrag §8.4/§8.7 light):
 * nie mehr als drei gleichartige Einträge hintereinander. */
function verzahne(wdh: string[], rest: string[]): string[] {
  if (!rest.length) return [...wdh];
  const out: string[] = [];
  const schritt = Math.max(1, Math.floor(wdh.length / (rest.length + 1)));
  let r = 0;
  for (let i = 0; i < wdh.length; i++) {
    out.push(wdh[i]);
    if ((i + 1) % schritt === 0 && r < rest.length) out.push(rest[r++]);
  }
  while (r < rest.length) out.push(rest[r++]);
  return out;
}

export function planeZeitSession(db: DB, minuten: number): SessionPlan {
  const kapazitaet = Math.max(3, Math.floor((minuten * 60) / SEK_PRO_KARTE));
  const plan = heutePlan(db);
  const heute = iso(new Date());

  // Überfälligste zuerst (ältestes Fälligkeitsdatum; ohne Datum = ganz neu fällig → hinten)
  const faellige = [...plan.wdh].sort((a, b) => (a.srsFaellig ?? heute).localeCompare(b.srsFaellig ?? heute));
  const rueckstandsModus = faellige.length > kapazitaet;

  // Schwache Wörter aus dem Fehler-Log (jüngste zuerst, dedupliziert)
  const l = leseLexis(db);
  const s = l.sprachen[l.aktiv];
  const fehlerIds = [...(s?.fehler ?? [])].reverse().map((f) => f.wortId);

  let wdhIds: string[];
  let neuIds: string[];
  let schwachIds: string[];
  if (rueckstandsModus) {
    // Rückstand: ~85 % Kapazität für die überfälligsten, KEINE schwachen extra
    // (die stecken meist ohnehin in den fälligen), höchstens 1-2 neue.
    const wdhAnzahl = Math.max(1, Math.floor(kapazitaet * 0.85));
    wdhIds = faellige.slice(0, wdhAnzahl).map((w) => w.id);
    neuIds = plan.neu.slice(0, Math.max(0, kapazitaet - wdhIds.length)).map((w) => w.id).slice(0, 2);
    schwachIds = [];
  } else {
    wdhIds = faellige.map((w) => w.id);
    const restKapazitaet = Math.max(0, kapazitaet - wdhIds.length);
    const neuZiel = Math.min(plan.neu.length, Math.max(1, Math.round(kapazitaet * 0.2)), restKapazitaet);
    neuIds = plan.neu.slice(0, neuZiel).map((w) => w.id);
    const belegt = new Set([...wdhIds, ...neuIds]);
    const schwachZiel = Math.max(0, Math.min(kapazitaet - wdhIds.length - neuIds.length, Math.round(kapazitaet * 0.2)));
    schwachIds = fehlerIds.filter((id) => !belegt.has(id) && (s?.woerter ?? []).some((w) => w.id === id)).slice(0, schwachZiel);
  }

  const wortIds = verzahne(wdhIds, [...neuIds, ...schwachIds]).slice(0, kapazitaet);
  return {
    wortIds, minuten,
    faelligGesamt: plan.wdh.length,
    rueckstandsModus,
    anteile: { wdh: wdhIds.length, neu: neuIds.length, schwach: schwachIds.length },
  };
}