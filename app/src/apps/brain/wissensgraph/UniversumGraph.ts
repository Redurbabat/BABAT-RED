import type { DB } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { graphDaten, leseRedOs, parseTags, parseWikilinks } from "../wissen/services/WissenService";
import { findeLand, flaggeEmoji } from "../../home/atlas/services/WeltService";

/* ============================================================
 * 🌌 Universum-Graph — ALLE Daten des RED-OS als ein verbundenes
 * 3D-Netz (wie graphify/Obsidian-Graph, aber über alle Spaces):
 *   Zentrum „RED OS" → Space-Hubs → Einträge; dazu echte Querkanten:
 *   [[Wikilinks]] zwischen Notizen, #tags als eigene Knoten, und
 *   Tag↔Eintrag-Treffer quer durch die Spaces (z. B. #fitness
 *   verbindet Notizen mit dem Ziel „Fitness aufbauen").
 * Ehrlichkeit: pro Bereich werden höchstens MAX_* Einträge gezeigt
 * (die zuletzt geänderten/wichtigsten) — die Kopfzeile sagt das an.
 * ============================================================ */

export type UniTyp =
  | "zentrum" | "hub" | "notiz" | "ghost" | "tag"
  | "ziel" | "buch" | "fach" | "karten" | "gewohnheit"
  | "kontakt" | "rezept" | "ort" | "wort" | "dokument" | "pruefung" | "lernknoten" | "land";

export type UniKnoten = {
  id: string;
  titel: string;
  typ: UniTyp;
  farbe: string;
  /** Wohin ein Klick springt. */
  tab: TabId;
  /** Anzahl Verbindungen (wird beim Bauen gezählt). */
  grad: number;
  /** Hub, zu dem der Knoten gehört (fürs Cluster-Layout). */
  hub: string;
  /** ISO-Zeitstempel (nur Notizen — für die Zeitachse). */
  zeit?: string;
  /** ⭐ Favoriten-Notiz → goldener Ring in der Wissenswelt. */
  favorit?: boolean;
};

export type UniKante = { von: string; zu: string; art: "struktur" | "link" | "tag" };

export const UNI_FARBEN: Record<UniTyp, string> = {
  zentrum: "#f8fafc",
  hub: "#94a3b8",
  notiz: "#a78bfa",
  ghost: "#5b6472",
  tag: "#f0abfc",
  ziel: "#38bdf8",
  buch: "#fbbf24",
  fach: "#67e8f9",
  karten: "#22d3ee",
  gewohnheit: "#34d399",
  kontakt: "#fb923c",
  rezept: "#f472b6",
  ort: "#4ade80",
  wort: "#f59e0b",
  dokument: "#e2e8f0",
  pruefung: "#fb7185",
  lernknoten: "#9b8cff",
  land: "#3fb950",
};

export const UNI_TYP_LABEL: Partial<Record<UniTyp, string>> = {
  notiz: "Notizen", tag: "Tags", ziel: "Ziele", buch: "Bücher",
  fach: "Fächer", karten: "Karteikarten", gewohnheit: "Gewohnheiten",
  kontakt: "Kontakte", rezept: "Rezepte", ort: "Orte", wort: "Wörter",
  dokument: "Dokumente", pruefung: "Prüfungen", lernknoten: "Lern-Graph", land: "Länder",
};

const MAX_NOTIZEN = 80;
const MAX_TAGS = 30;
const MAX_JE_BEREICH = 28;

type Hub = { id: string; titel: string; farbe: string; tab: TabId };

const HUBS: Hub[] = [
  { id: "hub:brain", titel: "Brain", farbe: "#a78bfa", tab: "knowledge" },
  { id: "hub:learning", titel: "Learning", farbe: "#67e8f9", tab: "learning" },
  { id: "hub:projekte", titel: "Ziele & Projekte", farbe: "#38bdf8", tab: "ziele" },
  { id: "hub:health", titel: "Health", farbe: "#34d399", tab: "gewohnheiten" },
  { id: "hub:alltag", titel: "Alltag", farbe: "#fbbf24", tab: "alltag" },
  { id: "hub:atlas", titel: "Atlas", farbe: "#4ade80", tab: "atlas" },
];

