import type { DB, LoopState, LoopAufgabe, LoopRegeln, LoopPhase, LoopGateAnfrage, LoopModellWahl, LoopWiederkehrend, RedMaxRatUrteil } from "../../../../database/schema";
import { ros, leseRedOs, neueNotiz, sucheNotizen } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";
import { verifiziere, verbucheAktion, berechneTier, mitVerifizierung, type TrustTier } from "../../trust/services/TrustService";
import { leseOps, schaetzeTokens, kostenFuer } from "../../ops/services/OpsService";
import { ollamaEinzelAnfrage, baueSystemPrompt } from "../../agenten/services/OllamaService";
import { addFakt } from "../../agenten/services/MemoryService";
import { neuesTodo } from "../../../projects/fokus/services/FokusService";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import { addEvent } from "../../../projects/kalender/services/KalenderService";
import { loopAgent, darfWerkzeug } from "./LoopAgentsService";
import { routeFuerAufgabe, BUDGET_STOPP } from "./LoopRouterService";

export type { LoopState, LoopAufgabe, LoopRegeln, LoopGateAnfrage };

/* ============================================================
 * 🔄 RED Loop OS — die Loop-Engine (TEAM LOOP, Block 1+2).
 * Führt EINE Aufgabe in einem kontrollierten Zyklus aus:
 * Plan → Handeln → Validieren → (Human Gate) → nächster Schritt.
 * HARTE Stopp-Bedingungen: max. Zyklen, max. Laufzeit, Kosten-Budget,
 * 3 Fehler in Folge, Not-Aus. Queue leer = sauber fertig — die Engine
 * erfindet NIE eigene Aufgaben. Orchestriert nur Bestehendes:
 * RED Trust (Verifier/Ledger/Tiers), RED Ops (Kosten), Agenten-Registry,
 * MemoryService. Jeder Zyklus landet im Trace (Nachvollziehbarkeit).
 * ============================================================ */

const TRACE_CAP = 200;
const GATE_CAP = 50;
const AUFGABEN_CAP = 40;
const iso = () => new Date().toISOString();

export const REGELN_DEFAULT: LoopRegeln = { maxZyklen: 10, maxMinuten: 15, maxKostenUsd: 0.5, maxFehlerFolge: 3 };

/* Aktionen, die IMMER vor dem Human Gate halten (nicht verhandelbar):
 * Löschen, Schema/Auth, Geld, Merge/Deploy, Secrets. */
const KRITISCH_MUSTER = /(l[öo]sch|delete|entfern|kauf|zahl|überweis|bezahl|geld|merge|deploy|main-branch|schema|auth|supabase|passwort|tresor|secret|api[_-]?key)/i;

export function istKritisch(text: string): boolean {
  return KRITISCH_MUSTER.test(text || "");
}

/* ===== State (Muster opsState/trustState: selbstheilend, in-place) ===== */
export function loopState(db: DB): LoopState {
  const r = ros(db);
  if (!r.loop) r.loop = { aufgaben: [], trace: [], gate: [] };
  const l = r.loop;
  if (!Array.isArray(l.aufgaben)) l.aufgaben = [];
  if (!Array.isArray(l.trace)) l.trace = [];
  if (!Array.isArray(l.gate)) l.gate = [];
  return l;
}

export function leseLoop(db: DB): LoopState {
  return leseRedOs(db).loop ?? { aufgaben: [], trace: [], gate: [] };
}

export function leseRegeln(db: DB): LoopRegeln {
  return { ...REGELN_DEFAULT, ...(leseLoop(db).regeln || {}) };
}

export function setzeRegeln(patch: Partial<LoopRegeln>) {
  return (db: DB) => { const l = loopState(db); l.regeln = { ...l.regeln, ...patch }; };
}

/* ===== Queue ===== */
export function findeAufgabe(db: DB, id: string): LoopAufgabe | undefined {
  return leseLoop(db).aufgaben.find((a) => a.id === id);
}

