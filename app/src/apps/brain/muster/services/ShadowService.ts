import type { DB } from "../../../../database/schema";
import { leseRedOs, parseTags } from "../../wissen/services/WissenService";
import { baueEnergie } from "../../../home/energie/services/EnergyService";

/* ============================================================
 * 🕶 AI Shadow (Vision #25) — RED erkennt deine Muster, auch die unbewussten:
 * Wörter, die du überdurchschnittlich oft nutzt; Themen, zu denen du immer
 * zurückkehrst; Schreib-Rhythmus; Längen-Tendenz. Rein lokal, deterministisch,
 * ehrlich beschriftet. Privat: nur redOs.notizen (+ nicht-private Zeitstempel).
 * ============================================================ */

const STOPP = new Set(["und","oder","der","die","das","ein","eine","ich","mein","meine","mit","von","für","auf","ist","sind","wird","werden","haben","hat","dass","nicht","auch","aber","noch","wie","was","wenn","dann","aus","zum","zur","den","des","dem","sich","man","mehr","sehr","the","and","for","that","this"]);

export interface MusterBefund {
  icon: string;
  titel: string;
  text: string;
  staerke: number; // 0..1 grob, für Sortierung
}

const norm = (t: string) => t.toLowerCase();

export function baueSchatten(db: DB): MusterBefund[] {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  if (notizen.length < 3) return [];
  const befunde: MusterBefund[] = [];

  // 1) Signatur-Wörter (überdurchschnittlich häufig)
  const wortZahl = new Map<string, number>();
  let woerterGesamt = 0;
  for (const n of notizen) {
    for (const w of norm(n.inhalt).split(/[^\p{L}]+/u)) {
      if (w.length < 5 || STOPP.has(w)) continue;
      wortZahl.set(w, (wortZahl.get(w) || 0) + 1);
      woerterGesamt++;
    }
  }
  const top = [...wortZahl.entries()].filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length) {
    befunde.push({ icon: "🗣", titel: "Deine Signatur-Wörter", text: top.map(([w, c]) => `${w} (${c}×)`).join(" · "), staerke: Math.min(1, top[0][1] / 10) });
  }

  // 2) Themen, zu denen du immer zurückkehrst (über mehrere Monate verteilt)
  const themaMonate = new Map<string, Set<string>>();
  for (const n of notizen) {
    const m = (n.erstellt || "").slice(0, 7);
    for (const t of new Set(parseTags(n.inhalt))) {
      const s = themaMonate.get(t) || new Set<string>();
      if (m) s.add(m);
      themaMonate.set(t, s);
    }
  }
  const wiederkehr = [...themaMonate.entries()].filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size).slice(0, 4);
  if (wiederkehr.length) {
    befunde.push({ icon: "🔄", titel: "Themen, die dich nicht loslassen", text: wiederkehr.map(([t, s]) => `#${t} (${s.size} Monate)`).join(" · "), staerke: Math.min(1, wiederkehr[0][1].size / 6) });
  }

  // 3) Schreib-Rhythmus (aus Energie)
  const e = baueEnergie(db);
  if (e.gesamt > 0 && e.topStunde >= 0) {
    befunde.push({ icon: "🕐", titel: "Dein heimlicher Rhythmus", text: `Du hältst am liebsten um ${String(e.topStunde).padStart(2, "0")}:00 Uhr fest — ${e.phase}. Stärkster Tag: ${e.topWochentag || "—"}.`, staerke: 0.5 });
  }

  // 4) Längen-Tendenz: schreibst du kurz oder ausführlich?
  const laengen = notizen.map((n) => n.inhalt.length);
  const schnitt = Math.round(laengen.reduce((a, b) => a + b, 0) / laengen.length);
  befunde.push({
    icon: "📏",
    titel: "Deine Denk-Portionen",
    text: schnitt < 200 ? `Du denkst in kurzen Stichworten (Ø ${schnitt} Zeichen) — schnell, aber verlierst du Tiefe?`
      : schnitt > 800 ? `Du schreibst ausführlich (Ø ${schnitt} Zeichen) — gründlich, aber findest du zurück?`
      : `Ausgewogene Länge (Ø ${schnitt} Zeichen) — gutes Mittelmaß aus Tempo und Tiefe.`,
    staerke: 0.4,
  });

  // 5) Favoriten-Verhalten
  const favs = notizen.filter((n) => n.favorit).length;
  if (favs > 0) {
    const quote = favs / notizen.length;
    befunde.push({ icon: "⭐", titel: "Was dir wichtig ist", text: quote > 0.3 ? `Du markierst viel als Favorit (${favs}) — vielleicht zu viel, um zu priorisieren?` : `Du bist sparsam mit Favoriten (${favs}) — du weißt, was zählt.`, staerke: 0.3 });
  }

  return befunde.sort((a, b) => b.staerke - a.staerke);
}