/** 500er #232: Knoten-Kappe einstellbar — Faktor auf alle Bereichs-Limits
 * (0.5 = ruhig/schnell · 1 = Standard · 2 = dicht). */
export function baueUniversum(db: DB, kappenFaktor = 1): {
  knoten: UniKnoten[];
  kanten: UniKante[];
  gekappt: string[];
} {
  const knoten = new Map<string, UniKnoten>();
  const kanten: UniKante[] = [];
  const kantenSchluessel = new Set<string>();
  const gekappt: string[] = [];

  const add = (k: Omit<UniKnoten, "grad">) => {
    if (!knoten.has(k.id)) knoten.set(k.id, { ...k, grad: 0 });
  };
  const verbinde = (von: string, zu: string, art: UniKante["art"]) => {
    if (von === zu || !knoten.has(von) || !knoten.has(zu)) return;
    const [a, b] = von < zu ? [von, zu] : [zu, von];
    const schluessel = `${a}|${b}|${art}`;
    if (kantenSchluessel.has(schluessel)) return;
    kantenSchluessel.add(schluessel);
    kanten.push({ von, zu, art });
    knoten.get(von)!.grad++;
    knoten.get(zu)!.grad++;
  };
  const kappe = <T,>(liste: T[], basisMax: number, name: string): T[] => {
    const max = Math.max(4, Math.round(basisMax * kappenFaktor)); // #232
    if (liste.length > max) gekappt.push(`${name}: ${max} von ${liste.length}`);
    return liste.slice(0, max);
  };

  // Zentrum + Hubs
  add({ id: "zentrum", titel: "RED OS", typ: "zentrum", farbe: UNI_FARBEN.zentrum, tab: "dashboard", hub: "zentrum" });
  for (const h of HUBS) {
    add({ id: h.id, titel: h.titel, typ: "hub", farbe: h.farbe, tab: h.tab, hub: h.id });
    verbinde("zentrum", h.id, "struktur");
  }

  // 🧠 Notizen (+ Ghosts) mit Wikilink-Kanten — direkt aus dem Wissen-Graph
  const notizen = leseRedOs(db).notizen;
  const notizZeit = new Map(notizen.map((n) => [n.id, n.erstellt]));
  const notizFav = new Set(notizen.filter((n) => n.favorit).map((n) => n.id));
  const g = graphDaten(notizen);
  const behalten = new Set(
    kappe(
      [...g.knoten].sort((a, b) => b.grad - a.grad),
      MAX_NOTIZEN,
      "Notizen",
    ).map((k) => k.id),
  );
  for (const k of g.knoten) {
    if (!behalten.has(k.id)) continue;
    add({
      id: k.id, titel: k.titel, typ: k.ordner === "ghost" ? "ghost" : "notiz",
      farbe: k.ordner === "ghost" ? UNI_FARBEN.ghost : UNI_FARBEN.notiz,
      tab: "knowledge", hub: "hub:brain", zeit: notizZeit.get(k.id),
      favorit: notizFav.has(k.id),
    });
    verbinde("hub:brain", k.id, "struktur");
  }
  for (const e of g.kanten) verbinde(e.von, e.zu, "link");

  // #️⃣ Tags als Knoten + Notiz→Tag-Kanten
  const tagZaehler = new Map<string, number>();
  const notizTags = new Map<string, string[]>();
  for (const n of notizen.filter((n) => !n.vorlage)) {
    const tags = parseTags(n.inhalt);
    notizTags.set(n.id, tags);
    tags.forEach((t) => tagZaehler.set(t, (tagZaehler.get(t) || 0) + 1));
  }
  const topTags = new Set(
    kappe([...tagZaehler.entries()].sort((a, b) => b[1] - a[1]), MAX_TAGS, "Tags").map(([t]) => t),
  );
  for (const t of topTags) {
    add({ id: `tag:${t}`, titel: `#${t}`, typ: "tag", farbe: UNI_FARBEN.tag, tab: "knowledge", hub: "hub:brain" });
  }
  for (const [nid, tags] of notizTags) {
    for (const t of tags) if (topTags.has(t)) verbinde(nid, `tag:${t}`, "tag");
  }

  // 🎯 Ziele
  for (const z of kappe(db.ziele || [], MAX_JE_BEREICH, "Ziele")) {
    add({ id: `ziel:${z.id}`, titel: z.txt, typ: "ziel", farbe: UNI_FARBEN.ziel, tab: "ziele", hub: "hub:projekte" });
    verbinde("hub:projekte", `ziel:${z.id}`, "struktur");
  }

  // 📚 Fächer + Karteikarten-Bündel (ehrlich aggregiert statt hunderter Karten)
  const kartenJeFach = new Map<string, number>();
  for (const c of db.flashcards || []) kartenJeFach.set(c.fachId, (kartenJeFach.get(c.fachId) || 0) + 1);
  for (const f of kappe(db.faecher || [], MAX_JE_BEREICH, "Fächer")) {
    add({ id: `fach:${f.id}`, titel: f.name, typ: "fach", farbe: f.color || UNI_FARBEN.fach, tab: "schule", hub: "hub:learning" });
    verbinde("hub:learning", `fach:${f.id}`, "struktur");
    const anz = kartenJeFach.get(f.id) || 0;
    if (anz > 0) {
      add({ id: `karten:${f.id}`, titel: `🎴 ${anz} Karten`, typ: "karten", farbe: UNI_FARBEN.karten, tab: "flashcards", hub: "hub:learning" });
      verbinde(`fach:${f.id}`, `karten:${f.id}`, "struktur");
    }
  }

  // 📖 RED LEXIS: Favoriten + gelernte Wörter als Sterne am Learning-Hub,
  // Thema-Ketten verbinden Wörter desselben Themas (persönlicher Wortschatz
  // wird Teil des Universums — Vision „jedes Wort ein Knoten").
  const lexis = db.redOs?.lexis;
  const lexWoerter = lexis ? lexis.sprachen?.[lexis.aktiv]?.woerter ?? [] : [];
  if (lexWoerter.length) {
    const relevant = [...lexWoerter].sort((a, b) => {
      const fa = (a.favorit ? 2 : 0) + (a.srsWdh !== undefined ? 1 : 0);
      const fb = (b.favorit ? 2 : 0) + (b.srsWdh !== undefined ? 1 : 0);
      return fb - fa || (b.srsWdh ?? 0) - (a.srsWdh ?? 0);
    });
    const letzterJeThema = new Map<string, string>();
    for (const w of kappe(relevant, 24, "Wörter")) {
      add({ id: `wort:${w.id}`, titel: `${w.wort} · ${w.uebers}`, typ: "wort", farbe: UNI_FARBEN.wort, tab: "lexis", hub: "hub:learning" });
      verbinde("hub:learning", `wort:${w.id}`, "struktur");
      const vorher = letzterJeThema.get(w.thema);
      if (vorher) verbinde(vorher, `wort:${w.id}`, "tag"); // Thema-Kette
      letzterJeThema.set(w.thema, `wort:${w.id}`);
    }
  }

  // 🕸 Lern-Graph (LX-046): Micro-Topics + prerequisite-Kanten im Universum
  const lg = db.redOs?.lexisGraph;
  if (lg?.nodes?.length) {
    const drin = new Set<string>();
    for (const n of kappe(lg.nodes, 20, "Lern-Graph")) {
      add({ id: `lernknoten:${n.id}`, titel: `🕸 ${n.title}`, typ: "lernknoten", farbe: UNI_FARBEN.lernknoten, tab: "lexisgraph", hub: "hub:learning" });
      verbinde("hub:learning", `lernknoten:${n.id}`, "struktur");
      drin.add(n.id);
    }
    for (const e of lg.edges ?? []) {
      if (e.relation === "prerequisite_of" && drin.has(e.from) && drin.has(e.to)) {
        verbinde(`lernknoten:${e.from}`, `lernknoten:${e.to}`, "tag");
      }
    }
  }

  // ✅ Gewohnheiten
  for (const gw of kappe(db.gewohnheiten || [], MAX_JE_BEREICH, "Gewohnheiten")) {
    add({ id: `gewohnheit:${gw.id}`, titel: `${gw.ico || "✅"} ${gw.name}`, typ: "gewohnheit", farbe: UNI_FARBEN.gewohnheit, tab: "gewohnheiten", hub: "hub:health" });
    verbinde("hub:health", `gewohnheit:${gw.id}`, "struktur");
  }

  // 📖 Bücher / 🍲 Rezepte / 👤 Kontakte
  for (const b of kappe(db.buecher || [], MAX_JE_BEREICH, "Bücher")) {
    add({ id: `buch:${b.id}`, titel: b.titel, typ: "buch", farbe: UNI_FARBEN.buch, tab: "buecher", hub: "hub:alltag" });
    verbinde("hub:alltag", `buch:${b.id}`, "struktur");
  }
  for (const r of kappe(db.rezepte || [], MAX_JE_BEREICH, "Rezepte")) {
    add({ id: `rezept:${r.id}`, titel: r.name, typ: "rezept", farbe: UNI_FARBEN.rezept, tab: "rezepte", hub: "hub:alltag" });
    verbinde("hub:alltag", `rezept:${r.id}`, "struktur");
  }
  for (const k of kappe(db.kontakte || [], MAX_JE_BEREICH, "Kontakte")) {
    add({ id: `kontakt:${k.id}`, titel: `${k.ico || "👤"} ${k.name}`, typ: "kontakt", farbe: UNI_FARBEN.kontakt, tab: "kontakte", hub: "hub:alltag" });
    verbinde("hub:alltag", `kontakt:${k.id}`, "struktur");
  }

  // 📍 Atlas-Orte
  for (const o of kappe(db.atlas?.orte || [], MAX_JE_BEREICH, "Orte")) {
    add({ id: `ort:${o.id}`, titel: `${o.ico || "📍"} ${o.name}`, typ: "ort", farbe: UNI_FARBEN.ort, tab: "atlas", hub: "hub:atlas" });
    verbinde("hub:atlas", `ort:${o.id}`, "struktur");
  }

  // 🌍 Gelernte Länder (AT-093): Atlas-Wissen als Sterne im Universum —
  // Kette je Subregion (Muster Wörter-Themen-Kette), Klick öffnet den Atlas.
  const weltGelernt = db.atlas?.weltGelernt ?? [];
  if (weltGelernt.length) {
    const letzterJeRegion = new Map<string, string>();
    for (const iso3 of kappe(weltGelernt, 24, "Länder")) {
      const l = findeLand(iso3);
      if (!l) continue;
      add({ id: `land:${iso3}`, titel: `${flaggeEmoji(l.iso2)} ${l.name}`, typ: "land", farbe: UNI_FARBEN.land, tab: "atlas", hub: "hub:atlas" });
      verbinde("hub:atlas", `land:${iso3}`, "struktur");
      const vorher = letzterJeRegion.get(l.subregion);
      if (vorher) verbinde(vorher, `land:${iso3}`, "tag"); // Regions-Kette
      letzterJeRegion.set(l.subregion, `land:${iso3}`);
    }
  }

  // ▧ Dokumente (Brain-Hub — Ablage gehört zum Wissen)
  for (const d of kappe(db.dokumente || [], MAX_JE_BEREICH, "Dokumente")) {
    add({ id: `dokument:${d.id}`, titel: `▧ ${d.name}`, typ: "dokument", farbe: UNI_FARBEN.dokument, tab: "dokumente", hub: "hub:brain" });
    verbinde("hub:brain", `dokument:${d.id}`, "struktur");
  }

  // 📝 Prüfungen (Learning-Hub)
  for (const p of kappe(db.pruefungen || [], MAX_JE_BEREICH, "Prüfungen")) {
    add({ id: `pruefung:${p.id}`, titel: `📝 ${p.titel || "Prüfung"}`, typ: "pruefung", farbe: UNI_FARBEN.pruefung, tab: "schule", hub: "hub:learning" });
    verbinde("hub:learning", `pruefung:${p.id}`, "struktur");
  }

  // 🔗 Wikilink-Querkanten: [[Name]] in einer Notiz trifft den Titel eines
  // typisierten Eintrags (Ziel/Kontakt/Buch/…) → direkte Kante Notiz↔Eintrag.
  const wikiZiele = new Map<string, string[]>();
  for (const n of notizen.filter((x) => !x.vorlage)) {
    if (!behalten.has(n.id)) continue;
    wikiZiele.set(n.id, parseWikilinks(n.inhalt).map((t) => t.trim().toLowerCase()).filter((t) => t.length >= 3));
  }
  for (const [nid, links] of wikiZiele) {
    if (!links.length) continue;
    for (const k of knoten.values()) {
      if (k.typ === "tag" || k.typ === "notiz" || k.typ === "ghost" || k.typ === "hub" || k.typ === "zentrum") continue;
      const titel = k.titel.toLowerCase();
      if (links.some((l) => titel.includes(l))) verbinde(nid, k.id, "link");
    }
  }

  // 🔗 Echte Querkanten: Tag-Wort taucht im Titel eines Eintrags auf
  // (z. B. #fitness ↔ Ziel „Fitness aufbauen") — verbindet die Spaces.
  for (const t of topTags) {
    if (t.length < 3) continue;
    const wort = t.toLowerCase();
    for (const k of knoten.values()) {
      if (k.typ === "tag" || k.typ === "notiz" || k.typ === "ghost" || k.typ === "hub" || k.typ === "zentrum") continue;
      if (k.titel.toLowerCase().includes(wort)) verbinde(`tag:${t}`, k.id, "tag");
    }
  }

  return { knoten: [...knoten.values()], kanten, gekappt };
}

