import type { DB, WissenNotiz } from "../../../../database/schema";
import { backlinks, isolierteNotizen, leseRedOs, neueNotiz, parseTags, parseWikilinks, updateNotiz } from "./WissenService";

/* ============================================================
 * 🧠 SYNAPSE-ERWEITERUNG — Graph als Dashboard + Wartungs-Agent.
 *
 * TEIL 1: Dataview-artige Abfragen (eigene, einfache Query-Funktionen
 * über die Notiz-Daten). Der Graph beantwortet Fragen, statt nur schön
 * auszusehen.
 *
 * TEIL 2: Wartungs-Agent mit HARTEN GRENZEN (der Kern):
 *   - Vorschlagen, NICHT umschreiben (Ausführung erst per Nutzer-Tap).
 *   - Markieren, NICHT entscheiden.
 *   - Nur Graph-Pflege, kein generisches Produktivitäts-Geschwätz.
 *   - Wenige gute Vorschläge (Kappe 5–7) statt einer Flut.
 *   - Mensch bleibt im Kreis (annehmen/ablehnen; Abgelehntes kommt nie wieder).
 *
 * Stützt sich auf die vorhandenen Wissen-Primitive (parseTags/
 * parseWikilinks/backlinks/isolierteNotizen) — nichts gedoppelt.
 * Tagebuch/Tresor bleiben außen vor (nur echte Wissen-Notizen).
 * ============================================================ */

const TAG_MS = 86400000;

/** Handoff „im Graph zeigen": eine Menge Notiz-IDs, die der Graph beim Öffnen
 * hervorhebt (der Graph liest & leert den Schlüssel beim Mount). */
export const GRAPH_MARKIERE_KEY = "redOs.graph.markiere";
export function markiereImGraph(ids: string[]): void {
  try { sessionStorage.setItem(GRAPH_MARKIERE_KEY, JSON.stringify(ids.slice(0, 200))); } catch { /* egal */ }
}

function echte(db: DB): WissenNotiz[] {
  return leseRedOs(db).notizen.filter((n) => !n.vorlage && n.ordner !== "archive");
}

/* ===================== TEIL 1 — Abfragen ===================== */

/** Notizen der letzten `tage` Tage (neu erstellt). */
export function dieseWoche(db: DB, tage = 7): WissenNotiz[] {
  const grenze = Date.now() - tage * TAG_MS;
  return echte(db).filter((n) => Date.parse(n.erstellt) >= grenze).sort((a, b) => b.erstellt.localeCompare(a.erstellt));
}

/** Waisen: Notizen ohne ein- UND ausgehende Links (brauchen Aufmerksamkeit). */
export function waisen(db: DB): WissenNotiz[] {
  return isolierteNotizen(echte(db));
}

/** Waisen, die seit `tage` Tagen ohne neue Verbindung sind. */
export function zuLangeIsoliert(db: DB, tage = 30): WissenNotiz[] {
  const grenze = Date.now() - tage * TAG_MS;
  const w = new Set(waisen(db).map((n) => n.id));
  return echte(db).filter((n) => w.has(n.id) && Date.parse(n.geaendert) < grenze)
    .sort((a, b) => a.geaendert.localeCompare(b.geaendert));
}

/** Meistverlinkte Notizen (zentrale Knoten deines Wissens). */
export function meistverlinkt(db: DB, max = 8): { notiz: WissenNotiz; grad: number }[] {
  const alle = echte(db);
  return alle.map((n) => ({ notiz: n, grad: parseWikilinks(n.inhalt).length + backlinks(alle, n.titel).length }))
    .filter((x) => x.grad > 0).sort((a, b) => b.grad - a.grad).slice(0, max);
}

