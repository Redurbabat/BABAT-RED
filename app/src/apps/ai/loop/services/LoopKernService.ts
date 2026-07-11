import type { DB, LoopState, LoopAufgabe, LoopRegeln, LoopPhase, LoopGateAnfrage, LoopModellWahl, RedMaxRatUrteil } from "../../../../database/schema";
import { ros, neueNotiz } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";
import { verifiziere, verbucheAktion, berechneTier, mitVerifizierung, leseTrust, type TrustTier } from "../../trust/services/TrustService";
import { addFakt } from "../../agenten/services/MemoryService";
import { darfWerkzeug } from "./LoopAgentsService";
import { leseLoop, leseRegeln, REGELN_DEFAULT } from "./LoopLeser";

export { leseLoop, leseRegeln, REGELN_DEFAULT };
export type { LoopState, LoopAufgabe, LoopRegeln, LoopGateAnfrage };

/* ============================================================
 * 🔄 RED Loop OS — der KERN (TEAM LOOP; Welle-7-Split aus der Engine).
 * State, Queue, Trace, Stopp-Bedingungen, Human Gate, Validator —
 * alles Leichte OHNE KI-/Router-Importe. Der async-Runner lebt in
 * LoopEngineService, die Übernahme-Werkzeuge in LoopWerkzeugeService.
 * ============================================================ */

const TRACE_CAP = 200;
const GATE_CAP = 50;
const AUFGABEN_CAP = 40;
const jetzt = () => new Date().toISOString();

/* Aktionen, die IMMER vor dem Human Gate halten (nicht verhandelbar):
 * Löschen, Schema/Auth, Geld, Merge/Deploy, Secrets. ⚠️ Ehrlich: ein
 * deutsches/teils englisches Muster — fremdsprachige Umschreibungen fängt es
 * nicht; deshalb können Sammel-Typen NIE autonom werden (aufgabenTier). */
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
      status: "offen", zyklen: 0, fehlerFolge: 0, kosten: 0, zeit: jetzt(),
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
 * Neue Typen starten immer bei watch. „kritisch" bleibt IMMER watch — und
 * „allgemein" ebenso (Review-Fix W7): der Sammel-Typ bündelt zu Verschiedenes,
 * als dass 10 Läufe echtes Vertrauen für ALLE künftigen Aufgaben begründen. */
export function aufgabenTier(db: DB, typ: string): TrustTier {
  if (typ === "kritisch" || typ === "allgemein") return "watch";
  // Optional-Chaining (Review-Fix W8): ein partielles trust-Objekt (altes
  // Backup/Fremd-Write mit trust aber ohne .aktionen) darf den Render nicht
  // crashen — leseTrust heilt nur den ganz-fehlenden Fall.
  const a = leseTrust(db).aktionen?.[`loop:${typ}`];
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
          a.status = "gestoppt"; a.stoppGrund = "⛔ Not-Aus"; a.beendet = jetzt();
        }
      }
      for (const g of l.gate) if (g.status === "offen") g.status = "nein";
      loopTrace(l, { aufgabeId: "-", zyklus: 0, phase: "stopp", text: "⛔ Not-Aus gedrückt — alle Loops angehalten", ok: false });
    }
  };
}

/* ===== Trace ===== */
export function loopTrace(l: LoopState, e: { aufgabeId: string; zyklus: number; phase: LoopPhase; agent?: string; model?: string; text: string; ok?: boolean }) {
  l.trace = [{ id: uid(), zeit: jetzt(), ...e }, ...l.trace].slice(0, TRACE_CAP);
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

/* ===== Zyklus-Mutatoren (sync — Muster RedMax: Id vorab, KI off-snapshot) ===== */
export function starteAufgabe(id: string) {
  return (db: DB) => {
    const a = loopState(db).aufgaben.find((x) => x.id === id);
    if (!a || (a.status !== "offen" && a.status !== "laufend")) return;
    a.status = "laufend";
    if (!a.gestartet) a.gestartet = jetzt();
  };
}

export function stoppeAufgabe(id: string, grund: string, status: LoopAufgabe["status"] = "gestoppt") {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.status = status; a.stoppGrund = grund; a.beendet = jetzt();
    loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "stopp", text: grund, ok: status === "fertig" });
  };
}

export function setzePlan(id: string, plan: string[], model: string, kosten: number, agent: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.plan = plan; a.schrittIndex = 0; a.zyklen += 1; a.fehlerFolge = 0; a.kosten += kosten;
    loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "plan", agent, model, text: `Plan: ${plan.join(" → ")}`, ok: true });
  };
}

