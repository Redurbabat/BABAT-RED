import type { DB } from "../../../database/schema";
import type { TabId } from "../../../app/redOsSpaces";
import { iso, findeDatumInZeile } from "../../../utils/date";
import { addEvent } from "../../projects/kalender/services/KalenderService";
import {
  leseRedOs,
  updateNotiz,
  parseTags,
  parseWikilinks,
  parseFrontmatter,
  alleTags,
  findeNotiz,
} from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🤖 RED denkt mit — proaktive Vorschläge.
 *
 * Rein DETERMINISTISCH aus `redOs.notizen` abgeleitet (das Wissen-Space).
 * Tagebuch / Tresor / Intima liegen NICHT in redOs.notizen und werden hier
 * also nie gelesen oder angezeigt. Es wird NICHTS automatisch verändert —
 * jeder Vorschlag hat einen expliziten „Übernehmen"-Klick, und jede Aktion
 * ist additiv (Tag anhängen / Termin anlegen), niemals löschend.
 *
 * Drei Vorschlags-Typen:
 *  1. „tag"      Notiz ohne #tags, aber mit bekanntem Thema → Tag anhängen.
 *  2. „termin"   @YYYY-MM-DD-Marker ohne Kalendereintrag → Termin anlegen.
 *  3. „ausbauen" sehr dünne Notiz oder [[Ghost-Link]] → sanfter Hinweis (nur Sprung).
 * ============================================================ */

export interface RedVorschlag {
  id: string; // stabile ID (Dedupe + „Ausblenden" via localStorage)
  typ: "tag" | "termin" | "ausbauen";
  ico: string;
  titel: string;
  detail: string;
  notizId: string;
  notizTitel: string;
  tab: TabId; // Sprung-Ziel (Notiz ansehen)
  /** Ein-Klick-Übernahme (additiv, sicher). Fehlt bei „ausbauen" (nur Sprung). */
  aktion?: (db: DB) => void;
}

/** Notizen, die für Vorschläge in Frage kommen (keine Vorlagen/Archiv/Daily/Weekly). */
function echteNotizen(db: DB) {
  return leseRedOs(db).notizen.filter(
    (n) => !n.vorlage && n.ordner !== "archive" && !/^(Daily|Weekly) /.test(n.titel),
  );
}

/** Body ohne Frontmatter-Block (für Wort-Treffer & Länge). */
function bodyOhneMeta(inhalt: string): string {
  return parseFrontmatter(inhalt).body;
}

/** Wort-genauer Treffer (Grenzen aus Nicht-Buchstaben/-Ziffern) — vermeidet,
 * dass „art" in „Karton" matcht. */
function enthaeltWort(text: string, wort: string): boolean {
  if (!wort) return false;
  let ab = 0;
  for (;;) {
    const i = text.indexOf(wort, ab);
    if (i < 0) return false;
    const vor = text[i - 1];
    const nach = text[i + wort.length];
    const istZeichen = (c: string | undefined) => !!c && /[\p{L}\p{N}_]/u.test(c);
    if (!istZeichen(vor) && !istZeichen(nach)) return true;
    ab = i + wort.length;
  }
}

/* ---------- 1. Fehlende Tags ---------- */
function tagVorschlaege(db: DB): RedVorschlag[] {
  const notizen = leseRedOs(db).notizen;
  // Bekannte Themen = Tags, die auf ≥2 Notizen vorkommen und ≥3 Zeichen lang sind.
  const bekannt = alleTags(notizen)
    .filter((t) => t.anzahl >= 2 && t.tag.length >= 3)
    .map((t) => t.tag);
  if (!bekannt.length) return [];

  const out: RedVorschlag[] = [];
  for (const n of echteNotizen(db)) {
    if (parseTags(n.inhalt).length > 0) continue; // nur Notizen OHNE Tags
    const text = `${n.titel} ${bodyOhneMeta(n.inhalt)}`.toLowerCase();
    if (text.trim().length < 3) continue;
    // Bekannte Themen sind bereits nach Häufigkeit sortiert → erster Treffer = stärkstes Thema.
    const treffer = bekannt.find((tag) => enthaeltWort(text, tag));
    if (!treffer) continue;
    out.push({
      id: `tag:${n.id}:${treffer}`,
      typ: "tag",
      ico: "🏷",
      titel: `Tag #${treffer} vorschlagen`,
      detail: `„${n.titel}" hat keine Tags, nennt aber das Thema #${treffer}.`,
      notizId: n.id,
      notizTitel: n.titel,
      tab: "wissen",
      aktion: (d: DB) => {
        const akt = leseRedOs(d).notizen.find((x) => x.id === n.id);
        if (!akt) return;
        if (parseTags(akt.inhalt).includes(treffer)) return; // idempotent
        const neu = `${akt.inhalt.replace(/\s*$/, "")}\n\n#${treffer}\n`;
        updateNotiz(n.id, { inhalt: neu })(d);
      },
    });
    if (out.length >= 6) break;
  }
  return out;
}

