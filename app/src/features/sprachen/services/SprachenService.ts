import type { DB, SprachLernstand, Vokabel } from "../../../database/schema";
import { uid } from "../../../database/store";
import { iso } from "../../../utils/date";
import { GRAMM, type GrammThema } from "../data/grammatik";
import { VOKAB_STARTER } from "../data/vokabular";

export const SP_CONF: Record<string, { name: string; flag: string; hauptsprache?: boolean; gesprochen?: boolean }> = {
  de: { name: "Deutsch", flag: "🇩🇪", hauptsprache: true },
  en: { name: "Englisch", flag: "🇬🇧" },
  fr: { name: "Französisch", flag: "🇫🇷" },
  es: { name: "Spanisch", flag: "🇪🇸" },
  ru: { name: "Russisch", flag: "🇷🇺" },
  ku: { name: "Kurdî (Kurmancî)", flag: "🏳️", gesprochen: true },
};

export const NIVEAUS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const NIV_LABEL: Record<string, string> = {
  A1: "Anfänger",
  A2: "Grundlegend",
  B1: "Mittelstufe",
  B2: "Geh. Mittelstufe",
  C1: "Fortgeschritten",
  C2: "Meister",
};

export function spDB(db: DB, lang: string): SprachLernstand {
  if (!db.sprachen[lang]) {
    const niveauFortschritt: Record<string, number> = {};
    for (const n of NIVEAUS) niveauFortschritt[n] = 0;
    const seed = VOKAB_STARTER[lang] || [];
    db.sprachen[lang] = {
      niveau: lang === "de" ? "B2" : "A1",
      ziel: "C2",
      streak: 0,
      letzterLerntag: null,
      lernzeitMin: 0,
      niveauFortschritt,
      vokabeln: seed.map((v) => ({ ...v, id: uid(), tries: 0, richtig: 0, letzteWdh: 0 })),
      grammatikErledigt: [],
      fehler: [],
      stats: { wörterGelernt: 0, übungen: 0, quizRichtig: 0, quizTotal: 0 },
    };
  }
  return db.sprachen[lang];
}

export function initLang(lang: string) {
  return (db: DB) => {
    spDB(db, lang);
  };
}

export function spStreakUpdate(lang: string) {
  return (db: DB) => {
    const d = spDB(db, lang);
    const today = iso(new Date());
    if (d.letzterLerntag === today) return;
    const yesterday = iso(new Date(Date.now() - 86400000));
    d.streak = d.letzterLerntag === yesterday ? d.streak + 1 : 1;
    d.letzterLerntag = today;
  };
}

export function setNiveau(lang: string, niveau: string) {
  return (db: DB) => {
    spDB(db, lang).niveau = niveau;
  };
}

export function setZiel(lang: string, ziel: string) {
  return (db: DB) => {
    spDB(db, lang).ziel = ziel;
  };
}

export function addWort(lang: string, wort: string, übers: string, bsp: string, niveau: string, kontext: string) {
  return (db: DB) => {
    const d = spDB(db, lang);
    d.vokabeln.push({ id: uid(), wort, übers, bsp, niveau, kontext, tries: 0, richtig: 0, letzteWdh: 0 });
  };
}

export function vokabAntwort(lang: string, vokId: string, richtig: boolean) {
  return (db: DB) => {
    const d = spDB(db, lang);
    const v = d.vokabeln.find((x) => x.id === vokId);
    if (!v) return;
    v.tries++;
    if (richtig) {
      const ersteRichtig = v.richtig === 0;
      v.richtig++;
      v.letzteWdh = Date.now();
      if (ersteRichtig) d.stats.wörterGelernt++;
    } else {
      d.fehler.push({ id: uid(), typ: "Vokabel", inhalt: v.wort, datum: iso(new Date()) });
    }
  };
}

export function alleGrammThemen(): GrammThema[] {
  return Object.values(GRAMM).flat();
}

export function findGrammThema(id: string): GrammThema | undefined {
  return alleGrammThemen().find((t) => t.id === id);
}

export function checkAntwort(lang: string, thema: GrammThema, uebungIdx: number, richtig: boolean) {
  return (db: DB) => {
    const d = spDB(db, lang);
    d.stats.übungen++;
    if (!richtig) {
      const f = thema.übung[uebungIdx]?.f || "";
      d.fehler.push({ id: uid(), typ: "Grammatik", inhalt: `${thema.name}: ${f}`, datum: iso(new Date()) });
    }
  };
}

export function grammMarkDone(lang: string, themaId: string) {
  return (db: DB) => {
    const d = spDB(db, lang);
    if (d.grammatikErledigt.includes(themaId)) return;
    d.grammatikErledigt.push(themaId);
    const themenInNiv = (GRAMM[d.niveau] || []).length;
    const erledigtInNiv = d.grammatikErledigt.filter((id) => (GRAMM[d.niveau] || []).some((t) => t.id === id)).length;
    if (themenInNiv > 0) {
      d.niveauFortschritt[d.niveau] = Math.min(
        100,
        Math.round((erledigtInNiv / themenInNiv) * 80 + (d.stats.wörterGelernt > 20 ? 20 : 0))
      );
    }
  };
}

export interface QuizFrage {
  typ: "vokabel" | "grammatik";
  frage: string;
  antworten: string[];
  richtig: number;
  vokId?: string;
  thema?: string;
}

export function buildQuiz(d: SprachLernstand): QuizFrage[] {
  const q: QuizFrage[] = [];
  const voks = [...d.vokabeln].sort(() => Math.random() - 0.5).slice(0, 7);
  voks.forEach((v) => {
    const falsche = d.vokabeln
      .filter((x) => x.id !== v.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((x) => x.übers || x.wort);
    const antworten = [v.übers, ...falsche].sort(() => Math.random() - 0.5);
    q.push({ typ: "vokabel", frage: `Was bedeutet "${v.wort}"?`, antworten, richtig: antworten.indexOf(v.übers), vokId: v.id });
  });
  const alle = alleGrammThemen();
  const rndThemen = [...alle].sort(() => Math.random() - 0.5).slice(0, 3);
  rndThemen.forEach((t) => {
    const rndÜ = t.übung[Math.floor(Math.random() * t.übung.length)];
    if (rndÜ) q.push({ typ: "grammatik", frage: rndÜ.f, antworten: rndÜ.a, richtig: rndÜ.r, thema: t.name });
  });
  return q.sort(() => Math.random() - 0.5);
}

export function quizAntwort(lang: string, richtig: boolean, frage: string) {
  return (db: DB) => {
    const d = spDB(db, lang);
    d.stats.quizRichtig += richtig ? 1 : 0;
    d.stats.quizTotal++;
    if (!richtig) d.fehler.push({ id: uid(), typ: "Quiz", inhalt: frage, datum: iso(new Date()) });
  };
}

export function clearFehler(lang: string) {
  return (db: DB) => {
    spDB(db, lang).fehler = [];
  };
}

export function vokabSchnitt(v: Vokabel): number {
  return v.tries ? Math.round((v.richtig / v.tries) * 100) : 0;
}
