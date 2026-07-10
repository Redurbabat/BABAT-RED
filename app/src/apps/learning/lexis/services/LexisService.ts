/* 📖 RED LEXIS — Service.
 * Selbstheilender Zustand in DB.redOs.lexis (Muster: ros()/AgentConfig),
 * SM-2 aus dem LernenService wiederverwendet (eine SR-Engine im System),
 * duplikatsicherer Starter-Import (Muster: importiereKartenPaket). */

import type { DB, LexisLernConfig, LexisNiveau, LexisSprache, LexisState, LexisWort } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { sm2 } from "../../lernen/services/LernenService";
import { fsrsBewerte } from "../../recall/services/FsrsService";
import type { SrsBewertung } from "../../lernen/services/LernenService";
import { VOKAB_STARTER } from "../data/vokabular";
import { LEXIKON_KURMANCI, WORT_LABOR } from "../data/lexikonKurmanci";
import type { StarterWort } from "../data/lexikonKurmanci";
import { iso } from "../../../../utils/date";

const isoHeute = () => iso(new Date());

function leereSprache(code: string): LexisSprache {
  return { code, woerter: [], streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] };
}

function defaultLexis(): LexisState {
  return { aktiv: "kurmanci", tagesziel: 10, sprachen: {} };
}

/** Mutator-Getter: heilt DB.redOs.lexis in-place (Objekt-Identität bleibt). */
export function lex(db: DB): LexisState {
  const r = ros(db);
  if (!r.lexis) r.lexis = defaultLexis();
  const l = r.lexis;
  if (!l.aktiv) l.aktiv = "kurmanci";
  if (!l.tagesziel || l.tagesziel < 1) l.tagesziel = 10;
  if (!l.sprachen) l.sprachen = {};
  return l;
}

/** Read-only-Sicht für Komponenten (heilt nicht, liefert Defaults). */
export function leseLexis(db: DB): LexisState {
  const r = leseRedOs(db);
  return r.lexis ?? defaultLexis();
}

/** Aktive Sprache (Mutator-Kontext) — legt sie bei Bedarf an. */
export function lexSprache(db: DB, code?: string): LexisSprache {
  const l = lex(db);
  const c = code ?? l.aktiv;
  if (!l.sprachen[c]) l.sprachen[c] = leereSprache(c);
  const s = l.sprachen[c];
  if (!Array.isArray(s.woerter)) s.woerter = [];
  if (!Array.isArray(s.alphabetGelernt)) s.alphabetGelernt = [];
  return s;
}

const norm = (s: string) => s.trim().toLowerCase();

function starterZuWort(sw: StarterWort, thema: string): LexisWort {
  return {
    id: uid(),
    wort: sw.w,
    uebers: sw.ue,
    en: sw.en,
    art: sw.art,
    niveau: sw.niv,
    thema,
    bsp: sw.bsp,
    bspUebers: sw.bu,
    aussprache: sw.aus,
    dialekt: sw.so ? { sorani: sw.so } : undefined,
    herkunft: sw.her,
    favorit: false,
    notiz: "",
    quelle: "starter",
  };
}

/** Starter-Lexikon Kurmancî importieren — additiv & duplikatsicher
 * (normalisiert über `wort`); Nutzerwörter werden nie überschrieben. */
export function importiereStarterLexikon() {
  return (db: DB) => {
    const s = lexSprache(db, "kurmanci");
    const vorhanden = new Set(s.woerter.map((w) => norm(w.wort)));
    for (const t of LEXIKON_KURMANCI) {
      for (const sw of t.woerter) {
        if (vorhanden.has(norm(sw.w))) continue;
        vorhanden.add(norm(sw.w));
        s.woerter.push(starterZuWort(sw, t.thema));
      }
    }
  };
}

