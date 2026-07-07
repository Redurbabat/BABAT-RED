import type { DB, RedSkill } from "../../../../database/schema";
import { ros, leseRedOs, neueNotiz } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";
import { BUILTIN_SKILLS } from "../data/skills";

/* ============================================================
 * 🧩 RED Skills — wiederverwendbare Vorlagen (Report „anthropics/skills"), lokal.
 * Eingebaute Skills + eigene (redOs.skills.eigene). „Anwenden" erzeugt aus einer
 * Notiz-Vorlage eine echte Notiz (neueNotiz); Prompt-Skills werden kopiert.
 * ============================================================ */

export function skillsState(db: DB): { eigene: RedSkill[] } {
  const r = ros(db);
  if (!r.skills) r.skills = { eigene: [] };
  if (!Array.isArray(r.skills.eigene)) r.skills.eigene = [];
  return r.skills;
}

/** Alle Skills (eingebaute zuerst, dann eigene). */
export function leseSkills(db: DB): RedSkill[] {
  const eigene = leseRedOs(db).skills?.eigene ?? [];
  return [...BUILTIN_SKILLS, ...eigene];
}

/** Einen eigenen Skill anlegen (Mutator). */
export function neueSkill(s: Omit<RedSkill, "id" | "eigen">) {
  return (db: DB) => {
    skillsState(db).eigene.unshift({ ...s, id: "eigen-" + uid(), eigen: true });
  };
}

/** Einen eigenen Skill löschen (eingebaute sind nicht löschbar). */
export function loescheSkill(id: string) {
  return (db: DB) => {
    const s = skillsState(db);
    s.eigene = s.eigene.filter((x) => x.id !== id);
  };
}

/** Notiz-Skill anwenden: legt aus der Vorlage eine neue Notiz an. Rückgabe {id, mutator}. */
export function wendeNotizSkillAn(skill: RedSkill) {
  const titel = `${skill.name} — ${new Date().toISOString().slice(0, 10)}`;
  const { notiz, mutator } = neueNotiz(titel, "inbox", skill.vorlage);
  return { id: notiz.id, mutator };
}
