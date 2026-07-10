import type { WissenNotiz } from "../../../../database/schema";
import { alleTags, parseTags, neueNotiz, findeNotiz } from "./WissenService";
import { ladeHerunter, ladeJsonHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📤 Wissen-Export + Auto-MOC (Blueprint BRN-013 + BRN-011).
 * Export: einzelne Notiz als .md / alle als JSON (Blob-Download,
 * utils/portabel — nichts dupliziert). Auto-MOC: aus einem Tag wird
 * eine Map-of-Content-Notiz mit [[Wikilinks]] — NUR auf Klick.
 * Tagebuch/Tresor/Intima sind hier nie enthalten (nur redOs.notizen).
 * ============================================================ */

const dateiname = (t: string) => t.replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 60) || "notiz";

/** 500er #219: einzelne Notiz als .md MIT Frontmatter (Obsidian-kompatibel). */
export function exportiereNotizMd(n: WissenNotiz) {
  const tags = parseTags(n.inhalt);
  const fm = [
    "---",
    `titel: "${n.titel.replace(/"/g, "'")}"`,
    `ordner: ${n.ordner}`,
    ...(tags.length ? [`tags: [${tags.join(", ")}]`] : []),
    `erstellt: ${n.erstellt.slice(0, 10)}`,
    `geaendert: ${n.geaendert.slice(0, 10)}`,
    "---",
  ].join("\n");
  ladeHerunter(`${dateiname(n.titel)}.md`, `${fm}\n\n# ${n.titel}\n\n${n.inhalt}\n`, "text/markdown");
}

export function exportiereAlleJson(notizen: WissenNotiz[]) {
  ladeJsonHerunter("red-wissen-notizen.json", notizen.filter((n) => !n.vorlage));
}

/** Alle Notizen als EINE Markdown-Datei (Kapitel je Notiz) — fürs Archiv/Obsidian. */
export function exportiereAlleMd(notizen: WissenNotiz[]) {
  const teile = notizen
    .filter((n) => !n.vorlage)
    .map((n) => `# ${n.titel}\n\n${n.inhalt}\n`);
  ladeHerunter("red-wissen-alle.md", teile.join("\n\n---\n\n"), "text/markdown");
}

/** Kandidaten-Tags für MOCs: Top-Tags mit ≥ 3 Notizen, für die noch keine MOC-Notiz existiert. */
export function mocKandidaten(notizen: WissenNotiz[]): { tag: string; anzahl: number }[] {
  return alleTags(notizen)
    .filter((t) => t.anzahl >= 3)
    .filter((t) => !findeNotiz(notizen, `MOC ${t.tag}`))
    .slice(0, 8);
}

/** MOC-Notiz für einen Tag bauen (wird erst durch den Mutator gespeichert). */
export function baueMoc(notizen: WissenNotiz[], tag: string) {
  const treffer = notizen.filter((n) => !n.vorlage && parseTags(n.inhalt).includes(tag));
  const inhalt = [
    `Map of Content für #${tag} — automatisch erstellt, frei erweiterbar.`,
    "",
    ...treffer.map((n) => `- [[${n.titel}]]`),
  ].join("\n");
  return neueNotiz(`MOC ${tag}`, "resources", inhalt);
}
