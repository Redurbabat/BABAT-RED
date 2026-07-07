import type { DB, Entscheidung, EntsOption } from "../../../database/schema";
import { uid } from "../../../database/store";
import { iso } from "../../../utils/date";
import { kiChat, kiConfig } from "../agenten/services/OllamaService";
import { lesePersoenlichkeit } from "../agenten/services/PersoenlichkeitService";
import { ros } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🔮 RED Was-wäre-wenn-Simulator (Entscheidungs-Simulator).
 * Der Nutzer gibt eine Entscheidung + Optionen ein; RED ordnet sie im
 * Kontext seiner Ziele/Werte ein (Szenarien, Chancen, Risiken) und
 * berechnet einen deterministischen Score. RED entscheidet NIE — der
 * Nutzer wählt. Getroffene Entscheidungen landen im Archiv.
 * KI nur über den vom Nutzer konfigurierten Anbieter; ohne Key gibt es
 * den rein deterministischen Score.
 * ============================================================ */

export function leseEntscheidungen(db: DB): Entscheidung[] {
  return db.redOs?.entscheidungen ?? [];
}

function entsDB(db: DB): Entscheidung[] {
  const r = ros(db);
  if (!r.entscheidungen) r.entscheidungen = [];
  return r.entscheidungen;
}

export function leereOption(): EntsOption {
  return { id: uid(), text: "", pro: [], contra: [], gewicht: 3 };
}

export function addEntscheidung(frage: string, optionen: EntsOption[]) {
  return (db: DB) => {
    if (!frage.trim() || optionen.filter((o) => o.text.trim()).length < 2) return;
    const e: Entscheidung = {
      id: uid(), datum: iso(new Date()), frage: frage.trim(),
      optionen: optionen.filter((o) => o.text.trim()),
    };
    entsDB(db).unshift(e);
  };
}

export function entferneEntscheidung(id: string) {
  return (db: DB) => {
    const r = ros(db);
    r.entscheidungen = (r.entscheidungen ?? []).filter((e) => e.id !== id);
  };
}

export function waehleOption(entscheidungId: string, optionId: string) {
  return (db: DB) => {
    const e = entsDB(db).find((x) => x.id === entscheidungId);
    if (e) e.gewaehlt = e.gewaehlt === optionId ? undefined : optionId;
  };
}

export function speichereKiAnalyse(entscheidungId: string, optionen: EntsOption[], empfehlung: string) {
  return (db: DB) => {
    const e = entsDB(db).find((x) => x.id === entscheidungId);
    if (!e) return;
    e.empfehlung = empfehlung;
    e.optionen = e.optionen.map((o) => {
      const a = optionen.find((x) => x.id === o.id);
      return a ? { ...o, szenarien: a.szenarien, chancen: a.chancen, risiken: a.risiken, kiScore: a.kiScore } : o;
    });
  };
}

/* ===== Deterministischer Score (immer, ohne KI) ===== */
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Score aus Pro/Contra-Bilanz, skaliert mit der Zuversicht (Gewicht 1–5). */
export function optionScore(o: EntsOption): number {
  const bilanz = o.pro.length - o.contra.length;
  const basis = 50 + bilanz * 12;
  // Zuversicht zieht den Score sanft Richtung 50 (unsicher) oder verstärkt ihn.
  const zuversicht = (o.gewicht - 3) / 2; // -1 … +1
  const richtung = basis - 50;
  return clamp(50 + richtung * (1 + zuversicht * 0.3));
}

/* ===== KI-Analyse ===== */
export function kiVerfuegbar(db: DB): boolean {
  const cfg = kiConfig(db);
  return cfg.provider === "openai" ? !!cfg.key : true;
}