/** Wie viele Starter-Wörter fehlen noch? (für den Import-Hinweis) */
export function starterStatus(db: DB, code = "kurmanci"): { vorhanden: number; neu: number } {
  const s = leseLexis(db).sprachen[code];
  const drin = new Set((s?.woerter ?? []).map((w) => norm(w.wort)));
  let neu = 0, vorhanden = 0;
  for (const t of LEXIKON_KURMANCI) {
    for (const sw of t.woerter) {
      if (drin.has(norm(sw.w))) vorhanden++;
      else neu++;
    }
  }
  return { vorhanden, neu };
}


/* ---------- 🇩🇪 Deutsch (Migration aus dem alten Bereich "Sprachen") ----------
 * Die 58 kuratierten DE-Vokabeln des alten Sprachen-Moduls werden hier
 * WIEDERVERWENDET (eine Datenquelle!) und aktivieren die LEXIS-Sprache
 * "de" — gelernt wird mit derselben SM-2-Engine wie Kurmancî. */

const DE_THEMA: Record<string, string> = { alltag: "Alltag", beruf: "Beruf & Baustelle", schule: "Schule" };

function deutschArt(wort: string): LexisWort["art"] {
  if (/^(der|die|das)\s/i.test(wort)) return "substantiv";
  if (/(en|rn|ln)$/.test(wort) && wort === wort.toLowerCase()) return "verb";
  return "adjektiv";
}

/** Deutsch-Starter importieren (additiv & duplikatsicher). */
export function importiereStarterDeutsch() {
  return (db: DB) => {
    const s = lexSprache(db, "de");
    const vorhanden = new Set(s.woerter.map((w) => norm(w.wort)));
    for (const v of VOKAB_STARTER.de ?? []) {
      if (vorhanden.has(norm(v.wort))) continue;
      vorhanden.add(norm(v.wort));
      s.woerter.push({
        id: uid(),
        wort: v.wort,
        uebers: v.übers,
        art: deutschArt(v.wort),
        niveau: (["A1", "A2", "B1", "B2", "C1", "C2"].includes(v.niveau) ? v.niveau : "A1") as LexisWort["niveau"],
        thema: DE_THEMA[v.kontext] ?? v.kontext,
        bsp: v.bsp,
        bspUebers: "",
        favorit: false,
        notiz: "",
        quelle: "starter",
      });
    }
  };
}

/** Wie viele Deutsch-Starter-Wörter fehlen noch? */
export function starterStatusDeutsch(db: DB): { vorhanden: number; neu: number } {
  const drin = new Set((leseLexis(db).sprachen["de"]?.woerter ?? []).map((w) => norm(w.wort)));
  let neu = 0, vorhanden = 0;
  for (const v of VOKAB_STARTER.de ?? []) {
    if (drin.has(norm(v.wort))) vorhanden++;
    else neu++;
  }
  return { vorhanden, neu };
}

/** 🔁 Einmalige Übernahme des Altbestands aus dem früheren Bereich "Sprachen":
 * EIGENE Vokabeln (nicht Teil des Starters) wandern in die passende
 * LEXIS-Sprache (gleicher Code, "ku" → kurmanci). Idempotent & duplikatsicher;
 * db.sprachen bleibt als Altbestand UNANGETASTET (nie Nutzerdaten löschen). */
