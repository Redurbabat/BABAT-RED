/* ============================================================
 * 🔨 RED MAX — Builder + Verifier + Rollback (Teil 3)
 *
 * Führt die genehmigten Plan-Schritte gegen den freigegebenen RED-Code-
 * Projektordner aus: erzeugt/verbessert Dateien über die Developer-KI
 * (entwicklerAktion), lässt JEDE Ausgabe durch den RED-Trust-Verifier
 * (Privat-Leak-Wächter u. a.) und schreibt nur über die sichere Kette
 * (Snapshot davor → Rollback möglich). Kein Server; nur der freigegebene
 * Ordner ist beschreibbar. Echte Tests/Builds/git bleiben browser-unmöglich
 * (→ Sidecar/Nutzer) und werden NICHT vorgetäuscht.
 * ============================================================ */
import type { DB, RedMaxSchritt } from "../../../../database/schema";
import {
  ladeProjektOrdner,
  waehleProjektOrdner,
  stelleRechteSicher,
  leseDatei,
  existiertDatei,
  leseBaum,
  type FsDirHandle,
} from "../../../tools/redcode/services/FsService";
import { sichereSchreibe, sichereLoesche, wiederherstelleVersion } from "../../../tools/redcode/services/RedCodeOps";
import { versionen } from "../../../tools/redcode/services/BackupService";
import { entwicklerAktion, extrahiereCode } from "../../../tools/redcode/services/RedCodeAiService";
import { baueScan, type ScanBefund } from "../../../tools/redcode/services/ScanService";
import { ollamaEinzelAnfrage, baueSystemPrompt } from "../../agenten/services/OllamaService";
import { findAgent } from "../../agenten/data/agents";
import { verifiziere } from "../../trust/services/TrustService";

export interface SchrittErgebnis {
  status: "ok" | "fehler" | "uebersprungen";
  detail: string;
  pfad?: string;
  versionId?: string;
  erstellt?: boolean;
}

/** Projektordner holen (gemerkt) oder neu wählen. Rechte sicherstellen. */
export async function projektOrdner(neuWaehlen = false): Promise<FsDirHandle | null> {
  const handle = neuWaehlen ? await waehleProjektOrdner() : await ladeProjektOrdner();
  if (!handle) return null;
  const ok = await stelleRechteSicher(handle);
  return ok ? handle : null;
}

/** Neuen Datei-Inhalt für einen create-Schritt generieren (Developer-KI). */
async function generiereDatei(db: DB, pfad: string, auftrag: string): Promise<string | null> {
  // Rollen-Persona: der Builder FORGE (developer) mit voller Doktrin.
  const forge = findAgent("developer");
  const persona = forge ? baueSystemPrompt(forge, db) : "Du bist FORGE, ein erfahrener Entwickler in BABAT RED.";
  const system = `${persona}\n\nAUFGABE: Erzeuge den KOMPLETTEN Inhalt EINER neuen Datei. Antworte NUR mit einem einzigen Codeblock (\`\`\`), ohne Erklärung, ohne Auslassungen.`;
  const frage = `Neue Datei: ${pfad}\nAufgabe: ${auftrag}\nGib die komplette Datei in EINEM Codeblock.`;
  const antwort = await ollamaEinzelAnfrage(db, system, frage);
  const code = extrahiereCode(antwort);
  if (code) return code;
  // Kein Codeblock: nur akzeptieren, wenn die Roh-Antwort wenigstens nach Code aussieht —
  // sonst landet Erklär-Prosa („Gerne! Hier ist...") als Inhalt in einer .ts-Datei.
  const roh = antwort.trim();
  return roh && siehtAusWieCode(roh) ? roh : null;
}

