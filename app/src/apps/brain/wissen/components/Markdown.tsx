import type React from "react";
import { Fragment, useState } from "react";

/* ============================================================
 * Eigener Mini-Markdown-Renderer (bewusst ohne Bibliothek).
 * Unterstützt: # ## ### Überschriften, - / * Listen, - [ ] Checkboxen,
 * > Zitate, ``` Codeblöcke, `code`, **fett**, *kursiv*, [Text](url),
 * [[Wikilinks]], --- Trennlinie, #tags (dezent hervorgehoben).
 * ============================================================ */

interface Props {
  text: string;
  onWikilink?: (titel: string) => void;
  onToggleCheckbox?: (zeilenIndex: number, neu: boolean) => void;
}

function inline(text: string, onWikilink?: (t: string) => void): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  // Reihenfolge: Wikilink | Code | Bold | Italic | ~~Strike~~ | ==Highlight== | Bild | Link | Tag | blanke URL
  // (Bild VOR Link, sonst frisst die Link-Regex das ![alt](url) ab dem `[`.
  //  Blanke URL zuletzt — Markdown-Links/Bilder werden vorher konsumiert, also nie doppelt verlinkt.)
  const re = /\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|~~([^~]+)~~|==([^=]+)==|!\[([^\]]*)\]\((https?:[^)]+)\)|\[([^\]]+)\]\((https?:[^)]+)\)|(^|[\s(])#([\p{L}\p{N}_/-]+)|(https?:\/\/[^\s<>()[\]]+)/gu;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      // Abschnitts-Anker (#Heading) vom Titel trennen: Navigation zielt auf die Notiz.
      const roh = m[1].trim();
      const titel = roh.split("#")[0].trim() || roh;
      const anzeige = (m[2] ?? roh).trim() || titel;
      out.push(
        <a key={key++} className="wikilink" onClick={(e) => { e.preventDefault(); onWikilink?.(titel); }} href="#">
          {anzeige}
        </a>
      );
    } else if (m[3] !== undefined) {
      out.push(<code key={key++}>{m[3]}</code>);
    } else if (m[4] !== undefined) {
      out.push(<strong key={key++}>{inline(m[4], onWikilink)}</strong>);
    } else if (m[5] !== undefined) {
      out.push(<em key={key++}>{inline(m[5], onWikilink)}</em>);
    } else if (m[6] !== undefined) {
      // neu #2: ~~durchgestrichen~~
      out.push(<del key={key++}>{inline(m[6], onWikilink)}</del>);
    } else if (m[7] !== undefined) {
      // neu #10: ==markiert== (Highlight)
      out.push(<mark key={key++} className="md-mark">{inline(m[7], onWikilink)}</mark>);
    } else if (m[9] !== undefined) {
      // 500er #210: Bild per URL — nur der Link ist gespeichert, geladen wird beim Lesen.
      out.push(
        <img key={key++} src={m[9]} alt={m[8] || "Bild"} loading="lazy"
          style={{ maxWidth: "100%", borderRadius: 8, display: "block", margin: "6px 0" }} />
      );
    } else if (m[10] !== undefined) {
      out.push(
        <a key={key++} href={m[11]} target="_blank" rel="noopener noreferrer">{m[10]}</a>
      );
    } else if (m[13] !== undefined) {
      out.push(m[12]);
      out.push(<span key={key++} className="md-tag">#{m[13]}</span>);
    } else if (m[14] !== undefined) {
      // Blanke URL im Fließtext automatisch klickbar machen (Editor-Komfort).
      // Satzzeichen am Ende (. , ; : ! ?) gehören nicht zur URL.
      let url = m[14];
      const schwanz = url.match(/[.,;:!?]+$/)?.[0] ?? "";
      if (schwanz) url = url.slice(0, url.length - schwanz.length);
      out.push(<a key={key++} href={url} target="_blank" rel="noopener noreferrer">{url}</a>);
      if (schwanz) out.push(schwanz);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* neu #1/#3: Listen-Parser — Bullet (-/*), nummeriert (1.) und Checkboxen,
 * mit Verschachtelung nach Einrückung (2 Leerzeichen = eine Ebene). */
interface ListItem { indent: number; ordered: boolean; check: null | boolean; text: string; zeile: number; }
const LIST_RE = /^(\s*)([-*]|\d+[.)]) (?:\[([ xX])\] )?(.*)$/;

function sammleListe(zeilen: string[], start: number): { items: ListItem[]; next: number } {
  const items: ListItem[] = [];
  let i = start;
  while (i < zeilen.length) {
    const m = zeilen[i].match(LIST_RE);
    if (!m) break;
    items.push({
      indent: m[1].replace(/\t/g, "  ").length,
      ordered: /\d/.test(m[2]),
      check: m[3] === undefined ? null : m[3].toLowerCase() === "x",
      text: m[4],
      zeile: i,
    });
    i++;
  }
  return { items, next: i };
}

function ListenEbene({ items, pos, baseIndent, onWikilink, onToggleCheckbox }: {
  items: ListItem[]; pos: number; baseIndent: number;
  onWikilink?: (t: string) => void; onToggleCheckbox?: (z: number, neu: boolean) => void;
}): { node: React.ReactNode; next: number } {
  const kinder: React.ReactNode[] = [];
  let ordered = false;
  let p = pos;
  let k = 0;
  while (p < items.length && items[p].indent >= baseIndent) {
    if (items[p].indent > baseIndent) break; // gehört zur tieferen Ebene (vom Elternteil eingesammelt)
    const it = items[p];
    if (kinder.length === 0) ordered = it.ordered;
    p++;
    let child: React.ReactNode = null;
    if (p < items.length && items[p].indent > it.indent) {
      const sub = ListenEbene({ items, pos: p, baseIndent: items[p].indent, onWikilink, onToggleCheckbox });
      child = sub.node; p = sub.next;
    }
    const inhalt = it.check !== null ? (
      <label style={{ display: "flex", gap: 8, alignItems: "baseline", cursor: onToggleCheckbox ? "pointer" : "default" }}>
        <input type="checkbox" checked={it.check} readOnly={!onToggleCheckbox}
          onChange={() => onToggleCheckbox?.(it.zeile, !it.check)} />
        <span style={it.check ? { textDecoration: "line-through", color: "var(--muted-c)" } : undefined}>{inline(it.text, onWikilink)}</span>
      </label>
    ) : inline(it.text, onWikilink);
    kinder.push(<li key={k++} className={it.check !== null ? "md-check" : undefined}>{inhalt}{child}</li>);
  }
  const Tag = ordered ? "ol" : "ul";
  return { node: <Tag style={{ margin: "6px 0 6px 4px", paddingLeft: 20 }}>{kinder}</Tag>, next: p };
}

const CALLOUT: Record<string, { ico: string; farbe: string; label: string }> = {
  // Basis-Palette: Stahl/Gold für neutrale Hinweise, Statusfarben (grün/amber/rot)
  // behalten ihre semantische Bedeutung (RED Visual Standard §3).
  info: { ico: "ℹ️", farbe: "#8fa5ae", label: "Info" },
  note: { ico: "📝", farbe: "#e0404d", label: "Notiz" },
  tip: { ico: "💡", farbe: "#34d399", label: "Tipp" },
  warn: { ico: "⚠️", farbe: "#fbbf24", label: "Achtung" },
  warning: { ico: "⚠️", farbe: "#fbbf24", label: "Achtung" },
  danger: { ico: "🛑", farbe: "#f87171", label: "Gefahr" },
  // Weitere Obsidian-Typen (+ deutsche Aliasse) — additiv, Unbekanntes fällt auf „note".
  quote: { ico: "❝", farbe: "#8fa5ae", label: "Zitat" },
  zitat: { ico: "❝", farbe: "#8fa5ae", label: "Zitat" },
  question: { ico: "❓", farbe: "#e0404d", label: "Frage" },
  frage: { ico: "❓", farbe: "#e0404d", label: "Frage" },
  success: { ico: "✅", farbe: "#34d399", label: "Erfolg" },
  erfolg: { ico: "✅", farbe: "#34d399", label: "Erfolg" },
  fail: { ico: "❌", farbe: "#f87171", label: "Fehler" },
  error: { ico: "❌", farbe: "#f87171", label: "Fehler" },
  fehler: { ico: "❌", farbe: "#f87171", label: "Fehler" },
  example: { ico: "📋", farbe: "#8fa5ae", label: "Beispiel" },
  beispiel: { ico: "📋", farbe: "#8fa5ae", label: "Beispiel" },
  todo: { ico: "☑️", farbe: "#e0404d", label: "To-do" },
  abstract: { ico: "📄", farbe: "#8fa5ae", label: "Zusammenfassung" },
};

export function Markdown({ text, onWikilink, onToggleCheckbox }: Props) {
  const zeilen = text.split("\n");
  const bloecke: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < zeilen.length) {
    const z = zeilen[i];

    // Codeblock
    if (z.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < zeilen.length && !zeilen[i].startsWith("```")) code.push(zeilen[i++]);
      i++; // schließendes ```
      bloecke.push(<CodeBlock key={key++} code={code.join("\n")} />);
      continue;
    }

    // Überschriften
    const h = z.match(/^(#{1,3}) (.+)$/);
    if (h) {
      const T = (["h2", "h3", "h4"] as const)[h[1].length - 1];
      bloecke.push(<T key={key++}>{inline(h[2], onWikilink)}</T>);
      i++;
      continue;
    }

    if (/^\s*---+\s*$/.test(z)) {
      bloecke.push(<hr key={key++} />);
      i++;
      continue;
    }

    // 500er #210: Bild per URL — ![Alt](https://…) als eigene Zeile.
    // Kein Upload, nur Link; no-referrer, damit die Ziel-Seite keine Herkunft sieht.
    const bild = z.match(/^\s*!\[([^\]]*)\]\((https?:[^)\s]+)\)\s*$/);
    if (bild) {
      bloecke.push(
        <img key={key++} src={bild[2]} alt={bild[1] || "Bild"} loading="lazy" referrerPolicy="no-referrer"
          style={{ maxWidth: "100%", borderRadius: 12, margin: "6px 0" }} data-e2e="md-bild" />
      );
      i++;
      continue;
    }

    // neu #6: Callout-Blöcke `> [!info] Titel` + Folgezeilen `> …`
    const co = z.match(/^>\s*\[!(\w+)\]\s*(.*)$/);
    if (co) {
      const art = CALLOUT[co[1].toLowerCase()] ?? CALLOUT.note;
      const rumpf: string[] = [];
      i++;
      while (i < zeilen.length && /^>\s?/.test(zeilen[i])) { rumpf.push(zeilen[i].replace(/^>\s?/, "")); i++; }
      bloecke.push(
        <div key={key++} className="md-callout" style={{ borderLeft: `3px solid ${art.farbe}`, background: "var(--panel-2, rgba(255,255,255,0.04))", borderRadius: 8, padding: "8px 12px", margin: "8px 0" }}>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: art.farbe, marginBottom: rumpf.length ? 4 : 0 }}>{art.ico} {co[2].trim() || art.label}</div>
          {rumpf.map((r, ri) => <div key={ri} style={{ fontSize: 13 }}>{inline(r, onWikilink)}</div>)}
        </div>
      );
      continue;
    }

    if (z.startsWith("> ")) {
      const zitat: string[] = [];
      while (i < zeilen.length && zeilen[i].startsWith("> ")) { zitat.push(zeilen[i].slice(2)); i++; }
      bloecke.push(<blockquote key={key++}>{zitat.map((zz, zi) => <div key={zi}>{inline(zz, onWikilink)}</div>)}</blockquote>);
      continue;
    }

    // 500er #209: Pipe-Tabellen light — | A | B | Zeilen, optionale |---|-Trennzeile.
    if (/^\s*\|.+\|\s*$/.test(z)) {
      const rohZeilen: string[] = [];
      while (i < zeilen.length && /^\s*\|.+\|\s*$/.test(zeilen[i])) rohZeilen.push(zeilen[i++]);
      const zellen = (r: string) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const istTrenner = (r: string) => zellen(r).every((c) => /^:?-{2,}:?$/.test(c));
      const kopf = rohZeilen.length > 1 && istTrenner(rohZeilen[1]) ? zellen(rohZeilen[0]) : null;
      // Spalten-Ausrichtung aus der Trennzeile: :--- links, ---: rechts, :---: zentriert.
      const ausricht: (React.CSSProperties["textAlign"])[] = kopf
        ? zellen(rohZeilen[1]).map((s) => {
            const l = s.startsWith(":"), r = s.endsWith(":");
            return l && r ? "center" : r ? "right" : l ? "left" : undefined;
          })
        : [];
      const koerper = (kopf ? rohZeilen.slice(2) : rohZeilen).filter((r) => !istTrenner(r)).map(zellen);
      bloecke.push(
        <div key={key++} style={{ overflowX: "auto", margin: "8px 0" }}>
          <table className="md-tabelle" style={{ borderCollapse: "collapse", fontSize: 13 }}>
            {kopf && (
              <thead>
                <tr>{kopf.map((c, ci) => <th key={ci} scope="col" style={{ border: "1px solid var(--border-c)", padding: "4px 10px", textAlign: ausricht[ci] ?? "left" }}>{inline(c, onWikilink)}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {koerper.map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci} style={{ border: "1px solid var(--border-c)", padding: "4px 10px", textAlign: ausricht[ci] }}>{inline(c, onWikilink)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // neu #1/#3: Listen (Bullet/nummeriert/Checkbox) mit Verschachtelung
    if (LIST_RE.test(z)) {
      const { items, next } = sammleListe(zeilen, i);
      const basis = Math.min(...items.map((it) => it.indent));
      const { node } = ListenEbene({ items, pos: 0, baseIndent: basis, onWikilink, onToggleCheckbox });
      bloecke.push(<Fragment key={key++}>{node}</Fragment>);
      i = next;
      continue;
    }

    if (!z.trim()) {
      bloecke.push(<Fragment key={key++}> </Fragment>);
      i++;
      continue;
    }

    bloecke.push(<p key={key++} style={{ margin: "6px 0" }}>{inline(z, onWikilink)}</p>);
    i++;
  }

  return <div className="markdown">{bloecke}</div>;
}

/** Checkbox in einer Markdown-Zeile umschalten (fürs Speichern). */
export function toggleCheckboxInText(text: string, zeilenIndex: number, neu: boolean): string {
  const zeilen = text.split("\n");
  if (zeilenIndex < 0 || zeilenIndex >= zeilen.length) return text;
  zeilen[zeilenIndex] = zeilen[zeilenIndex].replace(/\[([ xX])\]/, neu ? "[x]" : "[ ]");
  return zeilen.join("\n");
}

/* 📋 Codeblock mit Copy-Knopf (500er #211). */
function CodeBlock({ code }: { code: string }) {
  const [kopiert, setKopiert] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button
        aria-label="Code kopieren" title="Code kopieren"
        onClick={() => {
          void navigator.clipboard?.writeText(code);
          setKopiert(true);
          window.setTimeout(() => setKopiert(false), 1500);
        }}
        style={{ position: "absolute", top: 6, right: 6, fontSize: 11, padding: "2px 8px", opacity: 0.8 }}
      >{kopiert ? "✓ kopiert" : "📋"}</button>
      <pre><code>{code}</code></pre>
    </div>
  );
}
