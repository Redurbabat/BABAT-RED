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

export async function transkribiere(db: DB, audio: Blob, dateiname = "aufnahme.webm"): Promise<string> {
  const cfg = sidecarConfig(db, "whisper");
  const start = Date.now();
  let ok = true;
  try {
    const form = new FormData();
    form.append("audio_file", audio, dateiname);
    const res = await sidecarFetch(cfg, "/asr?output=json&task=transcribe", {
      method: "POST",
      body: form,
      timeoutMs: 120_000, // Transkription kann bei langen Aufnahmen dauern
    });
    const data = (await res.json()) as { text?: string; segments?: { text?: string }[] };
    const text = data.text ?? (data.segments ?? []).map((s) => s.text ?? "").join(" ");
    if (!text.trim()) throw new Error("Whisper lieferte keinen Text");
    return text.trim();
  } catch (e) {
    ok = false;
    throw e;
  } finally {
    dbStore.update(protokolliereSidecar("whisper", Date.now() - start, ok, "asr"));
  }
}
