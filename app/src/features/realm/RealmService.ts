/* 🏙 RED REALM — Projektions-Service.
 * baueRealm(db) leitet die begehbare Welt DETERMINISTISCH aus der einen DB
 * ab (Muster: baueUniversum). Kein zweiter Datenbestand: Gebäude, Inhalte,
 * Quests und Bewohner sind Sichten auf echte Daten. Gespeichert wird nur
 * redOs.realm (Avatar/Skin/besucht) — selbstheilend, additiv. */

import type { DB } from "../../database/schema";
import type { TabId } from "../../app/redOsSpaces";
import { leseRedOs, ros } from "../wissen/services/WissenService";
import { AGENTS } from "../agenten/data/agents";
import { tagesMissionen } from "../missionen/MissionService";
import type { Mission } from "../missionen/MissionService";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

export type RealmInhalt = { titel: string; sub?: string; tab: TabId };

export type RealmGebaeude = {
  id: string;
  name: string;
  ico: string;
  /** Welt-Koordinaten (Fußpunkt Mitte) + Grundfläche + Bauhöhe. */
  x: number; y: number; breite: number; hoehe: number;
  farbe: string;
  tab: TabId;
  beschreibung: string;
  inhalte: RealmInhalt[];
  distriktId: string;
};

export type RealmDistrikt = {
  id: string; name: string; ico: string; farbe: string;
  x: number; y: number; breite: number; tiefe: number;
};

export type RealmBewohner = {
  agentId: string; name: string; emoji: string; farbe: string;
  x: number; y: number; rolle: string;
};

export type RealmWelt = {
  breite: number; hoehe: number;
  distrikte: RealmDistrikt[];
  gebaeude: RealmGebaeude[];
  bewohner: RealmBewohner[];
  quests: Mission[];
  start: { x: number; y: number };
};

export type RealmSkin = "city" | "cyberpunk" | "minimal" | "nacht";
export const REALM_SKINS: { id: RealmSkin; label: string; ico: string }[] = [
  { id: "city", label: "City", ico: "🏙" },
  { id: "cyberpunk", label: "Cyberpunk", ico: "🌆" },
  { id: "minimal", label: "Minimal", ico: "⬜" },
  { id: "nacht", label: "Nacht", ico: "🌃" },
];

/* Welt-Konstanten: 8 Distrikt-Slots im Ring um den zentralen CEO-Platz. */
const WELT_B = 2600, WELT_H = 1800;
const ZENTRUM = { x: WELT_B / 2, y: WELT_H / 2 };
const SLOTS = [
  { x: 0.50, y: 0.16 }, { x: 0.80, y: 0.24 }, { x: 0.88, y: 0.55 },
  { x: 0.76, y: 0.84 }, { x: 0.50, y: 0.90 }, { x: 0.24, y: 0.84 },
  { x: 0.12, y: 0.55 }, { x: 0.20, y: 0.24 },
];

