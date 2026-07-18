import type { Buch, DB, Gewohnheit, InventarItem, Kontakt, Kunde, Reise, Ziel } from "../../../../database/schema";
import type { ContentIdee } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { DB_AMBER, DB_GOLD, DB_GRUEN, DB_ROT, DB_STAHL, type DbSammlung, type DbSpalte } from "./dbTypes";
// Bestehende Services wiederverwenden (REGEL 6 — keine Duplikate):
import { INVENTAR_KATEGORIEN, fuegeItemHinzu, garantieStatus, leseInventar, loescheItem } from "../../inventar/services/InventarService";
import { addKontakt, deleteKontakt } from "../../kontakte/services/KontakteService";
import { addBuch, deleteBuch } from "../../buecher/services/BuecherService";
import { fuegeKundeHinzu, leseKunden, loescheKunde } from "../../business/services/BusinessService";
import { addZiel, deleteZiel } from "../../ziele/services/ZieleService";
import { CONTENT_STATUS, PLATTFORMEN, fuegeIdeeHinzu, leseIdeen, loescheIdee } from "../../creator/services/CreatorService";
import { leseReisen, loescheReise, neueReise, reiseStatus } from "../../../home/reisen/services/ReisenService";
import { addGewohnheit, bestStreak, calcStreak, deleteGewohnheit, istAktivAm, rate30 } from "../../gewohnheiten/services/GewohnheitenService";

/* ============================================================
 * 🗃 collections — die Alltag-Datentypen als Notion-Datenbanken.
 * Jede Sammlung bindet die ECHTEN DB-Arrays über die bestehenden Services
 * an (kein neuer Speicher, keine Duplikate). Lesen/Anlegen/Löschen nutzen
 * die vorhandenen Mutatoren; nur der generische Feld-Patch (Schnell-Edit +
 * Board + Toggle) wird hier einheitlich gebildet.
 * ============================================================ */

/** Generischer In-Place-Feld-Patch über eine (heilende) Array-Quelle. */
function patchIn(hole: (db: DB) => { id: string }[]) {
  return (id: string, p: Record<string, unknown>) => (db: DB) => {
    const it = hole(db).find((x) => x.id === id);
    if (it) Object.assign(it, p);
  };
}
// redOs-Arrays heilend in-place holen (Muster xInPlace).
const invArr = (db: DB) => { const r = ros(db); if (!Array.isArray(r.inventar)) r.inventar = []; return r.inventar; };
const kundenArr = (db: DB) => { const r = ros(db); if (!Array.isArray(r.kunden)) r.kunden = []; return r.kunden; };
const ideenArr = (db: DB) => { const r = ros(db); if (!Array.isArray(r.contentIdeen)) r.contentIdeen = []; return r.contentIdeen; };
const reisenArr = (db: DB) => { const r = ros(db); if (!Array.isArray(r.reisen)) r.reisen = []; return r.reisen; };

/** Abgeleiteter Ziel-Status (offen/arbeit/erledigt) — Muster ZieleTabelle. */
function zielStatus(z: Ziel): string {
  const pct = Math.min(100, z.pct || 0);
  if (z.done || pct >= 100) return "erledigt";
  if (pct > 0) return "arbeit";
  return "offen";
}