/* ---------- 2. Datum → Termin ---------- */
/** Kalendereintrag am selben Tag mit gleichem Titel schon vorhanden? */
function terminVorhanden(db: DB, datum: string, titel: string): boolean {
  const norm = titel.trim().toLowerCase();
  return (db.kalender || []).some(
    (e) => e.date === datum && e.title.trim().toLowerCase() === norm,
  );
}

/** Titel aus einer Datums-Zeile ableiten (Marker + Aufzählungszeichen entfernen). */
function terminTitelAusZeile(zeile: string, fallback: string): string {
  const t = zeile
    .replace(/@\d{4}-\d{2}-\d{2}/, " ")
    .replace(/^\s*[-*+]\s*\[[ xX]?\]\s*/, "")
    .replace(/^\s*[-*+#>]+\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
  return t.length >= 2 ? t.slice(0, 80) : fallback;
}

function terminVorschlaege(db: DB): RedVorschlag[] {
  const heute = iso(new Date());
  const out: RedVorschlag[] = [];
  for (const n of echteNotizen(db)) {
    for (const zeile of n.inhalt.split(/\r?\n/)) {
      const datum = findeDatumInZeile(zeile);
      if (!datum || datum < heute) continue; // nur heute/zukünftig
      const titel = terminTitelAusZeile(zeile, n.titel);
      if (terminVorhanden(db, datum, titel)) continue;
      out.push({
        id: `termin:${n.id}:${datum}:${titel.toLowerCase()}`,
        typ: "termin",
        ico: "◷",
        titel: "Termin anlegen",
        detail: `„${titel}" am ${datum} — aus Notiz „${n.titel}".`,
        notizId: n.id,
        notizTitel: n.titel,
        tab: "kalender",
        aktion: (d: DB) => {
          if (terminVorhanden(d, datum, titel)) return; // idempotent
          addEvent({
            title: titel,
            date: datum,
            endDate: "",
            time: "",
            endTime: "",
            ort: "",
            catId: "",
            recur: "none",
            recurUntil: "",
            note: `🤖 RED denkt mit — automatisch aus Notiz „${n.titel}" vorgeschlagen.`,
          })(d);
        },
      });
      if (out.length >= 6) break;
    }
    if (out.length >= 6) break;
  }
  return out;
}

/* ---------- 3. Verwaiste / dünne Notizen (nur Hinweis) ---------- */
function ausbauVorschlaege(db: DB): RedVorschlag[] {
  const notizen = echteNotizen(db);
  const out: RedVorschlag[] = [];

  for (const n of notizen) {
    // Ghost-Link: [[Ziel]] existiert (noch) nicht.
    const ghost = parseWikilinks(n.inhalt).find((l) => !findeNotiz(notizen, l));
    if (ghost) {
      out.push({
        id: `ghost:${n.id}:${ghost.toLowerCase()}`,
        typ: "ausbauen",
        ico: "🧩",
        titel: `Fehlende Notiz „${ghost}"`,
        detail: `„${n.titel}" verlinkt [[${ghost}]] — die Notiz gibt es noch nicht. Ausbauen?`,
        notizId: n.id,
        notizTitel: n.titel,
        tab: "wissen",
      });
      if (out.length >= 6) break;
      continue; // pro Notiz nur EIN Ausbau-Hinweis
    }
    // Sehr dünne Notiz (Inhalt vorhanden, aber sehr kurz — leere fängt der Aufräum-Autopilot).
    const kern = bodyOhneMeta(n.inhalt)
      .replace(/#[\p{L}\p{N}_/-]+/gu, " ")
      .replace(/\[\[[^\]]*\]\]/g, " ")
      .replace(/[#>*_`~-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (kern.length > 0 && kern.length < 30) {
      out.push({
        id: `thin:${n.id}`,
        typ: "ausbauen",
        ico: "🌱",
        titel: "Sehr kurze Notiz",
        detail: `„${n.titel}" ist noch sehr dünn (${kern.length} Zeichen). Ausbauen?`,
        notizId: n.id,
        notizTitel: n.titel,
        tab: "wissen",
      });
      if (out.length >= 6) break;
    }
  }
  return out;
}

/** Alle proaktiven Vorschläge, rein aus redOs.notizen abgeleitet. */
export function baueVorschlaege(db: DB): RedVorschlag[] {
  return [...tagVorschlaege(db), ...terminVorschlaege(db), ...ausbauVorschlaege(db)];
}
