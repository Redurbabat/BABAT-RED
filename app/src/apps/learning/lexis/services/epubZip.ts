/* 📦 Minimaler ZIP-Reader für EPUB (kein jszip nötig — "keine unnötigen
 * Bibliotheken", Nutzer-Regel). EPUB ist ein ZIP-Container; wir lesen nur,
 * was der Reader braucht: alle Dateinamen + Entpacken einzelner Einträge
 * (STORED oder DEFLATE via die Browser-native DecompressionStream API). */

interface ZipEntry {
  name: string;
  method: number; // 0 = stored, 8 = deflate
  localHeaderOffset: number;
  compressedSize: number;
}

const EOCD_SIG = 0x06054b50;
const CENTRAL_SIG = 0x02014b50;
const LOCAL_SIG = 0x04034b50;

function findEocd(bytes: DataView): number {
  const max = Math.min(bytes.byteLength, 65557); // EOCD + max. Kommentarlänge
  for (let i = bytes.byteLength - 22; i >= bytes.byteLength - max && i >= 0; i--) {
    if (bytes.getUint32(i, true) === EOCD_SIG) return i;
  }
  throw new Error("Kein gültiges ZIP/EPUB (End-of-Central-Directory fehlt).");
}

function leseZentralVerzeichnis(buf: ArrayBuffer): ZipEntry[] {
  const view = new DataView(buf);
  const eocd = findEocd(view);
  const anzahl = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const entries: ZipEntry[] = [];
  for (let i = 0; i < anzahl; i++) {
    if (view.getUint32(offset, true) !== CENTRAL_SIG) break;
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localHeaderOffset = view.getUint32(offset + 42, true);
    const nameBytes = new Uint8Array(buf, offset + 46, nameLen);
    const name = new TextDecoder("utf-8").decode(nameBytes);
    entries.push({ name, method, localHeaderOffset, compressedSize });
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

async function entpacke(buf: ArrayBuffer, entry: ZipEntry): Promise<Uint8Array> {
  const view = new DataView(buf);
  const o = entry.localHeaderOffset;
  if (view.getUint32(o, true) !== LOCAL_SIG) throw new Error(`Beschädigter ZIP-Eintrag: ${entry.name}`);
  const nameLen = view.getUint16(o + 26, true);
  const extraLen = view.getUint16(o + 28, true);
  const dataStart = o + 30 + nameLen + extraLen;
  const raw = new Uint8Array(buf, dataStart, entry.compressedSize);
  if (entry.method === 0) return raw; // STORED
  if (entry.method === 8) {
    // DEFLATE — Browser-native, kein Zusatz-Paket nötig.
    const ds = new DecompressionStream("deflate-raw");
    const stream = new Blob([raw]).stream().pipeThrough(ds);
    const out = await new Response(stream).arrayBuffer();
    return new Uint8Array(out);
  }
  throw new Error(`Nicht unterstützte ZIP-Kompression (Methode ${entry.method}) in ${entry.name}.`);
}

/** Liest ein EPUB (ZIP) und liefert alle XHTML/HTML-Inhaltsdateien als
 * reiner Text (Tags entfernt), grob in Dateinamen-Reihenfolge — für die
 * echte Kapitel-Reihenfolge müsste man den OPF-Spine parsen; das ist als
 * Ausbaustufe dokumentiert (docs/RED_LEXIS.md). */
export async function epubZuText(datei: File): Promise<{ text: string; kapitel: number }> {
  const buf = await datei.arrayBuffer();
  const entries = leseZentralVerzeichnis(buf)
    .filter((e) => /\.(xhtml|html|htm)$/i.test(e.name) && !/nav\.xhtml$|toc\.xhtml$/i.test(e.name))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!entries.length) throw new Error("Keine lesbaren Kapitel im EPUB gefunden.");
  const parser = new DOMParser();
  const teile: string[] = [];
  for (const e of entries) {
    const bytes = await entpacke(buf, e);
    const html = new TextDecoder("utf-8").decode(bytes);
    const doc = parser.parseFromString(html, "text/html");
    const text = (doc.body?.textContent ?? "").replace(/\s+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim();
    if (text) teile.push(text);
  }
  return { text: teile.join("\n\n"), kapitel: teile.length };
}
