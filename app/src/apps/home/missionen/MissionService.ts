import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { computeHome } from "../home/services/HomeService";
import { berechneLifeScore } from "../lifescore/services/LifeScoreService";
import { ros } from "../../brain/wissen/services/WissenService";
import { leseWelt } from "../atlas/services/WeltService";
import { calcStreak } from "../../projects/gewohnheiten/services/GewohnheitenService";
import { wasserStreak } from "../../health/gesundheit/services/GesundheitService";
import { WASSER_ZIEL_ML } from "../../health/gesundheit/services/GesundheitKonstanten";

/* ============================================================
 * 🏆 RED Missionen — Gamification aus echten Daten.
 * RED leitet täglich Missionen aus dem tatsächlichen Zustand ab
 * (deterministisch, lokal). Jede Mission hat Live-Fortschritt; erfüllte
 * Missionen kann der Nutzer „einsammeln" → XP. Kein Zufall, keine KI.
 * ============================================================ */

export interface Mission {
  id: string;
  ico: string;
  titel: string;
  detail: string;
  fortschritt: number;
  ziel: number;
  erfuellt: boolean;
  xp: number;
}

/* ---- Katalog: jeder Generator liefert eine Mission oder null (n/a) ---- */
function katalog(db: DB, heute: string): Mission[] {
  const h = computeHome(db);
  const out: (Mission | null)[] = [];

  // Gewohnheiten heute alle abhaken
  if (h.habitsTotal > 0) {
    out.push({
      id: "habits", ico: "🏅", titel: "Alle Gewohnheiten abhaken",
      detail: `${h.habitsDone}/${h.habitsTotal} heute erledigt`,
      fortschritt: h.habitsDone, ziel: h.habitsTotal, erfuellt: h.habitsDone >= h.habitsTotal, xp: 30,
    });
  }

  // Fällige Lernkarten auf 0
  const faellig = (db.flashcards || []).filter((k) => k.srsFaellig && k.srsFaellig <= heute).length;
  const kartenGesamt = (db.flashcards || []).length;
  if (kartenGesamt > 0) {
    out.push({
      id: "karten", ico: "🎒", titel: "Fällige Lernkarten wiederholen",
      detail: faellig ? `${faellig} Karte(n) noch fällig` : "alle Karten wiederholt",
      fortschritt: faellig === 0 ? 1 : 0, ziel: 1, erfuellt: faellig === 0, xp: 40,
    });
  }

  // 📖 RED LEXIS: heute Wörter lernen + fällige Wiederholungen leeren
  const lexis = db.redOs?.lexis;
  const lexWoerter = lexis ? lexis.sprachen?.[lexis.aktiv]?.woerter ?? [] : [];
  if (lexWoerter.length > 0) {
    const sprache = lexis!.sprachen[lexis!.aktiv];
    const heuteGelernt = sprache?.letzterLerntag === heute;
    out.push({
      id: "lexis", ico: "📖", titel: "In RED LEXIS lernen",
      detail: heuteGelernt ? "heute gelernt ✓" : "heute noch nicht gelernt",
      fortschritt: heuteGelernt ? 1 : 0, ziel: 1, erfuellt: heuteGelernt, xp: 30,
    });
    const lexFaellig = lexWoerter.filter((w) => w.srsFaellig && w.srsFaellig <= heute).length;
    const schonGeuebt = lexWoerter.some((w) => w.srsWdh !== undefined);
    if (schonGeuebt) {
      out.push({
        id: "lexisFaellig", ico: "🦁", titel: "Fällige LEXIS-Wörter wiederholen",
        detail: lexFaellig ? `${lexFaellig} Wort/Wörter fällig` : "alle Wörter wiederholt",
        fortschritt: lexFaellig === 0 ? 1 : 0, ziel: 1, erfuellt: lexFaellig === 0, xp: 35,
      });
    }
  }

  // 🌍 RED Atlas: heute ein Land lernen (nur wenn Atlas schon genutzt wird)
  const welt = leseWelt(db);
  if (welt.gelernt.length > 0 || welt.besucht.length > 0 || welt.fehler.length > 0) {
    const atlasHeute = (db.atlas?.weltAktivTage || []).includes(heute);
    out.push({
      id: "atlas", ico: "🌍", titel: "Im RED Atlas ein Land lernen",
      detail: atlasHeute ? "heute gelernt ✓" : `${welt.gelernt.length} Länder gelernt${welt.fehler.length ? ` · ${welt.fehler.length} Fehler offen` : ""}`,
      fortschritt: atlasHeute ? 1 : 0, ziel: 1, erfuellt: atlasHeute, xp: 25,
    });
  }

  // Keine überfällige Hausaufgabe
  const ueber = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
  if (h.hausaufgaben.length > 0) {
    out.push({
      id: "hausaufgaben", ico: "📚", titel: "Keine überfällige Hausaufgabe",
      detail: ueber ? `${ueber} überfällig` : "nichts überfällig",
      fortschritt: ueber === 0 ? 1 : 0, ziel: 1, erfuellt: ueber === 0, xp: 35,
    });
  }

  // Wasser-Ziel aus der gemeinsamen Health-Konstante.
  const wasserMl = (db.gesundheit?.wasser || []).filter((w) => w.date === heute).reduce((s, w) => s + w.ml, 0);
  const wasserZielLiter = WASSER_ZIEL_ML / 1000;
  out.push({
    id: "wasser", ico: "💧", titel: `${wasserZielLiter} Liter Wasser trinken`,
    detail: `${(wasserMl / 1000).toFixed(1)} l von ${wasserZielLiter} l`,
    fortschritt: Math.min(WASSER_ZIEL_ML, wasserMl), ziel: WASSER_ZIEL_ML, erfuellt: wasserMl >= WASSER_ZIEL_ML, xp: 20,
  });

  // Heute eine Notiz schreiben
  const notizHeute = ros(db).notizen.some((n) => !n.vorlage && (n.geaendert || "").slice(0, 10) === heute);
  out.push({
    id: "notiz", ico: "🧠", titel: "Eine Notiz ins Brain schreiben",
    detail: notizHeute ? "heute geschrieben ✓" : "noch keine heute",
    fortschritt: notizHeute ? 1 : 0, ziel: 1, erfuellt: notizHeute, xp: 25,
  });

  // Life Score über 70 halten
  const ls = berechneLifeScore(db);
  if (ls.score !== null) {
    out.push({
      id: "lifescore", ico: "🏆", titel: "Life Score über 70",
      detail: `aktuell ${ls.score}/100`,
      fortschritt: Math.min(70, ls.score), ziel: 70, erfuellt: ls.score >= 70, xp: 30,
    });
  }

  // ===== 50-Features Welle 2: 10 neue bedingte Missionen (nur bei relevanten Daten) =====
  const gsd = db.gesundheit;
  const heuteHat = (arr: { date: string }[] | undefined) => (arr || []).some((x) => x.date === heute);

  // 📓 Tagebuch-Eintrag heute (nur wer Tagebuch nutzt)
  if ((db.tagebuch || []).length > 0) {
    const heuteTb = heuteHat(db.tagebuch);
    out.push({ id: "tagebuch", ico: "📓", titel: "Heute ins Tagebuch schreiben", detail: heuteTb ? "erledigt ✓" : "noch kein Eintrag heute", fortschritt: heuteTb ? 1 : 0, ziel: 1, erfuellt: heuteTb, xp: 25 });
  }
  // 🛒 Einkaufsliste abarbeiten
  const einkaufOffen = (db.einkaufsliste || []).filter((e) => !e.done).length;
  if ((db.einkaufsliste || []).length > 0) {
    out.push({ id: "einkauf", ico: "🛒", titel: "Einkaufsliste abarbeiten", detail: einkaufOffen ? `${einkaufOffen} offen` : "alles erledigt", fortschritt: einkaufOffen === 0 ? 1 : 0, ziel: 1, erfuellt: einkaufOffen === 0, xp: 20 });
  }
  // 💊 Medikamente-Vorrat prüfen (kein Medikament unter 7 Tagen)
  const medsKnapp = (gsd?.medikamente || []).filter((m) => m.proTag > 0 && Math.floor(m.vorrat / m.proTag) <= 7).length;
  if ((gsd?.medikamente || []).length > 0) {
    out.push({ id: "medikamente", ico: "💊", titel: "Medikamenten-Vorrat sichern", detail: medsKnapp ? `${medsKnapp} bald leer` : "Vorrat reicht", fortschritt: medsKnapp === 0 ? 1 : 0, ziel: 1, erfuellt: medsKnapp === 0, xp: 20 });
  }
  // 🩸 Blutdruck heute messen (nur wer schon misst)
  if ((gsd?.blutdruck || []).length > 0) {
    const bdHeute = heuteHat(gsd?.blutdruck);
    out.push({ id: "blutdruck", ico: "🩸", titel: "Blutdruck heute messen", detail: bdHeute ? "gemessen ✓" : "noch nicht heute", fortschritt: bdHeute ? 1 : 0, ziel: 1, erfuellt: bdHeute, xp: 20 });
  }
  // ⚖️ Gewicht heute wiegen (nur wer schon wiegt)
  if ((gsd?.gewicht || []).length > 0) {
    const gwHeute = heuteHat(gsd?.gewicht);
    out.push({ id: "gewicht", ico: "⚖️", titel: "Heute wiegen", detail: gwHeute ? "erfasst ✓" : "noch nicht heute", fortschritt: gwHeute ? 1 : 0, ziel: 1, erfuellt: gwHeute, xp: 15 });
  }
  // 😴 Schlaf erfassen (nur wer schon trackt)
  if ((gsd?.schlaf || []).length > 0) {
    const slHeute = heuteHat(gsd?.schlaf);
    out.push({ id: "schlaf", ico: "😴", titel: "Schlaf erfassen", detail: slHeute ? "erfasst ✓" : "letzte Nacht eintragen", fortschritt: slHeute ? 1 : 0, ziel: 1, erfuellt: slHeute, xp: 15 });
  }
  // 📥 Brain-Inbox leeren (nur wenn Inbox-Notizen da)
  const inboxOffen = ros(db).notizen.filter((n) => !n.vorlage && n.ordner === "inbox").length;
  if (inboxOffen > 0) {
    out.push({ id: "inbox", ico: "📥", titel: "Brain-Inbox sortieren", detail: `${inboxOffen} in der Inbox`, fortschritt: 0, ziel: 1, erfuellt: false, xp: 25 });
  }
  // 🚶 5000 Schritte heute (nur wer Schritte trackt)
  if ((gsd?.schritte || []).length > 0) {
    const schritteHeute = (gsd?.schritte || []).find((s) => s.date === heute)?.n ?? 0;
    out.push({ id: "schritte", ico: "🚶", titel: "5000 Schritte gehen", detail: `${schritteHeute.toLocaleString("de-CH")} / 5000`, fortschritt: Math.min(5000, schritteHeute), ziel: 5000, erfuellt: schritteHeute >= 5000, xp: 25 });
  }
  // 🔔 Fällige Erinnerung heute erledigen
  const erinnerungenHeute = (db.erinnerungen || []).filter((r) => !r.erledigt && iso(new Date(r.zeit)) === heute).length;
  if (erinnerungenHeute > 0) {
    out.push({ id: "erinnerung", ico: "🔔", titel: "Heutige Erinnerung erledigen", detail: `${erinnerungenHeute} fällig`, fortschritt: 0, ziel: 1, erfuellt: false, xp: 20 });
  }
  // 🎯 Ziele mit Frist heute: an einem offenen Ziel dran sein
  const offeneZiele = (db.ziele || []).filter((z) => !z.done).length;
  if (offeneZiele > 0) {
    const fastFertig = (db.ziele || []).some((z) => !z.done && z.pct >= 80);
    out.push({ id: "ziel", ico: "🎯", titel: "An einem Ziel arbeiten", detail: fastFertig ? "ein Ziel ist fast fertig!" : `${offeneZiele} offene Ziele`, fortschritt: fastFertig ? 1 : 0, ziel: 1, erfuellt: false, xp: 25 });
  }

  // Tages-Rotation (deterministisch nach Tag-des-Jahres): surft über den größeren
  // Missions-Pool, statt immer nur die ersten 6 zu zeigen. Bis zu 7 pro Tag.
  const alle = out.filter((m): m is Mission => m !== null);
  if (alle.length <= 7) return alle;
  const doy = tagDesJahres(heute);
  const start = doy % alle.length;
  return [...alle.slice(start), ...alle.slice(0, start)].slice(0, 7);
}

