import type { DB, WissenNotiz } from "../../../../database/schema";
import {
  leseRedOs, updateNotiz, neueNotiz, offeneAufgaben, parseWikilinks,
  holeOderErstelleDaily, holeOderErstelleWeekly,
  findeDuplikate, isolierteNotizen, findeVeraltete,
} from "../../wissen/services/WissenService";
import { baueEntdeckungen } from "../../../home/discover/services/DiscoverService";
import { berechneGami } from "../../../learning/lernen/services/GamificationService";
import { noteSechsFortschritt } from "../../../learning/lernen/services/LernenService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🔁 RED Reasoning — die „Rückkopplungsschleife" aus dem PDF: RED liest Notizen/
 * Daten und schreibt STRUKTURIERTE Notizen zurück (Morning Brief, Weekly Review,
 * Meeting Cleanup, Decision Journal) + Vault-Cleanup-Diagnose. Deterministischer
 * Kern (Templates + abgeleitete Daten); LLM-Veredelung optional über die Agenten.
 * Privat: liest/schreibt nur redOs.notizen — Tagebuch/Tresor/Intima unberührt.
 * ============================================================ */

const norm = (t: string) => t.trim().toLowerCase();

/** Ersetzt oder ergänzt einen `## Überschrift`-Abschnitt in einem Notiz-Body idempotent. */
export function setzeAbschnitt(inhalt: string, ueberschrift: string, text: string): string {
  const marker = `## ${ueberschrift}`;
  const lines = inhalt.split("\n");
  const start = lines.findIndex((l) => l.trim() === marker);
  const block = `${marker}\n${text.trim()}`;
  if (start === -1) return `${inhalt.trimEnd()}\n\n${block}\n`;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (/^##\s/.test(lines[i])) { end = i; break; }
  return [...lines.slice(0, start), block, "", ...lines.slice(end)].join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

/* ===== Morning Brief → heutige Daily-Notiz ===== */
export function baueMorningBrief(db: DB): string {
  const ent = baueEntdeckungen(db).slice(0, 6);
  const aufg = offeneAufgaben(leseRedOs(db).notizen).slice(0, 8);
  const z: string[] = ["### 🎯 Höchster Hebel heute"];
  if (ent.length) ent.forEach((e) => z.push(`- ${e.icon} **${e.titel}** — ${e.detail}`));
  else z.push("- Alles ruhig. Guter Tag für Tiefenarbeit.");
  z.push("", "### ✅ Offene Aufgaben aus Notizen");
  if (aufg.length) aufg.forEach((a) => z.push(`- [ ] ${a.text}  *(${a.notizTitel})*`));
  else z.push("- Keine offenen `- [ ]`-Aufgaben.");
  z.push("", "*Automatisch von RED Reasoning erzeugt — reduziert Aufmerksamkeitskosten, schafft keine neue Info.*");
  return z.join("\n");
}

export function schreibeMorningBrief() {
  return (db: DB) => {
    const brief = baueMorningBrief(db);
    const { id, mutator } = holeOderErstelleDaily(db);
    mutator?.(db);
    const notiz = leseRedOs(db).notizen.find((n) => n.id === id);
    if (notiz) updateNotiz(id, { inhalt: setzeAbschnitt(notiz.inhalt, "🌅 Morning Brief (RED)", brief) })(db);
  };
}

/* ===== Weekly Review → Weekly-Notiz =====
 * Strukturierter, deterministischer Wochenrückblick aus echten App-Daten
 * (Lernen · Noten · Finanzen · Gewohnheiten · Wissen). Ersetzt die frühere
 * Einzeiler-Zusammenfassung in der Weekly-Notiz; das Kurz-Memo bleibt separat. */
export function baueWeeklyReviewDetail(db: DB, heute = iso(new Date())): string {
  const z: string[] = [];

  // 📚 Lernen
  const gami = berechneGami(db);
  const faellig = fsrsFaellige(db.flashcards || [], heute).length;
  z.push("### 📚 Lernen");
  z.push(`- Streak: ${gami.streak} Tag${gami.streak === 1 ? "" : "e"} · Level ${gami.level} (${gami.titel}) · ${gami.xp} XP`);
  z.push(`- Karten heute fällig: ${faellig}`);

  // 🎯 Noten
  const faecher = noteSechsFortschritt(db).filter((f) => f.schnitt > 0);
  if (faecher.length) {
    const nachSchnitt = [...faecher].sort((a, b) => b.schnitt - a.schnitt);
    const best = nachSchnitt[0];
    const schwach = nachSchnitt[nachSchnitt.length - 1];
    const avg = faecher.reduce((s, f) => s + f.schnitt, 0) / faecher.length;
    z.push("", "### 🎯 Noten");
    z.push(`- Schnitt über ${faecher.length} Fach${faecher.length === 1 ? "" : "Fächer"}: ${avg.toFixed(2)}`);
    z.push(`- Stärkstes Fach: ${best.name} (${best.schnitt.toFixed(2)})`);
    if (schwach.fachId !== best.fachId) z.push(`- Fokus-Fach: ${schwach.name} (${schwach.schnitt.toFixed(2)}, Lücke ${schwach.luecke.toFixed(2)} zur 6)`);
  }

  // 💰 Finanzen (laufender Monat)
  const monat = heute.slice(0, 7);
  const eintraege = (db.finanzen?.eintraege || []).filter((e) => e.date?.startsWith(monat));
  if (eintraege.length) {
    const ein = eintraege.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
    const aus = eintraege.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);
    z.push("", "### 💰 Finanzen (Monat)");
    z.push(`- Einnahmen ${Math.round(ein)} · Ausgaben ${Math.round(aus)} · Saldo ${Math.round(ein - aus)} CHF`);
  }

  // ✅ Gewohnheiten heute
  const gwh = db.gewohnheiten || [];
  if (gwh.length) {
    const erledigt = gwh.filter((g) => (g.checks || []).includes(heute)).length;
    z.push("", "### ✅ Gewohnheiten heute");
    z.push(`- ${erledigt}/${gwh.length} erledigt (${Math.round((erledigt / gwh.length) * 100)} %)`);
  }

  // 🧠 Wissen
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const offeneHa = (db.hausaufgaben || []).filter((h) => !h.done).length;
  z.push("", "### 🧠 Wissen & Aufgaben");
  z.push(`- Wissens-Notizen: ${notizen.length} · offene Hausaufgaben: ${offeneHa}`);

  z.push("", "*Automatisch von RED Reasoning erzeugt — reine Ableitung aus deinen Daten.*");
  return z.join("\n");
}

export function schreibeWeeklyReview() {
  return (db: DB) => {
    const text = baueWeeklyReviewDetail(db);
    const { id, mutator } = holeOderErstelleWeekly(db);
    mutator?.(db);
    const notiz = leseRedOs(db).notizen.find((n) => n.id === id);
    if (notiz) updateNotiz(id, { inhalt: setzeAbschnitt(notiz.inhalt, "📊 Weekly Review (RED)", text) })(db);
  };
}

/* ===== Decision Journal → neue Entscheidungs-Notiz ===== */
const DECISION_BODY =
  "#decision\n\n## Situation\n\n## Optionen\n- \n\n## Annahmen\n- \n\n## Risiken\n- \n\n## Entscheidung\n\n## Erwartetes Ergebnis\n\n## Rückblick (später)\n";

export function neueDecision(titel: string) {
  const t = titel.trim() || "Entscheidung";
  const inhalt = `---\ntyp: decision\nstatus: offen\n---\n\n${DECISION_BODY}`;
  const { notiz, mutator } = neueNotiz(t, "projects", inhalt);
  return { id: notiz.id, mutator };
}

/* ===== Meeting Cleanup → Struktur in eine Rohnotiz bringen ===== */
export function meetingCleanup(id: string) {
  return (db: DB) => {
    const notiz = leseRedOs(db).notizen.find((n) => n.id === id);
    if (!notiz) return;
    let inhalt = notiz.inhalt;
    for (const abschnitt of ["Zusammenfassung", "Entscheidungen", "Action Items", "Offene Fragen"]) {
      if (!inhalt.includes(`## ${abschnitt}`)) {
        inhalt = setzeAbschnitt(inhalt, abschnitt, abschnitt === "Action Items" ? "- [ ] " : "- ");
      }
    }
    updateNotiz(id, { inhalt })(db);
  };
}

/* ===== Vault Cleanup — Diagnose (reine Ableitung, kein Schreiben) ===== */
export interface VaultDiagnose {
  duplikate: [WissenNotiz, WissenNotiz][];
  waisen: WissenNotiz[];
  veraltet: WissenNotiz[];
  ghosts: { von: string; ziel: string }[];
}

export function vaultDiagnose(db: DB): VaultDiagnose {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const titel = new Set(notizen.map((n) => norm(n.titel)));
  const ghosts: { von: string; ziel: string }[] = [];
  notizen.forEach((n) =>
    parseWikilinks(n.inhalt).forEach((l) => { if (!titel.has(norm(l))) ghosts.push({ von: n.titel, ziel: l }); }),
  );
  return {
    duplikate: findeDuplikate(notizen),
    waisen: isolierteNotizen(notizen),
    veraltet: findeVeraltete(notizen),
    ghosts,
  };
}