export function migriereSprachenAltbestand() {
  return (db: DB) => {
    const alt = db.sprachen ?? {};
    const starterDe = new Set((VOKAB_STARTER.de ?? []).map((v) => norm(v.wort)));
    for (const [altCode, stand] of Object.entries(alt)) {
      const vokabeln = stand?.vokabeln ?? [];
      if (!vokabeln.length) continue;
      const code = altCode === "ku" ? "kurmanci" : altCode;
      const s = lexSprache(db, code);
      const drin = new Set(s.woerter.map((w) => norm(w.wort)));
      for (const v of vokabeln) {
        const key = norm(v.wort ?? "");
        if (!key || drin.has(key)) continue;
        if (code === "de" && starterDe.has(key)) continue; // kommt über den Starter
        drin.add(key);
        s.woerter.push({
          id: uid(),
          wort: v.wort,
          uebers: v.übers ?? "",
          // deutschArt() rät nur für Deutsch sinnvoll — bei Kurmancî o. a. nicht
          // anwenden (sonst werden kurdische Wörter auf en/rn/ln als „verb" vertaggt).
          art: code === "de" ? deutschArt(v.wort) : "substantiv",
          niveau: (["A1", "A2", "B1", "B2", "C1", "C2"].includes(v.niveau) ? v.niveau : "A1") as LexisWort["niveau"],
          thema: DE_THEMA[v.kontext] ?? "Eigene Wörter",
          bsp: v.bsp ?? "",
          bspUebers: "",
          favorit: false,
          notiz: "",
          quelle: "eigen",
        });
      }
    }
  };
}

/* 🎯 Szenario-Kampagnen: Fortschritt lebt additiv in lexis.kampagnen. */
export function kampagnenStand(db: DB, kampagneId: string): number {
  return leseLexis(db).kampagnen?.[kampagneId] ?? 0;
}

/** Etappe abschließen (nur vorwärts) + XP für die aktive Sprache. */
export function schliesseEtappeAb(kampagneId: string, etappenIdx: number, xp: number) {
  return (db: DB) => {
    const l = lex(db);
    if (!l.kampagnen) l.kampagnen = {};
    if ((l.kampagnen[kampagneId] ?? 0) <= etappenIdx) {
      l.kampagnen[kampagneId] = etappenIdx + 1;
      lexSprache(db).xp += xp;
    }
  };
}

/* 🦁 Säule 7 „AI Teacher Evolution": RED Lexis meldet sich von selbst,
 * wenn länger nicht geübt wurde. Der Daily-Lauf (AutomationService) ruft
 * das einmal pro Tag auf — die Erinnerung landet als persönliche
 * Chat-Nachricht von RED Lexis (Agent-ID reber bleibt stabil!). */
export function lexisPausenInfo(db: DB): { tage: number; faellig: number; woerter: number } | null {
  const l = db.redOs?.lexis;
  if (!l) return null;
  let letzter = "";
  let woerter = 0;
  for (const sp of Object.values(l.sprachen ?? {})) {
    woerter += sp?.woerter?.length ?? 0;
    if (sp?.letzterLerntag && sp.letzterLerntag > letzter) letzter = sp.letzterLerntag;
  }
  if (!woerter || !letzter) return null;
  const tage = Math.floor((Date.now() - new Date(letzter + "T12:00").getTime()) / 86400000);
  if (tage < 3) return null;
  const plan = heutePlan(db);
  return { tage, faellig: plan.wdh.length, woerter };
}

/** Erinnerung als RED-Lexis-Chat-Nachricht hinterlegen (max. 1×/Tag durch den Daily-Guard). */
export function lexisErinnerung(info: { tage: number; faellig: number }) {
  return (db: DB) => {
    const chats = db.redOs?.chats;
    if (!chats) return;
    let chat = chats.find((c) => c.agentId === "reber");
    if (!chat) { chat = { agentId: "reber", nachrichten: [] }; chats.push(chat); }
    chat.nachrichten.push({
      rolle: "agent",
      zeit: new Date().toISOString(),
      text: `Roj baş! 🦁 Wir haben uns ${info.tage} Tage nicht gesehen — dein Wortschatz vermisst dich. `
        + (info.faellig > 0
          ? `${info.faellig} Wiederholung${info.faellig === 1 ? " wartet" : "en warten"} auf dich. `
          : "")
        + "Schon 5 Minuten Training halten deine Serie am Leben. Em dest pê bikin? (Fangen wir an?)",
    });
  };
}

export function setzeAktiveSprache(code: string) {
  return (db: DB) => { lex(db).aktiv = code; };
}