/** Aufgabentyp = Trust-Aktions-Id: grob nach Absicht gruppiert, damit die
 * Trust-Stufe (watch→queue→auto) pro TYP wächst, nicht pro Einzel-Aufgabe. */
export function aufgabenTyp(ziel: string): string {
  const z = (ziel || "").toLowerCase();
  if (istKritisch(z)) return "kritisch";
  if (/zusammenfass|bericht|review|woche/.test(z)) return "zusammenfassen";
  if (/plan|organisier|priorisier/.test(z)) return "planen";
  if (/recherch|such|find|analys/.test(z)) return "recherche";
  return "allgemein";
}

export function addAufgabe(ziel: string, agent = "pm", modellWahl: LoopModellWahl = "auto") {
  const id = uid();
  const mutator = (db: DB) => {
    const l = loopState(db);
    const a: LoopAufgabe = {
      id, ziel: ziel.trim(), typ: aufgabenTyp(ziel), agent, modellWahl,
      status: "offen", zyklen: 0, fehlerFolge: 0, kosten: 0, zeit: iso(),
    };
    l.aufgaben = [a, ...l.aufgaben].slice(0, AUFGABEN_CAP);
  };
  return { id, mutator };
}

export function naechsteOffene(db: DB): LoopAufgabe | undefined {
  const l = leseLoop(db);
  if (l.notAus) return undefined;
  return [...l.aufgaben].reverse().find((a) => a.status === "offen");
}

/** Trust-Stufe des Aufgabentyps (aus dem BESTEHENDEN Ledger, Id "loop:<typ>").
 * Neue Typen starten immer bei watch. "kritisch" bleibt IMMER watch. */
export function aufgabenTier(db: DB, typ: string): TrustTier {
  if (typ === "kritisch") return "watch";
  const a = leseRedOs(db).trust?.aktionen?.[`loop:${typ}`];
  return a ? berechneTier(a.laeufe, a.ok) : "watch";
}

/* ===== Not-Aus (roter Knopf: hält ALLE Loops sofort an) ===== */
export function setzeNotAus(an: boolean) {
  return (db: DB) => {
    const l = loopState(db);
    l.notAus = an;
    if (an) {
      for (const a of l.aufgaben) {
        if (a.status === "laufend" || a.status === "warte_gate") {
          a.status = "gestoppt"; a.stoppGrund = "⛔ Not-Aus"; a.beendet = iso();
        }
      }
      for (const g of l.gate) if (g.status === "offen") g.status = "nein";
      schreibeTrace(l, { aufgabeId: "-", zyklus: 0, phase: "stopp", text: "⛔ Not-Aus gedrückt — alle Loops angehalten", ok: false });
    }
  };
}

/* ===== Trace ===== */
function schreibeTrace(l: LoopState, e: { aufgabeId: string; zyklus: number; phase: LoopPhase; agent?: string; model?: string; text: string; ok?: boolean }) {
  l.trace = [{ id: uid(), zeit: iso(), ...e }, ...l.trace].slice(0, TRACE_CAP);
}

export function traceFuer(db: DB, aufgabeId: string) {
  return leseLoop(db).trace.filter((t) => t.aufgabeId === aufgabeId);
}

/* ===== Stopp-Bedingungen (Pflicht — kein Loop ohne) ===== */
export function pruefeStopp(db: DB, a: LoopAufgabe): string | null {
  const l = leseLoop(db);
  if (l.notAus) return "⛔ Not-Aus";
  const regeln = leseRegeln(db);
  if (a.zyklen >= regeln.maxZyklen) return `Max. Iterationen erreicht (${regeln.maxZyklen})`;
  if (a.fehlerFolge >= regeln.maxFehlerFolge) return `⛔ ${regeln.maxFehlerFolge} Fehler in Folge`;
  if (a.kosten >= regeln.maxKostenUsd) return `Kosten-Budget des Laufs erschöpft ($${regeln.maxKostenUsd})`;
  if (a.gestartet) {
    const min = (Date.now() - new Date(a.gestartet).getTime()) / 60000;
    if (min >= regeln.maxMinuten) return `Max. Laufzeit erreicht (${regeln.maxMinuten} Min)`;
  }
  return null;
}