/* 🗺️ Wissenswelt-Modi — Layout-Varianten des Universum-Graphen
 * (gerendert in RedWissensGraph.tsx). Ein Modus = eine Layout-Funktion
 * über derselben Engine (Kamera, Fokus-Flug, Hover, Pulse, Pause). */
export type GraphStil =
  | "galaxy" | "kugel" | "scheibe" | "baum"
  | "neuronal" | "gehirn" | "dna" | "sonnensystem" | "spinnennetz" | "atom" | "zeitachse"
  // TEAM SYNAPSE 3D-Ausbau: 14 weitere Welten (Layouts in graphLayouts.ts)
  | "torus" | "herz" | "kristall" | "wirbel" | "gitter" | "ringe" | "welle"
  | "pyramide" | "sanduhr" | "mandala" | "urknall" | "zwiebel" | "spirale" | "fluss";
export const GRAPH_STILE: { id: GraphStil; label: string; ico: string; desc: string }[] = [
  { id: "neuronal", label: "Neuronal", ico: "🧠", desc: "Lebendes Neuronen-Netz: Synapsen feuern, sanftes Pulsieren" },
  { id: "galaxy", label: "Galaxy", ico: "🌌", desc: "Kräfte-Layout ums schwarze Loch" },
  { id: "kugel", label: "Kugel", ico: "🪐", desc: "Alle Einträge auf einer Sphäre" },
  { id: "scheibe", label: "Scheibe", ico: "💿", desc: "Flache Akkretionsscheibe" },
  { id: "baum", label: "Baum", ico: "🌳", desc: "Hierarchie: Stamm → Äste → Blätter" },
  { id: "gehirn", label: "Hemisphären", ico: "◑", desc: "Zwei Hemisphären, Hubs als Areale" },
  { id: "dna", label: "DNA", ico: "🧬", desc: "Doppelhelix, Wissen als Basenpaare" },
  { id: "sonnensystem", label: "Sonnensystem", ico: "☀️", desc: "Sonne, Planeten-Hubs, Monde kreisen" },
  { id: "spinnennetz", label: "Spinnennetz", ico: "🕸", desc: "Ringe + Speichen wie ein Netz" },
  { id: "atom", label: "Atom", ico: "⚛️", desc: "Kern + Elektronen auf Schalen" },
  { id: "zeitachse", label: "Zeitachse", ico: "⏳", desc: "Chronologisch: links alt, rechts neu" },
  // 14 neue 3D-Welten
  { id: "torus", label: "Torus", ico: "🍩", desc: "Donut-Ring: Einträge auf der Torus-Oberfläche, dreht sich" },
  { id: "herz", label: "Herz", ico: "❤️", desc: "Herzform aus deinem Wissen, mit Tiefe" },
  { id: "kristall", label: "Kristall", ico: "💎", desc: "Diamant: gestapelte Ringe, oben & unten zugespitzt" },
  { id: "wirbel", label: "Wirbel", ico: "🌪", desc: "Tornado-Spirale, innen dreht sich schneller" },
  { id: "gitter", label: "Gitter", ico: "🧊", desc: "3D-Würfelgitter — Knoten im Raster" },
  { id: "ringe", label: "Ringe", ico: "🪐", desc: "Saturn-Ringe: je Bereich ein rotierender Ring" },
  { id: "welle", label: "Welle", ico: "🌊", desc: "Wellen-Landschaft: Knoten auf einem Sinus-Feld" },
  { id: "pyramide", label: "Pyramide", ico: "🔺", desc: "Stufen bis zur Spitze" },
  { id: "sanduhr", label: "Sanduhr", ico: "⏳", desc: "Zwei Kegel Spitze an Spitze" },
  { id: "mandala", label: "Mandala", ico: "🌸", desc: "Konzentrische Blüten-Ringe in einer Ebene" },
  { id: "urknall", label: "Urknall", ico: "💥", desc: "Radiale Explosion aus dem Zentrum" },
  { id: "zwiebel", label: "Zwiebel", ico: "🧅", desc: "Verschachtelte Kugelschalen je Bereich" },
  { id: "spirale", label: "Spirale", ico: "🌀", desc: "Hohe Einzel-Helix, Säule aus Knoten" },
  { id: "fluss", label: "Fluss", ico: "💧", desc: "Bereichs-Säulen, Einträge strömen herab" },
];