export function setzeTagesziel(n: number) {
  return (db: DB) => { lex(db).tagesziel = Math.max(1, Math.min(50, Math.round(n))); };
}

/* ---------- 🎛 Lernmodus-Konfiguration ---------- */

export function defaultLernConfig(): LexisLernConfig {
  return {
    niveaus: [], themen: [], wortarten: [],
    richtung: "gemischt", maxWdhProTag: 0, autoNachschub: false, ziel: "",
  };
}

export function leseLernConfig(db: DB): LexisLernConfig {
  return { ...defaultLernConfig(), ...(leseLexis(db).lernConfig ?? {}) };
}

export function setzeLernConfig(patch: Partial<LexisLernConfig>) {
  return (db: DB) => {
    const l = lex(db);
    l.lernConfig = { ...defaultLernConfig(), ...(l.lernConfig ?? {}), ...patch };
  };
}

/** Passt ein Wort zur Lern-Konfiguration? (leere Filter = alles erlaubt) */
export function passtZurConfig(w: LexisWort, c: LexisLernConfig): boolean {
  if (c.niveaus.length && !c.niveaus.includes(w.niveau)) return false;
  if (c.themen.length && !c.themen.includes(w.thema)) return false;
  if (c.wortarten.length && !c.wortarten.includes(w.art)) return false;
  return true;
}

/* ---------- Training (SM-2 aus dem LernenService) ---------- */

/** Fällige Wörter: nie geübt ODER Fälligkeit erreicht. */
export function faelligeWoerter(woerter: LexisWort[], heute = isoHeute()): LexisWort[] {
  return woerter.filter((w) => !w.srsFaellig || w.srsFaellig <= heute);
}

/** Heutiger Lernplan: erst Wiederholungen (bereits geübt & fällig),
 * dann bis zum Tagesziel neue (nie geübte) Wörter — beides gefiltert
 * nach der 🎛 Lern-Konfiguration (Niveau/Thema/Wortart, max. Wdh.). */
export function heutePlan(db: DB, code?: string): { neu: LexisWort[]; wdh: LexisWort[] } {
  const l = leseLexis(db);
  const c = leseLernConfig(db);
  const s = l.sprachen[code ?? l.aktiv];
  const woerter = (s?.woerter ?? []).filter((w) => passtZurConfig(w, c));
  const heute = isoHeute();
  let wdh = woerter.filter((w) => w.srsWdh !== undefined && (!w.srsFaellig || w.srsFaellig <= heute));
  if (c.maxWdhProTag > 0) wdh = wdh.slice(0, c.maxWdhProTag);
  const neu = woerter.filter((w) => w.srsWdh === undefined).slice(0, l.tagesziel);
  return { neu, wdh };
}

