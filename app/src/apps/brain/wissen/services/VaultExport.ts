import type { WissenNotiz } from "../../../../database/schema";
import { ORDNER, backlinks, parseFrontmatter, parseTags, parseWikilinks } from "./WissenService";

/* ============================================================
 * RED Vault-Export — der Knowledge-Space als echter Obsidian-Vault.
 * Erzeugt pro Notiz eine .md-Datei mit YAML-Frontmatter (Obsidian-
 * kompatibel), erhält [[Wikilinks]] und #tags, ordnet nach der
 * nummerierten Vault-Struktur und packt alles in ein .zip.
 *
 * Der ZIP-Writer ist bewusst selbstgebaut (Store-Methode, keine
 * Kompression) — kein Fremd-Paket (Projektregel „keine unnötigen
 * Bibliotheken"). Store-ZIP ist überall entpackbar, auch von Obsidian.
 * ============================================================ */

/* Nummerierte Zielordner (Vault-Manager-Doktrin), abgeleitet aus dem
 * PARA-Ordner der Notiz. Personen/Unternehmen/KI/Finanzen/Gesundheit
 * kommen später über Frontmatter `type` — hier die Basis-Zuordnung. */
const ORDNER_MAP: Record<string, string> = {
  inbox: "00 Inbox",
  projects: "02 Projekte",
  areas: "01 Wissen",
  resources: "01 Wissen",
  archive: "99 Archiv",
};

function ordnerName(id: string): string {
  return ORDNER.find((o) => o.id === id)?.name ?? id;
}

