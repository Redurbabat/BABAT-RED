import type { DB, Flashcard } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { ros, leseRedOs, offeneAufgaben } from "../../../brain/wissen/services/WissenService";
import { notizPaare } from "../../../learning/lernen/services/LernenService";
import { fsrsFaellige } from "../../../learning/recall/services/FsrsService";
import { berechneGami } from "../../../learning/lernen/services/GamificationService";
import { AUTO_REGELN, findeRegel, type AutoRegel } from "../data/regeln";
import { verbucheAktion } from "../../trust/services/TrustService";

/* ============================================================
 * ⚙️ RED Automations — deterministische „wenn X → dann Y"-Engine.
 * Nutzer schaltet Regeln ein/aus (redOs.automationen). laufeAlle() prüft
 * alle aktiven Regeln, führt fällige aus (max 1×/Tag), protokolliert alles
 * ins bestehende automatikLog. Lokal, ohne KI, nichts wird gelöscht.
 * ============================================================ */

const AUTO_FACH_ID = "auto";

interface AutoState {
  regeln: Record<string, { aktiv: boolean; letzteAusfuehrung?: string }>;
}

/** Selbstheilend im Mutator: fehlende Regeln aus dem Katalog mit Standardwert. */
export function autoState(db: DB): AutoState {
  const r = ros(db);
  if (!r.automationen) r.automationen = { regeln: {} };
  if (!r.automationen.regeln) r.automationen.regeln = {};
  for (const reg of AUTO_REGELN) {
    if (!r.automationen.regeln[reg.id]) r.automationen.regeln[reg.id] = { aktiv: reg.standardAn };
  }
  return r.automationen;
}

export function leseAutoState(db: DB): AutoState {
  const gespeichert = leseRedOs(db).automationen?.regeln || {};
  const regeln: AutoState["regeln"] = {};
  for (const reg of AUTO_REGELN) {
    regeln[reg.id] = gespeichert[reg.id] || { aktiv: reg.standardAn };
  }
  return { regeln };
}

export function istAktiv(db: DB, id: string): boolean {
  return !!leseAutoState(db).regeln[id]?.aktiv;
}

export function toggleRegel(id: string) {
  return (db: DB) => {
    const s = autoState(db);
    const cur = s.regeln[id] || { aktiv: false };
    s.regeln[id] = { ...cur, aktiv: !cur.aktiv };
  };
}

function log(db: DB, text: string) {
  const r = ros(db);
  r.automatikLog = [{ id: uid(), zeit: new Date().toISOString(), typ: "hinweis" as const, text }, ...r.automatikLog].slice(0, 60);
}

/** Prüft, ob der Auslöser einer Regel JETZT feuert — reine Ableitung. */
export function pruefeAusloeser(db: DB, regel: AutoRegel, heute = iso(new Date())): { feuert: boolean; info: string } {
  switch (regel.ausloeser) {
    case "faellige-karten": {
      const n = fsrsFaellige(db.flashcards || [], heute).length;
      return { feuert: n > 0, info: `${n} Karte(n) fällig` };
    }
    case "offene-aufgaben": {
      const n = offeneAufgaben(leseRedOs(db).notizen || []).length;
      return { feuert: n > 0, info: `${n} offene Aufgabe(n)` };
    }
    case "begriffe-notiz": {
      const notizen = (leseRedOs(db).notizen || []).map((x) => ({ titel: x.titel, inhalt: x.inhalt, vorlage: x.vorlage, ordner: x.ordner }));
      const n = notizPaare(notizen).length;
      return { feuert: n > 0, info: `${n} Begriff-Paar(e) in Notizen` };
    }
    case "streak-schutz": {
      const gami = berechneGami(db);
      const habitHeute = (db.gewohnheiten || []).some((g) => (g.checks || []).includes(heute));
      // Konservativ: feuert nur, wenn es überhaupt einen Streak zu schützen gibt
      // und heute noch keine Gewohnheit abgehakt ist.
      const feuert = gami.streak > 0 && !habitHeute;
      return { feuert, info: `Streak ${gami.streak}, heute noch keine Gewohnheit abgehakt` };
    }
    case "taeglich":
      return { feuert: true, info: "neuer Tag" };
    default:
      return { feuert: false, info: "" };
  }
}