/** SM-2-Antwort auf ein Wort: aktualisiert srs*, XP und Streak. */
export function wortAntwort(wortId: string, bewertung: SrsBewertung, code?: string) {
  return (db: DB) => {
    const s = lexSprache(db, code);
    const w = s.woerter.find((x) => x.id === wortId);
    if (!w) return;
    const patch = sm2(
      { id: w.id, fachId: "lexis", front: w.wort, back: w.uebers,
        srsFaellig: w.srsFaellig, srsIntervall: w.srsIntervall, srsEf: w.srsEf, srsWdh: w.srsWdh },
      bewertung,
    );
    Object.assign(w, patch);
    // 🧠 LX-061: FSRS-4.5-light PARALLEL mitführen (eigene fsrs*-Felder,
    // die sm2()-Engine und ihre Intervalle bleiben unangetastet)
    Object.assign(w, fsrsBewerte(
      { id: w.id, fachId: "lexis", front: w.wort, back: w.uebers,
        fsrsS: w.fsrsS, fsrsD: w.fsrsD, fsrsFaellig: w.fsrsFaellig, fsrsWdh: w.fsrsWdh } as Parameters<typeof fsrsBewerte>[0],
      bewertung,
    ));
    // XP: richtige Antworten zählen mehr
    s.xp += bewertung >= 2 ? 5 : 1;
    const heute = isoHeute();
    // 🧠 AI-Memory: falsch/schwer bewertete Wörter ins Fehler-Log (Kappe 40)
    if (bewertung <= 1) {
      if (!Array.isArray(s.fehler)) s.fehler = [];
      s.fehler.push({ wortId, datum: heute });
      if (s.fehler.length > 40) s.fehler = s.fehler.slice(-40);
    }
    // 📈 Lern-Aktivität des Tages festhalten — 400 Tage, damit die
    // Jahres-Heatmap (LX-053) echt ist (~8 KB je Sprache, unkritisch)
    if (!s.lernVerlauf) s.lernVerlauf = {};
    s.lernVerlauf[heute] = (s.lernVerlauf[heute] ?? 0) + 1;
    const grenze = iso(new Date(Date.now() - 400 * 86400000));
    for (const tag of Object.keys(s.lernVerlauf)) if (tag < grenze) delete s.lernVerlauf[tag];
    // Streak: erster Lern-Moment des Tages zählt
    if (s.letzterLerntag !== heute) {
      const gestern = iso(new Date(Date.now() - 86400000));
      s.streak = s.letzterLerntag === gestern ? s.streak + 1 : 1;
      s.letzterLerntag = heute;
    }
  };
}

/* 🎯 Lern-Coach (Säule 3 „AI Memory"): analysiert die echte Aktivität +
 * SRS-Lage und empfiehlt ein realistisches Tagesziel. Ehrlich: basiert auf
 * gezählten Bewertungen/Tag (keine erfundenen Uhrzeiten). */
export type LernCoach = {
  schnitt7: number;        // Ø Bewertungen/Tag der letzten 7 Tage
  aktiveTage7: number;     // an wie vielen der letzten 7 Tagen geübt
  faellig: number;
  schwer: number;
  tagesziel: number;
  empfehlung: number;
  grund: string;
};
export function lexisCoach(db: DB): LernCoach | null {
  const l = leseLexis(db);
  const s = l.sprachen[l.aktiv];
  if (!s || (s.woerter?.length ?? 0) === 0) return null;
  const verlauf = s.lernVerlauf ?? {};
  let summe = 0, aktiveTage = 0;
  for (let i = 0; i < 7; i++) {
    const tag = iso(new Date(Date.now() - i * 86400000));
    const n = verlauf[tag] ?? 0;
    summe += n;
    if (n > 0) aktiveTage++;
  }
  const schnitt7 = Math.round((summe / 7) * 10) / 10;
  const plan = heutePlan(db);
  const faellig = plan.wdh.length;
  const schwer = s.woerter.filter((w) => (w.srsEf ?? 2.5) < 2.3).length;
  const tagesziel = l.tagesziel;

  // Empfehlung: realer Schnitt als Basis, aber bei viel Rückstand bremsen
  let empfehlung = tagesziel;
  let grund = "Dein Tagesziel passt gut zu deinem Rhythmus.";
  const rueckstand = faellig + schwer;
  if (rueckstand >= tagesziel * 2 && tagesziel > 5) {
    empfehlung = Math.max(5, Math.round(tagesziel * 0.6));
    grund = `${rueckstand} Wörter warten (fällig/schwer) — erst festigen. Weniger neue Wörter hilft mehr.`;
  } else if (aktiveTage >= 5 && schnitt7 >= tagesziel && rueckstand < tagesziel && tagesziel < 30) {
    empfehlung = Math.min(30, tagesziel + 5);
    grund = `Starke Serie (${aktiveTage}/7 Tage, Ø ${schnitt7}/Tag) und wenig Rückstand — du kannst mehr. 🚀`;
  } else if (aktiveTage <= 2 && tagesziel > 8) {
    empfehlung = Math.max(5, tagesziel - 3);
    grund = `Zuletzt nur ${aktiveTage}/7 Tage geübt — ein kleineres Ziel ist leichter durchzuhalten.`;
  }
  return { schnitt7, aktiveTage7: aktiveTage, faellig, schwer, tagesziel, empfehlung, grund };
}

