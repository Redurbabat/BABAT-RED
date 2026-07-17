import type { DB, Flashcard, Ziel, Gewohnheit } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { ros, leseRedOs, neueNotiz } from "../../../brain/wissen/services/WissenService";
import type { TabId } from "../../../../app/redOsSpaces";

/* ============================================================
 * 🚀 RED Onboarding 2.0 — Erste Schritte & smarte Leerzustände.
 * Reine Ableitung aus vorhandenen Daten: welche Grund-Schritte fehlen
 * noch? Der Assistent blendet sich aus, sobald genug Daten da sind oder
 * der Nutzer ihn schließt (redOs.onboardingWeg). Additiv, nichts wird gelöscht.
 * ============================================================ */

export interface OnboardingSchritt {
  id: string;
  icon: string;
  titel: string;
  detail: string;
  erledigt: boolean;
  tab: TabId;
}

const STANDARD_NAMEN = new Set(["", "ich", "t", "nutzer", "user"]);

export function schritte(db: DB): OnboardingSchritt[] {
  const r = leseRedOs(db);
  const name = (db.profil?.name || "").trim().toLowerCase();
  return [
    {
      id: "name",
      icon: "🙂",
      titel: "Deinen Namen setzen",
      detail: "Damit RED dich persönlich begrüßt.",
      erledigt: !STANDARD_NAMEN.has(name),
      tab: "einstellungen",
    },
    {
      id: "notiz",
      icon: "🧠",
      titel: "Erste Notiz im Brain",
      detail: "Ein Gedanke, eine Idee — mit [[Links]] wächst dein Netz.",
      erledigt: (r.notizen || []).some((n) => !n.vorlage),
      tab: "wissen",
    },
    {
      id: "karte",
      icon: "🃏",
      titel: "Erste Lernkarte",
      detail: "RED wiederholt sie im richtigen Moment (Recall).",
      erledigt: (db.flashcards || []).length > 0,
      tab: "tutor",
    },
    {
      id: "ziel",
      icon: "🎯",
      titel: "Ein Ziel setzen",
      detail: "Was willst du erreichen? RED behält es im Blick.",
      erledigt: (db.ziele || []).length > 0,
      tab: "ziele",
    },
    {
      id: "gewohnheit",
      icon: "✅",
      titel: "Eine Gewohnheit anlegen",
      detail: "Kleine Haken, große Wirkung — Streak startet.",
      erledigt: (db.gewohnheiten || []).length > 0,
      tab: "gewohnheiten",
    },
  ];
}

export function fortschritt(db: DB): { erledigt: number; gesamt: number; prozent: number } {
  const s = schritte(db);
  const erledigt = s.filter((x) => x.erledigt).length;
  return { erledigt, gesamt: s.length, prozent: Math.round((erledigt / s.length) * 100) };
}

export function istWeggeklickt(db: DB): boolean {
  return !!leseRedOs(db).onboardingWeg;
}

/** Sichtbar, solange nicht alles erledigt UND nicht weggeklickt. */
export function zeigeOnboarding(db: DB): boolean {
  if (istWeggeklickt(db)) return false;
  return fortschritt(db).erledigt < schritte(db).length;
}

export function onboardingSchliessen() {
  return (db: DB) => { ros(db).onboardingWeg = true; };
}

/** Beispiel-Set anlegen: je 1 Notiz, Karte, Ziel, Gewohnheit — nur was fehlt.
 * Duplikatsicher, damit mehrfaches Klicken nichts doppelt. */
export function beispieleAnlegen() {
  return (db: DB) => {
    const r = ros(db);
    // Notiz
    if (!(r.notizen || []).some((n) => n.titel === "Willkommen bei RED")) {
      const { notiz } = neueNotiz(
        "Willkommen bei RED",
        "inbox",
        "# Willkommen bei RED\n\nDas ist deine erste Notiz. Verlinke Gedanken mit [[doppelten Klammern]], markiere Themen mit #ideen und hake Aufgaben ab:\n\n- [ ] RED kennenlernen\n- [ ] Eine eigene Notiz schreiben\n",
      );
      r.notizen = [notiz, ...r.notizen];
    }
    // Karte
    if (!(db.flashcards || []).some((k) => k.front === "Was ist RED?")) {
      if (!(db.faecher || []).some((f) => f.id === "start")) {
        db.faecher = [...(db.faecher || []), { id: "start", name: "Start", color: "#8fa5ae", semesterId: "", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 }];
      }
      const karte: Flashcard = { id: uid(), fachId: "start", front: "Was ist RED?", back: "Mein persönliches digitales Betriebssystem — lokal & sicher." };
      db.flashcards = [...(db.flashcards || []), karte];
    }
    // Ziel
    if (!(db.ziele || []).some((z) => z.txt === "RED einrichten")) {
      const ziel: Ziel = { id: uid(), txt: "RED einrichten", kat: "Persönlich", frist: null, pct: 0, milestones: [], done: false, date: iso(new Date()) };
      db.ziele = [ziel, ...(db.ziele || [])];
    }
    // Gewohnheit
    if (!(db.gewohnheiten || []).some((g) => g.name === "Täglich lernen")) {
      const gew: Gewohnheit = { id: uid(), name: "Täglich lernen", ico: "📚", checks: [] };
      db.gewohnheiten = [gew, ...(db.gewohnheiten || [])];
    }
  };
}