export function baueRealm(db: DB): RealmWelt {
  const r = leseRedOs(db);
  const distrikte: RealmDistrikt[] = [];
  const gebaeude: RealmGebaeude[] = [];
  const bewohner: RealmBewohner[] = [];

  const kappe = <T,>(l: T[], n: number) => l.slice(0, n);
  /** Bauhöhe wächst mit Datenmenge (sichtbar, aber gedeckelt). */
  const bauhoehe = (n: number, basis = 46) => basis + Math.min(120, n * 6);

  type DistriktDef = {
    id: string; name: string; ico: string; farbe: string;
    haeuser: { id: string; name: string; ico: string; tab: TabId; beschreibung: string; inhalte: RealmInhalt[]; anzahl: number }[];
  };
  const defs: DistriktDef[] = [];

  // 🧠 Brain → Bibliothek (Notizen = Bücher) + Archiv
  const notizen = r.notizen.filter((n) => !n.vorlage);
  if (notizen.length) {
    defs.push({
      id: "brain", name: "Brain-Viertel", ico: "🧠", farbe: "#a78bfa",
      haeuser: [{
        id: "bibliothek", name: "Bibliothek", ico: "📚", tab: "knowledge",
        beschreibung: `${notizen.length} Bücher in den Regalen — jede Notiz ist ein Buch.`,
        inhalte: kappe(notizen, 12).map((n) => ({ titel: `📖 ${n.titel}`, sub: n.ordner, tab: "knowledge" as TabId })),
        anzahl: notizen.length,
      }],
    });
  }

  // 📖 Lexis → Universität + Sprachlabor
  const lexis = r.lexis;
  const woerter = lexis ? lexis.sprachen?.[lexis.aktiv]?.woerter ?? [] : [];
  if (woerter.length) {
    const gelernt = woerter.filter((w) => w.srsWdh !== undefined).length;
    defs.push({
      id: "lexis", name: "Universitäts-Viertel", ico: "🎓", farbe: "#f59e0b",
      haeuser: [{
        id: "universitaet", name: "Universität RED Lexis", ico: "🎓", tab: "lexis",
        beschreibung: `${woerter.length} Wörter im Lexikon · ${gelernt} gelernt — der Hörsaal wartet.`,
        inhalte: kappe(woerter.filter((w) => w.favorit).concat(woerter.filter((w) => !w.favorit)), 12)
          .map((w) => ({ titel: `${w.favorit ? "⭐ " : ""}${w.wort}`, sub: w.uebers, tab: "lexis" as TabId })),
        anzahl: woerter.length,
      }],
    });
  }

  // 🏫 Learning → Campus (Fächer) + Kartenarchiv
  if ((db.faecher || []).length) {
    const karten = (db.flashcards || []).length;
    defs.push({
      id: "learning", name: "Campus", ico: "⚡", farbe: "#67e8f9",
      haeuser: [{
        id: "campus", name: "Campus & Werkstatt", ico: "🏫", tab: "schule",
        beschreibung: `${db.faecher.length} Fächer · ${karten} Lernkarten im Archiv.`,
        inhalte: kappe(db.faecher, 12).map((f) => ({ titel: `📓 ${f.name}`, tab: "schule" as TabId })),
        anzahl: db.faecher.length + Math.floor(karten / 20),
      }],
    });
  }

  // 🏦 Finance → Bank
  const buchungen = db.finanzen?.eintraege ?? [];
  if (buchungen.length) {
    const saldo = buchungen.reduce((s, e) => s + (e.typ === "ein" ? e.betrag : -e.betrag), 0);
    defs.push({
      id: "finance", name: "Finanz-Distrikt", ico: "🏦", farbe: "#38bdf8",
      haeuser: [{
        id: "bank", name: "RED Bank", ico: "🏦", tab: "finanzen",
        beschreibung: `${buchungen.length} Buchungen · Saldo ${saldo.toFixed(2)} — der Tresorraum ist unten.`,
        inhalte: kappe([...buchungen].reverse(), 10).map((e) => ({
          titel: `${e.typ === "ein" ? "🟢" : "🔴"} ${e.note || e.kat}`, sub: `${e.betrag.toFixed(2)}`, tab: "finanzen" as TabId,
        })),
        anzahl: buchungen.length,
      }],
    });
  }

  // 💪 Health → Fitnessstudio
  if ((db.gewohnheiten || []).length) {
    defs.push({
      id: "health", name: "Health-Viertel", ico: "🌿", farbe: "#34d399",
      haeuser: [{
        id: "gym", name: "Fitnessstudio", ico: "💪", tab: "gewohnheiten",
        beschreibung: `${db.gewohnheiten.length} Trainingsgeräte — jede Gewohnheit hält dich in Form.`,
        inhalte: kappe(db.gewohnheiten, 12).map((g) => ({ titel: `${g.ico || "✅"} ${g.name}`, tab: "gewohnheiten" as TabId })),
        anzahl: db.gewohnheiten.length,
      }],
    });
  }

  // 🚉 Atlas → Bahnhof
  if ((db.atlas?.orte || []).length) {
    defs.push({
      id: "atlas", name: "Bahnhofs-Viertel", ico: "🗺", farbe: "#4ade80",
      haeuser: [{
        id: "bahnhof", name: "Hauptbahnhof", ico: "🚉", tab: "atlas",
        beschreibung: `${db.atlas!.orte.length} Orte auf der Abfahrtstafel — die Schweiz wartet.`,
        inhalte: kappe(db.atlas!.orte, 12).map((o) => ({ titel: `${o.ico || "📍"} ${o.name}`, tab: "atlas" as TabId })),
        anzahl: db.atlas!.orte.length,
      }],
    });
  }

  // 🏗 Projekte → Baustellen (Ziele, % = Baufortschritt)
  if ((db.ziele || []).length) {
    defs.push({
      id: "projekte", name: "Baustellen-Distrikt", ico: "🏗", farbe: "#5e6ad2",
      haeuser: [{
        id: "baustelle", name: "Großbaustelle", ico: "🏗", tab: "ziele",
        beschreibung: "Jedes Ziel ist ein Bauprojekt — der Fortschritt ist der Baufortschritt.",
        inhalte: kappe(db.ziele, 12).map((z) => ({ titel: `${z.done ? "✅" : "🚧"} ${z.txt}`, sub: `${z.pct}% gebaut`, tab: "ziele" as TabId })),
        anzahl: db.ziele.length,
      }],
    });
  }

  // 🏘 Alltag → Restaurant/Café/Buchladen
  const alltagHaeuser: DistriktDef["haeuser"] = [];
  if ((db.rezepte || []).length) {
    alltagHaeuser.push({
      id: "restaurant", name: "Restaurant", ico: "🍲", tab: "rezepte",
      beschreibung: `${db.rezepte.length} Gerichte auf der Karte.`,
      inhalte: kappe(db.rezepte, 8).map((x) => ({ titel: `🍲 ${x.name}`, tab: "rezepte" as TabId })),
      anzahl: db.rezepte.length,
    });
  }
  if ((db.kontakte || []).length) {
    alltagHaeuser.push({
      id: "cafe", name: "Café der Kontakte", ico: "☕", tab: "kontakte",
      beschreibung: `${db.kontakte.length} Menschen, die hier ein- und ausgehen.`,
      inhalte: kappe(db.kontakte, 8).map((k) => ({ titel: `${k.ico || "👤"} ${k.name}`, tab: "kontakte" as TabId })),
      anzahl: db.kontakte.length,
    });
  }
  if ((db.buecher || []).length) {
    alltagHaeuser.push({
      id: "buchladen", name: "Buchladen", ico: "📕", tab: "buecher",
      beschreibung: `${db.buecher.length} Bücher im Schaufenster.`,
      inhalte: kappe(db.buecher, 8).map((b) => ({ titel: `📕 ${b.titel}`, sub: b.status, tab: "buecher" as TabId })),
      anzahl: db.buecher.length,
    });
  }
  if (alltagHaeuser.length) {
    defs.push({ id: "alltag", name: "Wohnviertel", ico: "🏘", farbe: "#fbbf24", haeuser: alltagHaeuser });
  }

  // 🔭 Planetarium (immer da: Sprung in Wissenswelt & Gargantua)
  defs.push({
    id: "universum", name: "Sternwarte", ico: "🔭", farbe: "#8b5cf6",
    haeuser: [{
      id: "planetarium", name: "Planetarium", ico: "🔭", tab: "wissensgraph",
      beschreibung: "Hier öffnet sich dein Wissens-Universum — 10 Welten und das schwarze Loch.",
      inhalte: [
        { titel: "🌌 Wissenswelt betreten", tab: "wissensgraph" },
        { titel: "🕳 Gargantua (Kino)", tab: "gargantua" },
      ],
      anzahl: 8,
    }],
  });

  // Distrikte auf die Ring-Slots legen + Gebäude platzieren
  defs.slice(0, SLOTS.length).forEach((def, i) => {
    const slot = SLOTS[i];
    const dx = slot.x * WELT_B, dy = slot.y * WELT_H;
    const breite = 200 + def.haeuser.length * 170;
    const d: RealmDistrikt = { id: def.id, name: def.name, ico: def.ico, farbe: def.farbe, x: dx, y: dy, breite, tiefe: 280 };
    distrikte.push(d);
    def.haeuser.forEach((hs, j) => {
      const gx = dx - breite / 2 + 130 + j * 180 + hash(hs.id) * 20;
      const gy = dy + (hash(hs.id + "y") - 0.5) * 50;
      gebaeude.push({
        id: `${def.id}:${hs.id}`, name: hs.name, ico: hs.ico,
        x: gx, y: gy, breite: 96 + Math.min(40, hs.anzahl * 2), hoehe: bauhoehe(hs.anzahl),
        farbe: def.farbe, tab: hs.tab, beschreibung: hs.beschreibung,
        inhalte: hs.inhalte, distriktId: def.id,
      });
    });
  });

  // 🏙 CEO-Turm — immer, im Zentrum, höchstes Gebäude der Welt
  distrikte.push({ id: "ceo", name: "RED Plaza", ico: "👑", farbe: "#e8b339", x: ZENTRUM.x, y: ZENTRUM.y, breite: 420, tiefe: 320 });
  gebaeude.push({
    id: "ceo:turm", name: "CEO-Turm", ico: "👑",
    x: ZENTRUM.x, y: ZENTRUM.y - 40, breite: 130, hoehe: 220,
    farbe: "#e8b339", tab: "council",
    beschreibung: "Die Kommandozentrale. Der CEO kennt alle Bereiche und sagt dir, was heute zählt.",
    inhalte: [], distriktId: "ceo",
  });

  // 👥 Bewohner: Agenten mit Bereich → vor dem passenden Distrikt
  const distriktFuerTab: Record<string, string> = {
    knowledge: "brain", lexis: "lexis", learning: "learning", schule: "learning",
    finance: "finance", finanzen: "finance", gewohnheiten: "health", atlas: "atlas",
    projects: "projekte", ziele: "projekte", alltag: "alltag", council: "ceo", dashboard: "ceo",
  };
  for (const a of AGENTS) {
    const dId = distriktFuerTab[a.bereich ?? ""];
    const d = distrikte.find((x) => x.id === dId);
    if (!d) continue;
    bewohner.push({
      agentId: a.id, name: a.name, emoji: a.emoji, farbe: a.farbe, rolle: a.rolle,
      x: d.x + (hash(a.id) - 0.5) * d.breite * 0.6,
      y: d.y + d.tiefe / 2 + 30 + hash(a.id + "y") * 30,
    });
  }

  return {
    breite: WELT_B, hoehe: WELT_H,
    distrikte, gebaeude, bewohner,
    quests: tagesMissionen(db),
    start: { x: ZENTRUM.x, y: ZENTRUM.y + 220 },
  };
}

