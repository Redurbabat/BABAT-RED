import type { DB, WissenNotiz } from "../../../../database/schema";
import { leseRedOs, parseTags, parseWikilinks, notizTyp, TYP_LABEL, type NotizTyp } from "../../wissen/services/WissenService";
import { berechneMemoryRank, type RangEintrag } from "../../memoryrank/services/MemoryRankService";

/* ============================================================
 * 🧬 Knowledge DNA — das abgeleitete Denk-Profil (Nutzer-Vision #3, Grundstein
 * für den „Digital Twin" #30). RED erkennt: welche Themen dich tragen, in
 * welchen Formen du denkst (Entscheidungen? Research? Projekte?), was dich
 * prägt, wohin sich deine Interessen verschieben. Rein abgeleitet, lokal,
 * deterministisch. Privat: nur redOs.notizen (Tagebuch/Tresor/Intima außen vor).
 * ============================================================ */

export type Trend = "wachsend" | "stabil" | "abklingend";

export interface ThemaDna { tag: string; gewicht: number; anzahl: number; trend: Trend; jung: number; alt: number }
export interface DenkStil { typ: NotizTyp; label: string; anzahl: number; anteil: number }

export interface DnaProfil {
  gesamt: number;
  verbindungen: number;      // Summe aller [[Links]] auf existierende Notizen
  dichte: number;            // Verbindungen / Notiz
  themen: ThemaDna[];        // Top-Themen mit Trend
  denkstile: DenkStil[];     // Verteilung der Notiz-Typen
  praegend: RangEintrag[];   // Top-MemoryRank-Notizen
  buecher: WissenNotiz[];    // typ:book
  personen: WissenNotiz[];   // typ:person
  zusammenfassung: string;   // „So denkst du" in einem Satz
}

const JUNG_TAGE = 45;

function tageSeit(iso: string | undefined, heute: Date): number {
  if (!iso) return 999;
  const d = new Date(iso).getTime();
  return Number.isNaN(d) ? 999 : Math.max(0, Math.round((heute.getTime() - d) / 86_400_000));
}

export function baueKnowledgeDna(db: DB, heute: Date = new Date()): DnaProfil {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const gesamt = notizen.length;
  if (!gesamt) {
    return { gesamt: 0, verbindungen: 0, dichte: 0, themen: [], denkstile: [], praegend: [], buecher: [], personen: [], zusammenfassung: "Noch keine Notizen — deine DNA formt sich mit jeder Notiz." };
  }

  const titelSet = new Set(notizen.map((n) => n.titel.trim().toLowerCase()));
  let verbindungen = 0;
  notizen.forEach((n) => { verbindungen += parseWikilinks(n.inhalt).filter((l) => titelSet.has(l.trim().toLowerCase())).length; });

  // Themen-DNA mit Trend (jung vs. alt) + MemoryRank-Gewicht
  const { eintraege } = berechneMemoryRank(db, heute);
  const rangVon = new Map(eintraege.map((e) => [e.notiz.id, e.score]));
  const tagMap = new Map<string, { gewicht: number; anzahl: number; jung: number; alt: number }>();
  notizen.forEach((n) => {
    const jung = tageSeit(n.geaendert || n.erstellt, heute) <= JUNG_TAGE;
    const g = rangVon.get(n.id) || 1;
    for (const t of new Set(parseTags(n.inhalt))) {
      const cur = tagMap.get(t) || { gewicht: 0, anzahl: 0, jung: 0, alt: 0 };
      cur.gewicht += g; cur.anzahl += 1;
      if (jung) cur.jung += 1; else cur.alt += 1;
      tagMap.set(t, cur);
    }
  });
  const themen: ThemaDna[] = [...tagMap.entries()].map(([tag, v]) => {
    const anteilJung = v.anzahl ? v.jung / v.anzahl : 0;
    const trend: Trend = anteilJung >= 0.6 ? "wachsend" : anteilJung <= 0.2 ? "abklingend" : "stabil";
    return { tag, gewicht: v.gewicht, anzahl: v.anzahl, trend, jung: v.jung, alt: v.alt };
  }).sort((a, b) => b.gewicht - a.gewicht).slice(0, 18);

  // Denkstile: Typ-Verteilung
  const typCount = new Map<NotizTyp, number>();
  notizen.forEach((n) => { const t = notizTyp(n); if (t) typCount.set(t, (typCount.get(t) || 0) + 1); });
  const typGesamt = [...typCount.values()].reduce((a, b) => a + b, 0) || 1;
  const denkstile: DenkStil[] = [...typCount.entries()]
    .map(([typ, anzahl]) => ({ typ, label: TYP_LABEL[typ], anzahl, anteil: Math.round((anzahl / typGesamt) * 100) }))
    .sort((a, b) => b.anzahl - a.anzahl);

  const praegend = eintraege.slice(0, 5);
  const buecher = notizen.filter((n) => notizTyp(n) === "book").slice(0, 8);
  const personen = notizen.filter((n) => notizTyp(n) === "person").slice(0, 8);

  // „So denkst du" — deterministischer Satz aus den stärksten Signalen
  const topThema = themen[0]?.tag;
  const topStil = denkstile[0];
  const teile: string[] = [];
  if (topThema) teile.push(`Dein Denken kreist um **#${topThema}**`);
  if (topStil) teile.push(`du denkst v. a. in **${topStil.label}** (${topStil.anteil} %)`);
  const wachsend = themen.filter((t) => t.trend === "wachsend").slice(0, 2).map((t) => `#${t.tag}`);
  if (wachsend.length) teile.push(`gerade wächst **${wachsend.join(", ")}**`);
  const zusammenfassung = teile.length ? teile.join(" · ") + "." : "Verlinke deine Notizen mit [[…]] und #tags — dann schärft sich deine DNA.";

  return { gesamt, verbindungen, dichte: Math.round((verbindungen / gesamt) * 10) / 10, themen, denkstile, praegend, buecher, personen, zusammenfassung };
}