/* ===== Zyklus-Mutatoren (sync — das Muster aus RedMax: Id vorab, KI off-snapshot) ===== */
export function starteAufgabe(id: string) {
  return (db: DB) => {
    const a = loopState(db).aufgaben.find((x) => x.id === id);
    if (!a || (a.status !== "offen" && a.status !== "laufend")) return;
    a.status = "laufend";
    if (!a.gestartet) a.gestartet = iso();
  };
}

function stoppeAufgabe(id: string, grund: string, status: LoopAufgabe["status"] = "gestoppt") {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.status = status; a.stoppGrund = grund; a.beendet = iso();
    schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "stopp", text: grund, ok: status === "fertig" });
  };
}

function setzePlan(id: string, plan: string[], model: string, kosten: number, agent: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.plan = plan; a.schrittIndex = 0; a.zyklen += 1; a.fehlerFolge = 0; a.kosten += kosten;
    schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "plan", agent, model, text: `Plan: ${plan.join(" → ")}`, ok: true });
  };
}

function verbucheZyklus(id: string, schritt: string, antwort: string, ok: boolean, gruende: string[], model: string, kosten: number, agent: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.zyklen += 1; a.kosten += kosten;
    if (ok) {
      a.fehlerFolge = 0;
      a.schrittIndex = (a.schrittIndex ?? 0) + 1;
      a.ergebnis = [a.ergebnis, `### ${schritt}\n${antwort.trim()}`].filter(Boolean).join("\n\n");
      schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "handeln", agent, model, text: `„${schritt}" erledigt (${antwort.trim().length} Zeichen)`, ok: true });
      schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "validieren", agent, text: gruende.join("; "), ok: true });
    } else {
      a.fehlerFolge += 1;
      schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "validieren", agent, model, text: `„${schritt}" abgelehnt: ${gruende.join("; ")} — zurück in die Schleife`, ok: false });
    }
  };
}

function verbucheFehler(id: string, phase: LoopPhase, text: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.zyklen += 1; a.fehlerFolge += 1;
    schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase, text, ok: false });
  };
}

/* ===== Human Gate ===== */
function erstelleGate(id: string, grund: string, vorschlag: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.status = "warte_gate";
    l.gate = [{ id: uid(), aufgabeId: id, zeit: iso(), grund, vorschlag: vorschlag.slice(0, 2000), status: "offen" } as LoopGateAnfrage, ...l.gate].slice(0, GATE_CAP);
    schreibeTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "gate", text: `Human Gate: ${grund}`, ok: undefined });
  };
}

/** 🧠 RED-CEO-Rat an eine Gate-Anfrage hängen (rein beratend — die
 * Entscheidung bleibt beim Nutzer; eingeholt wird er in der UI on-demand). */
export function setzeGateRat(gateId: string, rat: RedMaxRatUrteil[]) {
  return (db: DB) => {
    const g = loopState(db).gate.find((x) => x.id === gateId);
    if (g) g.rat = rat;
  };
}

/** Antwort auf eine Gate-Anfrage. Ja bei Schritt-Freigabe → Loop darf weiter
 * (gateOkIndex); Ja bei Ergebnis-Freigabe → Ergebnis wird übernommen (Notiz).
 * Nein → Aufgabe gestoppt, als „nicht ok" ins Trust-Ledger (Tier fällt). */
