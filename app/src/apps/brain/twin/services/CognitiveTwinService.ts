import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, notizTyp, notizProps } from "../../wissen/services/WissenService";
import { berechneMemoryRank, type RangEintrag } from "../../memoryrank/services/MemoryRankService";
import { baueKnowledgeDna, type DnaProfil } from "../../dna/services/KnowledgeDnaService";
import { findeVerbindungen, type Verbindung } from "../../verbindungen/services/ConnectionFinderService";
import { findeWissensluecken, type Wissensluecken } from "../../luecken/services/MissingKnowledgeService";

/* ============================================================
 * 🪞 Cognitive Twin — „die größte Idee" (Nutzer-Vision #30). RED baut aus ALLEN
 * abgeleiteten Signalen ein lebendes Denk-Modell von dir: Wissen (MemoryRank/
 * DNA), Ziele + Gravitation (#21), Lücken, frische Verbindung, offene
 * Entscheidungen, Risiken und den größten Hebel für heute. EIN Cockpit, das die
 * ganze Intelligence-Suite bündelt. Rein abgeleitet, lokal, deterministisch.
 * Privat: nur redOs.notizen + db.ziele/gewohnheiten/todos — kein Tagebuch/Tresor.
 * ============================================================ */

const STOPP = new Set(["und","oder","der","die","das","ein","eine","mit","von","für","auf","zum","zur","aus","the","and","for","ich","mir","mein","meine","werde","will","mehr","dann","noch","aber","auch","mich"]);
function begriffe(text: string): Set<string> {
  return new Set(text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4 && !STOPP.has(w)));
}
function overlap(a: Set<string>, b: Set<string>): boolean {
  for (const x of a) if (b.has(x)) return true;
  return false;
}

export interface ZielGravitation {
  ziel: string;
  pct: number;
  gewohnheiten: string[];   // Gewohnheiten, die auf das Ziel einzahlen
  notizen: string[];        // Notizen, die zum Ziel gehören
  zug: number;              // „Gravitation": Zahl der ausgerichteten Aktionen
}

export interface TwinHebel { icon: string; text: string; tab: string }

export interface TwinModell {
  gesamtNotizen: number;
  profil: DnaProfil;
  kern: RangEintrag[];              // Top-3 prägende Notizen
  philosophie: string;
  verbindung: Verbindung | null;    // stärkste frische Verbindung
  luecken: Wissensluecken;
  gravitation: ZielGravitation[];
  entscheidungen: WissenNotiz[];    // offene Decision-Notizen
  risiken: string[];                // abgeleitete Warnungen
  hebel: TwinHebel[];               // priorisierte „heute"-Aktionen
}

export function baueTwin(db: DB, heute: Date = new Date()): TwinModell {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const { eintraege } = berechneMemoryRank(db, heute);
  const profil = baueKnowledgeDna(db, heute);
  const luecken = findeWissensluecken(db, heute);
  const verbindungen = findeVerbindungen(db, 1);

  const kern = eintraege.slice(0, 3);
  const topThema = profil.themen[0]?.tag;
  const topNote = kern[0]?.notiz.titel;
  const philosophie = topThema && topNote
    ? `Dein Denken verdichtet sich auf #${topThema} — verankert in „${topNote}".`
    : "Verlinke deine Notizen — dann schärft sich dein Zwilling.";

  // Ziel-Gravitation (#21): welche Aktionen ziehen wirklich Richtung Ziel?
  const gewohnheiten = db.gewohnheiten || [];
  const gravitation: ZielGravitation[] = (db.ziele || []).filter((z) => !z.done).slice(0, 6).map((z) => {
    const zw = begriffe(z.txt);
    const gh = gewohnheiten.filter((g) => overlap(zw, begriffe(g.name))).map((g) => `${g.ico || "✅"} ${g.name}`);
    const nz = notizen.filter((n) => overlap(zw, begriffe(n.titel))).map((n) => n.titel).slice(0, 3);
    return { ziel: z.txt, pct: z.pct || 0, gewohnheiten: gh, notizen: nz, zug: gh.length + nz.length };
  }).sort((a, b) => b.zug - a.zug);

  // offene Entscheidungen (Decision Journal)
  const entscheidungen = notizen.filter((n) => notizTyp(n) === "decision" && (notizProps(n).status || "offen") !== "entschieden").slice(0, 5);

  // Risiken ableiten
  const risiken: string[] = [];
  if (luecken.verstaubt.length) risiken.push(`${luecken.verstaubt.length} wichtige Notiz(en) seit >90 Tagen nicht angefasst.`);
  const zieleOhneZug = gravitation.filter((g) => g.zug === 0);
  if (zieleOhneZug.length) risiken.push(`${zieleOhneZug.length} Ziel(e) ohne ausgerichtete tägliche Aktion.`);
  if (luecken.ghosts.length) risiken.push(`${luecken.ghosts.length} Ghost-Link(s): verwiesen, aber nie geschrieben.`);
  if (profil.gesamt > 0 && profil.verbindungen / profil.gesamt < 0.5) risiken.push("Niedrige Vernetzung — viele Ideen hängen isoliert.");

  // größter Hebel heute
  const hebel: TwinHebel[] = [];
  if (luecken.offeneFragen[0]) hebel.push({ icon: "❓", text: `Beantworte: „${luecken.offeneFragen[0].frage}"`, tab: "wissen" });
  if (gravitation[0]?.gewohnheiten[0]) hebel.push({ icon: "🎯", text: `Für „${gravitation[0].ziel}": ${gravitation[0].gewohnheiten[0]}`, tab: "gewohnheiten" });
  if (verbindungen[0]) hebel.push({ icon: "🔗", text: `Verbinde „${verbindungen[0].a.titel}" ↔ „${verbindungen[0].b.titel}"`, tab: "verbindungen" });
  if (luecken.verstaubt[0]) hebel.push({ icon: "🕰", text: `Frische auf: „${luecken.verstaubt[0].titel}"`, tab: "wissen" });
  if (!hebel.length) hebel.push({ icon: "🌱", text: "Alles ruhig — guter Tag für eine neue Notiz.", tab: "wissen" });

  return {
    gesamtNotizen: notizen.length, profil, kern, philosophie,
    verbindung: verbindungen[0] || null, luecken, gravitation, entscheidungen,
    risiken, hebel: hebel.slice(0, 3),
  };
}
