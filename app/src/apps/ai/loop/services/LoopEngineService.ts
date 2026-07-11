import type { DB, LoopAufgabe } from "../../../../database/schema";
import { leseRedOs, sucheNotizen } from "../../../brain/wissen/services/WissenService";
import { leseOps, schaetzeTokens, kostenFuer } from "../../ops/services/OpsService";
import { ollamaEinzelAnfrage, baueSystemPrompt } from "../../agenten/services/OllamaService";
import { loopAgent } from "./LoopAgentsService";
import { routeFuerAufgabe, BUDGET_STOPP, type RouterEntscheid } from "./LoopRouterService";
import {
  findeAufgabe, pruefeStopp, leseRegeln, starteAufgabe, stoppeAufgabe,
  setzePlan, verbucheZyklus, verbucheFehler, erstelleGate, schliesseLauf,
  validiereSchritt, ziehSchritte, istKritisch,
} from "./LoopKernService";

/* ============================================================
 * 🔄 RED Loop OS — der async-RUNNER (TEAM LOOP, Block 1; Welle-7-Split).
 * Führt EINE Aufgabe im kontrollierten Zyklus aus: Plan → Handeln →
 * Validieren → (Human Gate) → nächster Schritt. Alles Leichte (State/
 * Queue/Gate/Stopps/Validator) lebt in LoopKernService; hier nur die
 * Schleife + die KI-Prompts. Kein Aufruf an der Choke-Point-Kette
 * vorbei: Router liefert eine db-Sicht, gerufen wird kiChat.
 * ============================================================ */

export interface LoopDeps {
  holeDb: () => DB;
  update: (m: (db: DB) => void) => void;
  /** KI-Aufruf, austauschbar für Tests. Default: der EINE Choke-Point kiChat. */
  ki?: (db: DB, system: string, frage: string) => Promise<string>;
}

const PLAN_PROMPT = (ziel: string) =>
  `Zerlege dieses Ziel in 1 bis 4 kurze, konkrete Arbeitsschritte.\nZiel: ${ziel}\n` +
  `Antworte NUR mit einem JSON-Array aus Strings, z. B. ["Schritt 1","Schritt 2"]. Kein anderer Text.`;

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

/* Grobe Lauf-Kostenschätzung für das harte Budget-Limit je Lauf.
 * Lokal (Ollama) ist kostenlos → 0 (Review-Fix W8: ein rein lokaler Loop
 * darf nicht am USD-Budget sterben). Cloud: chars/4 × globale Ops-Preise
 * (bewusst grob). Die exakte Buchung macht weiterhin kiChat→RED Ops;
 * die Grenze greift immer erst NACH dem laufenden Zyklus. */
function kostenSchaetzung(db: DB, provider: RouterEntscheid["provider"], prompt: string, antwort: string): number {
  if (provider === "ollama") return 0;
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
      // Router-Fehler sind Konfigurations-Zustände (Budget erschöpft, kein
      // Cloud-Key, Ollama down) — SOFORT mit dem echten Grund stoppen statt
      // 3 Zyklen zu verbrennen und „3 Fehler in Folge" zu melden (Review-Fix W7).
      const msg = e instanceof Error ? e.message : String(e);
      deps.update(stoppeAufgabe(aufgabeId, msg.replace(BUDGET_STOPP, "").trim()));
      return;
    }
    // Phase 1: PLAN (einmal je Aufgabe)
    if (!a.plan) {
      try {
        const sys = baueSystemPrompt(agent, db, a.ziel);
        const prompt = PLAN_PROMPT(a.ziel);
        const antwort = await ki(route.dbView, sys, prompt);
        deps.update(setzePlan(aufgabeId, ziehSchritte(antwort, a.ziel), route.label, kostenSchaetzung(db, route.provider, sys + prompt, antwort), a.agent));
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
      deps.update(erstelleGate(aufgabeId, "schritt", `Schritt-Freigabe nötig (kritisch): „${schritt}"`, schritt));
      return;
    }
    // Phase 2: HANDELN + Phase 3: VALIDIEREN
    try {
      const sys = baueSystemPrompt(agent, db, a.ziel);
      const prompt = handelnPrompt(db, a, schritt);
      const antwort = await ki(route.dbView, sys, prompt);
      const erg = validiereSchritt(antwort, a.ergebnis);
      deps.update(verbucheZyklus(aufgabeId, schritt, antwort, erg.ok, erg.gruende, route.label, kostenSchaetzung(db, route.provider, sys + prompt, antwort), a.agent));
    } catch (e) {
      deps.update(verbucheFehler(aufgabeId, "handeln", `KI-Fehler: ${e instanceof Error ? e.message : e}`));
    }
  }
}