/** Bonus-XP (Quiz/Memory) — zählt auch als Lern-Moment für die Streak. */
export function lexisBonusXp(n: number, code?: string) {
  return (db: DB) => {
    const s = lexSprache(db, code);
    s.xp += Math.max(0, Math.round(n));
    const heute = isoHeute();
    if (s.letzterLerntag !== heute) {
      const gestern = iso(new Date(Date.now() - 86400000));
      s.streak = s.letzterLerntag === gestern ? s.streak + 1 : 1;
      s.letzterLerntag = heute;
    }
  };
}

/* ---------- Wörterbuch ---------- */

export function addEigenesWort(eintrag: {
  wort: string; uebers: string; art: LexisWort["art"]; niveau: LexisNiveau;
  thema: string; bsp?: string; bspUebers?: string; aussprache?: string;
}, code?: string) {
  return (db: DB) => {
    const s = lexSprache(db, code);
    const wort = eintrag.wort.trim();
    if (!wort || !eintrag.uebers.trim()) return;
    if (s.woerter.some((w) => norm(w.wort) === norm(wort))) return; // Duplikat
    s.woerter.push({
      id: uid(), wort, uebers: eintrag.uebers.trim(), art: eintrag.art,
      niveau: eintrag.niveau, thema: eintrag.thema.trim() || "Eigene Wörter",
      bsp: eintrag.bsp?.trim() ?? "", bspUebers: eintrag.bspUebers?.trim() ?? "",
      // 500er #59: Aussprache auch für eigene Wörter
      ...(eintrag.aussprache?.trim() ? { aussprache: eintrag.aussprache.trim() } : {}),
      favorit: false, notiz: "", quelle: "eigen",
    });
  };
}

/** 500er #56: Bulk-Aktion — alle übergebenen Wörter auf Favorit setzen/entfernen. */
export function setzeFavoritFuerWoerter(ids: string[], favorit: boolean, code?: string) {
  const menge = new Set(ids);
  return (db: DB) => {
    for (const w of lexSprache(db, code).woerter) if (menge.has(w.id)) w.favorit = favorit;
  };
}

/** 500er #56: Bulk-Aktion — allen übergebenen Wörtern ein Thema zuweisen. */
export function setzeThemaFuerWoerter(ids: string[], thema: string, code?: string) {
  const menge = new Set(ids);
  const t = thema.trim();
  return (db: DB) => {
    if (!t) return;
    for (const w of lexSprache(db, code).woerter) if (menge.has(w.id)) w.thema = t;
  };
}

/** 500er #55: Thema umbenennen / in ein anderes zusammenführen — alle Wörter
 * des alten Themas erhalten das neue (die Wörter bleiben erhalten). */
export function benenneThemaUm(alt: string, neu: string, code?: string) {
  const n = neu.trim();
  return (db: DB) => {
    if (!n || alt === n) return;
    for (const w of lexSprache(db, code).woerter) if (w.thema === alt) w.thema = n;
  };
}

/** 500er #53: Wort des Tages — deterministisch nach Tag-des-Jahres aus dem
 * eigenen Wörterbuch (kein Speicher, rein abgeleitet). REIN lesend: nutzt
 * leseLexis (Kopie) statt lexSprache (in-place-Mutator), damit der Aufruf
 * im Render KEINE Lexis-/Sprach-Struktur als Nebeneffekt anlegt. */
export function wortDesTages(db: DB, code?: string): LexisWort | null {
  const l = leseLexis(db);
  const ws = l.sprachen[code ?? l.aktiv]?.woerter ?? [];
  if (ws.length === 0) return null;
  const start = new Date(new Date().getFullYear(), 0, 0);
  const tag = Math.floor((Date.now() - start.getTime()) / 86_400_000);
  return ws[tag % ws.length];
}