export function beantworteGate(gateId: string, ja: boolean) {
  return (db: DB) => {
    const l = loopState(db);
    const g = l.gate.find((x) => x.id === gateId);
    if (!g || g.status !== "offen") return;
    g.status = ja ? "ja" : "nein";
    const a = l.aufgaben.find((x) => x.id === g.aufgabeId);
    if (!a) return;
    if (!ja) {
      verbucheAktion(db, `loop:${a.typ}`, `Loop ${a.typ}`, false, ["am Human Gate abgelehnt"]);
      stoppeAufgabe(a.id, "Am Human Gate abgelehnt")(db);
      return;
    }
    const fertigGate = g.grund.startsWith("Ergebnis");
    if (fertigGate) {
      uebernehmeErgebnis(db, a);
    } else {
      a.gateOkIndex = a.schrittIndex ?? 0;
      a.status = "laufend";
      schreibeTrace(l, { aufgabeId: a.id, zyklus: a.zyklen, phase: "gate", text: "Schritt freigegeben — Loop läuft weiter", ok: true });
    }
  };
}

/** Übernahme: Ergebnis wird als Notiz gespeichert — durch das BESTEHENDE
 * Verify-Gate (RED Trust mitVerifizierung, inkl. Privat-Leak-Wächter). */
function uebernehmeErgebnis(db: DB, a: LoopAufgabe): void {
  if (!darfWerkzeug(a.agent, "notiz")) {
    stoppeAufgabe(a.id, `Agent „${a.agent}" hat keine Notiz-Berechtigung — Ergebnis bleibt im Trace`, "fertig")(db);
    return;
  }
  const titel = `Loop: ${a.ziel.slice(0, 60)}`;
  const erg = mitVerifizierung(db, `loop:${a.typ}`, `Loop ${a.typ}`, "notiz", { titel, text: a.ergebnis || "" }, (d) => {
    neueNotiz(titel, "inbox", a.ergebnis || "").mutator(d);
    addFakt(`RED Loop: „${a.ziel.slice(0, 80)}" erledigt (Agent ${a.agent}, ${a.zyklen} Zyklen)`)(d);
  });
  if (erg.ok) stoppeAufgabe(a.id, "Fertig — Ergebnis als Notiz übernommen", "fertig")(db);
  else stoppeAufgabe(a.id, `Verifier blockierte die Übernahme: ${erg.gruende.join("; ")}`, "fehler")(db);
}

/* ===== Lauf-Abschluss: alle Schritte fertig → Gate oder Auto-Übernahme ===== */
function schliesseLauf(id: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    const kritisch = istKritisch(a.ziel) || (a.plan || []).some(istKritisch);
    const tier = aufgabenTier(db, a.typ);
    if (!kritisch && tier === "auto") {
      uebernehmeErgebnis(db, a); // bucht selbst ins Ledger (mitVerifizierung)
    } else {
      const grund = kritisch
        ? "Ergebnis-Freigabe nötig (kritische Aufgabe — Gate ist Pflicht)"
        : `Ergebnis-Freigabe nötig (Trust-Stufe ${tier})`;
      erstelleGate(id, grund, a.ergebnis || "")(db);
    }
  };
}

/* ===== Werkzeug „Aufgaben" (Welle 2): Aktions-Zeilen → To-Dos, durchs Gate ===== */

const DATUM_MARKER = /@(\d{4}-\d{2}-\d{2})/;

/** Deterministisch: Aktions-Zeilen aus einem Lauf-Ergebnis ziehen
 * („- …", „1. …", „TODO: …"), Kappe 8 — keine KI, kein Ratespiel.
 * Zeilen mit @Datum-Marker sind Termine (ziehTermine), keine To-Dos. */
export function ziehAktionen(ergebnis: string): string[] {
  const out: string[] = [];
  for (const roh of (ergebnis || "").split("\n")) {
    const m = roh.trim().match(/^(?:[-*•]|\d+[.)]|todo:?)\s+(.{3,140})$/i);
    if (m && !DATUM_MARKER.test(m[1])) out.push(m[1].trim());
    if (out.length >= 8) break;
  }
  return out;
}

/** Deterministisch: Aktions-Zeilen MIT @YYYY-MM-DD-Marker (OS-Muster aus
 * Future Memory) → Termin-Kandidaten für Erinnerungen. Kappe 8. */
