/* ============================================================
 * 🧪 Demo-Modus — die App mit erfundenen Beispieldaten zeigen.
 *
 * Zweck: Wer die Adresse mit `?demo=1` öffnet (Interessierte, Vorschau- und
 * KI-Dienste mit echtem Browser), sieht eine GEFÜLLTE App und kann sie
 * benutzen wie ein Nutzer — ohne dass irgendwo echte Daten liegen.
 *
 * HARTE TRENNUNG: Im Demo-Modus wird ausschließlich `DEMO_STORAGE_KEY`
 * gelesen und geschrieben. Der echte Schlüssel (`meinOrganizer_v4`) wird
 * nicht angefasst — weder gelesen noch überschrieben. Cloud-Sync und
 * Auto-Backup sind im Demo-Modus abgeschaltet, damit Beispieldaten niemals
 * in ein echtes Backup oder in die Cloud gelangen.
 *
 * Diese Datei bleibt absichtlich importfrei und winzig: sie hängt am
 * Boot-Pfad (store.ts) und darf den Start-Chunk nicht vergrößern.
 * ============================================================ */

export const DEMO_STORAGE_KEY = "meinOrganizer_demo_v1";
const DEMO_FLAG = "redOs.demoModus";

/** Demo aktiv? `?demo=1` schaltet ein, `?demo=0` wieder aus. Die Entscheidung
 * hält für den Tab (sessionStorage), damit sie Hash-Navigation überlebt. */
export function istDemoModus(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const wert = new URL(window.location.href).searchParams.get("demo");
    if (wert === "1") {
      sessionStorage.setItem(DEMO_FLAG, "1");
      return true;
    }
    if (wert === "0") {
      sessionStorage.removeItem(DEMO_FLAG);
      return false;
    }
    return sessionStorage.getItem(DEMO_FLAG) === "1";
  } catch {
    return false;
  }
}

/** Der Schlüssel, unter dem gerade gespeichert werden darf. */
export function aktiverStorageKey(echterKey: string): string {
  return istDemoModus() ? DEMO_STORAGE_KEY : echterKey;
}

/** Demo verlassen: Beispieldaten löschen und normal neu starten. */
export function demoBeenden(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(DEMO_FLAG);
    localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch { /* Aufräumen ist verzichtbar */ }
  // Ein einziger Navigationsschritt: `?demo=0` schaltet beim Neustart ab.
  // (Ein zusaetzliches reload() wuerde mit dieser Navigation kollidieren.)
  window.location.assign(`${window.location.pathname}?demo=0#/dashboard`);
}