export function verbucheZyklus(id: string, schritt: string, antwort: string, ok: boolean, gruende: string[], model: string, kosten: number, agent: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.zyklen += 1; a.kosten += kosten;
    if (ok) {
      a.fehlerFolge = 0;
      a.schrittIndex = (a.schrittIndex ?? 0) + 1;
      a.ergebnis = [a.ergebnis, `### ${schritt}\n${antwort.trim()}`].filter(Boolean).join("\n\n");
      loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "handeln", agent, model, text: `„${schritt}" erledigt (${antwort.trim().length} Zeichen)`, ok: true });
      loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "validieren", agent, text: gruende.join("; "), ok: true });
    } else {
      a.fehlerFolge += 1;
      loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "validieren", agent, model, text: `„${schritt}" abgelehnt: ${gruende.join("; ")} — zurück in die Schleife`, ok: false });
    }
  };
}

export function verbucheFehler(id: string, phase: LoopPhase, text: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.zyklen += 1; a.fehlerFolge += 1;
    loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase, text, ok: false });
  };
}

/* ===== Human Gate ===== */
export function erstelleGate(id: string, typ: "schritt" | "ergebnis", grund: string, vorschlag: string) {
  return (db: DB) => {
    const l = loopState(db);
    const a = l.aufgaben.find((x) => x.id === id);
    if (!a) return;
    a.status = "warte_gate";
    l.gate = [{ id: uid(), aufgabeId: id, zeit: jetzt(), typ, grund, vorschlag: vorschlag.slice(0, 2000), status: "offen" } as LoopGateAnfrage, ...l.gate].slice(0, GATE_CAP);
    loopTrace(l, { aufgabeId: id, zyklus: a.zyklen, phase: "gate", text: `Human Gate: ${grund}`, ok: undefined });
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

/** Antwort auf eine Gate-Anfrage. Die Gate-ART (typ, Review-Fix W7 — vorher
 * hing die Steuerung am Anzeige-Text) entscheidet: „schritt"-Ja → Loop darf
 * weiter (gateOkIndex); „ergebnis"-Ja → Ergebnis wird übernommen (Notiz).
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
    const fertigGate = g.typ ? g.typ === "ergebnis" : g.grund.startsWith("Ergebnis"); // Fallback nur für Altbestand
    if (fertigGate) {
      uebernehmeErgebnis(db, a);
    } else {
      a.gateOkIndex = a.schrittIndex ?? 0;
      a.status = "laufend";
      loopTrace(l, { aufgabeId: a.id, zyklus: a.zyklen, phase: "gate", text: "Schritt freigegeben — Loop läuft weiter", ok: true });
    }
  };
}

/** Übernahme: Ergebnis wird als Notiz gespeichert — durch das BESTEHENDE
 * Verify-Gate (RED Trust mitVerifizierung, inkl. Privat-Leak-Wächter).
 * Ohne Notiz-Berechtigung wird der Lauf trotzdem verbucht (nicht ok) —
 * „keine Autonomie ohne Ledger" gilt auch für den Sonderfall (Review-Fix W7). */
export function uebernehmeErgebnis(db: DB, a: LoopAufgabe): void {
  if (!darfWerkzeug(a.agent, "notiz")) {
    verbucheAktion(db, `loop:${a.typ}`, `Loop ${a.typ}`, false, [`Agent ${a.agent} ohne Notiz-Berechtigung — nichts übernommen`]);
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
export function schliesseLauf(id: string) {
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
      erstelleGate(id, "ergebnis", grund, a.ergebnis || "")(db);
    }
  };
}

/* ===== Validator (Block 2): deterministisch, VOR jeder Übernahme ===== */
export function validiereSchritt(antwort: string, bisher?: string): { ok: boolean; gruende: string[] } {
  const basis = verifiziere("text", { text: antwort }); // leer-Check + Privat-Leak-Wächter (IMMER)
  if (!basis.ok) return basis;
  if (antwort.trim().length < 20) return { ok: false, gruende: ["Antwort zu dünn (< 20 Zeichen) — nicht plausibel"] };
  // Duplikat = ein FRÜHERER Abschnitt lieferte exakt dieselbe Antwort.
  // Abschnitts-Vergleich statt Substring (Review-Fix W7): ein legitimer
  // Teil-Text eines früheren Schritts ist KEIN Duplikat.
  if (bisher) {
    const neu = antwort.trim();
    const abschnitte = bisher.split(/^### .*$/m).map((s) => s.trim()).filter(Boolean);
    if (abschnitte.some((s) => s === neu)) return { ok: false, gruende: ["Duplikat — Schritt brachte nichts Neues"] };
  }
  return { ok: true, gruende: basis.gruende };
}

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