export function ziehTermine(ergebnis: string): { text: string; datum: string }[] {
  const out: { text: string; datum: string }[] = [];
  for (const roh of (ergebnis || "").split("\n")) {
    const m = roh.trim().match(/^(?:[-*•]|\d+[.)]|todo:?)\s+(.+)$/i);
    if (!m) continue;
    const d = m[1].match(DATUM_MARKER);
    if (!d) continue;
    const text = m[1].replace(DATUM_MARKER, "").replace(/\s{2,}/g, " ").trim();
    if (text.length >= 3) out.push({ text: text.slice(0, 140), datum: d[1] });
    if (out.length >= 8) break;
  }
  return out;
}

/** Übernimmt @Datum-Zeilen eines FERTIGEN Laufs als Erinnerungen (09:00, einmalig).
 * Gleiche Governance wie beim Aufgaben-Werkzeug: Verifier je Zeile,
 * Berechtigung `erinnerung`, EINE Ledger-Buchung, nur 1× je Lauf. */
export function uebernehmeErinnerungen(aufgabeId: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === aufgabeId);
    if (!a || a.status !== "fertig" || !a.ergebnis || a.erinnerungenUebernommen) return;
    if (!darfWerkzeug(a.agent, "erinnerung")) {
      schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `Agent „${a.agent}" hat keine Erinnerungs-Berechtigung — nichts übernommen`, ok: false });
      return;
    }
    const termine = ziehTermine(a.ergebnis);
    if (!termine.length) return;
    let ok = 0;
    for (const t of termine) {
      if (verifiziere("text", { text: t.text }).ok) { addErinnerung(t.text, t.datum, "09:00", "einmal")(db); ok += 1; }
    }
    a.erinnerungenUebernommen = true;
    verbucheAktion(db, `loop:${a.typ}`, `Loop ${a.typ}`, ok > 0, [`${ok}/${termine.length} Erinnerungen übernommen`]);
    schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `→ ${ok}/${termine.length} Termine als Erinnerungen übernommen (09:00)`, ok: ok > 0 });
  };
}

/** Übernimmt @Datum-Zeilen eines FERTIGEN Laufs als echte Kalender-Termine
 * (09:00–10:00, einmalig, Kategorie Standard, Notiz nennt den Loop-Auftrag).
 * Eigenes Werkzeug NEBEN den Erinnerungen — der Nutzer wählt, was passt.
 * Gleiche Governance: Verifier je Zeile, Berechtigung `termin`,
 * EINE Ledger-Buchung, nur 1× je Lauf. */
export function uebernehmeTermine(aufgabeId: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === aufgabeId);
    if (!a || a.status !== "fertig" || !a.ergebnis || a.termineUebernommen) return;
    if (!darfWerkzeug(a.agent, "termin")) {
      schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `Agent „${a.agent}" hat keine Termin-Berechtigung — nichts übernommen`, ok: false });
      return;
    }
    const termine = ziehTermine(a.ergebnis);
    if (!termine.length) return;
    let ok = 0;
    for (const t of termine) {
      if (verifiziere("text", { text: t.text }).ok) {
        addEvent({ title: t.text, date: t.datum, endDate: t.datum, time: "09:00", endTime: "10:00", ort: "", catId: "k1", recur: "none", recurUntil: "", note: `RED Loop: ${a.ziel.slice(0, 80)}` })(db);
        ok += 1;
      }
    }
    a.termineUebernommen = true;
    verbucheAktion(db, `loop:${a.typ}`, `Loop ${a.typ}`, ok > 0, [`${ok}/${termine.length} Kalender-Termine übernommen`]);
    schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `→ ${ok}/${termine.length} Kalender-Termine angelegt (09:00)`, ok: ok > 0 });
  };
}

/* ===== 📈 Loop-Statistik (Welle 5): reine Ableitung für das Governance-Panel ===== */

export interface LoopTypStatistik {
  typ: string;
  laeufe: number; // beendete Läufe (fertig/gestoppt/fehler)
  fertig: number;
  quote: number; // fertig / laeufe
  mittelZyklen: number;
  mittelKostenUsd: number;
  mittelDauerMin: number | null; // null = keine Dauer messbar
}