/* 🔤 #17 Knoten-Icons: kleines Emoji je Typ — zuschaltbares Overlay im Graph. */
export const UNI_TYP_ICON: Record<UniTyp, string> = {
  zentrum: "🔴", hub: "🗂", notiz: "📝", ghost: "👻", tag: "#️⃣",
  ziel: "🎯", buch: "📖", fach: "🎓", karten: "🎴", gewohnheit: "✅",
  kontakt: "👤", rezept: "🍲", ort: "📍", wort: "🗣", dokument: "📄",
  pruefung: "📝", lernknoten: "🕸",
};

/* ℹ️ Was ist was: Kurzbeschreibung je Knoten-Typ — wofür er steht/was er tut.
 * Speist Hover-Infos, das Fokus-Panel und die „Was ist was"-Legende. */
export const UNI_TYP_BESCHREIBUNG: Record<UniTyp, string> = {
  zentrum: "Das Zentrum deines RED OS — von hier gehen alle Bereiche aus.",
  hub: "Ein Bereich (Space) — bündelt alle Einträge eines Themas.",
  notiz: "Deine Markdown-Notiz im Wissen — per [[Wikilinks]] mit anderem verbunden.",
  ghost: "Erwähntes, das es noch nicht als Notiz gibt — ein Link ins Leere (Wissenslücke).",
  tag: "Ein #Schlagwort — verbindet Notizen und Einträge quer über die Bereiche.",
  ziel: "Ein Ziel oder Projekt, das du verfolgst (Bereich Ziele & Projekte).",
  buch: "Ein Buch aus deiner Leseliste.",
  fach: "Ein Schulfach mit Noten und Karteikarten (Bereich Learning).",
  karten: "Ein Bündel Karteikarten eines Fachs — Lernen per Spaced Repetition.",
  gewohnheit: "Eine Gewohnheit, die du täglich trackst (Bereich Health).",
  kontakt: "Eine Person aus deinen Kontakten.",
  rezept: "Ein Rezept aus deiner Sammlung.",
  ort: "Ein Ort auf deiner Atlas-Karte.",
  wort: "Ein gelerntes Vokabel aus RED Lexis.",
  dokument: "Eine Datei in deiner Dokumenten-Ablage (gehört zum Wissen).",
  pruefung: "Eine anstehende Prüfung mit Countdown (Bereich Learning).",
  lernknoten: "Ein Micro-Thema aus dem Lern-Graph — mit Voraussetzungen & Lernpfad.",
  land: "Ein gelerntes Land aus dem Atlas — verkettet mit seinen Regions-Nachbarn.",
};

