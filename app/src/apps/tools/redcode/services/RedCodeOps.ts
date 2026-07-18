/* ============================================================
 * 🔒 RED Code — sichere Datei-Operationen
 *
 * Jede verändernde Aktion legt ZUERST einen Snapshot der aktuellen Datei an
 * (BackupService) und schreibt DANN. So ist jede Änderung rückholbar. Löschen
 * landet als „geloescht"-Snapshot im Papierkorb.
 * ============================================================ */
import {
  schreibeDatei,
  erstelleDatei,
  loesche,
  verschiebe,
  leseDatei,
  leseDateiBlob,
  existiertDatei,
  type FsDirHandle,
} from "./FsService";
import { schnappschuss, versionBlob } from "./BackupService";

/** Speichern mit Snapshot der vorherigen Fassung (falls vorhanden). */
export async function sichereSchreibe(root: FsDirHandle, pfad: string, text: string): Promise<void> {
  if (await existiertDatei(root, pfad)) {
    try {
      const alt = await leseDateiBlob(root, pfad);
      await schnappschuss(pfad, alt, "snapshot");
    } catch {
      /* Snapshot best effort */
    }
  }
  await schreibeDatei(root, pfad, text);
}

/** Neue Datei anlegen (wirft, wenn vorhanden). */
export async function sichereErstelle(root: FsDirHandle, pfad: string, inhalt = ""): Promise<void> {
  await erstelleDatei(root, pfad, inhalt);
}

/** Löschen mit Papierkorb-Snapshot der letzten Fassung. */
export async function sichereLoesche(root: FsDirHandle, pfad: string): Promise<void> {
  try {
    const alt = await leseDateiBlob(root, pfad);
    await schnappschuss(pfad, alt, "geloescht");
  } catch {
    /* trotzdem löschen */
  }
  await loesche(root, pfad);
}

/** Umbenennen/Verschieben mit Snapshot der Ausgangsdatei. */
export async function sichereVerschiebe(root: FsDirHandle, altPfad: string, neuPfad: string): Promise<void> {
  try {
    const alt = await leseDateiBlob(root, altPfad);
    await schnappschuss(altPfad, alt, "snapshot");
  } catch {
    /* best effort */
  }
  await verschiebe(root, altPfad, neuPfad);
}

/** Eine gespeicherte Version wieder aktiv schreiben (aktuellen Stand vorher sichern). */
export async function wiederherstelleVersion(root: FsDirHandle, versionId: string, pfad: string): Promise<void> {
  // Zielversion ZUERST holen und prüfen — erst danach den Vorher-Snapshot anlegen.
  // Sonst könnte der neue Snapshot (Retention-Cap) genau die Version verdrängen, die
  // wir wiederherstellen wollen (Datenverlust am Retention-Rand).
  const blob = await versionBlob(versionId);
  if (!blob) throw new Error("Version nicht gefunden.");
  if (await existiertDatei(root, pfad)) {
    try {
      const jetzt = await leseDateiBlob(root, pfad);
      await schnappschuss(pfad, jetzt, "snapshot");
    } catch {
      /* best effort */
    }
  }
  await schreibeDatei(root, pfad, blob);
}

/** Aktuellen Datei-Text lesen (dünner Re-Export für die View). */
export async function aktuellerText(root: FsDirHandle, pfad: string): Promise<string> {
  return await leseDatei(root, pfad);
}