function kontextText(db: DB): string {
  const ziele = (db.ziele || []).filter((z) => !z.done).slice(0, 8);
  const p = lesePersoenlichkeit(db);
  const teile: string[] = [];
  if (ziele.length) teile.push(`Aktive Ziele des Nutzers: ${ziele.map((z) => z.txt).join("; ")}.`);
  if (p.aktiv && p.werte.trim()) teile.push(`Werte, die ihm wichtig sind: ${p.werte.trim()}.`);
  if (p.aktiv && p.denkweise.trim()) teile.push(`Seine Denkweise: ${p.denkweise.trim()}.`);
  if (db.redOs?.ceoConsent?.finanzen && db.finanzen?.eintraege?.length) {
    const ein = db.finanzen.eintraege.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
    const aus = db.finanzen.eintraege.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
    teile.push(`Grobe Finanzlage (Freigabe erteilt): Bilanz ${ein - aus >= 0 ? "+" : ""}${(ein - aus).toFixed(0)} CHF.`);
  }
  return teile.length ? teile.join("\n") : "Kein besonderer Kontext hinterlegt.";
}

export interface KiEntsErgebnis { optionen: EntsOption[]; empfehlung: string }

export async function analysiereEntscheidung(db: DB, e: Entscheidung): Promise<KiEntsErgebnis> {
  const system = [
    "Du bist RED, ein nüchterner Entscheidungs-Sparringspartner. Auf Deutsch.",
    "Du triffst NIE die Entscheidung und gibst keine Garantien — du ordnest ein und machst Chancen/Risiken sichtbar.",
    "Bewerte jede Option IM KONTEXT der Ziele und Werte des Nutzers.",
    "Antworte AUSSCHLIESSLICH als JSON in exakt dieser Form:",
    `{"optionen":[{"id":"...","szenarien":{"optimistisch":"...","neutral":"...","pessimistisch":"..."},"chancen":["..."],"risiken":["..."],"score":0-100}],"empfehlung":"..."}`,
    "Nutze die exakten id-Werte der Optionen aus der Frage. score = wie gut die Option zu Zielen/Werten passt.",
    "chancen/risiken je 2-4 kurze Punkte. empfehlung: 1-2 Sätze, ordnet ein, entscheidet nicht.",
  ].join("\n");
  const frage = [
    `Entscheidung: ${e.frage}`,
    "",
    "Optionen:",
    ...e.optionen.map((o) => `- id=${o.id}: ${o.text}${o.pro.length ? ` | Pro: ${o.pro.join(", ")}` : ""}${o.contra.length ? ` | Contra: ${o.contra.join(", ")}` : ""}`),
    "",
    "=== Kontext ===",
    kontextText(db),
  ].join("\n");
  const antwort = await kiChat(db, [
    { role: "system", content: system },
    { role: "user", content: frage },
  ]);
  return parseEntsAntwort(antwort, e.optionen);
}

/** Robustes Parsen der KI-Antwort (JSON auch aus ```-Blöcken). */
export function parseEntsAntwort(text: string, optionen: EntsOption[]): KiEntsErgebnis {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("KI-Antwort enthielt kein JSON.");
  const raw = JSON.parse(match[0]) as { optionen?: unknown[]; empfehlung?: unknown };
  const liste = (v: unknown): string[] => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 6) : []);
  const roh = Array.isArray(raw.optionen) ? raw.optionen : [];
  const out = optionen.map((o) => {
    const a = roh.find((x): x is Record<string, unknown> => !!x && typeof x === "object" && (x as Record<string, unknown>).id === o.id)
      || roh[optionen.indexOf(o)] as Record<string, unknown> | undefined;
    const sz = a && typeof a.szenarien === "object" && a.szenarien ? a.szenarien as Record<string, unknown> : {};
    return {
      ...o,
      szenarien: {
        optimistisch: String(sz.optimistisch ?? "—"),
        neutral: String(sz.neutral ?? "—"),
        pessimistisch: String(sz.pessimistisch ?? "—"),
      },
      chancen: liste(a?.chancen),
      risiken: liste(a?.risiken),
      kiScore: clamp(Number(a?.score) || optionScore(o)),
    };
  });
  return { optionen: out, empfehlung: String(raw.empfehlung ?? "Keine Empfehlung — du entscheidest.") };
}
