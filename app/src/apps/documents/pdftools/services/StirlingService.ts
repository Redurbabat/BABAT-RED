import type { DB } from "../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "../../../tools/sidecars/services/SidecarService";
import { dbStore } from "../../../../database/store";

/* ============================================================
 * 📄 Stirling-PDF-Adapter → RED Docs. RED ruft NUR den vom Nutzer selbst
 * gehosteten Stirling-Dienst (Sidecar). Ein-Datei-Operationen als multipart
 * an die Stirling-REST-API; Ergebnis kommt als Blob (Download).
 * ============================================================ */

export interface PdfOp {
  id: string;
  label: string;
  pfad: string;                 // Stirling-Endpunkt
  ergebnis: "pdf" | "zip" | "datei";
  feld?: { name: string; label: string; typ: "text" | "password"; standard?: string };
}

/* Stabile, häufige Ein-Datei-Operationen. */
export const PDF_OPS: PdfOp[] = [
  { id: "ocr", label: "OCR (Text erkennbar machen)", pfad: "/api/v1/misc/ocr-pdf", ergebnis: "pdf", feld: { name: "languages", label: "Sprachen", typ: "text", standard: "eng+deu" } },
  { id: "compress", label: "Komprimieren", pfad: "/api/v1/misc/compress-pdf", ergebnis: "pdf", feld: { name: "optimizeLevel", label: "Stufe (1–4)", typ: "text", standard: "2" } },
  { id: "toimg", label: "PDF → Bilder (ZIP)", pfad: "/api/v1/convert/pdf-to-img", ergebnis: "zip" },
  { id: "removepw", label: "Passwort entfernen", pfad: "/api/v1/security/remove-password", ergebnis: "pdf", feld: { name: "password", label: "Aktuelles Passwort", typ: "password" } },
];

export function pdfOp(id: string): PdfOp | undefined {
  return PDF_OPS.find((o) => o.id === id);
}

export async function stirlingOp(db: DB, opId: string, file: File, extra?: string): Promise<Blob> {
  const op = pdfOp(opId);
  if (!op) throw new Error("Unbekannte Operation.");
  const cfg = sidecarConfig(db, "stirling");
  const fd = new FormData();
  fd.append("fileInput", file, file.name);
  if (op.feld) fd.append(op.feld.name, extra ?? op.feld.standard ?? "");
  const start = Date.now();
  let ok = true;
  try {
    const res = await sidecarFetch(cfg, op.pfad, { method: "POST", body: fd, timeoutMs: 60000 });
    return await res.blob();
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("stirling", Date.now() - start, ok, opId));
  }
}
