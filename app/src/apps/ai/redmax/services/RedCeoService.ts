/* ============================================================
 * 🧠 RED CEO — Multi-Agent-Supervisor (die oberste Autonomie-Ebene)
 *
 * Bisher plant EIN Agent (ATLAS). RED CEO beruft einen RAT mehrerer Rollen
 * GLEICHZEITIG ein, der den fertigen Plan aus verschiedenen Blickwinkeln prüft,
 * BEVOR gebaut wird — Architektur/Machbarkeit (ATLAS), Sicherheit/Privates
 * (VAULT), Risiken/Alternativen (ORION). Das ist „Supervisor entscheidet" +
 * „Multi-Agent" konkret und real.
 *
 * ⚠️ Ehrlich benannt: „gleichzeitig" = kooperativ nebenläufiges async
 * (`Promise.all`) im Browser — KEIN OS-Prozess-Parallelismus. Der Rat ist
 * REIN BERATEND: die Genehmigung bleibt beim Nutzer; bei „rot" hält Auto-Weiter
 * an. Wiederverwendet die bestehenden Rollen-Personas (`baueSystemPrompt`) und
 * den Einzelanfrage-Choke-Point (`ollamaEinzelAnfrage`) — nichts gedoppelt.
 * ============================================================ */
import type { DB, RedMaxPlan, RedMaxRatUrteil } from "../../../../database/schema";
import { ollamaEinzelAnfrage, baueSystemPrompt } from "../../agenten/services/OllamaService";
import { findAgent } from "../../agenten/data/agents";

/** Die Rats-Rollen mit ihrem jeweiligen Prüf-Fokus. Legacy-id `qa`=PULSE wird
 * NICHT umgewidmet — der Rat nutzt bestehende, passende Personas. */
export const CEO_RAT: { agent: string; label: string; icon: string; fokus: string }[] = [
  {
    agent: "cto",
    label: "ATLAS",
    icon: "🏗️",
    fokus:
      "Prüfe den Plan aus Sicht von Architektur & Machbarkeit: Sind die Schritte technisch umsetzbar, in sinnvoller Reihenfolge, im bestehenden Muster (additiv, keine unnötige Doppelung)? Ist der Umfang realistisch?",
  },
  {
    agent: "vault",
    label: "VAULT",
    icon: "🛡️",
    fokus:
      "Prüfe den Plan aus Sicht von Sicherheit & Privatsphäre: Berührt er Tresor/Tagebuch/Intima/Krypto/Keys? Könnte Privates an das Modell oder in einen Export gelangen? Werden nur der freigegebene Ordner und additive Änderungen angefasst?",
  },
  {
    agent: "research",
    label: "ORION",
    icon: "🔭",
    fokus:
      "Prüfe den Plan aus Sicht von Risiken & Alternativen: Was könnte schiefgehen, welche Annahme ist unsicher, gibt es einen einfacheren oder sichereren Weg? Nenne den größten Vorbehalt.",
  },
];

/** Plan als kompakter Text für die Rats-Anfrage (kein Roman — die Personas
 * kennen das Projekt bereits über `baueSystemPrompt`). */
export function planAlsText(plan: RedMaxPlan): string {
  const zeilen: string[] = [];
  zeilen.push(`Ziel: ${plan.ziel}`);
  if (plan.module.length) zeilen.push(`Module: ${plan.module.join(", ")}`);
  if (plan.vorhanden) zeilen.push(`Vorhanden: ${plan.vorhanden}`);
  if (plan.fehlt) zeilen.push(`Fehlt: ${plan.fehlt}`);
  if (plan.risiken.length) zeilen.push(`Bekannte Risiken: ${plan.risiken.join("; ")}`);
  zeilen.push("Schritte:");
  plan.schritte.forEach((s, i) => {
    zeilen.push(`  ${i + 1}. ${s.titel}${s.pfad ? ` [${s.pfad}]` : ""}${s.begruendung ? ` — ${s.begruendung}` : ""}`);
  });
  return zeilen.join("\n").slice(0, 1600);
}

/** Ampel-Heuristik aus der kurzen Freitext-Antwort eines Rats-Agenten.
 * Die Rollen sollen mit der Leit-Bewertung OK/VORSICHT/STOP beginnen — die hat
 * Vorrang; sonst wird auf Signalwörter zurückgegriffen. Rot dominiert. */