/** Grobe Heuristik: enthält der Text typische Code-Zeichen statt reiner Prosa? */
export function siehtAusWieCode(text: string): boolean {
  const kopf = text.slice(0, 400);
  return /[{};=]|=>|<\/|^\s*(import|export|function|const|class|def|#include|package|use )/m.test(kopf);
}

/** EINEN Schritt ausführen: generieren → verifizieren → sicher schreiben (Snapshot). */
export async function fuehreSchritt(root: FsDirHandle, db: DB, schritt: RedMaxSchritt): Promise<SchrittErgebnis> {
  const pfad = schritt.pfad;
  if (!pfad || schritt.werkzeug === "analyse") {
    return { status: "uebersprungen", detail: "Analyse/kein Pfad — kein Schreibvorgang" };
  }

  // 1) Code erzeugen
  let code: string | null = null;
  let existedBefore = false;
  try {
    existedBefore = await existiertDatei(root, pfad);
    if (schritt.werkzeug === "create" || !existedBefore) {
      code = await generiereDatei(db, pfad, schritt.titel);
    } else {
      const alt = await leseDatei(root, pfad);
      const erg = await entwicklerAktion(db, "verbessern", pfad, alt);
      code = erg.neuerCode;
    }
  } catch (e) {
    return { status: "fehler", detail: e instanceof Error ? e.message : "KI-Fehler", pfad };
  }
  if (!code || !code.trim()) return { status: "fehler", detail: "KI lieferte keinen verwertbaren Code", pfad };

  // 2) Verifizieren (RED Trust: Privat-Leak-Wächter u. a.)
  const v = verifiziere("text", { text: code });
  if (!v.ok) return { status: "fehler", detail: "Verify blockiert: " + v.gruende.join(", "), pfad };

  // 3) Sicher schreiben (Snapshot davor, falls die Datei existierte)
  try {
    await sichereSchreibe(root, pfad, code);
    let versionId: string | undefined;
    if (existedBefore) {
      const vs = await versionen(pfad);
      versionId = vs[0]?.id;
    }
    return { status: "ok", detail: existedBefore ? "bearbeitet (Snapshot gesichert)" : "erstellt", pfad, versionId, erstellt: !existedBefore };
  } catch (e) {
    return { status: "fehler", detail: e instanceof Error ? e.message : "Schreibfehler", pfad };
  }
}

/** Verify-Phase: leichte Projekt-Signale (Scan). Echte Tests = browser-unmöglich. */
export async function verifySignale(root: FsDirHandle): Promise<ScanBefund> {
  const baum = await leseBaum(root);
  return baueScan(root, baum);
}

export interface RollbackErgebnis {
  zurueckgesetzt: number;
  /** Pfade, deren Rollback fehlschlug — diese Dateien sind jetzt evtl. inkonsistent
   * und der Nutzer muss es wissen, statt dass es still verschluckt wird. */
  fehlgeschlagen: string[];
}

/** Rollback eines Runs: bearbeitete Dateien auf den Snapshot zurücksetzen,
 * neu erstellte Dateien löschen. Rein lokal, über die Backup-Kette.
 * Einzelne Fehler blockieren den Rest nicht, werden aber gemeldet. */
export async function rollbackRun(root: FsDirHandle, schritte: RedMaxSchritt[]): Promise<RollbackErgebnis> {
  let n = 0;
  const fehlgeschlagen: string[] = [];
  for (const s of schritte) {
    if (s.status !== "ok" || !s.pfad) continue;
    try {
      // Am REALEN FS-Effekt entscheiden, nicht am Planner-Feld `werkzeug`:
      // Gibt es einen Snapshot (versionId), existierte die Datei vorher → RESTAURIEREN
      // (nie löschen, sonst Datenverlust bei „create über bestehende Datei"). Nur eine
      // wirklich NEU angelegte Datei (erstellt || create ohne Snapshot) wird gelöscht.
      if (s.versionId) {
        await wiederherstelleVersion(root, s.versionId, s.pfad);
        n++;
      } else if (s.erstellt || s.werkzeug === "create") {
        await sichereLoesche(root, s.pfad);
        n++;
      }
    } catch {
      fehlgeschlagen.push(s.pfad);
    }
  }
  return { zurueckgesetzt: n, fehlgeschlagen };
}
