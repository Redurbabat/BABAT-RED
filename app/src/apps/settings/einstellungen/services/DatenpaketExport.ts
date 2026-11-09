import type { DB } from "../../../../database/schema";
import type { VaultDatei } from "../../../brain/wissen/services/VaultExport";
import { schreibeVault, type FSDirHandle } from "../../../brain/wissen/services/VaultSync";

/* ============================================================
 * RED-Datenpaket (MCP-Plan Stufe M1, docs/RED_MCP_PLAN.md)
 * Exportiert ausgewählte, UNVERSCHLÜSSELTE Bereiche als lesbare
 * JSON-Dateien in einen lokalen Ordner auf dem Laptop, damit
 * Claude Code (oder jede andere lokale KI) sie direkt lesen kann.
 *
 * Tabu — wird NIE exportiert: Passwort-Tresor (`passwoerter`,
 * `passwordVault`, Hashes), Tagebuch, Einstellungen (enthalten
 * Sync-Zugangsdaten) und `redOs` (enthält API-Keys; Notizen gehen
 * über den Obsidian-Vault-Export).
 * Finanzen und Gesundheit sind sensibel → nur per Opt-in.
 * ============================================================ */

export interface DatenpaketOptionen {
  mitFinanzen: boolean;
  mitGesundheit: boolean;
}

function json(pfad: string, daten: unknown): VaultDatei {
  return { pfad, inhalt: JSON.stringify(daten, null, 2) };
}

export function baueDatenpaket(db: DB, opt: DatenpaketOptionen): VaultDatei[] {
  const heute = new Date();
  const stand = heute.toISOString().slice(0, 16).replace("T", " ");

  const dateien: VaultDatei[] = [
    json("kalender.json", { events: db.kalender, kategorien: db.kategorien }),
    json("todos.json", db.todos),
    json("schule.json", {
      semester: db.semester,
      faecher: db.faecher,
      stundenplan: db.stundenplan,
      hausaufgaben: db.hausaufgaben,
      pruefungen: db.pruefungen,
    }),
    json("gewohnheiten.json", db.gewohnheiten),
    json("ziele.json", db.ziele),
    json("buecher.json", db.buecher),
    json("einkaufsliste.json", db.einkaufsliste),
    json("rezepte.json", db.rezepte),
    json("kontakte.json", db.kontakte),
    json("erinnerungen.json", db.erinnerungen),
    json("lernkarten.json", db.flashcards),
    json("sprachen.json", db.sprachen),
    json("arbeit.json", { baustellen: db.baustellen, eintraege: db.baustelle, urlaub: db.urlaubsTage }),
    json("auto.json", db.autoTracking),
  ];
  if (db.elektriker) dateien.push(json("elektriker.json", db.elektriker));
  // 🕸 LX-082: Lern-Graph ist unbedenklich (Micro-Topics, keine Keys/Privates)
  if (db.redOs?.lexisGraph?.nodes?.length) {
    dateien.push(json("lerngraph.json", {
      knoten: db.redOs.lexisGraph.nodes.map((n) => ({ id: n.id, typ: n.type, titel: n.title, sprache: n.language, level: n.level, mastery: n.mastery, zielDatum: n.zielDatum })),
      kanten: db.redOs.lexisGraph.edges.map((e) => ({ von: e.from, zu: e.to, relation: e.relation, staerke: e.strength, begruendung: e.explanation })),
    }));
  }
  if (opt.mitFinanzen) dateien.push(json("finanzen.json", { ...db.finanzen, extra: db.finanzenExtra }));
  if (opt.mitGesundheit) dateien.push(json("gesundheit.json", db.gesundheit));

  dateien.unshift({
    pfad: "README.md",
    inhalt: [
      "# RED-Datenpaket",
      "",
      `Stand: ${stand} — automatisch exportiert aus BABAT RED (RED OS).`,
      "",
      "Dieser Ordner enthält ausgewählte, unverschlüsselte Bereiche der App als",
      "JSON-Dateien, damit eine lokale KI (z. B. Claude Code) Fragen dazu",
      "beantworten kann (z. B. Was steht diese Woche im Kalender?).",
      "",
      "**Nicht enthalten (bewusst):** Passwort-Tresor, Tagebuch, Einstellungen,",
      "API-Keys. Finanzen/Gesundheit nur, wenn beim Export angehakt.",
      "",
      "## Dateien",
      "",
      ...dateien.map((d) => `- \`${d.pfad}\``),
      "",
      "_Die Daten bleiben lokal auf diesem Gerät. Nicht in Git/Cloud hochladen._",
    ].join("\n"),
  });
  return dateien;
}

/** A structure-aware gate for known secret-bearing fields in packages.
 * Free text may still contain personal information; this is not a privacy
 * certification and intentionally never searches or prints data values. */
const GESPERRTE_DATENPAKET_FELDER = new Set([
  "passwoerter", "passwordvault", "tagebuch", "intima",
  "openaikey", "anthropickey", "supabasekey", "masterkey",
  "ollamasecret", "babat_red_vault", "apikey", "api_key",
  "password", "passwort", "secret", "token", "sync_key",
  "pwhash", "pinhash",
]);

