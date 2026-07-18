import type { DB } from "../../../../database/schema";
import { AGENTS } from "../data/agents";
import type { RedAgent } from "../data/agents";

/* ============================================================
 * 🎨 Agenten-Personalisierung (RED OS Control Center, S9).
 * Der Nutzer kann pro Agent Name, Farbe, Rolle und Stil
 * (Persönlichkeit) überschreiben — gespeichert in
 * DB.redOs.agentenConfig (additiv). Leere Felder fallen auf die
 * Registry zurück; Ziele/Regeln/Arbeitsweise bleiben Registry-Sache
 * (Betriebshandbuch in /brain/agents). Chat-Verläufe hängen an der
 * stabilen Agent-ID und bleiben bei Umbenennung erhalten.
 * ============================================================ */

export type AgentAnpassung = { name?: string; farbe?: string; rolle?: string; stil?: string; emoji?: string };

const FARBE_OK = /^#[0-9a-f]{6}$/i;
/* welle38: Längen-Kappen — die Override-Texte fließen 1:1 in jeden System-Prompt
 * (baueSystemPrompt); ohne Kappe bläht ein versehentlich eingefügter Aufsatz jede
 * KI-Anfrage auf. Emoji hat seine eigene 4-Zeichen-Kappe (mitAnpassung). */
const MAX_NAME = 40;
const MAX_TEXT = 200;

/** Einen Registry-Agenten mit den Nutzer-Overrides zusammenführen. */
export function mitAnpassung(db: DB, agent: RedAgent): RedAgent {
  const a = db.redOs?.agentenConfig?.[agent.id];
  if (!a) return agent;
  return {
    ...agent,
    name: a.name?.trim() ? a.name.trim() : agent.name,
    farbe: a.farbe && FARBE_OK.test(a.farbe) ? a.farbe : agent.farbe,
    rolle: a.rolle?.trim() ? a.rolle.trim() : agent.rolle,
    stil: a.stil?.trim() ? a.stil.trim() : agent.stil,
    // 500er #399: eigenes Avatar-Emoji (max 4 Zeichen), sonst Registry-Emoji
    emoji: a.emoji?.trim() ? a.emoji.trim().slice(0, 4) : agent.emoji,
  };
}

/** Alle Agenten mit angewandten Overrides. */
export function leseAgenten(db: DB): RedAgent[] {
  return AGENTS.map((a) => mitAnpassung(db, a));
}

/** Ist dieser Agent angepasst? */
export function istAngepasst(db: DB, agentId: string): boolean {
  const a = db.redOs?.agentenConfig?.[agentId];
  return !!a && Object.values(a).some((v) => (v ?? "").trim() !== "");
}

/** Override-Felder setzen (leere Strings löschen das Feld). */
export function setzeAgentAnpassung(agentId: string, patch: AgentAnpassung) {
  return (db: DB) => {
    if (!db.redOs) return;
    // welle38: nur echte Registry-Agenten — verhindert, dass ein UI-Fehler die Map unbegrenzt füllt.
    if (!AGENTS.some((a) => a.id === agentId)) return;
    const alle = db.redOs.agentenConfig ?? {};
    const bisher = alle[agentId] ?? {};
    const neu: AgentAnpassung = { ...bisher };
    for (const k of ["name", "farbe", "rolle", "stil", "emoji"] as const) {
      if (patch[k] === undefined) continue;
      const wert = (patch[k] ?? "").trim().slice(0, k === "name" ? MAX_NAME : MAX_TEXT);
      if (wert === "") delete neu[k];
      else neu[k] = wert;
    }
    if (Object.keys(neu).length === 0) delete alle[agentId];
    else alle[agentId] = neu;
    db.redOs.agentenConfig = alle;
  };
}

/** Agent komplett auf Registry-Standard zurücksetzen. */
export function agentZuruecksetzen(agentId: string) {
  return (db: DB) => {
    if (!db.redOs?.agentenConfig) return;
    delete db.redOs.agentenConfig[agentId];
  };
}