/** Wiederkehrende Themen: Tags, die in ≥`min` Notizen UND über ≥2 Ordner auftauchen. */
export function wiederkehrendeThemen(db: DB, min = 2): { tag: string; anzahl: number; ordner: number }[] {
  const map = new Map<string, { anzahl: number; ordner: Set<string> }>();
  for (const n of echte(db)) for (const t of parseTags(n.inhalt)) {
    const e = map.get(t) ?? { anzahl: 0, ordner: new Set<string>() };
    e.anzahl++; e.ordner.add(n.ordner); map.set(t, e);
  }
  return [...map.entries()]
    .filter(([, e]) => e.anzahl >= min && e.ordner.size >= 2)
    .map(([tag, e]) => ({ tag, anzahl: e.anzahl, ordner: e.ordner.size }))
    .sort((a, b) => b.anzahl - a.anzahl);
}

/** Wachsende Cluster: Themen, die zuletzt (in `tage`) am stärksten wuchsen. */
export function wachsendeCluster(db: DB, tage = 14, min = 2): { tag: string; neu: number; gesamt: number }[] {
  const grenze = Date.now() - tage * TAG_MS;
  const map = new Map<string, { neu: number; gesamt: number }>();
  for (const n of echte(db)) {
    const jung = Date.parse(n.erstellt) >= grenze;
    for (const t of parseTags(n.inhalt)) {
      const e = map.get(t) ?? { neu: 0, gesamt: 0 };
      e.gesamt++; if (jung) e.neu++; map.set(t, e);
    }
  }
  return [...map.entries()].filter(([, e]) => e.neu >= min)
    .map(([tag, e]) => ({ tag, neu: e.neu, gesamt: e.gesamt })).sort((a, b) => b.neu - a.neu);
}

/** Lücken: Themen mit vielen Notizen, aber kaum Verbindungen (dünn vernetzt). */
export function luecken(db: DB, minNotizen = 3): { tag: string; notizen: number; links: number }[] {
  const byTag = new Map<string, WissenNotiz[]>();
  for (const n of echte(db)) for (const t of parseTags(n.inhalt)) (byTag.get(t) ?? byTag.set(t, []).get(t)!).push(n);
  const out: { tag: string; notizen: number; links: number }[] = [];
  for (const [tag, ns] of byTag) {
    if (ns.length < minNotizen) continue;
    const links = ns.reduce((s, n) => s + parseWikilinks(n.inhalt).length, 0);
    if (links <= ns.length * 0.5) out.push({ tag, notizen: ns.length, links });
  }
  return out.sort((a, b) => b.notizen - a.notizen);
}

/** Ungelinkte Erwähnungen: Notiz nennt den Titel einer ANDEREN Notiz im Text,
 * ist aber nicht per [[Link]] damit verbunden. */
export interface UngelinkteErwaehnung { notizId: string; notizTitel: string; ziel: string }
export function ungelinkteErwaehnungen(db: DB, max = 40): UngelinkteErwaehnung[] {
  const alle = echte(db);
  const titel = alle.map((n) => n.titel).filter((t) => t.trim().length >= 4);
  const out: UngelinkteErwaehnung[] = [];
  for (const n of alle) {
    const gelinkt = new Set(parseWikilinks(n.inhalt).map((l) => l.toLowerCase()));
    const text = n.inhalt.toLowerCase();
    for (const t of titel) {
      if (t === n.titel) continue;
      const tl = t.toLowerCase();
      if (gelinkt.has(tl)) continue;
      const idx = text.indexOf(tl);
      if (idx < 0) continue;
      if (text.slice(Math.max(0, idx - 2), idx) === "[[") continue; // schon in [[…]]
      out.push({ notizId: n.id, notizTitel: n.titel, ziel: t });
      if (out.length >= max) return out;
    }
  }
  return out;
}

/* #70 Tote Links: [[Ziele]], zu denen es KEINE Notiz gibt (Ghost-Links) —
 * dieselben erscheinen im Graph als 👻-Knoten. */
