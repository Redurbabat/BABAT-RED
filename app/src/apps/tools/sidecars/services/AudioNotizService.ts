import type { DB } from "../../../../database/schema";
import { sidecarConfig, sidecarFetch, protokolliereSidecar } from "./SidecarService";
import { dbStore } from "../../../../database/store";

/* ============================================================
 * 🎙 Whisper-Adapter → RED Audio-Notiz (Blueprint BRN-009).
 * Audio-Datei/-Aufnahme → Text, NUR über den vom Nutzer selbst
 * gehosteten Whisper-Sidecar (whisper-asr-webservice, MIT).
 * Audio verlässt das Gerät ausschließlich Richtung eigener Server —
 * nie Cloud-KI. Muster: CrawlService (sidecarFetch + Audit-Log).
 * ============================================================ */

/** Transkript aus einer Whisper-Antwort ziehen — rein & testbar. `??` griffe nur bei
 * null/undefined, daher darf ein LEERER `data.text` nicht den Segment-Fallback aushebeln;
 * zusätzlich robust gegen nicht-string-Felder (die Whisper-Antwort ist untrusted). */
export function extrahiereTranskript(data: { text?: unknown; segments?: { text?: unknown }[] }): string {
  const text = typeof data.text === "string" && data.text.trim()
    ? data.text
    : (data.segments ?? []).map((s) => (typeof s?.text === "string" ? s.text : "")).join(" ");
  return text.trim();
}

export async function transkribiere(db: DB, audio: Blob, dateiname = "aufnahme.webm", sprache = ""): Promise<string> {
  const cfg = sidecarConfig(db, "whisper");
  const start = Date.now();
  let ok = true;
  // 🌍 500er #413: Sprachwahl — leer/"auto" = Whisper erkennt selbst.
  const langParam = sprache && sprache !== "auto" ? `&language=${encodeURIComponent(sprache)}` : "";
  try {
    const form = new FormData();
    form.append("audio_file", audio, dateiname);
    const res = await sidecarFetch(cfg, `/asr?output=json&task=transcribe${langParam}`, {
      method: "POST",
      body: form,
      timeoutMs: 120_000, // Transkription kann bei langen Aufnahmen dauern
    });
    const data = (await res.json()) as { text?: unknown; segments?: { text?: unknown }[] };
    const text = extrahiereTranskript(data);
    if (!text) throw new Error("Whisper lieferte keinen Text");
    return text;
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("whisper", Date.now() - start, ok, "asr"));
  }
}
