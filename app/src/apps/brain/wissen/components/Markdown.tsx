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
  // Reihenfolge: Wikilink | Code | Bold | Italic | Bild | Link | Tag
  // (Bild VOR Link, sonst frisst die Link-Regex das ![alt](url) ab dem `[`.)
  const re = /\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|!\[([^\]]*)\]\((https?:[^)]+)\)|\[([^\]]+)\]\((https?:[^)]+)\)|(^|[\s(])#([\p{L}\p{N}_/-]+)/gu;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      const titel = m[1].trim();
      const anzeige = (m[2] ?? titel).trim() || titel;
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
    } else if (m[7] !== undefined) {
      // 500er #210: Bild per URL — nur der Link ist gespeichert, geladen wird beim Lesen.
      out.push(
        <img key={key++} src={m[7]} alt={m[6] || "Bild"} loading="lazy"
          style={{ maxWidth: "100%", borderRadius: 8, display: "block", margin: "6px 0" }} />
      );
    } else if (m[8] !== undefined) {
      out.push(
        <a key={key++} href={m[9]} target="_blank" rel="noopener noreferrer">{m[8]}</a>
      );
    } else if (m[11] !== undefined) {
      out.push(m[10]);
      out.push(<span key={key++} className="md-tag">#{m[11]}</span>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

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

    if (z.startsWith("> ")) {
      bloecke.push(<blockquote key={key++}>{inline(z.slice(2), onWikilink)}</blockquote>);
      i++;
      continue;
    }

    // 500er #209: Pipe-Tabellen light — | A | B | Zeilen, optionale |---|-Trennzeile.
    if (/^\s*\|.+\|\s*$/.test(z)) {
      const rohZeilen: string[] = [];
      while (i < zeilen.length && /^\s*\|.+\|\s*$/.test(zeilen[i])) rohZeilen.push(zeilen[i++]);
      const zellen = (r: string) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const istTrenner = (r: string) => zellen(r).every((c) => /^:?-{2,}:?$/.test(c));
      const kopf = rohZeilen.length > 1 && istTrenner(rohZeilen[1]) ? zellen(rohZeilen[0]) : null;
      const koerper = (kopf ? rohZeilen.slice(2) : rohZeilen).filter((r) => !istTrenner(r)).map(zellen);
      bloecke.push(
        <div key={key++} style={{ overflowX: "auto", margin: "8px 0" }}>
          <table className="md-tabelle" style={{ borderCollapse: "collapse", fontSize: 13 }}>
            {kopf && (
              <thead>
                <tr>{kopf.map((c, ci) => <th key={ci} style={{ border: "1px solid var(--border-c)", padding: "4px 10px", textAlign: "left" }}>{inline(c, onWikilink)}</th>)}</tr>
              </thead>
            )}
            <tbody>
              {koerper.map((r, ri) => (
                <tr key={ri}>{r.map((c, ci) => <td key={ci} style={{ border: "1px solid var(--border-c)", padding: "4px 10px" }}>{inline(c, onWikilink)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Checkbox / Liste (Block sammeln)
    const cb = z.match(/^\s*[-*] \[([ x])\] (.*)$/);
    const li = !cb && z.match(/^\s*[-*] (.+)$/);
    if (cb || li) {
      const items: React.ReactNode[] = [];
      while (i < zeilen.length) {
        const zi = zeilen[i];
        const cbi = zi.match(/^\s*[-*] \[([ x])\] (.*)$/);
        const lii = !cbi && zi.match(/^\s*[-*] (.+)$/);
        if (cbi) {
          const zeilenIndex = i;
          const checked = cbi[1] === "x";
          items.push(
            <li key={key++} className="md-check">
              <label style={{ display: "flex", gap: 8, alignItems: "baseline", cursor: onToggleCheckbox ? "pointer" : "default" }}>
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly={!onToggleCheckbox}
                  onChange={() => onToggleCheckbox?.(zeilenIndex, !checked)}
                />
                <span style={checked ? { textDecoration: "line-through", color: "var(--muted-c)" } : undefined}>
                  {inline(cbi[2], onWikilink)}
                </span>
              </label>
            </li>
          );
        } else if (lii) {
          items.push(<li key={key++}>{inline(lii[1], onWikilink)}</li>);
        } else break;
        i++;
      }
      bloecke.push(<ul key={key++} style={{ margin: "6px 0 6px 4px", paddingLeft: 18 }}>{items}</ul>);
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
  zeilen[zeilenIndex] = zeilen[zeilenIndex].replace(/\[([ x])\]/, neu ? "[x]" : "[ ]");
  return zeilen.join("\n");
}

/* 📋 Codeblock mit Copy-Knopf (500er #211). */
function CodeBlock({ code }: { code: string }) {
  const [kopiert, setKopiert] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <button
        aria-label="Code kopieren"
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
