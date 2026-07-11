import type { DB, RedOs, WissenNotiz, WissenOrdner } from "../../../../database/schema";
import { sichereNotizVersion } from "../../versionen/services/NotizVersionenService";
import { createDefaultRedOs } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { emit } from "../../../../core/kernel";
import { iso } from "../../../../utils/date";
import { sucheRelevant } from "../../../../utils/textRelevanz";
import { regexEscape } from "../../../../utils/text";

/* ============================================================
 * RED OS — Wissen (Knowledge Space)
 *
 * Obsidian-inspiriert, aber eigen: Markdown-Notizen mit [[Wikilinks]]
 * und #tags. Links und Tags werden IMMER aus dem Inhalt gelesen
 * (eine Wahrheit, nichts doppelt gespeichert). PARA-Ordner:
 * Inbox → Projects/Areas/Resources → Archive.
 * ============================================================ */

export const ORDNER: { id: WissenOrdner; name: string; ico: string }[] = [
  { id: "inbox", name: "Inbox", ico: "📥" },
  { id: "projects", name: "Projekte", ico: "🚀" },
  { id: "areas", name: "Bereiche", ico: "🧭" },
  { id: "resources", name: "Ressourcen", ico: "📚" },
  { id: "archive", name: "Archiv", ico: "🗄️" },
];

/** Fehlende Felder IN-PLACE auffüllen — alte Backups können ein Teil-redOs
 * enthalten. Wichtig: Objekt-Identität bleibt erhalten (Mutatoren!). */
function vervollstaendigeInPlace(r: Partial<RedOs>): RedOs {
  const d = createDefaultRedOs();
  for (const k of Object.keys(d) as (keyof RedOs)[]) {
    if (r[k] === undefined) (r as Record<string, unknown>)[k] = d[k];
  }
  const m = r.memory as Partial<RedOs["memory"]>;
  if (m.kurzzeit === undefined) m.kurzzeit = [];
  if (m.mittelfristig === undefined) m.mittelfristig = [];
  if (m.langzeit === undefined) m.langzeit = [];
  return r as RedOs;
}

/** RedOs-Zustand lesen, ohne die DB zu verändern (für Komponenten). */
export function leseRedOs(db: DB): RedOs {
  if (!db.redOs) return createDefaultRedOs();
  return vervollstaendigeInPlace({ ...db.redOs, memory: { ...db.redOs.memory } });
}

/** RedOs-Zustand in einem Mutator sicherstellen (selbstheilend, in-place). */
export function ros(db: DB): RedOs {
  if (!db.redOs) db.redOs = createDefaultRedOs();
  return vervollstaendigeInPlace(db.redOs);
}

function jetzt(): string {
  return new Date().toISOString();
}