/** Statistik je Aufgabentyp aus den beendeten Läufen — reine Ableitung,
 * kein neuer Speicher (pure Funktion, unit-testbar). */
export function loopStatistik(aufgaben: LoopAufgabe[]): LoopTypStatistik[] {
  const gruppen = new Map<string, LoopAufgabe[]>();
  for (const a of aufgaben) {
    if (a.status !== "fertig" && a.status !== "gestoppt" && a.status !== "fehler") continue;
    gruppen.set(a.typ, [...(gruppen.get(a.typ) ?? []), a]);
  }
  const out: LoopTypStatistik[] = [];
  for (const [typ, liste] of gruppen) {
    const dauern = liste
      .filter((a) => a.gestartet && a.beendet)
      .map((a) => (new Date(a.beendet!).getTime() - new Date(a.gestartet!).getTime()) / 60_000)
      .filter((m) => m >= 0);
    const fertig = liste.filter((a) => a.status === "fertig").length;
    out.push({
      typ,
      laeufe: liste.length,
      fertig,
      quote: liste.length ? fertig / liste.length : 0,
      mittelZyklen: liste.reduce((s, a) => s + a.zyklen, 0) / liste.length,
      mittelKostenUsd: liste.reduce((s, a) => s + a.kosten, 0) / liste.length,
      mittelDauerMin: dauern.length ? dauern.reduce((s, m) => s + m, 0) / dauern.length : null,
    });
  }
  return out.sort((a, b) => b.laeufe - a.laeufe);
}

/* ===== 🔁 Wiederkehrend (Welle 3): Conductor legt fällige Aufgaben in die Queue ===== */

export function leseWiederkehrend(db: DB): LoopWiederkehrend[] {
  return leseLoop(db).wiederkehrend ?? [];
}

export function addWiederkehrend(ziel: string, agent = "pm", tage = 7) {
  return (db: DB) => {
    if (!ziel.trim()) return;
    const l = loopState(db);
    l.wiederkehrend = [...(l.wiederkehrend ?? []), { id: uid(), ziel: ziel.trim(), agent, tage: Math.max(1, Math.round(tage)) }].slice(0, 12);
  };
}

export function delWiederkehrend(id: string) {
  return (db: DB) => {
    const l = loopState(db);
    l.wiederkehrend = (l.wiederkehrend ?? []).filter((w) => w.id !== id);
  };
}

/** Legt fällige wiederkehrende Aufgaben als „offen" in die Queue — NUR anlegen,
 * NIE starten (kein heimlicher KI-Aufruf/keine Kosten ohne den Nutzer).
 * Wird vom Conductor-Tick gerufen; respektiert Not-Aus und dedupliziert. */
export function legeFaelligeAufgabenAn(db: DB): number {
  const l = loopState(db);
  if (l.notAus) return 0;
  const heute = new Date().toISOString().slice(0, 10);
  let n = 0;
  for (const w of l.wiederkehrend ?? []) {
    if (w.letzter === heute) continue;
    const faellig = !w.letzter || (Date.now() - new Date(w.letzter).getTime()) / 86_400_000 >= w.tage;
    if (!faellig) continue;
    const offenSchon = l.aufgaben.some((a) => a.ziel === w.ziel && (a.status === "offen" || a.status === "laufend" || a.status === "warte_gate"));
    if (offenSchon) { w.letzter = heute; continue; }
    addAufgabe(w.ziel, w.agent).mutator(db);
    w.letzter = heute;
    n += 1;
  }
  if (n) schreibeTrace(l, { aufgabeId: "-", zyklus: 0, phase: "plan", text: `🔁 Conductor: ${n} wiederkehrende Aufgabe(n) in die Queue gelegt (offen — Start im Loop OS)`, ok: true });
  return n;
}