export function ampelAus(antwort: string): "gruen" | "gelb" | "rot" {
  const kopf = antwort.trim().toLowerCase();
  // Leit-Bewertung am Anfang hat Vorrang (Protokoll) — robust gegen Verneinungen
  // wie „OK … kein Leak-Risiko" (sonst würde „leak" fälschlich Rot auslösen).
  if (/^stopp?\b/.test(kopf)) return "rot";
  if (/^vorsicht\b/.test(kopf)) return "gelb";
  if (/^ok\b/.test(kopf)) return "gruen";
  // Kein Protokoll-Kopf → Signalwörter
  const t = " " + kopf + " ";
  if (/\b(stop|stopp)\b/.test(t)) return "rot";
  if (/\bvorsicht\b/.test(t)) return "gelb";
  const rot = /\b(blocker|blockiert|gefahr|gefährlich|kritisch|verletzt|abbrechen|ablehnen)\b/;
  const gelb = /\b(achtung|prüfen|pruefen|vorbehalt|risiko|riskant|unklar|unsicher|könnte|koennte|eventuell|bedenken|nachbessern|aber)\b/;
  if (rot.test(t)) return "rot";
  if (gelb.test(t)) return "gelb";
  return "gruen";
}

/** Ein Rats-Agent prüft den Plan. Robust: Fehler → „gelb: nicht erreichbar".
 * `einwaende` (optional): Blocker-Urteil(e) aus einer 1. Runde — wenn gesetzt, ist dies
 * die 2. Runde, und die Rolle muss dazu explizit Stellung nehmen (widersprechen oder
 * bestätigen), statt den Plan blind erneut zu bewerten. */
async function frageRolle(
  db: DB,
  rolle: { agent: string; label: string; icon: string; fokus: string },
  planText: string,
  einwaende?: string,
): Promise<RedMaxRatUrteil> {
  try {
    const agent = findAgent(rolle.agent);
    const persona = agent ? baueSystemPrompt(agent, db) : `Du bist ${rolle.label}.`;
    const system = [
      persona,
      "",
      einwaende
        ? "AUFGABE ALS RAT-MITGLIED (RED CEO), 2. RUNDE: Ein anderes Rats-Mitglied hat in der 1. Runde gestoppt. Prüfe den Plan ERNEUT aus deinem Blickwinkel und nimm EXPLIZIT Stellung zum Einwand — teilst du ihn (bleib bei/wechsle zu STOP) oder widersprichst du begründet (OK/VORSICHT)?"
        : "AUFGABE ALS RAT-MITGLIED (RED CEO): Prüfe den folgenden Bau-Plan KURZ aus deinem Blickwinkel.",
      rolle.fokus,
      einwaende ? `Einwand/Einwände aus der 1. Runde:\n${einwaende}` : "",
      "Antworte in HÖCHSTENS 2 Sätzen, auf Deutsch. Beginne mit einer klaren Bewertung — genau einem Wort:",
      "OK (unbedenklich), VORSICHT (Vorbehalt, bitte nachbessern) oder STOP (echter Blocker).",
    ].filter(Boolean).join("\n");
    const antwort = (await ollamaEinzelAnfrage(db, system, planText)).trim();
    return {
      agent: rolle.agent,
      label: rolle.label,
      icon: rolle.icon,
      ampel: ampelAus(antwort),
      urteil: antwort.slice(0, 300) || "Keine Antwort.",
      revidiert: !!einwaende,
    };
  } catch {
    return {
      agent: rolle.agent,
      label: rolle.label,
      icon: rolle.icon,
      ampel: "gelb",
      urteil: "Nicht erreichbar — KI-Anbieter prüfen (RED AI).",
      revidiert: !!einwaende,
    };
  }
}

/** Den Rat einholen: alle Rollen GLEICHZEITIG (Promise.all) über denselben Plan.
 * Bricht nie ab — jede Rolle liefert immer ein Urteil (ggf. „gelb: nicht erreichbar").
 * Meldet die 1. Runde mindestens einen Blocker (🔴), folgt eine 2. Runde: ALLE Rollen
 * sehen den Einwand im Wortlaut und müssen explizit widersprechen oder bestätigen —
 * echte Selbstkorrektur statt nur eine einmalige Ampel-Anzeige. */
export async function holeRat(db: DB, plan: RedMaxPlan): Promise<RedMaxRatUrteil[]> {
  const planText = planAlsText(plan);
  const erste = await Promise.all(CEO_RAT.map((r) => frageRolle(db, r, planText)));
  const blocker = erste.filter((u) => u.ampel === "rot");
  if (!blocker.length) return erste;
  const einwaende = blocker.map((b) => `${b.icon} ${b.label}: „${b.urteil}"`).join("\n");
  return Promise.all(CEO_RAT.map((r) => frageRolle(db, r, planText, einwaende)));
}

/** Generischer Rat über einen freien Text (z. B. ein RED-Loop-Ergebnis am
 * Human Gate). Gleiche Rollen, gleiches Protokoll — rein beratend. */
export function holeRatFuerText(db: DB, text: string): Promise<RedMaxRatUrteil[]> {
  return Promise.all(CEO_RAT.map((r) => frageRolle(db, r, (text || "").slice(0, 1600))));
}

/** Hat der Rat einen echten Blocker (mind. ein „rot")? → Auto-Weiter hält an. */
export function ratHatBlocker(urteile: RedMaxRatUrteil[] | undefined): boolean {
  return !!urteile?.some((u) => u.ampel === "rot");
}
