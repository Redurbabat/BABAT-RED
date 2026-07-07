import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { setLook } from "../../../../settings/redLook";
import { RED_PRESETS } from "../../../../settings/redPresets";
import { PERSONAS, type Persona } from "../data/personas";

/* 🎭 RED Persona — Arbeitsmodi. Wählen einer Rolle wendet ihr Design-Preset an
 * (RedLook, wiederverwendet) und merkt sich die aktive Rolle in redOs.persona.
 * Der Start-Bereich wird von der View über onNavigate angesprungen. */

export function lesePersona(db: DB): string | undefined {
  return leseRedOs(db).persona;
}

export function setzePersona(id: string) {
  return (db: DB) => { ros(db).persona = id; };
}

/** Wendet das Look-Preset einer Persona an (Reuse setLook). Gibt die Persona zurück. */
export function wendePersonaLook(persona: Persona): void {
  const preset = RED_PRESETS.find((p) => p.id === persona.presetId);
  if (preset) setLook(preset.look);
}

export function findePersona(id: string | undefined): Persona | undefined {
  return PERSONAS.find((p) => p.id === id);
}