/** Übernimmt die Aktions-Zeilen eines FERTIGEN Laufs als To-Dos (RED Fokus).
 * Jede Zeile läuft durch den Verifier (Leak-Wächter); EINE Ledger-Buchung
 * für die ganze Übernahme (sonst würden 8 Zeilen die Trust-Stufe aufblähen). */
export function uebernehmeAktionen(aufgabeId: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === aufgabeId);
    if (!a || a.status !== "fertig" || !a.ergebnis || a.aktionenUebernommen) return;
    if (!darfWerkzeug(a.agent, "aufgabe")) {
      schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `Agent „${a.agent}" hat keine Aufgaben-Berechtigung — nichts übernommen`, ok: false });
      return;
    }
    const aktionen = ziehAktionen(a.ergebnis);
    if (!aktionen.length) return;
    let ok = 0;
    for (const text of aktionen) {
      if (verifiziere("text", { text }).ok) { neuesTodo(text)(db); ok += 1; }
    }
    a.aktionenUebernommen = true;
    verbucheAktion(db, `loop:${a.typ}`, `Loop ${a.typ}`, ok > 0, [`${ok}/${aktionen.length} Aktionen als Aufgaben übernommen`]);
    schreibeTrace(l, { aufgabeId, zyklus: a.zyklen, phase: "gate", agent: a.agent, text: `→ ${ok}/${aktionen.length} Aktionen als Aufgaben übernommen (RED Fokus)`, ok: ok > 0 });
  };
}

/* ===== Validator (Block 2): deterministisch, VOR jeder Übernahme ===== */
export function validiereSchritt(antwort: string, bisher?: string): { ok: boolean; gruende: string[] } {
  const basis = verifiziere("text", { text: antwort }); // leer-Check + Privat-Leak-Wächter (IMMER)
  if (!basis.ok) return basis;
  const gruende = [...basis.gruende];
  if (antwort.trim().length < 20) return { ok: false, gruende: ["Antwort zu dünn (< 20 Zeichen) — nicht plausibel"] };
  if (bisher && bisher.includes(antwort.trim())) return { ok: false, gruende: ["Duplikat — Schritt brachte nichts Neues"] };
  return { ok: true, gruende };
}

/* ===== Die Engine (async — Muster RedMax: Mutator sync, KI off-snapshot) ===== */
export interface LoopDeps {
  holeDb: () => DB;
  update: (m: (db: DB) => void) => void;
  /** KI-Aufruf, austauschbar für Tests. Default: der EINE Choke-Point kiChat. */
  ki?: (db: DB, system: string, frage: string) => Promise<string>;
}

const PLAN_PROMPT = (ziel: string) =>
  `Zerlege dieses Ziel in 1 bis 4 kurze, konkrete Arbeitsschritte.\nZiel: ${ziel}\n` +
  `Antworte NUR mit einem JSON-Array aus Strings, z. B. ["Schritt 1","Schritt 2"]. Kein anderer Text.`;

/** Tolerant: JSON-Array ziehen; wenn das Modell kein sauberes JSON liefert,
 * wird das Ziel selbst der eine Schritt (ehrlicher Fallback statt Abbruch). */
export function ziehSchritte(text: string, ziel: string): string[] {
  try {
    const von = text.indexOf("["), bis = text.lastIndexOf("]");
    if (von >= 0 && bis > von) {
      const arr = JSON.parse(text.slice(von, bis + 1)) as unknown;
      if (Array.isArray(arr)) {
        const schritte = arr.map((s) => String(s).trim()).filter(Boolean).slice(0, 4);
        if (schritte.length) return schritte;
      }
    }
  } catch { /* Fallback unten */ }
  return [ziel];
}