export interface ToterLink { notizId: string; notizTitel: string; ziel: string }
export function toteLinks(db: DB, max = 30): ToterLink[] {
  const alle = echte(db);
  const titelSet = new Set(alle.map((n) => n.titel.trim().toLowerCase()));
  const out: ToterLink[] = [];
  for (const n of alle) {
    for (const l of parseWikilinks(n.inhalt)) {
      if (!titelSet.has(l.trim().toLowerCase())) {
        out.push({ notizId: n.id, notizTitel: n.titel, ziel: l });
        if (out.length >= max) return out;
      }
    }
  }
  return out;
}

/** #65 Verbindungs-Statistik: Kennzahlen über das ganze Link-Netz (rein abgeleitet). */
export function verbindungsStatistik(db: DB): {
  notizen: number; linksGesamt: number; oJeNotiz: number; mitLinks: number; tote: number;
} {
  const alle = echte(db);
  let linksGesamt = 0, mitLinks = 0;
  for (const n of alle) {
    const l = parseWikilinks(n.inhalt).length;
    linksGesamt += l;
    if (l > 0 || backlinks(alle, n.titel).length > 0) mitLinks++;
  }
  return {
    notizen: alle.length,
    linksGesamt,
    oJeNotiz: alle.length ? Math.round((linksGesamt / alle.length) * 10) / 10 : 0,
    mitLinks,
    tote: toteLinks(db, 100).length,
  };
}

/** #64 Aktivität je Tag: wie viele Notizen pro Tag erstellt/überarbeitet wurden
 * (letzte `tage` Tage, LOKALE Tagesgrenze) — rein abgeleitet, kein Speicher. */
export function aktivitaetJeTag(db: DB, tage = 30): { iso: string; neu: number; geaendert: number }[] {
  const lokalIso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const map = new Map<string, { neu: number; geaendert: number }>();
  for (let i = tage - 1; i >= 0; i--) map.set(lokalIso(new Date(Date.now() - i * TAG_MS)), { neu: 0, geaendert: 0 });
  for (const n of echte(db)) {
    const e = map.get(lokalIso(new Date(n.erstellt)));
    if (e) e.neu++;
    const gTag = lokalIso(new Date(n.geaendert));
    if (gTag !== lokalIso(new Date(n.erstellt))) {
      const g = map.get(gTag);
      if (g) g.geaendert++;
    }
  }
  return [...map.entries()].map(([iso, v]) => ({ iso, ...v }));
}

/** Live-Zähler fürs Dashboard: „5 Waisen · 3 wachsende Cluster · 12 neue Notizen". */
export function dashboardZahlen(db: DB) {
  return {
    neueWoche: dieseWoche(db).length,
    waisen: waisen(db).length,
    wachsendeCluster: wachsendeCluster(db).length,
    ungelinkt: ungelinkteErwaehnungen(db, 100).length,
  };
}

/* ===================== TEIL 2 — Wartungs-Agent ===================== */

const ABGELEHNT_KEY = "redOs.pflegeAbgelehnt";

function leseAbgelehnt(): Set<string> {
  try {
    const a = JSON.parse(localStorage.getItem(ABGELEHNT_KEY) ?? "[]");
    return new Set(Array.isArray(a) ? (a as string[]) : []);
  } catch { return new Set(); }
}

/** Einen Vorschlag ablehnen — er wird nie wieder vorgeschlagen. */
export function lehneVorschlagAb(key: string): void {
  try {
    const s = leseAbgelehnt(); s.add(key);
    localStorage.setItem(ABGELEHNT_KEY, JSON.stringify([...s].slice(-300)));
  } catch { /* Merken ist Beiwerk */ }
}

export type PflegeVorschlag =
  | { key: string; art: "link"; notizId: string; notizTitel: string; ziel: string }
  | { key: string; art: "cluster"; tag: string; anzahl: number }
  | { key: string; art: "waise"; notizId: string; notizTitel: string };

/** Baut eine KURZE Liste guter Vorschläge (Kappe `max`, Qualität vor Menge).
 * Reihenfolge = stärkstes Signal zuerst: Link → Cluster → Waise. Abgelehntes
 * fällt raus. Der Agent schreibt NICHTS — er schlägt nur vor. */