const inventar: DbSammlung<InventarItem> = {
  id: "inventar", label: "Inventar", icon: "📦", idKey: "id", titelKey: "name",
  modulTab: "inventar", statusKey: "kategorie", datumKey: "garantieBis",
  hinweis: "Haushaltsinventar mit Garantie-Wächter.",
  rows: leseInventar,
  spalten: [
    { key: "name", label: "Name", typ: "text", editKey: "name" },
    { key: "kategorie", label: "Kategorie", typ: "select", editKey: "kategorie", optionen: INVENTAR_KATEGORIEN.map((k) => ({ wert: k, label: k })) },
    { key: "ort", label: "Ort", typ: "text", editKey: "ort" },
    { key: "wert", label: "Wert", typ: "geld", align: "right", editKey: "wert", suffix: "CHF" },
    { key: "garantie", label: "Garantie", typ: "status", wert: (r) => garantieStatus(r), optionen: [
      { wert: "aktiv", label: "aktiv", farbe: DB_GRUEN }, { wert: "laeuft-ab", label: "läuft ab", farbe: DB_AMBER },
      { wert: "abgelaufen", label: "abgelaufen", farbe: DB_ROT }, { wert: "ohne", label: "—", farbe: DB_STAHL },
    ] },
    { key: "garantieBis", label: "Garantie bis", typ: "datum", editKey: "garantieBis" },
    { key: "gekauft", label: "Gekauft", typ: "datum", editKey: "gekauft", tabelle: false },
    { key: "seriennummer", label: "Seriennummer", typ: "text", editKey: "seriennummer", tabelle: false },
    { key: "notiz", label: "Notiz", typ: "text", editKey: "notiz", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => fuegeItemHinzu({ name: t, kategorie: INVENTAR_KATEGORIEN[0], ort: "", wert: 0, gekauft: "", garantieBis: "", seriennummer: "", notiz: "", fotoUrl: "" }),
  patch: patchIn(invArr),
  loeschen: loescheItem,
};

const kontakte: DbSammlung<Kontakt> = {
  id: "kontakte", label: "Kontakte", icon: "👥", idKey: "id", titelKey: "name",
  modulTab: "kontakte", statusKey: "gruppe", datumKey: "geb",
  hinweis: "Personen mit Gruppen, Geburtstagen und Kontakthistorie.",
  rows: (db) => db.kontakte,
  spalten: [
    { key: "name", label: "Name", typ: "text", editKey: "name" },
    { key: "gruppe", label: "Gruppe", typ: "select", editKey: "gruppe", optionen: ["Familie", "Freunde", "Arbeit", "Sonstige"].map((g) => ({ wert: g, label: g })) },
    { key: "tel", label: "Telefon", typ: "text", editKey: "tel" },
    { key: "email", label: "E-Mail", typ: "text", editKey: "email" },
    { key: "geb", label: "Geburtstag", typ: "datum", editKey: "geb" },
    { key: "zuletztGemeldet", label: "Zuletzt gemeldet", typ: "datum", editKey: "zuletztGemeldet", tabelle: false },
    { key: "notiz", label: "Notiz", typ: "text", editKey: "notiz", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => addKontakt({ name: t, ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "" }),
  patch: patchIn((db) => db.kontakte),
  loeschen: deleteKontakt,
};

const buecher: DbSammlung<Buch> = {
  id: "buecher", label: "Bücher", icon: "📚", idKey: "id", titelKey: "titel",
  modulTab: "buecher", statusKey: "status", datumKey: "date",
  hinweis: "Leseliste mit Status und Bewertung.",
  rows: (db) => db.buecher,
  spalten: [
    { key: "titel", label: "Titel", typ: "text", editKey: "titel" },
    { key: "autor", label: "Autor", typ: "text", editKey: "autor" },
    { key: "status", label: "Status", typ: "status", editKey: "status", optionen: [
      { wert: "liste", label: "Leseliste", farbe: DB_STAHL }, { wert: "lesen", label: "Am Lesen", farbe: DB_GOLD }, { wert: "gelesen", label: "Gelesen", farbe: DB_GRUEN },
    ] },
    { key: "bew", label: "Bewertung", typ: "rating", editKey: "bew" },
    { key: "seiten", label: "Seiten", typ: "zahl", align: "right", editKey: "seiten" },
    { key: "date", label: "Erfasst", typ: "datum", tabelle: false },
    { key: "notiz", label: "Notiz", typ: "text", editKey: "notiz", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => addBuch({ titel: t, autor: "", status: "liste", seiten: 0, bew: 0, notiz: "" }),
  patch: patchIn((db) => db.buecher),
  loeschen: deleteBuch,
};

const business: DbSammlung<Kunde> = {
  id: "business", label: "Business", icon: "💼", idKey: "id", titelKey: "name",
  modulTab: "business", statusKey: "status",
  hinweis: "Leads & Kunden mit Pipeline. Angebote im Modul bearbeiten.",
  rows: leseKunden,
  spalten: [
    { key: "name", label: "Name", typ: "text", editKey: "name" },
    { key: "firma", label: "Firma", typ: "text", editKey: "firma" },
    { key: "status", label: "Status", typ: "status", editKey: "status", optionen: [
      { wert: "lead", label: "Lead", farbe: DB_GOLD }, { wert: "aktiv", label: "Aktiv", farbe: DB_GRUEN }, { wert: "inaktiv", label: "Inaktiv", farbe: DB_STAHL },
    ] },
    { key: "angebote", label: "Angebote", typ: "zahl", align: "right", wert: (k) => k.angebote.length },
    { key: "pipeline", label: "Pipeline", typ: "geld", align: "right", wert: (k) => k.angebote.filter((a) => a.status === "offen").reduce((s, a) => s + (a.betrag || 0), 0) },
    { key: "email", label: "E-Mail", typ: "text", editKey: "email", tabelle: false },
    { key: "tel", label: "Telefon", typ: "text", editKey: "tel", tabelle: false },
    { key: "notiz", label: "Notiz", typ: "text", editKey: "notiz", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => fuegeKundeHinzu({ name: t, firma: "", email: "", tel: "", status: "lead", notiz: "" }),
  patch: patchIn(kundenArr),
  loeschen: loescheKunde,
};

const ziele: DbSammlung<Ziel> = {
  id: "ziele", label: "Ziele", icon: "🎯", idKey: "id", titelKey: "txt",
  modulTab: "ziele", statusKey: "status", datumKey: "frist",
  hinweis: "Jahresziele mit Fortschritt und Frist.",
  rows: (db) => db.ziele.filter((z) => !z.archiviert),
  spalten: [
    { key: "txt", label: "Ziel", typ: "text", editKey: "txt" },
    { key: "kat", label: "Kategorie", typ: "select", editKey: "kat" },
    { key: "pct", label: "Fortschritt", typ: "fortschritt", editKey: "pct" },
    { key: "frist", label: "Zieldatum", typ: "datum", editKey: "frist" },
    { key: "status", label: "Status", typ: "status", wert: zielStatus, optionen: [
      { wert: "offen", label: "Offen", farbe: DB_STAHL }, { wert: "arbeit", label: "In Arbeit", farbe: DB_GOLD }, { wert: "erledigt", label: "Erledigt", farbe: DB_GRUEN },
    ] },
    { key: "warum", label: "Warum", typ: "text", editKey: "warum", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => addZiel({ txt: t, kat: "", frist: "", pct: 0, milestonesText: "", warum: "" }),
  patch: patchIn((db) => db.ziele),
  loeschen: deleteZiel,
};

const content: DbSammlung<ContentIdee> = {
  id: "content", label: "Content", icon: "🎥", idKey: "id", titelKey: "titel",
  modulTab: "contentplan", statusKey: "status", datumKey: "datum",
  hinweis: "Content-Pipeline von der Idee zur Veröffentlichung.",
  rows: leseIdeen,
  spalten: [
    { key: "titel", label: "Titel", typ: "text", editKey: "titel" },
    { key: "plattform", label: "Plattform", typ: "select", editKey: "plattform", optionen: PLATTFORMEN.map((p) => ({ wert: p, label: p })) },
    { key: "status", label: "Status", typ: "status", editKey: "status", optionen: [
      { wert: "idee", label: "Idee", farbe: DB_STAHL }, { wert: "geplant", label: "Geplant", farbe: DB_GOLD },
      { wert: "produziert", label: "Produziert", farbe: DB_AMBER }, { wert: "veroeffentlicht", label: "Veröffentlicht", farbe: DB_GRUEN },
    ].filter((o) => (CONTENT_STATUS as readonly string[]).includes(o.wert)) },
    { key: "datum", label: "Datum", typ: "datum", editKey: "datum" },
    { key: "notiz", label: "Notiz", typ: "text", editKey: "notiz", editTyp: "textarea", tabelle: false },
  ],
  neu: (t) => fuegeIdeeHinzu(t, PLATTFORMEN[0]),
  patch: patchIn(ideenArr),
  loeschen: loescheIdee,
};

const reisen: DbSammlung<Reise> = {
  id: "reisen", label: "Reisen", icon: "✈️", idKey: "id", titelKey: "titel",
  modulTab: "reisen", statusKey: "phase", datumKey: "von",
  hinweis: "Reisen mit Countdown, Budget und Packquote.",
  rows: leseReisen,
  spalten: [
    { key: "titel", label: "Titel", typ: "text", editKey: "titel" },
    { key: "ziel", label: "Ziel", typ: "text", editKey: "ziel" },
    { key: "von", label: "Von", typ: "datum", editKey: "von" },
    { key: "bis", label: "Bis", typ: "datum", editKey: "bis" },
    { key: "budget", label: "Budget", typ: "geld", align: "right", editKey: "budget", suffix: "CHF" },
    { key: "phase", label: "Phase", typ: "status", wert: (r) => { const s = reiseStatus(r); return s.vorbei ? "vorbei" : s.laeuft ? "laeuft" : "geplant"; }, optionen: [
      { wert: "geplant", label: "Geplant", farbe: DB_GOLD }, { wert: "laeuft", label: "Läuft", farbe: DB_GRUEN }, { wert: "vorbei", label: "Vorbei", farbe: DB_STAHL },
    ] },
    { key: "tageBis", label: "Tage bis", typ: "zahl", align: "right", wert: (r) => reiseStatus(r).tageBis ?? "" },
    { key: "pack", label: "Packliste", typ: "text", wert: (r) => reiseStatus(r).packQuote, tabelle: false },
  ],
  neu: (t) => neueReise(t, "", "", "", 0),
  patch: patchIn(reisenArr),
  loeschen: loescheReise,
};

const gewohnheiten: DbSammlung<Gewohnheit> = {
  id: "gewohnheiten", label: "Gewohnheiten", icon: "✅", idKey: "id", titelKey: "name",
  modulTab: "gewohnheiten",
  hinweis: "Alle Gewohnheiten mit Streak, Bestwert und 30-Tage-Quote im Überblick.",
  rows: (db) => db.gewohnheiten ?? [],
  spalten: [
    { key: "ico", label: "Icon", typ: "text", editKey: "ico" },
    { key: "name", label: "Gewohnheit", typ: "text", editKey: "name" },
    { key: "streak", label: "Streak", typ: "zahl", align: "right", wert: (g) => calcStreak(g), suffix: "Tage" },
    { key: "best", label: "Bestwert", typ: "zahl", align: "right", wert: (g) => bestStreak(g) },
    { key: "rate30", label: "30-Tage-Quote", typ: "fortschritt", wert: (g) => rate30(g) },
    { key: "heute", label: "Heute aktiv", typ: "checkbox", wert: (g) => istAktivAm(g) },
    { key: "erledigt", label: "Erledigt (Tage)", typ: "zahl", align: "right", wert: (g) => (g.checks ?? []).length, tabelle: false },
  ],
  neu: (t) => addGewohnheit(t, "✅"),
  patch: patchIn((db) => db.gewohnheiten ?? []),
  loeschen: deleteGewohnheit,
};

/** Registry aller Alltag-Sammlungen (Reihenfolge = Anzeige im Hub). */
export const COLLECTIONS: DbSammlung<Record<string, unknown>>[] = [
  inventar, ziele, content, business, kontakte, buecher, reisen, gewohnheiten,
].map((c) => c as unknown as DbSammlung<Record<string, unknown>>);

/** Eine Sammlung nach id (für Modul-Renovierungen, die genau eine Sammlung einbetten). */
export function findeSammlung(id: string): DbSammlung<Record<string, unknown>> | undefined {
  return COLLECTIONS.find((c) => c.id === id);
}

export type { DbSpalte };