/** Tag-des-Jahres (0-basiert) aus ISO-Datum — für deterministische Rotation. */
function tagDesJahres(isoDatum: string): number {
  const [y, m, d] = isoDatum.split("-").map(Number);
  return Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86_400_000);
}

export function tagesMissionen(db: DB, jetzt = new Date()): Mission[] {
  return katalog(db, iso(jetzt));
}

/* ---- XP / Level ---- */
export interface GamificationState {
  xp: number; claims: string[]; streak: number; letzterTag: string; verlauf: { datum: string; xp: number }[];
}
export function leseGamification(db: DB): GamificationState {
  return { xp: 0, claims: [], streak: 0, letzterTag: "", verlauf: [], ...(db.redOs?.gamification || {}) };
}
export function levelFuer(xp: number): { level: number; imLevel: number; proLevel: number } {
  const proLevel = 100;
  const level = Math.floor(xp / proLevel) + 1;
  return { level, imLevel: xp % proLevel, proLevel };
}
export function claimKey(datum: string, missionId: string): string {
  return `${datum}:${missionId}`;
}
export function istEingesammelt(db: DB, datum: string, missionId: string): boolean {
  return leseGamification(db).claims.includes(claimKey(datum, missionId));
}

/** Erfüllte Mission einsammeln → XP gutschreiben (einmal pro Tag/Mission).
 * Pflegt Streak (aufeinanderfolgende Sammel-Tage) und XP-Verlauf. */