function fuehreAktionAus(db: DB, regel: AutoRegel, info: string) {
  switch (regel.aktion) {
    case "hinweis": {
      const texte: Record<string, string> = {
        "recall-ping": `🧠 Recall: ${info} — kurz wiederholen lohnt sich.`,
        "streak-schutz": `🔥 Streak-Schutz: ${info}. Ein kleiner Haken hält die Serie.`,
        "tagesstart": `🌅 Neuer Tag — Fokus setzen und loslegen.`,
      };
      log(db, texte[regel.id] || `${regel.icon} ${regel.name}: ${info}`);
      break;
    }
    case "karten-erzeugen": {
      const notizen = (leseRedOs(db).notizen || []).map((x) => ({ titel: x.titel, inhalt: x.inhalt, vorlage: x.vorlage, ordner: x.ordner }));
      const paare = notizPaare(notizen);
      if (!paare.length) break;
      if (!db.flashcards) db.flashcards = [];
      // Kollisions-Schutz: belegt ein FREMDES Nutzer-Fach zufällig die id "auto"
      // (z. B. aus einem Import), NICHT hineinschreiben, sondern eine eigene id nutzen.
      const belegt = (db.faecher || []).find((f) => f.id === AUTO_FACH_ID);
      const fachId = belegt && belegt.name !== "Auto (aus Notizen)" ? AUTO_FACH_ID + "-notizen" : AUTO_FACH_ID;
      if (!(db.faecher || []).some((f) => f.id === fachId)) {
        db.faecher = [...(db.faecher || []), { id: fachId, name: "Auto (aus Notizen)", color: "#22c55e", semesterId: "", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 }];
      }
      let neu = 0;
      const zusatz: Flashcard[] = [];
      for (const p of paare) {
        const exists = db.flashcards.some((k) => k.front === p.frage && k.back === p.antwort);
        if (!exists) { zusatz.push({ id: uid(), fachId, front: p.frage, back: p.antwort }); neu++; }
      }
      if (neu) { db.flashcards = [...db.flashcards, ...zusatz]; log(db, `🃏 ${neu} neue Karte(n) aus Notizen erzeugt (Fach „Auto“).`); }
      break;
    }
    case "aufgaben-sammeln": {
      const aufg = offeneAufgaben(leseRedOs(db).notizen || []);
      if (!aufg.length) break;
      if (!db.todos) db.todos = [];
      let neu = 0;
      for (const a of aufg) {
        const text = `${a.text} (aus 🧠 ${a.notizTitel})`;
        if (!db.todos.some((t) => t.text === text)) { db.todos = [{ id: uid(), text, done: false, prio: "mittel" }, ...db.todos]; neu++; }
      }
      if (neu) log(db, `✅ ${neu} Aufgabe(n) aus Notizen als To-Do übernommen.`);
      break;
    }
  }
}

/** Eine Regel manuell ausführen (ignoriert die Tages-Sperre). */
export function fuehreRegelAus(id: string) {
  return (db: DB) => {
    const regel = findeRegel(id);
    if (!regel) return;
    const { feuert, info } = pruefeAusloeser(db, regel);
    if (!feuert) { log(db, `${regel.icon} ${regel.name}: Auslöser trifft gerade nicht zu (${info}).`); return; }
    fuehreAktionAus(db, regel, info);
    verbucheAktion(db, `auto:${regel.id}`, `${regel.icon} ${regel.name}`, true, ["manuell ausgeführt"]);
    autoState(db).regeln[id] = { aktiv: true, letzteAusfuehrung: iso(new Date()) };
  };
}

/** Alle aktiven Regeln prüfen und fällige ausführen (max 1×/Tag je Regel).
 * Gedacht für App-Start. Gibt nichts zurück (Mutator). */
export function laufeAutomationen() {
  return (db: DB) => {
    const heute = iso(new Date());
    const s = autoState(db);
    for (const regel of AUTO_REGELN) {
      const eintrag = s.regeln[regel.id];
      if (!eintrag?.aktiv) continue;
      if (eintrag.letzteAusfuehrung === heute) continue;
      const { feuert, info } = pruefeAusloeser(db, regel, heute);
      if (!feuert) continue;
      fuehreAktionAus(db, regel, info);
      verbucheAktion(db, `auto:${regel.id}`, `${regel.icon} ${regel.name}`, true, ["Automation ausgeführt"]);
      s.regeln[regel.id] = { aktiv: true, letzteAusfuehrung: heute };
    }
  };
}