/** 500er #58: einfacher Emoji-Vorschlag aus der (deutschen) Übersetzung —
 * kuratierte Schlüsselwort→Emoji-Zuordnung, rein deterministisch. */
const EMOJI_KEYS: [RegExp, string][] = [
  [/wasser|trink|regen|meer|see|fluss/i, "💧"], [/brot|essen|nahrung|mahl/i, "🍞"],
  [/apfel|frucht|obst/i, "🍎"], [/haus|wohn|heim|gebäude/i, "🏠"], [/auto|wagen|fahrzeug/i, "🚗"],
  [/hund/i, "🐕"], [/katze/i, "🐈"], [/vogel/i, "🐦"], [/pferd/i, "🐎"], [/fisch/i, "🐟"],
  [/sonne|licht|tag/i, "☀️"], [/mond|nacht/i, "🌙"], [/stern/i, "⭐"], [/feuer|brennen|heiss/i, "🔥"],
  [/baum|wald|pflanze|blume/i, "🌳"], [/berg/i, "⛰️"], [/buch|lesen|lernen/i, "📖"],
  [/geld|kaufen|preis|zahlen/i, "💰"], [/zeit|uhr|stunde/i, "🕐"], [/herz|liebe|lieben/i, "❤️"],
  [/hand|arm|finger/i, "✋"], [/auge|sehen|schauen/i, "👁️"], [/gehen|laufen|weg|strasse|straße/i, "🚶"],
  [/schlafen|bett|müde/i, "😴"], [/kind|baby/i, "👶"], [/frau|mutter/i, "👩"], [/mann|vater/i, "👨"],
  [/arbeit|beruf/i, "🛠️"], [/schule|lehrer|schüler/i, "🏫"], [/musik|lied|singen/i, "🎵"],
  [/kalt|schnee|winter/i, "❄️"], [/gross|groß/i, "🔷"], [/klein/i, "🔹"], [/gut|schön|toll/i, "👍"],
  [/schlecht|böse|schlimm/i, "👎"], [/sprechen|reden|sagen|wort/i, "💬"],
];
export function emojiVorschlag(uebers: string): string {
  for (const [re, emo] of EMOJI_KEYS) if (re.test(uebers)) return emo;
  return "";
}

/** 500er #74: Emoji eines Themas setzen (leer = entfernen). */
export function setzeThemaEmoji(thema: string, emoji: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!l.themaEmojis) l.themaEmojis = {};
    const e = emoji.trim().slice(0, 4);
    if (e) l.themaEmojis[thema] = e;
    else delete l.themaEmojis[thema];
  };
}
export function themaEmoji(db: DB, thema: string): string | undefined {
  return leseLexis(db).themaEmojis?.[thema];
}

/** 500er #67: Fortschritt je Sprache (Wörter gesamt + gefestigt ≥ 2 Wdh.). */
export function sprachFortschritt(db: DB): Record<string, { woerter: number; gefestigt: number }> {
  const out: Record<string, { woerter: number; gefestigt: number }> = {};
  const sprachen = leseLexis(db).sprachen;
  for (const [code, sp] of Object.entries(sprachen)) {
    const ws = sp?.woerter ?? [];
    out[code] = { woerter: ws.length, gefestigt: ws.filter((w) => (w.srsWdh ?? 0) >= 2).length };
  }
  return out;
}

export function toggleFavorit(wortId: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (w) w.favorit = !w.favorit;
  };
}

export function setzeNotiz(wortId: string, notiz: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (w) w.notiz = notiz;
  };
}

/** LX-037: Merk-Emoji am Wort (max 2 Zeichen, leer = entfernen). */
export function setzeEmoji(wortId: string, emoji: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (w) w.emoji = emoji.trim().slice(0, 4) || undefined;
  };
}

