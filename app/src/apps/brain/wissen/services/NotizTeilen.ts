import type { WissenNotiz } from "../../../../database/schema";
import { exportiereNotizMd } from "./WissenExportService";

/** Explicit user action only. Share the current draft, never the full collection. */
export async function teileNotiz(notiz: WissenNotiz, inhalt: string): Promise<"geteilt" | "download" | "abgebrochen" | "fehler"> {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await navigator.share({ title: notiz.titel, text: `${notiz.titel}\n\n${inhalt}` });
      return "geteilt";
    }
    exportiereNotizMd({ ...notiz, inhalt });
    return "download";
  } catch (error) {
    return error && typeof error === "object" && "name" in error && error.name === "AbortError" ? "abgebrochen" : "fehler";
  }
}
