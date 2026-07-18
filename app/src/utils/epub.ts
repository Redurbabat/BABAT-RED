/* 📕 EPUB → Text (LX-074) — OHNE Fremdpaket.
 * EPUB ist ein ZIP mit XHTML-Kapiteln. Dieser minimale ZIP-LESER kann genau
 * das, was der Reader braucht: Central Directory parsen, Einträge entpacken
 * (Methode 0 = stored direkt, Methode 8 = deflate über die Browser-API
 * DecompressionStream("deflate-raw")). Ehrlich: nur Text — keine Bilder,
 * keine Styles, keine verschlüsselten/DRM-EPUBs. */

const TEXT_KAPPE = 200_000;

interface ZipEintrag { name: string; methode: number; groesse: number; offset: number }

function leseCentralDirectory(buf: ArrayBuffer): ZipEintrag[] {
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  // End-of-Central-Directory (Signatur 0x06054b50) von hinten suchen
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 22 - 65_536); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Kein gültiges ZIP/EPUB (End-of-Central-Directory fehlt)");
  const anzahl = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true); // Offset des Central Directory
  const eintraege: ZipEintrag[] = [];
  const dec = new TextDecoder();
  for (let i = 0; i < anzahl; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break; // Central-Header-Signatur
    const methode = dv.getUint16(p + 10, true);
    const groesse = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extraLen = dv.getUint16(p + 30, true);
    const kommLen = dv.getUint16(p + 32, true);
    const offset = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
    eintraege.push({ name, methode, groesse, offset });
    p += 46 + nameLen + extraLen + kommLen;
  }
  return eintraege;
}

async function entpacke(buf: ArrayBuffer, e: ZipEintrag): Promise<Uint8Array> {
  const dv = new DataView(buf);
  if (dv.getUint32(e.offset, true) !== 0x04034b50) throw new Error("Lokaler ZIP-Header defekt");
  // Namens-/Extra-Länge aus dem LOKALEN Header (kann vom Central abweichen)
  const nameLen = dv.getUint16(e.offset + 26, true);
  const extraLen = dv.getUint16(e.offset + 28, true);
  const komprimiert = dv.getUint32(e.offset + 18, true);
  const start = e.offset + 30 + nameLen + extraLen;
  const roh = new Uint8Array(buf, start, komprimiert || e.groesse);
  if (e.methode === 0) return roh.slice();
  if (e.methode === 8) {
    const strom = new Blob([roh.slice()]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(strom).arrayBuffer());
  }
  throw new Error(`ZIP-Methode ${e.methode} nicht unterstützt`);
}

/** HTML/XHTML → Lesetext: Skript/Style raus, Block-Enden = Zeilenumbruch, Tags weg. */
function htmlZuText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|section|blockquote)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** 500er #136: EPUB → Kapitel-Liste (Titel aus <title>/<h1–3>, sonst Dateiname).
 * Gleiche ehrliche Grenzen wie epubZuText: nur Text, Archiv-Reihenfolge. */
export async function epubKapitel(buf: ArrayBuffer): Promise<{ titel: string; text: string }[]> {
  const eintraege = leseCentralDirectory(buf)
    .filter((e) => /\.(x?html?)$/i.test(e.name) && !/(toc|nav|cover)\.x?html?$/i.test(e.name));
  const dec = new TextDecoder();
  const out: { titel: string; text: string }[] = [];
  for (const e of eintraege) {
    if (out.length >= 200) break;
    const html = dec.decode(await entpacke(buf, e));
    const text = htmlZuText(html);
    if (!text) continue;
    const roh = html.match(/<title[^>]*>([^<]{1,120})<\/title>/i)?.[1]
      ?? html.match(/<h[1-3][^>]*>([^<]{1,120})<\/h[1-3]>/i)?.[1]
      ?? e.name.replace(/^.*\//, "").replace(/\.x?html?$/i, "");
    out.push({ titel: htmlZuText(roh).slice(0, 80) || e.name, text: text.slice(0, TEXT_KAPPE) });
  }
  return out;
}

/** EPUB-Datei → reiner Lesetext (Kapitel in Archiv-Reihenfolge, Kappe 200k). */
export async function epubZuText(buf: ArrayBuffer): Promise<string> {
  const kapitel = leseCentralDirectory(buf)
    .filter((e) => /\.(x?html?)$/i.test(e.name) && !/(toc|nav|cover)\.x?html?$/i.test(e.name));
  if (kapitel.length === 0) throw new Error("Keine Text-Kapitel im EPUB gefunden");
  const dec = new TextDecoder();
  const teile: string[] = [];
  let laenge = 0;
  for (const e of kapitel) {
    if (laenge > TEXT_KAPPE) break;
    const text = htmlZuText(dec.decode(await entpacke(buf, e)));
    if (text) { teile.push(text); laenge += text.length; }
  }
  return teile.join("\n\n").slice(0, TEXT_KAPPE);
}