/* ===== Parsen: Wikilinks & Tags aus dem Markdown ===== */
export function parseWikilinks(inhalt: string): string[] {
  const out = new Set<string>();
  for (const m of inhalt.matchAll(/\[\[([^\]|#]+?)(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1].trim();
    if (t) out.add(t);
  }
  return [...out];
}

export function parseTags(inhalt: string): string[] {
  const out = new Set<string>();
  // #tag — aber nicht Markdown-Überschriften (# am Zeilenanfang mit Leerzeichen)
  for (const m of inhalt.matchAll(/(^|[\s(])#([\p{L}\p{N}_/-]+)/gmu)) {
    out.add(m[2].toLowerCase());
  }
  return [...out];
}

/* ===== Frontmatter / Notiz-Properties (PDF: „AI mag gut parsebare Notizen") =====
 * Single Source of Truth wie Tags/Links: Properties leben im YAML-Frontmatter-
 * Block der Notiz und werden bei Bedarf geparst — NICHT doppelt im Schema gespeichert. */
export type NotizTyp = "daily" | "meeting" | "project" | "research" | "decision" | "book" | "person" | "topic";
export const NOTIZ_TYPEN: NotizTyp[] = ["daily", "meeting", "project", "research", "decision", "book", "person", "topic"];
export const TYP_LABEL: Record<NotizTyp, string> = {
  daily: "📅 Daily", meeting: "🤝 Meeting", project: "📌 Projekt", research: "🔬 Research",
  decision: "⚖️ Decision", book: "📖 Buch", person: "👤 Person", topic: "🏷 Thema",
};

export interface NotizProps { typ?: NotizTyp; status?: string; projekt?: string; reviewDate?: string; [k: string]: string | undefined }

/** Liest einen führenden YAML-Frontmatter-Block (--- … ---) → props + Body ohne Block. */
export function parseFrontmatter(inhalt: string): { props: NotizProps; body: string } {
  const m = inhalt.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!m) return { props: {}, body: inhalt };
  const props: NotizProps = {};
  for (const zeile of m[1].split(/\r?\n/)) {
    const kv = zeile.match(/^([A-Za-z_][\w-]*)[ \t]*:[ \t]*(.*)$/);
    if (!kv) continue;
    const key = kv[1].toLowerCase().replace(/[-_]/g, "");
    const wert = kv[2].trim().replace(/^["']|["']$/g, "");
    if (!wert) continue;
    if (key === "reviewdate") props.reviewDate = wert;
    else if (key === "typ" || key === "type") props.typ = wert as NotizTyp;
    else if (key === "projekt" || key === "project") props.projekt = wert;
    else props[key] = wert;
  }
  return { props, body: inhalt.slice(m[0].length) };
}

export function notizProps(n: WissenNotiz): NotizProps { return parseFrontmatter(n.inhalt).props; }
export function notizTyp(n: WissenNotiz): NotizTyp | undefined {
  const t = parseFrontmatter(n.inhalt).props.typ;
  return t && (NOTIZ_TYPEN as string[]).includes(t) ? (t as NotizTyp) : undefined;
}

/** Setzt/aktualisiert EIN Frontmatter-Feld, ohne andere Felder oder den Body zu verlieren. */
export function setzeFrontmatterFeld(inhalt: string, key: string, wert: string): string {
  const m = inhalt.match(/^﻿?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  const feld = `${key}: ${wert}`;
  if (!m) return `---\n${feld}\n---\n\n${inhalt}`;
  const block = m[1];
  // key defensiv escapen: die Funktion ist exportiert, ein Feldname mit Regex-
  // Sonderzeichen (z. B. „a(b") würde new RegExp sonst zum Absturz bringen.
  const re = new RegExp(`^${regexEscape(key)}[ \\t]*:.*$`, "mi");
  const neu = re.test(block) ? block.replace(re, feld) : `${block}\n${feld}`;
  return inhalt.slice(0, m.index) + `---\n${neu}\n---\n` + inhalt.slice(m.index! + m[0].length);
}

/** Alle Tags über alle Notizen mit Häufigkeit. */
export function alleTags(notizen: WissenNotiz[]): { tag: string; anzahl: number }[] {
  const map = new Map<string, number>();
  notizen.forEach((n) => parseTags(n.inhalt).forEach((t) => map.set(t, (map.get(t) || 0) + 1)));
  return [...map.entries()].map(([tag, anzahl]) => ({ tag, anzahl })).sort((a, b) => b.anzahl - a.anzahl);
}

function normTitel(t: string): string {
  return t.trim().toLowerCase();
}

export function findeNotiz(notizen: WissenNotiz[], titel: string): WissenNotiz | undefined {
  const q = normTitel(titel);
  return notizen.find((n) => normTitel(n.titel) === q);
}

/** Notizen, die per [[Wikilink]] auf `titel` zeigen. */
export function backlinks(notizen: WissenNotiz[], titel: string): WissenNotiz[] {
  const q = normTitel(titel);
  return notizen.filter((n) => parseWikilinks(n.inhalt).some((l) => normTitel(l) === q));
}

/** neu #16: Unverlinkte Erwähnungen — Notizen, deren Text den Titel als ganzes Wort
 * enthält, ihn aber NICHT als [[Wikilink]] setzen (Obsidian-Muster). Titel < 3 Zeichen
 * werden ignoriert (zu viele Fehltreffer). */
export function unverlinkteErwaehnungen(notizen: WissenNotiz[], titel: string): WissenNotiz[] {
  const t = titel.trim();
  if (t.length < 3) return [];
  const q = normTitel(t);
  const re = new RegExp(`(?<![\\p{L}\\p{N}\\[])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}\\]])`, "iu");
  return notizen.filter((n) => {
    if (n.vorlage || normTitel(n.titel) === q) return false;
    if (parseWikilinks(n.inhalt).some((l) => normTitel(l) === q)) return false; // schon verlinkt
    return re.test(n.inhalt);
  });
}

/** neu #16: eine unverlinkte Erwähnung des Titels zu [[Titel]] machen (erste Fundstelle). */
export function verlinkeErwaehnung(notizId: string, titel: string) {
  return (db: DB) => {
    const r = ros(db);
    const n = r.notizen.find((x) => x.id === notizId);
    if (!n) return;
    const re = new RegExp(`(?<![\\p{L}\\p{N}\\[])(${titel.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?![\\p{L}\\p{N}\\]])`, "iu");
    if (!re.test(n.inhalt)) return;
    sichereNotizVersion(n.id, n.titel, n.inhalt);
    r.notizen = r.notizen.map((x) => (x.id === notizId ? { ...x, inhalt: n.inhalt.replace(re, "[[$1]]"), geaendert: jetzt() } : x));
  };
}

/* ===== Suche ===== */
/** BM25-Relevanzsuche (lokal, keine Embeddings) über Titel+Inhalt — sortiert nach Treffgüte,
 * nicht nur exakter Substring wie zuvor (findet Begriffe auch in anderer Reihenfolge). */
export function sucheNotizen(notizen: WissenNotiz[], q: string): WissenNotiz[] {
  return sucheRelevant(notizen, q, (n) => `${n.titel} ${n.inhalt}`);
}

/* ===== Mutatoren ===== */
export function neueNotiz(titel: string, ordner: WissenOrdner = "inbox", inhalt = "", vorlage = false) {
  const notiz: WissenNotiz = {
    id: uid(),
    titel: titel.trim() || "Ohne Titel",
    inhalt,
    ordner,
    favorit: false,
    vorlage,
    erstellt: jetzt(),
    geaendert: jetzt(),
  };
  return {
    notiz,
    mutator: (db: DB) => {
      const liste = ros(db).notizen;
      // neu #87: Doppel-ID-Schutz — bei einer (seltenen) uid()-Kollision oder
      // beim Anlegen mehrerer Notizen im selben Millisekunden-Fenster eine neue
      // ID ziehen, damit zwei Notizen NIE dieselbe id teilen (bricht sonst
      // Edit/Löschen, das über die id matcht).
      if (liste.some((n) => n.id === notiz.id)) {
        do { notiz.id = uid(); } while (liste.some((n) => n.id === notiz.id));
      }
      ros(db).notizen = [notiz, ...liste];
      emit("notiz.neu", notiz.titel);
    },
  };
}

export function updateNotiz(id: string, patch: Partial<Pick<WissenNotiz, "titel" | "inhalt" | "ordner" | "favorit" | "vorlage">>) {
  return (db: DB) => {
    // 🕰 BRN-005: vor einer Inhalts-Änderung die alte Fassung sichern (lokal, Cap 10).
    if (patch.inhalt !== undefined) {
      const alt = ros(db).notizen.find((n) => n.id === id);
      if (alt && alt.inhalt !== patch.inhalt) sichereNotizVersion(alt.id, alt.titel, alt.inhalt);
    }
    ros(db).notizen = ros(db).notizen.map((n) => (n.id === id ? { ...n, ...patch, geaendert: jetzt() } : n));
  };
}

/** „Löschen" = ins Archiv; endgültig löschen nur aus dem Archiv (Daten-Schutz-Regel). */
export function archiviereNotiz(id: string) {
  return updateNotiz(id, { ordner: "archive" });
}

export function loescheNotizEndgueltig(id: string) {
  return (db: DB) => {
    ros(db).notizen = ros(db).notizen.filter((n) => n.id !== id);
  };
}

/* ===== Daily / Weekly Notes ===== */
export function kalenderwoche(d = new Date()): string {
  // ISO-Woche
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const tag = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - tag);
  const start = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const woche = Math.ceil(((t.getTime() - start.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(woche).padStart(2, "0")}`;
}

export function dailyTitel(d = new Date()): string {
  return `Daily ${iso(d)}`;
}

export function weeklyTitel(d = new Date()): string {
  return `Weekly ${kalenderwoche(d)}`;
}

export const DAILY_TEMPLATE = `#daily

## 🎯 Heute wichtig
- [ ]

## 📓 Notizen

## 🌙 Abend-Rückblick
- Was lief gut?
- Was habe ich gelernt?
`;

export const WEEKLY_TEMPLATE = `#weekly

## Rückblick
- Größter Erfolg:
- Größte Hürde:

## Inbox aufräumen
- [ ] Inbox-Notizen einsortieren

## Nächste Woche
- [ ]
`;

/** 500er #215: {{variablen}} in Vorlagen-Inhalten füllen — beim ERSTELLEN einer
 * Notiz aus einer Vorlage (die Vorlage selbst bleibt unangetastet).
 * Unterstützt: {{datum}} {{datumLang}} {{woche}} {{zeit}} (Groß/Klein egal). */
export function fuelleVorlagenVariablen(text: string, d = new Date()): string {
  const werte: Record<string, string> = {
    datum: iso(d),
    datumlang: d.toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    woche: kalenderwoche(d),
    zeit: `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`,
  };
  return text.replace(/\{\{\s*(datum|datumlang|woche|zeit)\s*\}\}/gi, (_, k: string) => werte[k.toLowerCase()] ?? "");
}

/** Holt die Daily Note eines bestimmten Tages oder legt sie an (idempotent).
 * neu #17: Basis für die „◀ Gestern / Morgen ▶"-Sprungpfeile. */
export function holeOderErstelleDailyFuer(db: DB, d: Date): { id: string; mutator?: (db: DB) => void } {
  const titel = dailyTitel(d);
  const vorhandene = findeNotiz(leseRedOs(db).notizen, titel);
  if (vorhandene) return { id: vorhandene.id };
  const vorlage = leseRedOs(db).notizen.find((n) => n.vorlage && normTitel(n.titel) === "vorlage: daily");
  const { notiz, mutator } = neueNotiz(titel, "inbox", fuelleVorlagenVariablen(vorlage?.inhalt ?? DAILY_TEMPLATE, d));
  return { id: notiz.id, mutator };
}

/** Holt die heutige Daily Note oder legt sie an (idempotent). */
export function holeOderErstelleDaily(db: DB): { id: string; mutator?: (db: DB) => void } {
  return holeOderErstelleDailyFuer(db, new Date());
}

export function holeOderErstelleWeekly(db: DB): { id: string; mutator?: (db: DB) => void } {
  const vorhandene = findeNotiz(leseRedOs(db).notizen, weeklyTitel());
  if (vorhandene) return { id: vorhandene.id };
  const vorlage = leseRedOs(db).notizen.find((n) => n.vorlage && normTitel(n.titel) === "vorlage: weekly");
  const { notiz, mutator } = neueNotiz(weeklyTitel(), "inbox", fuelleVorlagenVariablen(vorlage?.inhalt ?? WEEKLY_TEMPLATE));
  return { id: notiz.id, mutator };
}

/* ===== Analyse: Duplikate & veraltete Notizen ===== */
export function findeDuplikate(notizen: WissenNotiz[]): [WissenNotiz, WissenNotiz][] {
  const map = new Map<string, WissenNotiz>();
  const out: [WissenNotiz, WissenNotiz][] = [];
  for (const n of notizen) {
    if (n.vorlage) continue;
    const key = normTitel(n.titel).replace(/\s+/g, " ");
    const erste = map.get(key);
    if (erste) out.push([erste, n]);
    else map.set(key, n);
  }
  return out;
}

/** 500er #206: Zwei Notizen verschmelzen — Quelle wird an die Ziel-Notiz
 * angehängt (mit Trennlinie + Herkunft-Überschrift), die alte Ziel-Fassung als
 * Version gesichert, die Quelle ins Archiv geschoben (nie hart gelöscht). */
export function verschmelzeNotizen(zielId: string, quelleId: string) {
  return (db: DB) => {
    const r = ros(db);
    const ziel = r.notizen.find((n) => n.id === zielId);
    const quelle = r.notizen.find((n) => n.id === quelleId);
    if (!ziel || !quelle || ziel.id === quelle.id) return;
    sichereNotizVersion(ziel.id, ziel.titel, ziel.inhalt);
    const neu = `${ziel.inhalt.replace(/\s*$/, "")}\n\n---\n## Aus „${quelle.titel}"\n\n${quelle.inhalt}`;
    r.notizen = r.notizen.map((n) =>
      n.id === zielId ? { ...n, inhalt: neu, geaendert: jetzt() }
        : n.id === quelleId ? { ...n, ordner: "archive" as WissenOrdner, geaendert: jetzt() }
        : n);
  };
}

/** 500er #212: Daily-Note-Streak + Kalender — welche der letzten `tage` Tage
 * haben eine Daily Note, plus die aktuelle Serie (heute optional offen). */
export function dailyStreakInfo(notizen: WissenNotiz[], tage = 35): { tage: { iso: string; hat: boolean }[]; streak: number } {
  const vorhanden = new Set(
    notizen.filter((n) => !n.vorlage && /^Daily \d{4}-\d{2}-\d{2}$/.test(n.titel))
      .map((n) => n.titel.slice(6)));
  const liste: { iso: string; hat: boolean }[] = [];
  for (let i = tage - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = iso(d);
    liste.push({ iso: key, hat: vorhanden.has(key) });
  }
  // Streak: von heute (oder gestern, falls heute noch offen) rückwärts zählen
  let streak = 0;
  let start = vorhanden.has(iso(new Date())) ? 0 : 1;
  for (let i = start; ; i++) {
    if (vorhanden.has(iso(new Date(Date.now() - i * 86400000)))) streak++;
    else break;
  }
  return { tage: liste, streak };
}

export function findeVeraltete(notizen: WissenNotiz[], tage = 90): WissenNotiz[] {
  const grenze = Date.now() - tage * 86400000;
  return notizen.filter(
    (n) => !n.vorlage && n.ordner !== "archive" && new Date(n.geaendert).getTime() < grenze
  );
}

/** Offene Aufgaben (`- [ ] …`) aus allen Notizen ziehen. */
export function offeneAufgaben(notizen: WissenNotiz[]): { notizId: string; notizTitel: string; text: string }[] {
  const out: { notizId: string; notizTitel: string; text: string }[] = [];
  for (const n of notizen) {
    if (n.vorlage || n.ordner === "archive") continue;
    for (const m of n.inhalt.matchAll(/^\s*[-*] \[ \] (.+)$/gm)) {
      const text = m[1].trim();
      if (text) out.push({ notizId: n.id, notizTitel: n.titel, text });
    }
  }
  return out;
}

/** Isolierte Notizen: keine ausgehenden [[Links]] UND keine Backlinks
 * (Vault-Manager-Doktrin: „keine Informationsinseln"). Daily/Weekly/
 * Vorlagen/Archiv bleiben aussen vor. */
export function isolierteNotizen(notizen: WissenNotiz[]): WissenNotiz[] {
  const echte = notizen.filter((n) => !n.vorlage && n.ordner !== "archive");
  return echte.filter((n) => {
    if (/^(Daily|Weekly) /.test(n.titel)) return false;
    const ausgehend = parseWikilinks(n.inhalt).length > 0;
    const eingehend = backlinks(echte, n.titel).length > 0;
    return !ausgehend && !eingehend;
  });
}

/* ===== Graph ===== */
export interface GraphKnoten {
  id: string; // Notiz-ID oder "ghost:<titel>" für noch nicht existierende Ziele
  titel: string;
  ordner: WissenOrdner | "ghost";
  grad: number; // Anzahl Verbindungen (für Knotengröße)
}

export interface GraphKante {
  von: string;
  zu: string;
}

export function graphDaten(notizen: WissenNotiz[]): { knoten: GraphKnoten[]; kanten: GraphKante[] } {
  const echte = notizen.filter((n) => !n.vorlage);
  const knoten = new Map<string, GraphKnoten>();
  const kanten: GraphKante[] = [];
  echte.forEach((n) => knoten.set(n.id, { id: n.id, titel: n.titel, ordner: n.ordner, grad: 0 }));

  for (const n of echte) {
    for (const linkTitel of parseWikilinks(n.inhalt)) {
      const ziel = findeNotiz(echte, linkTitel);
      const zielId = ziel ? ziel.id : `ghost:${normTitel(linkTitel)}`;
      if (!ziel && !knoten.has(zielId)) {
        knoten.set(zielId, { id: zielId, titel: linkTitel, ordner: "ghost", grad: 0 });
      }
      if (zielId === n.id) continue;
      kanten.push({ von: n.id, zu: zielId });
      knoten.get(n.id)!.grad++;
      knoten.get(zielId)!.grad++;
    }
  }
  return { knoten: [...knoten.values()], kanten };
}

/** Kleines Force-Layout (eigenes, keine Bibliothek): liefert Positionen 0..1. */
export function layoutGraph(
  knoten: GraphKnoten[],
  kanten: GraphKante[]
): Map<string, { x: number; y: number }> {
  const pos = new Map<string, { x: number; y: number; vx: number; vy: number }>();
  // deterministischer Start auf einem Kreis (stabil über Renders)
  knoten.forEach((k, i) => {
    const w = (i / Math.max(1, knoten.length)) * Math.PI * 2;
    pos.set(k.id, { x: 0.5 + 0.38 * Math.cos(w), y: 0.5 + 0.38 * Math.sin(w), vx: 0, vy: 0 });
  });
  const index = new Map(knoten.map((k) => [k.id, k]));
  for (let iter = 0; iter < 220; iter++) {
    // Abstoßung
    for (const a of knoten) {
      const pa = pos.get(a.id)!;
      for (const b of knoten) {
        if (a.id >= b.id) continue;
        const pb = pos.get(b.id)!;
        let dx = pa.x - pb.x, dy = pa.y - pb.y;
        const d2 = Math.max(0.0004, dx * dx + dy * dy);
        const f = 0.0035 / d2;
        const d = Math.sqrt(d2);
        dx /= d; dy /= d;
        pa.vx += dx * f; pa.vy += dy * f;
        pb.vx -= dx * f; pb.vy -= dy * f;
      }
    }
    // Anziehung entlang Kanten
    for (const k of kanten) {
      const pa = pos.get(k.von), pb = pos.get(k.zu);
      if (!pa || !pb) continue;
      const dx = pb.x - pa.x, dy = pb.y - pa.y;
      const f = 0.02;
      pa.vx += dx * f; pa.vy += dy * f;
      pb.vx -= dx * f; pb.vy -= dy * f;
    }
    // Zentrum + Dämpfung + Schrittbegrenzung
    for (const k of knoten) {
      const p = pos.get(k.id)!;
      p.vx += (0.5 - p.x) * 0.005;
      p.vy += (0.5 - p.y) * 0.005;
      p.x += Math.max(-0.03, Math.min(0.03, p.vx));
      p.y += Math.max(-0.03, Math.min(0.03, p.vy));
      p.vx *= 0.55; p.vy *= 0.55;
      p.x = Math.min(0.97, Math.max(0.03, p.x));
      p.y = Math.min(0.97, Math.max(0.03, p.y));
    }
    void index;
  }
  const out = new Map<string, { x: number; y: number }>();
  pos.forEach((p, id) => out.set(id, { x: p.x, y: p.y }));
  return out;
}

/* ===== Start-Vorlagen (einmalig gesät) ===== */
export function seedVorlagen() {
  return (db: DB) => {
    const r = ros(db);
    const mk = (titel: string, inhalt: string): WissenNotiz => ({
      id: uid(), titel, inhalt, ordner: "resources", favorit: false, vorlage: true,
      erstellt: jetzt(), geaendert: jetzt(),
    });
    // Nachzügler-Vorlagen: einzeln idempotent, kommen auch bei Bestandsnutzern an (500er #294).
    if (!r.notizen.some((n) => n.vorlage && n.titel === "Vorlage: Arzt-Termin")) {
      r.notizen = [
        mk("Vorlage: Arzt-Termin", "---\ntyp: meeting\nstatus: offen\n---\n\n#arzt\n\n## Termin\nWann: \nWo: \n\n## Meine Fragen\n- \n- \n\n## Symptome / seit wann\n- \n\n## Aktuelle Medikamente\n- \n\n## Antworten & nächste Schritte\n- [ ] \n"),
        ...r.notizen,
      ];
    }
    if (r.notizen.some((n) => n.vorlage && n.titel !== "Vorlage: Arzt-Termin")) return;
    r.notizen = [
      mk("Vorlage: Daily", DAILY_TEMPLATE),
      mk("Vorlage: Weekly", WEEKLY_TEMPLATE),
      mk("Vorlage: Projekt", "---\ntyp: project\nstatus: aktiv\n---\n\n#projekt\n\n## Ziel\n\n## Nächste Schritte\n- [ ] \n\n## Notizen\n"),
      mk("Vorlage: Fach-Notiz", "---\ntyp: topic\n---\n\n#schule\n\n## Thema\n\n## Kernpunkte\n- \n\n## Beispiele\n\n## Fragen an [[RED Teacher]]\n- \n"),
      mk("Vorlage: Meeting", "---\ntyp: meeting\nstatus: raw\nprojekt: \n---\n\n#meeting\n\n## Ziel\n\n## Teilnehmer\n- [[Name]]\n\n## Rohnotizen\n\n## Entscheidungen\n\n## Action Items\n- [ ] \n\n## Offene Fragen\n- \n"),
      mk("Vorlage: Research", "---\ntyp: research\nstatus: offen\n---\n\n#research\n\n## Quelle\n\n## Kernaussagen\n- \n\n## Relevante Claims\n- \n\n## Offene Fragen\n- \n\n## Verknüpfte Notizen\n- [[…]]\n"),
      mk("Vorlage: Decision", "---\ntyp: decision\nstatus: offen\n---\n\n#decision\n\n## Situation\n\n## Optionen\n- \n\n## Annahmen\n- \n\n## Risiken\n- \n\n## Entscheidung\n\n## Erwartetes Ergebnis\n\n## Rückblick (später)\n"),
      ...r.notizen,
    ];
  };
}
