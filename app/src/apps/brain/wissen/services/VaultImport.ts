import type { DB, WissenNotiz, WissenOrdner } from "../../../../database/schema";
import { neueNotiz, parseFrontmatter } from "./WissenService";

/* ============================================================
 * ⬆️ RED Vault-Import — Obsidian (.md + Frontmatter) → RED Knowledge.
 * Gegenstück zu VaultExport: schließt die Zwei-Wege-Sync-Lücke aus dem PDF
 * („Obsidian als Memory Layer, lokal + versioniert"). Universell (kein ZIP-
 * Reader nötig): der Nutzer wählt .md-Dateien ODER einen Vault-Ordner.
 * Duplikat-Schutz über den Titel; Properties (typ/status/…) bleiben erhalten.
 * ============================================================ */

// Rück-Zuordnung der exportierten/PARA-Ordnernamen → WissenOrdner.
const NAME_TO_ORDNER: Record<string, WissenOrdner> = {
  "00 inbox": "inbox", inbox: "inbox",
  "01 wissen": "resources", wissen: "resources", ressourcen: "resources", resources: "resources",
  "02 projekte": "projects", projekte: "projects", projects: "projects",
  bereiche: "areas", areas: "areas",
  "08 vorlagen": "resources", vorlagen: "resources",
  "99 archiv": "archive", archiv: "archive", archive: "archive",
};

export interface ImportDatei { name: string; text: string }
export interface ImportEintrag { titel: string; ordner: WissenOrdner; inhalt: string; vorlage: boolean }

/** Eine .md-Datei (Name kann Pfad enthalten) → Import-Eintrag. */
export function parseVaultDatei(name: string, text: string): ImportEintrag {
  const { props, body } = parseFrontmatter(text);
  const basis = name.split("/").pop() || name;
  let titel = (props.titel || props.title || "").trim();
  if (!titel) {
    const h = body.match(/^#\s+(.+)$/m);
    titel = (h ? h[1] : basis.replace(/\.md$/i, "")).trim();
  }
  const seg = (name.split("/").slice(-2)[0] || "").toLowerCase();
  const ordner = NAME_TO_ORDNER[seg] ?? "inbox";
  const vorlage = props.vorlage === "true" || /\/08 vorlagen\//i.test("/" + name.toLowerCase()) || /^vorlage:/i.test(titel);
  // Body sauber halten: nur sinnvolle Properties als schlankes Frontmatter zurückschreiben.
  const slim: string[] = [];
  if (props.typ) slim.push(`typ: ${props.typ}`);
  if (props.status) slim.push(`status: ${props.status}`);
  if (props.projekt) slim.push(`projekt: ${props.projekt}`);
  if (props.reviewDate) slim.push(`review-date: ${props.reviewDate}`);
  const inhalt = slim.length ? `---\n${slim.join("\n")}\n---\n\n${body.trimStart()}` : `${body.trimEnd()}\n`;
  return { titel: titel || "Ohne Titel", ordner, inhalt, vorlage };
}

export interface ImportErgebnis {
  neu: number;
  uebersprungen: number;
  eintraege: ImportEintrag[];
  mutator: (db: DB) => void;
}

/** Mehrere .md-Dateien → Import-Vorschau + Mutator (Duplikat-Schutz per Titel). */
export function importiereVault(dateien: ImportDatei[], vorhandene: WissenNotiz[]): ImportErgebnis {
  const bekannt = new Set(vorhandene.map((n) => n.titel.trim().toLowerCase()));
  const eintraege: ImportEintrag[] = [];
  let uebersprungen = 0;
  for (const d of dateien) {
    if (!d.name.toLowerCase().endsWith(".md")) continue;
    if (/(^|\/)readme\.md$/i.test(d.name)) continue;
    const e = parseVaultDatei(d.name, d.text);
    const key = e.titel.trim().toLowerCase();
    if (bekannt.has(key)) { uebersprungen++; continue; }
    bekannt.add(key);
    eintraege.push(e);
  }
  const mutator = (db: DB) => {
    for (const e of eintraege) {
      const { mutator: mk } = neueNotiz(e.titel, e.ordner, e.inhalt, e.vorlage);
      mk(db);
    }
  };
  return { neu: eintraege.length, uebersprungen, eintraege, mutator };
}