export function baueVorschlaege(db: DB, max = 6): PflegeVorschlag[] {
  const abgelehnt = leseAbgelehnt();
  const out: PflegeVorschlag[] = [];

  // 1) Link-Vorschläge aus ungelinkten Erwähnungen (stärkstes Signal)
  for (const e of ungelinkteErwaehnungen(db, 60)) {
    const key = `link:${e.notizId}:${e.ziel.toLowerCase()}`;
    if (abgelehnt.has(key)) continue;
    out.push({ key, art: "link", notizId: e.notizId, notizTitel: e.notizTitel, ziel: e.ziel });
    if (out.length >= max) return out;
  }
  // 2) Cluster-Zusammenfassung: wachsendes Thema ohne Übersichtsnotiz
  const alle = echte(db);
  for (const c of wachsendeCluster(db, 21, 3)) {
    const key = `cluster:${c.tag}`;
    if (abgelehnt.has(key)) continue;
    const hatUebersicht = alle.some((n) => /moc|übersicht|overview/i.test(n.titel) && parseTags(n.inhalt).includes(c.tag));
    if (hatUebersicht) continue;
    out.push({ key, art: "cluster", tag: c.tag, anzahl: c.gesamt });
    if (out.length >= max) return out;
  }
  // 3) Waisen markieren (die am längsten isolierten zuerst)
  for (const n of zuLangeIsoliert(db, 21)) {
    const key = `waise:${n.id}`;
    if (abgelehnt.has(key)) continue;
    out.push({ key, art: "waise", notizId: n.id, notizTitel: n.titel });
    if (out.length >= max) return out;
  }
  return out.slice(0, max);
}

/* 🔔 Nav-Badge: Anzahl offener Vorschläge — Badges laufen bei JEDEM Render,
 * darum zeitbasiert gecacht (30 s) statt jedes Mal den Voll-Scan zu rechnen. */
let badgeCache: { wert: number; bis: number } | null = null;
export function offeneVorschlaegeGecacht(db: DB): number {
  const jetzt = Date.now();
  if (badgeCache && jetzt < badgeCache.bis) return badgeCache.wert;
  const wert = baueVorschlaege(db, 7).length;
  badgeCache = { wert, bis: jetzt + 30000 };
  return wert;
}
/** Cache verwerfen (nach Annehmen/Ablehnen, damit das Badge sofort stimmt). */
export function badgeCacheLeeren(): void { badgeCache = null; }

/** Nimmt einen Vorschlag an — die EINZIGE Stelle, an der etwas geändert wird,
 * und nur, weil der Nutzer getippt hat. Liefert einen DB-Mutator (oder nichts,
 * wenn der Vorschlag nur zum Ansehen ist, z. B. eine Waise). */
export function vorschlagAnnehmen(v: PflegeVorschlag): { mutator?: (db: DB) => void; neueNotizId?: string } {
  if (v.art === "link") {
    return {
      mutator: (db: DB) => {
        const n = leseRedOs(db).notizen.find((x) => x.id === v.notizId);
        if (!n) return;
        if (parseWikilinks(n.inhalt).map((l) => l.toLowerCase()).includes(v.ziel.toLowerCase())) return;
        const neuInhalt = `${n.inhalt.replace(/\s*$/, "")}\n\nSiehe auch [[${v.ziel}]]`;
        updateNotiz(v.notizId, { inhalt: neuInhalt })(db);
      },
    };
  }
  if (v.art === "cluster") {
    const { notiz, mutator } = neueNotiz(`Übersicht: ${v.tag}`, "resources",
      `#${v.tag}\n\n## Worum geht es hier?\n\n## Kernnotizen\n- \n\n## Offene Fragen\n- \n`);
    return { mutator, neueNotizId: notiz.id };
  }
  return {}; // waise → nur ansehen, keine Änderung
}