/** Dateisystem-sicherer Dateiname aus dem Notiztitel. */
export function sichererDateiname(titel: string): string {
  const clean = titel.replace(/[\\/:*?"<>|#^[\]]/g, " ").replace(/\s+/g, " ").trim();
  return (clean || "Ohne Titel").slice(0, 120) + ".md";
}

function yamlListe(werte: string[]): string {
  return werte.map((w) => `\n  - ${w}`).join("");
}

/** Eine Notiz als Obsidian-.md (EIN Frontmatter, Body ohne eigenen FM-Block).
 * Etwaige Notiz-Properties (typ/status/projekt/reviewDate aus dem Body-Frontmatter)
 * werden hier zusammengeführt — kein doppeltes Frontmatter. */
export function notizAlsMarkdown(notiz: WissenNotiz, alle: WissenNotiz[]): string {
  const { props, body } = parseFrontmatter(notiz.inhalt);
  const tags = parseTags(body);
  const links = parseWikilinks(body);
  const zurueck = backlinks(alle, notiz.titel).map((b) => b.titel);
  const fm: string[] = [
    "---",
    `titel: "${notiz.titel.replace(/"/g, "'")}"`,
    `red-id: ${notiz.id}`,
    props.typ ? `typ: ${props.typ}` : "",
    props.status ? `status: ${props.status}` : "",
    props.projekt ? `projekt: ${props.projekt}` : "",
    props.reviewDate ? `review-date: ${props.reviewDate}` : "",
    `ordner: "${ordnerName(notiz.ordner)}"`,
    notiz.favorit ? "favorit: true" : "",
    notiz.vorlage ? "vorlage: true" : "",
    "red-managed: true",
    `erstellt: ${notiz.erstellt}`,
    `geaendert: ${notiz.geaendert}`,
    tags.length ? `tags:${yamlListe(tags)}` : "",
    links.length ? `verweist_auf:${yamlListe(links)}` : "",
    zurueck.length ? `backlinks:${yamlListe(zurueck)}` : "",
    "quelle: RED OS · Knowledge",
    "---",
  ].filter((z) => z !== "");
  // Leerzeile nach dem schliessenden --- (sonst parst Obsidian das Frontmatter
  // nicht). Body ohne eigenen FM-Block (Wikilinks/Tags/Aufgaben unverändert).
  return fm.join("\n") + "\n\n" + body.trimEnd() + "\n";
}

export interface VaultDatei {
  pfad: string; // z. B. "01 Wissen/Ohmsches Gesetz.md"
  inhalt: string;
}

/** Alle Notizen → Obsidian-Vault-Dateien (ohne Vorlagen-Duplikate). */
export function baueVault(notizen: WissenNotiz[]): VaultDatei[] {
  const echte = notizen.filter((n) => !n.vorlage);
  const dateien = echte.map((n) => ({
    pfad: `${ORDNER_MAP[n.ordner] ?? "00 Inbox"}/${sichererDateiname(n.titel)}`,
    inhalt: notizAlsMarkdown(n, echte),
  }));
  // Vorlagen separat unter 08 Vorlagen.
  notizen.filter((n) => n.vorlage).forEach((n) => {
    dateien.push({ pfad: `08 Vorlagen/${sichererDateiname(n.titel)}`, inhalt: notizAlsMarkdown(n, echte) });
  });
  // README als Einstieg + Doktrin-Hinweis.
  dateien.unshift({
    pfad: "README.md",
    inhalt:
      "---\ntitel: RED OS Vault\nquelle: RED OS · Knowledge\n---\n\n# RED OS — Second Brain Export\n\n" +
      `Exportiert aus dem BABAT-RED-Knowledge-Space. ${echte.length} Notizen, ` +
      "Obsidian-kompatibel (YAML-Frontmatter, `[[Wikilinks]]`, `#tags`).\n\n" +
      "Struktur: `00 Inbox`, `01 Wissen`, `02 Projekte`, `08 Vorlagen`, `99 Archiv`.\n\n" +
      "> Regeln für die KI-gestützte Pflege: siehe `docs/RED_VAULT_MANAGER.md` im Repo.\n",
  });
  return dateien;
}

/* ===== Minimaler ZIP-Writer (Store, keine Kompression) ===== */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function schreibe(arr: number[], wert: number, bytes: number): void {
  for (let i = 0; i < bytes; i++) arr.push((wert >>> (i * 8)) & 0xff);
}

/** Store-ZIP aus (Pfad, Inhalt)-Paaren bauen → Blob. */
export function baueZip(dateien: VaultDatei[]): Blob {
  const enc = new TextEncoder();
  const lokal: number[] = [];
  const zentral: number[] = [];
  let offset = 0;

  for (const d of dateien) {
    const nameBytes = enc.encode(d.pfad);
    const dataBytes = enc.encode(d.inhalt);
    const crc = crc32(dataBytes);
    // Local file header
    const kopf: number[] = [];
    schreibe(kopf, 0x04034b50, 4); // signature
    schreibe(kopf, 20, 2); // version
    schreibe(kopf, 0, 2); // flags
    schreibe(kopf, 0, 2); // method: store
    schreibe(kopf, 0, 2); // time
    schreibe(kopf, 0, 2); // date
    schreibe(kopf, crc, 4);
    schreibe(kopf, dataBytes.length, 4);
    schreibe(kopf, dataBytes.length, 4);
    schreibe(kopf, nameBytes.length, 2);
    schreibe(kopf, 0, 2); // extra len
    const start = offset;
    lokal.push(...kopf, ...nameBytes, ...dataBytes);
    offset += kopf.length + nameBytes.length + dataBytes.length;
    // Central directory record
    schreibe(zentral, 0x02014b50, 4);
    schreibe(zentral, 20, 2); // version made by
    schreibe(zentral, 20, 2); // version needed
    schreibe(zentral, 0, 2); // flags
    schreibe(zentral, 0, 2); // method
    schreibe(zentral, 0, 2); // time
    schreibe(zentral, 0, 2); // date
    schreibe(zentral, crc, 4);
    schreibe(zentral, dataBytes.length, 4);
    schreibe(zentral, dataBytes.length, 4);
    schreibe(zentral, nameBytes.length, 2);
    schreibe(zentral, 0, 2); // extra
    schreibe(zentral, 0, 2); // comment
    schreibe(zentral, 0, 2); // disk
    schreibe(zentral, 0, 2); // internal attrs
    schreibe(zentral, 0, 4); // external attrs
    schreibe(zentral, start, 4); // local header offset
    zentral.push(...nameBytes);
  }

  const ende: number[] = [];
  schreibe(ende, 0x06054b50, 4);
  schreibe(ende, 0, 2); // disk
  schreibe(ende, 0, 2); // disk with cd
  schreibe(ende, dateien.length, 2);
  schreibe(ende, dateien.length, 2);
  schreibe(ende, zentral.length, 4);
  schreibe(ende, offset, 4);
  schreibe(ende, 0, 2); // comment len

  return new Blob([new Uint8Array(lokal), new Uint8Array(zentral), new Uint8Array(ende)], { type: "application/zip" });
}

/** Kompletter Export: Notizen → Vault-.zip als Blob. */
export function exportiereVault(notizen: WissenNotiz[]): { blob: Blob; anzahl: number } {
  const dateien = baueVault(notizen);
  return { blob: baueZip(dateien), anzahl: dateien.length };
}