export function sammleEin(mission: Mission, jetzt = new Date()) {
  return (db: DB) => {
    if (!mission.erfuellt) return;
    const r = ros(db);
    if (!r.gamification) r.gamification = { xp: 0, claims: [] };
    const g = r.gamification;
    const heute = iso(jetzt);
    const key = claimKey(heute, mission.id);
    if ((g.claims || []).includes(key)) return;
    g.xp += mission.xp;
    g.claims = [...(g.claims || []), key];

    // Streak: heute schon gesammelt → unverändert; gestern → +1; sonst → 1.
    const gestern = iso(new Date(jetzt.getTime() - 86400000));
    if (g.letzterTag !== heute) {
      g.streak = g.letzterTag === gestern ? (g.streak || 0) + 1 : 1;
      g.letzterTag = heute;
    }

    // XP-Verlauf (für Season/Chart)
    const v = g.verlauf || [];
    const eintrag = v.find((e) => e.datum === heute);
    if (eintrag) eintrag.xp += mission.xp;
    else v.push({ datum: heute, xp: mission.xp });
    g.verlauf = v.slice(-90);
  };
}

/* ---- 🌱 RED Evolution: Stufe nach Level ---- */
export function evolutionStufe(level: number): { ico: string; titel: string } {
  if (level >= 10) return { ico: "🌟", titel: "Meister" };
  if (level >= 7) return { ico: "🔥", titel: "Macher" };
  if (level >= 4) return { ico: "⚡", titel: "Aufsteiger" };
  if (level >= 2) return { ico: "🌿", titel: "Setzling" };
  return { ico: "🌱", titel: "Funke" };
}