/* 🎨 Farb-Paletten der Wissenswelt — wirken in JEDEM Modus. */
export type GraphPalette = "standard" | "neon" | "matrix" | "mono" | "cluster";
export const GRAPH_PALETTEN: { id: GraphPalette; label: string; ico: string }[] = [
  { id: "standard", label: "Standard", ico: "🎨" },
  { id: "neon", label: "Neon", ico: "🌈" },
  { id: "matrix", label: "Matrix", ico: "🟩" },
  { id: "mono", label: "Mono", ico: "⬜" },
  // #5 Cluster-Erkennung: Knoten nach Bereich (Space/Hub) einfärben → Themen-Inseln
  { id: "cluster", label: "Cluster", ico: "🧩" },
];

/* 🔗 „Verwandt aus anderen Bereichen" (Brain Stufe 3): Für eine Notiz
 * die Quer-Einträge aus anderen Spaces finden — 2. Grad über die
 * gemeinsamen #Tags (dieselben Kanten wie im Universum-Graph, EINE
 * Quelle der Wahrheit). Notiz↔Notiz-Links zeigt bereits die
 * bestehende „Verweise"-Sektion — hier bewusst ausgeschlossen
 * (keine Duplikate). */
export type VerwandterEintrag = { knoten: UniKnoten; ueber: string };

const QUER_TYPEN = new Set<UniTyp>([
  "ziel", "fach", "karten", "gewohnheit", "buch", "rezept", "kontakt", "ort", "wort", "lernknoten", "land",
]);

export function verwandteAusAnderenBereichen(db: DB, notizId: string, max = 8): VerwandterEintrag[] {
  const { knoten, kanten } = baueUniversum(db);
  const byId = new Map(knoten.map((k) => [k.id, k]));
  if (!byId.has(notizId)) return [];
  const nachbarIds = (id: string) =>
    kanten.filter((e) => e.von === id || e.zu === id).map((e) => (e.von === id ? e.zu : e.von));
  const gefunden = new Map<string, VerwandterEintrag>();
  for (const tId of nachbarIds(notizId)) {
    const t = byId.get(tId);
    if (!t || t.typ !== "tag") continue;
    for (const mId of nachbarIds(tId)) {
      const m = byId.get(mId);
      if (!m || !QUER_TYPEN.has(m.typ) || gefunden.has(mId)) continue;
      gefunden.set(mId, { knoten: m, ueber: t.titel });
      if (gefunden.size >= max) return [...gefunden.values()];
    }
  }
  return [...gefunden.values()];
}