function handelnPrompt(db: DB, a: LoopAufgabe, schritt: string): string {
  // Wissensquelle: relevante (nicht-private) Notizen via BM25 — Tagebuch/Tresor/Intima liegen NICHT in redOs.notizen.
  const notizen = sucheNotizen(leseRedOs(db).notizen, a.ziel).slice(0, 3)
    .map((n) => `- ${n.titel}: ${n.inhalt.slice(0, 200)}`).join("\n");
  return [
    `Aufgabe im RED Loop OS. Gesamtziel: ${a.ziel}`,
    a.plan && a.plan.length > 1 ? `Plan: ${a.plan.join(" → ")}` : "",
    a.ergebnis ? `Bisherige Ergebnisse:\n${a.ergebnis.slice(-1200)}` : "",
    notizen ? `Relevantes Wissen aus meinen Notizen:\n${notizen}` : "",
    `Führe jetzt NUR diesen Schritt aus und liefere das Ergebnis als kurzen deutschen Text: ${schritt}`,
  ].filter(Boolean).join("\n\n");
}

function kostenSchaetzung(db: DB, prompt: string, antwort: string): number {
  const o = leseOps(db);
  return kostenFuer(schaetzeTokens(prompt), schaetzeTokens(antwort), o.preisIn, o.preisOut);
}

/** Führt EINE Aufgabe aus, bis sie fertig/gestoppt ist oder am Gate wartet.
 * Läuft NIE ohne Stopp-Bedingungen; jeder Zyklus wird getraced. */
export async function fuehreAufgabeAus(deps: LoopDeps, aufgabeId: string): Promise<void> {
  const ki = deps.ki ?? ollamaEinzelAnfrage;
  deps.update(starteAufgabe(aufgabeId));
  for (;;) {
    const db = deps.holeDb();
    const a = findeAufgabe(db, aufgabeId);
    if (!a || a.status !== "laufend") return; // Gate/Stopp/Nutzer — sauber raus
    const stopp = pruefeStopp(db, a);
    if (stopp) {
      deps.update(stoppeAufgabe(aufgabeId, stopp, a.fehlerFolge >= leseRegeln(db).maxFehlerFolge ? "fehler" : "gestoppt"));
      return;
    }
    const agent = loopAgent(db, a.agent);
    let route;
    try {
      route = await routeFuerAufgabe(db, a);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.startsWith(BUDGET_STOPP)) { deps.update(stoppeAufgabe(aufgabeId, msg)); return; }
      deps.update(verbucheFehler(aufgabeId, "plan", `Router: ${msg}`));
      continue;
    }
    // Phase 1: PLAN (einmal je Aufgabe)
    if (!a.plan) {
      try {
        const sys = baueSystemPrompt(agent, db, a.ziel);
        const prompt = PLAN_PROMPT(a.ziel);
        const antwort = await ki(route.dbView, sys, prompt);
        deps.update(setzePlan(aufgabeId, ziehSchritte(antwort, a.ziel), route.label, kostenSchaetzung(db, sys + prompt, antwort), a.agent));
      } catch (e) {
        deps.update(verbucheFehler(aufgabeId, "plan", `Plan fehlgeschlagen: ${e instanceof Error ? e.message : e}`));
      }
      continue;
    }
    const idx = a.schrittIndex ?? 0;
    if (idx >= a.plan.length) { deps.update(schliesseLauf(aufgabeId)); return; }
    const schritt = a.plan[idx];
    // Human Gate VOR einem kritischen Schritt (außer bereits freigegeben)
    if (istKritisch(schritt) && a.gateOkIndex !== idx) {
      deps.update(erstelleGate(aufgabeId, `Schritt-Freigabe nötig (kritisch): „${schritt}"`, schritt));
      return;
    }
    // Phase 2: HANDELN + Phase 3: VALIDIEREN
    try {
      const sys = baueSystemPrompt(agent, db, a.ziel);
      const prompt = handelnPrompt(db, a, schritt);
      const antwort = await ki(route.dbView, sys, prompt);
      const erg = validiereSchritt(antwort, a.ergebnis);
      deps.update(verbucheZyklus(aufgabeId, schritt, antwort, erg.ok, erg.gruende, route.label, kostenSchaetzung(db, sys + prompt, antwort), a.agent));
    } catch (e) {
      deps.update(verbucheFehler(aufgabeId, "handeln", `KI-Fehler: ${e instanceof Error ? e.message : e}`));
    }
  }
}