/* ---- 🎖 Abzeichen ---- */
export interface Badge {
  id: string; ico: string; titel: string; detail: string; erreicht: boolean;
  /** Ist/Ziel für „fast erreicht" (500er #360) — Einheit steckt im detail-Text. */
  ist: number; ziel: number;
}
export function badges(db: DB): Badge[] {
  const g = leseGamification(db);
  const level = levelFuer(g.xp).level;
  const gesammelt = g.claims.length;
  const def: Omit<Badge, "erreicht">[] = [
    { id: "erste", ico: "🥇", titel: "Erste Mission", detail: "Sammle deine erste Mission ein", ist: gesammelt, ziel: 1 },
    { id: "streak3", ico: "🔥", titel: "3-Tage-Streak", detail: "3 Tage in Folge sammeln", ist: g.streak, ziel: 3 },
    { id: "streak7", ico: "🔥", titel: "Wochen-Streak", detail: "7 Tage in Folge", ist: g.streak, ziel: 7 },
    { id: "xp100", ico: "💯", titel: "100 XP", detail: "Sammle insgesamt 100 XP", ist: g.xp, ziel: 100 },
    { id: "level5", ico: "🌟", titel: "Level 5", detail: "Erreiche Level 5", ist: level, ziel: 5 },
    { id: "missionen25", ico: "🏆", titel: "25 Missionen", detail: "Sammle 25 Missionen ein", ist: gesammelt, ziel: 25 },
    // 🏅 50-Funktionen Welle 5: 10 neue Badges aus breiteren Daten (rein abgeleitet).
    { id: "leseratte", ico: "📚", titel: "Leseratte", detail: "Lies 5 Bücher zu Ende", ist: (db.buecher ?? []).filter((b) => b.status === "gelesen").length, ziel: 5 },
    { id: "chronist", ico: "✍️", titel: "Chronist", detail: "Schreibe 10 Tagebuch-Einträge", ist: (db.tagebuch ?? []).length, ziel: 10 },
    { id: "netzwerker", ico: "🧠", titel: "Netzwerker", detail: "Halte 25 Notizen im Brain", ist: (db.redOs?.notizen ?? []).filter((n) => !n.vorlage).length, ziel: 25 },
    { id: "hydriert", ico: "💧", titel: "Hydriert", detail: "7 Tage Wasser-Ziel am Stück", ist: wasserStreak(db), ziel: 7 },
    { id: "sparer", ico: "💰", titel: "Sparer", detail: "Positive Monatsbilanz erreichen", ist: computeHome(db).monat.bilanz > 0 ? 1 : 0, ziel: 1 },
    { id: "zielstrebig", ico: "🎯", titel: "Zielstrebig", detail: "Schließe 3 Ziele ab", ist: (db.ziele ?? []).filter((z) => z.done).length, ziel: 3 },
    { id: "gewohnheitstier", ico: "✅", titel: "Gewohnheitstier", detail: "Eine Gewohnheit 30 Tage am Stück", ist: Math.max(0, ...(db.gewohnheiten ?? []).map((h) => calcStreak(h))), ziel: 30 },
    { id: "kartensammler", ico: "🃏", titel: "Kartensammler", detail: "Lege 100 Lernkarten an", ist: (db.flashcards ?? []).length, ziel: 100 },
    { id: "vernetzt", ico: "📇", titel: "Vernetzt", detail: "Pflege 10 Kontakte", ist: (db.kontakte ?? []).length, ziel: 10 },
    { id: "archivar", ico: "📄", titel: "Archivar", detail: "Lege 10 Dokumente ab", ist: (db.dokumente ?? []).length, ziel: 10 },
    // 🏅 50-Features R2 Welle 4: 10 weitere Badges aus breiteren Bereichen.
    { id: "wassermeister", ico: "🌊", titel: "Wasser-Meister", detail: "30 Tage Wasser-Ziel am Stück", ist: wasserStreak(db), ziel: 30 },
    { id: "schlafprofi", ico: "😴", titel: "Schlaf-Profi", detail: "10 Nächte mit ≥ 7 h", ist: (db.gesundheit?.schlaf ?? []).filter((s) => s.einH >= 7).length, ziel: 10 },
    { id: "wanderer", ico: "🚶", titel: "Wanderer", detail: "10 000 Schritte an einem Tag", ist: Math.max(0, ...(db.gesundheit?.schritte ?? []).map((s) => s.n)), ziel: 10000 },
    { id: "waage", ico: "⚖️", titel: "Konstant", detail: "10-mal gewogen", ist: (db.gesundheit?.gewicht ?? []).length, ziel: 10 },
    { id: "herzwacht", ico: "🩺", titel: "Herz-Wacht", detail: "10 Blutdruck-Messungen", ist: (db.gesundheit?.blutdruck ?? []).length, ziel: 10 },
    { id: "planer", ico: "📅", titel: "Planer", detail: "20 Kalender-Termine", ist: (db.kalender ?? []).length, ziel: 20 },
    { id: "feinschmecker", ico: "🍳", titel: "Feinschmecker", detail: "10 Rezepte gesammelt", ist: (db.rezepte ?? []).length, ziel: 10 },
    { id: "weltenbummler", ico: "✈️", titel: "Weltenbummler", detail: "Erste Reise geplant", ist: (db.redOs?.reisen ?? []).length, ziel: 1 },
    { id: "unternehmer", ico: "💼", titel: "Unternehmer", detail: "5 Kunden im CRM", ist: (db.redOs?.kunden ?? []).length, ziel: 5 },
    { id: "creator", ico: "🎬", titel: "Creator", detail: "10 Content-Ideen", ist: (db.redOs?.contentIdeen ?? []).length, ziel: 10 },
  ];
  return def.map((b) => ({ ...b, erreicht: b.ist >= b.ziel }));
}

