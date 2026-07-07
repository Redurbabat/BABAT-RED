import type { DB } from "../../../../database/schema";
import type { TabId } from "../../../../app/redOsSpaces";
import type { SzeneModell, SzeneTeil } from "../../explorer3d/typen";
import { leseRedOs } from "../../../../features/wissen/services/WissenService";

/* ============================================================
 * 🏙 RED City — dein Wissen als Stadt. Jedes Gebäude steht für einen echten
 * Datenbereich; Antippen öffnet ihn (sprung). Gebäudehöhe ~ Datenmenge.
 * Reine Projektion der DB (Muster baueRealm) — kein zweiter Datenbestand.
 * ============================================================ */

const B = (id: string, label: string, x: number, z: number, hoehe: number, farbe: string, text: string, fakten: { label: string; wert: string }[], sprung: TabId): SzeneTeil =>
  ({ id, label, pos: { x, y: 0.6 - hoehe * 0.5, z }, farbe, schichtId: "stadt", groesse: 0.8 + hoehe, inhalt: { text, fakten, sprung } });

export function baueStadt(db: DB): SzeneModell {
  const r = leseRedOs(db);
  const notizen = r.notizen?.length ?? 0;
  const karten = db.flashcards?.length ?? 0;
  const buchungen = db.finanzen?.eintraege?.length ?? 0;
  const buecher = db.buecher?.length ?? 0;
  const ziele = db.ziele?.length ?? 0;
  const gewicht = db.gesundheit?.gewicht?.length ?? 0;
  const dok = db.dokumente?.length ?? 0;
  const kontakte = db.kontakte?.length ?? 0;
  const h = (n: number) => Math.min(1, 0.25 + n / 40); // Datenmenge → Höhe

  return {
    titel: "RED City",
    akzent: "#a78bfa",
    schichten: [{ id: "stadt", label: "Stadt", farbe: "#a78bfa" }],
    teile: [
      B("bibliothek", "📚 Bibliothek", -0.7, 0.2, h(notizen), "#a78bfa",
        "Dein zweites Gehirn — hier lagern alle Notizen und Wikilinks.",
        [{ label: "Notizen", wert: String(notizen) }], "knowledge"),
      B("universitaet", "🎓 Universität", -0.35, -0.3, h(karten), "#f472b6",
        "Der Lern-Campus — Karteikarten, Kurse und Prüfungen.",
        [{ label: "Karten", wert: String(karten) }], "learning"),
      B("bank", "🏦 Bank", 0.05, 0.35, h(buchungen), "#22c55e",
        "Das Finanzviertel — Konten, Budgets und Buchungen.",
        [{ label: "Buchungen", wert: String(buchungen) }], "finance"),
      B("krankenhaus", "🏥 Klinik", 0.4, -0.15, h(gewicht), "#ef4444",
        "Das Gesundheitszentrum — Werte, Gewicht und Wohlbefinden.",
        [{ label: "Messungen", wert: String(gewicht) }], "health"),
      B("archiv", "🗄 Archiv", 0.7, 0.25, h(dok), "#38bdf8",
        "Das Dokumenten-Archiv — Dateien und Belege.",
        [{ label: "Dokumente", wert: String(dok) }], "documents"),
      B("buchladen", "📖 Buchladen", -0.5, 0.55, h(buecher), "#f59e0b",
        "Die Leseecke — deine Bücher und Fortschritte.",
        [{ label: "Bücher", wert: String(buecher) }], "buecher"),
      B("rathaus", "🎯 Rathaus", 0.2, 0.6, h(ziele), "#facc15",
        "Das Zielhaus — Vorhaben, Meilensteine und Pläne.",
        [{ label: "Ziele", wert: String(ziele) }], "ziele"),
      B("cafe", "☕ Treffpunkt", -0.1, -0.45, h(kontakte), "#fb7185",
        "Der Treffpunkt — deine Kontakte und Beziehungen.",
        [{ label: "Kontakte", wert: String(kontakte) }], "kontakte"),
    ],
    hinweis: "RED City ist eine Ansicht deiner echten Daten — antippe ein Gebäude und öffne den Bereich.",
  };
}