export function pruefeDatenpaketAufSensibleSchluessel(dateien: VaultDatei[]): string[] {
  const funde = new Set<string>();
  for (const datei of dateien) {
    if (!datei.pfad.endsWith(".json")) continue;
    const wurzel: unknown = JSON.parse(datei.inhalt);
    const offen: unknown[] = [wurzel];
    while (offen.length > 0) {
      const wert = offen.pop();
      if (!wert || typeof wert !== "object") continue;
      if (Array.isArray(wert)) {
        for (const eintrag of wert) offen.push(eintrag);
        continue;
      }
      for (const [schluessel, inhalt] of Object.entries(wert)) {
        if (GESPERRTE_DATENPAKET_FELDER.has(schluessel.toLowerCase())) {
          funde.add(`${datei.pfad} → ${schluessel}`);
        } else {
          offen.push(inhalt);
        }
      }
    }
  }
  return [...funde].sort();
}

function stelleSicheresDatenpaketZusammen(db: DB, opt: DatenpaketOptionen): VaultDatei[] {
  const dateien = baueDatenpaket(db, opt);
  const funde = pruefeDatenpaketAufSensibleSchluessel(dateien);
  if (funde.length > 0) {
    throw new Error(
      `Datenpaket-Export abgebrochen: ${funde.length} gesperrte Schlüsselfelder gefunden (${funde.slice(0, 3).join(", ")}). Entferne sie aus den betroffenen Einträgen.`,
    );
  }
  return dateien;
}

/* ===== Ordner-Handle merken (eigene IndexedDB, getrennt vom Vault-Sync) ===== */
const DB_NAME = "redDatenpaket";
const STORE = "handles";
const KEY = "exportDir";

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function waehleExportOrdner(): Promise<FSDirHandle> {
  const picker = (window as unknown as { showDirectoryPicker: (o?: unknown) => Promise<FSDirHandle> }).showDirectoryPicker;
  const handle = await picker({ mode: "readwrite" });
  const db = await idb().catch(() => null);
  if (db) {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(handle, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  }
  return handle;
}

export async function ladeExportOrdner(): Promise<FSDirHandle | null> {
  try {
    const db = await idb();
    const handle = await new Promise<FSDirHandle | null>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve((req.result as FSDirHandle) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return handle;
  } catch {
    return null;
  }
}

/** Delete a previously exported sensitive file before writing any new data.
 * A browser lacking removeEntry cannot prove that old sensitive files are
 * absent. Only the documented NotFoundError is an acceptable outcome. */
async function entferneAbgewaehlteDatei(handle: FSDirHandle, name: string): Promise<void> {
  if (!handle.removeEntry) {
    throw new Error("Sicherer Ordnerexport nicht möglich: Der Browser unterstützt das Entfernen alter sensibler Dateien nicht. Bitte JSON-Download verwenden.");
  }
  try {
    await handle.removeEntry(name);
  } catch (error) {
    if (error !== null && typeof error === "object" && "name" in error &&
      error.name === "NotFoundError") return;
    throw new Error(`Sicherer Ordnerexport abgebrochen: ${name} konnte nicht entfernt werden. Prüfe die Ordnerrechte.`);
  }
}

/** Datenpaket in den lokalen Ordner schreiben; gibt Anzahl Dateien zurück. */
export async function exportiereDatenpaket(handle: FSDirHandle, db: DB, opt: DatenpaketOptionen): Promise<number> {
  // Validate the package before requesting rights or deleting old files.
  const dateien = stelleSicheresDatenpaketZusammen(db, opt);
  const opts = { mode: "readwrite" as const };
  if ((await handle.queryPermission?.(opts)) !== "granted") {
    if ((await handle.requestPermission?.(opts)) !== "granted") {
      throw new Error("Kein Schreibrecht für den Ordner. Bitte Ordner neu wählen.");
    }
  }
  // Fail closed: never write an apparently sanitised package while an old
  // finanzen.json or gesundheit.json remains in the chosen export directory.
  if (!opt.mitFinanzen) await entferneAbgewaehlteDatei(handle, "finanzen.json");
  if (!opt.mitGesundheit) await entferneAbgewaehlteDatei(handle, "gesundheit.json");
  return schreibeVault(handle, dateien);
}

/** Fallback für Browser ohne File System Access API: eine JSON-Datei herunterladen.
 * The browser can consume the Blob URL asynchronously after anchor.click().
 * Keep it alive briefly for iOS Safari and revoke it even when clicking fails. */
export function ladeDatenpaketHerunter(db: DB, opt: DatenpaketOptionen): void {
  const dateien = stelleSicheresDatenpaketZusammen(db, opt);
  const paket: Record<string, unknown> = {};
  for (const d of dateien) {
    paket[d.pfad] = d.pfad.endsWith(".json") ? JSON.parse(d.inhalt) : d.inhalt;
  }
  const blob = new Blob([JSON.stringify(paket, null, 2)], { type: "application/json" });
  let url: string | null = null;
  let link: HTMLAnchorElement | null = null;
  try {
    url = URL.createObjectURL(blob);
    link = document.createElement("a");
    link.href = url;
    link.download = "red-datenpaket.json";
    document.body.appendChild(link);
    link.click();
    // Immediate revokeObjectURL after click can cancel mobile downloads.
    const urlForCleanup = url;
    window.setTimeout(() => URL.revokeObjectURL(urlForCleanup), 60_000);
    url = null;
  } catch (error) {
    if (url) URL.revokeObjectURL(url);
    throw error;
  } finally {
    link?.remove();
  }
}