/** 500er #99: Härtefall-Markierung umschalten (Extra-Drill-Stapel). */
export function toggleDrill(wortId: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (w) w.drill = !w.drill;
  };
}

/** Suche über Wort, Übersetzung, Englisch, Thema und Beispielsatz. */
export function sucheWoerter(woerter: LexisWort[], q: string): LexisWort[] {
  const s = norm(q);
  if (!s) return woerter;
  return woerter.filter((w) =>
    norm(w.wort).includes(s) || norm(w.uebers).includes(s)
    || (w.en && norm(w.en).includes(s)) || norm(w.thema).includes(s)
    || norm(w.bsp).includes(s) || norm(w.bspUebers).includes(s));
}

/** 🔬 Sprachlabor-Daten eines Wortes: eigene Felder am Wort gewinnen,
 * sonst kuratierte WORT_LABOR-Map (Starter-Lexikon) als Fallback. */
export function wortLabor(w: LexisWort): { synonyme: string[]; antonyme: string[]; zerlegung?: string; kultur?: string } {
  const lab = WORT_LABOR[w.wort] ?? {};
  return {
    synonyme: w.synonyme ?? lab.syn ?? [],
    antonyme: w.antonyme ?? lab.ant ?? [],
    zerlegung: w.zerlegung ?? lab.zer,
    kultur: w.kultur ?? lab.kul,
  };
}

/** Verwandte Wörter: gleiches Thema zuerst, dann gleiche Wortart. */
export function verwandteWoerter(woerter: LexisWort[], wort: LexisWort, max = 6): LexisWort[] {
  const thema = woerter.filter((w) => w.id !== wort.id && w.thema === wort.thema);
  const art = woerter.filter((w) => w.id !== wort.id && w.thema !== wort.thema && w.art === wort.art);
  return [...thema, ...art].slice(0, max);
}

/* ---------- Alphabet & Statistik ---------- */

export function buchstabeGelernt(zeichen: string, code?: string) {
  return (db: DB) => {
    const s = lexSprache(db, code);
    const i = s.alphabetGelernt.indexOf(zeichen);
    if (i >= 0) s.alphabetGelernt.splice(i, 1);
    else s.alphabetGelernt.push(zeichen);
  };
}

export type LexisStats = {
  gesamt: number;
  gelernt: number;      // mindestens einmal geübt
  aktiv: number;        // srsWdh >= 2 (sitzt einigermaßen)
  faellig: number;
  favoriten: number;
  jeNiveau: Record<string, number>;
  jeThema: { thema: string; anzahl: number; gelernt: number }[];
  xp: number;
  streak: number;
};

export function lexisStats(db: DB, code?: string): LexisStats {
  const l = leseLexis(db);
  const s = l.sprachen[code ?? l.aktiv];
  const woerter = s?.woerter ?? [];
  const jeNiveau: Record<string, number> = {};
  const themen = new Map<string, { anzahl: number; gelernt: number }>();
  let gelernt = 0, aktivN = 0, favoriten = 0;
  for (const w of woerter) {
    jeNiveau[w.niveau] = (jeNiveau[w.niveau] ?? 0) + 1;
    const t = themen.get(w.thema) ?? { anzahl: 0, gelernt: 0 };
    t.anzahl++;
    if (w.srsWdh !== undefined) { gelernt++; t.gelernt++; }
    themen.set(w.thema, t);
    if ((w.srsWdh ?? 0) >= 2) aktivN++;
    if (w.favorit) favoriten++;
  }
  return {
    gesamt: woerter.length,
    gelernt,
    aktiv: aktivN,
    faellig: faelligeWoerter(woerter).length,
    favoriten,
    jeNiveau,
    jeThema: [...themen.entries()].map(([thema, t]) => ({ thema, ...t })),
    xp: s?.xp ?? 0,
    streak: s?.streak ?? 0,
  };
}