/* ---- 📅 Season (aktueller Monat) ---- */
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export function seasonInfo(db: DB, jetzt = new Date()): { name: string; xp: number } {
  const g = leseGamification(db);
  const prefix = iso(jetzt).slice(0, 7); // "YYYY-MM"
  const xp = g.verlauf.filter((e) => e.datum.startsWith(prefix)).reduce((s, e) => s + e.xp, 0);
  return { name: `${MONATE[jetzt.getMonth()]} ${jetzt.getFullYear()}`, xp };
}

/* ---- Entdeckung des Tages (deterministisch per Tag-des-Jahres) ---- */
const ENTDECKUNGEN = [
  "🌌 Öffne RED Universe und flieg einmal durch deine Galaxie.",
  "🧠 Verknüpfe zwei Notizen im Brain mit einem [[Wikilink]].",
  "🔮 Spiel eine Entscheidung im Was-wäre-wenn-Simulator durch.",
  "📈 Lass Invest AI einen Titel deiner Watchlist bewerten.",
  "🏗 Bau dir im Creator Studio ein eigenes Widget.",
  "⚡ Wiederhole ein Elektrotechnik-Thema für dein Ziel Note 6.",
  "🎯 Setz dir ein neues Ziel mit einem ersten Meilenstein.",
  "🗺 Schau im RED Atlas, wann dein nächster Bus fährt.",
  "🔊 Lass dir dein Tages-Briefing in der Singularity vorlesen.",
  "🏅 Häng heute alle Gewohnheiten ab und sichere deinen Streak.",
];
export function entdeckungHeute(jetzt = new Date()): string {
  const tag = Math.floor((jetzt.getTime() - new Date(jetzt.getFullYear(), 0, 0).getTime()) / 86400000);
  return ENTDECKUNGEN[tag % ENTDECKUNGEN.length];
}
