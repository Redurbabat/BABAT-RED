/* ============================================================
 * 🏷 PNG-Metadaten lesen (Team Comfy). ComfyUI bettet in jedes erzeugte
 * Bild den Workflow als tEXt-Chunks ein: Schlüssel "prompt" = API-Format-
 * Graph ({id:{class_type,inputs}}), "workflow" = UI-Graph. Damit kann RED
 * einen Workflow aus einem geteilten Bild reproduzieren — reine Byte-Analyse,
 * clientseitig, ohne Fremdpaket. iTXt (komprimiert) wird bewusst ausgelassen
 * (ComfyUI nutzt unkomprimiertes tEXt).
 * ============================================================ */

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function istPng(b: Uint8Array): boolean {
  return b.length >= 8 && PNG_SIG.every((v, i) => b[i] === v);
}

/** Alle tEXt-Schlüssel→Wert-Paare aus einem PNG (Latin-1-dekodiert). */
export function liesPngText(bytes: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  if (!istPng(bytes)) return out;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const dec = new TextDecoder("latin1");
  let p = 8;
  while (p + 8 <= bytes.length) {
    const len = dv.getUint32(p);
    const type = dec.decode(bytes.subarray(p + 4, p + 8));
    const daten = bytes.subarray(p + 8, p + 8 + len);
    if (type === "tEXt") {
      const nul = daten.indexOf(0);
      if (nul > 0) out[dec.decode(daten.subarray(0, nul))] = dec.decode(daten.subarray(nul + 1));
    }
    p += 12 + len; // 4 Länge + 4 Typ + Daten + 4 CRC
    if (type === "IEND") break;
  }
  return out;
}

export interface PngWorkflow {
  /** API-Format-Graph (direkt in RED nutzbar), falls vorhanden. */
  promptJson?: string;
  /** UI-Graph (nur informativ — nicht ausführbar über /prompt). */
  workflowJson?: string;
}

/** Den ComfyUI-Workflow aus einem PNG ziehen (bevorzugt das API-„prompt"). */
export function liesPngWorkflow(bytes: Uint8Array): PngWorkflow {
  const t = liesPngText(bytes);
  const erg: PngWorkflow = {};
  if (t.prompt && t.prompt.trim().startsWith("{")) erg.promptJson = t.prompt;
  if (t.workflow && t.workflow.trim().startsWith("{")) erg.workflowJson = t.workflow;
  return erg;
}