/* ---------- Persistenter Realm-Zustand (nur Avatar/Skin/besucht) ---------- */

export type RealmZustand = NonNullable<NonNullable<DB["redOs"]>["realm"]>;

export function leseRealmZustand(db: DB): RealmZustand {
  const r = leseRedOs(db).realm;
  return {
    avatarX: r?.avatarX ?? 0,
    avatarY: r?.avatarY ?? 0,
    skin: r?.skin ?? "city",
    besucht: Array.isArray(r?.besucht) ? r.besucht : [],
  };
}

function realmRef(db: DB): RealmZustand {
  const r = ros(db);
  if (!r.realm) r.realm = { avatarX: 0, avatarY: 0, skin: "city", besucht: [] };
  if (!Array.isArray(r.realm.besucht)) r.realm.besucht = [];
  return r.realm;
}

export function setzeAvatar(x: number, y: number) {
  return (db: DB) => {
    const z = realmRef(db);
    z.avatarX = Math.round(x);
    z.avatarY = Math.round(y);
  };
}

export function setzeSkin(skin: RealmZustand["skin"]) {
  return (db: DB) => { realmRef(db).skin = skin; };
}

export function markiereBesucht(gebaeudeId: string) {
  return (db: DB) => {
    const z = realmRef(db);
    if (!z.besucht.includes(gebaeudeId)) z.besucht = [...z.besucht, gebaeudeId].slice(-100);
  };
}
