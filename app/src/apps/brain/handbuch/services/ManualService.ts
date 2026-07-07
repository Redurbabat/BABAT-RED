import type { DB } from "../../../../database/schema";
import { leseRedOs } from "../../wissen/services/WissenService";
import { baueKnowledgeDna } from "../../dna/services/KnowledgeDnaService";
import { baueEnergie } from "../../../home/energie/services/EnergyService";

/* ============================================================
 * 📘 Personal Operating Manual (Vision #26) — die „Bedienungsanleitung für dich
 * selbst": wie du denkst, arbeitest, entscheidest — abgeleitet aus deinen Daten.
 * Aggregiert bestehende Services (DNA, Energie) + Gewohnheiten/Ziele. KEIN neuer
 * Speicher, rein lokal & deterministisch. Privat: nur nicht-private Bereiche.
 * ============================================================ */

export interface HandbuchAbschnitt {
  icon: string;
  titel: string;
  zeilen: string[];
  tab?: string;   // Sprung zum Quell-Bereich
}

export interface Handbuch {
  leer: boolean;
  einleitung: string;
  abschnitte: HandbuchAbschnitt[];
}

export function baueHandbuch(db: DB, heute: Date = new Date()): Handbuch {
  const notizen = leseRedOs(db).notizen.filter((n) => !n.vorlage);
  const dna = baueKnowledgeDna(db, heute);
  const energie = baueEnergie(db);
  const gew = db.gewohnheiten || [];
  const ziele = (db.ziele || []).filter((z) => !z.done);

  if (notizen.length === 0 && gew.length === 0 && ziele.length === 0) {
    return { leer: true, einleitung: "Deine Bedienungsanleitung schreibt sich selbst — mit jeder Notiz, Gewohnheit und jedem Ziel.", abschnitte: [] };
  }

  const abschnitte: HandbuchAbschnitt[] = [];

  // 1) So denke ich (aus DNA)
  const denkZeilen: string[] = [dna.zusammenfassung];
  if (dna.themen.length) denkZeilen.push("Kern-Themen: " + dna.themen.slice(0, 5).map((t) => `#${t.tag}`).join(", ") + ".");
  if (dna.denkstile.length) denkZeilen.push("Bevorzugte Denk-Formen: " + dna.denkstile.slice(0, 3).map((d) => `${d.label} (${Math.round(d.anteil * 100)}%)`).join(", ") + ".");
  abschnitte.push({ icon: "🧠", titel: "So denke ich", zeilen: denkZeilen, tab: "dna" });

  // 2) Wann ich am besten arbeite (aus Energie)
  if (energie.gesamt > 0) {
    const rhythmus: string[] = [`Chronotyp: ${energie.phase}.`];
    if (energie.topStunde >= 0) rhythmus.push(`Aktivste Zeit: um ${String(energie.topStunde).padStart(2, "0")}:00 Uhr.`);
    if (energie.topWochentag) rhythmus.push(`Stärkster Wochentag: ${energie.topWochentag}.`);
    rhythmus.push("Plane Anspruchsvolles in dein Hoch, Routine in dein Tief.");
    abschnitte.push({ icon: "⚡", titel: "Wann ich am besten funktioniere", zeilen: rhythmus, tab: "energie" });
  }

  // 3) Woran ich gerade arbeite (Ziele)
  if (ziele.length) {
    abschnitte.push({
      icon: "🎯",
      titel: "Woran ich gerade arbeite",
      zeilen: [`${ziele.length} offene Ziel(e):`, ...ziele.slice(0, 4).map((z) => `• ${z.txt}`)],
      tab: "ziele",
    });
  }

  // 4) Wie ich in Form bleibe (Gewohnheiten)
  if (gew.length) {
    const namen = gew.slice(0, 5).map((g) => (g as { name?: string; titel?: string }).name || (g as { titel?: string }).titel || "Gewohnheit");
    abschnitte.push({
      icon: "🔁",
      titel: "Wie ich in Form bleibe",
      zeilen: [`${gew.length} Gewohnheit(en) im Blick:`, namen.join(" · ")],
      tab: "gewohnheiten",
    });
  }

  // 5) Wichtige Menschen (person-Notizen)
  if (dna.personen.length) {
    abschnitte.push({
      icon: "🤝",
      titel: "Menschen, die zählen",
      zeilen: [dna.personen.slice(0, 6).map((p) => p.titel).join(" · ")],
      tab: "wissen",
    });
  }

  // 6) Bedienhinweise (abgeleitete Empfehlungen)
  const hinweise: string[] = [];
  if (dna.dichte < 0.5 && dna.gesamt > 5) hinweise.push("Verlinke deine Notizen stärker — dein Wissen hängt noch zu lose zusammen.");
  if (dna.themen.some((t) => t.trend === "wachsend")) hinweise.push(`Wachsendes Interesse: #${dna.themen.find((t) => t.trend === "wachsend")!.tag} — dranbleiben lohnt sich.`);
  if (ziele.length > 5) hinweise.push("Viele offene Ziele — vielleicht fokussieren statt streuen.");
  if (!hinweise.length) hinweise.push("Weiter so — deine Struktur ist gesund.");
  abschnitte.push({ icon: "🛠", titel: "Bedienhinweise", zeilen: hinweise });

  const einleitung = `Diese Anleitung entsteht aus ${notizen.length} Notiz(en), ${gew.length} Gewohnheit(en) und ${ziele.length} offenen Ziel(en). Sie beschreibt, wie du tickst — für dich und die, mit denen du arbeitest.`;
  return { leer: false, einleitung, abschnitte };
}
