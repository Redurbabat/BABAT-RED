import { z } from "zod";
import { registriereTool, toolFuer } from "../toolRegistry";
import { KernelSearchService } from "../../search/KernelSearchService";

/* ============================================================
 * ◉ Die ersten Werkzeuge — alle lokal, alle auf diesem Gerät
 *
 * Bewusst klein gehalten. Das Gerüst (Registry, Gateway, Risiko,
 * Protokoll) trägt später `device.*`, `files.*` und `media.*`;
 * hier stehen nur die drei Gruppen, die es heute wirklich gibt:
 *
 *   apps     — eine Seite öffnen              (niedrig)
 *   suche    — in den eigenen Daten suchen    (niedrig)
 *   erfassen — etwas anlegen                  (mittel)
 *
 * „Erfassen" schreibt hier NICHT selbst. Es öffnet die bestehende
 * Schnellerfassung — das Formular ist die Bestätigung, und es gibt
 * weiterhin genau EINEN Schreibweg in die Daten.
 * ============================================================ */

/** Signal an die Shell — dieselbe Brücke, die auch die Command Palette nutzt. */
const QUICK_CAPTURE_EVENT = "red-quick-capture-open";

function sendeErfassung(aktion: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(QUICK_CAPTURE_EVENT, { detail: aktion }));
}

/**
 * Meldet die lokalen Werkzeuge an. Mehrfach aufrufbar: die Registry lehnt
 * doppelte IDs ab, und genau das soll sie — deshalb die Prüfung hier statt
 * eines Seiteneffekts beim Import.
 */
export function registriereLokaleTools(): void {
  if (toolFuer("app.oeffnen")) return;

/* ------------------------------------------------------------- apps */

registriereTool({
  id: "app.oeffnen",
  gruppe: "apps",
  beschreibung: "Eine Seite in RED öffnen",
  risiko: "niedrig",
  scopes: [],
  eingabe: z.object({ tab: z.string().min(2).max(48).regex(/^[a-z0-9_]+$/i, "Nur Modulnamen, kein freier Text.") }),
  ausgabe: z.object({ geoeffnet: z.string() }),
  ausfuehren: ({ tab }, kontext) => {
    kontext.oeffne?.(tab);
    return { geoeffnet: tab };
  },
});

/* ------------------------------------------------------------ suche */

const trefferSchema = z.object({
  id: z.string(),
  titel: z.string(),
  gruppe: z.string(),
  tab: z.string().optional(),
});

registriereTool({
  id: "suche.lokal",
  gruppe: "suche",
  beschreibung: "In deinen Aufgaben, Terminen, Notizen und Dokumenten suchen",
  risiko: "niedrig",
  /* Der Suchdienst filtert selbst nach Datenschutzklasse: Tresor, Intima und
   * privates Journal sind dort nie im Index. Die Scopes hier sind die, die er
   * überhaupt anfassen kann — damit eine Automation sie freigeben muss. */
  scopes: ["tasks.read", "calendar.read", "notes.read", "projects.read", "files.read"],
  eingabe: z.object({ suche: z.string().min(2).max(120) }),
  ausgabe: z.object({ treffer: z.array(trefferSchema).max(24) }),
  ausfuehren: async ({ suche }) => {
    const dienst = new KernelSearchService();
    const ergebnisse = await dienst.search(suche, 5);
    return {
      treffer: ergebnisse.slice(0, 24).map((treffer) => ({
        id: treffer.id,
        titel: treffer.title,
        gruppe: treffer.group,
        tab: treffer.legacyTab,
      })),
    };
  },
});

/* --------------------------------------------------------- erfassen */

const ERFASSUNGEN = [
  { id: "erfassen.aufgabe", aktion: "task", wort: "eine Aufgabe", scope: "tasks.write" },
  { id: "erfassen.notiz", aktion: "note", wort: "eine Notiz", scope: "notes.write" },
  { id: "erfassen.termin", aktion: "event", wort: "einen Termin", scope: "calendar.write" },
] as const;

for (const eintrag of ERFASSUNGEN) {
  registriereTool({
    id: eintrag.id,
    gruppe: "erfassen",
    beschreibung: `${eintrag.wort.charAt(0).toUpperCase()}${eintrag.wort.slice(1)} anlegen`,
    risiko: "mittel",
    scopes: [eintrag.scope],
    eingabe: z.object({}).strict(),
    ausgabe: z.object({ formularGeoeffnet: z.literal(true) }),
    frage: () => `${eintrag.wort.charAt(0).toUpperCase()}${eintrag.wort.slice(1)} anlegen — Formular öffnen?`,
    ausfuehren: () => {
      sendeErfassung(eintrag.aktion);
      return { formularGeoeffnet: true as const };
    },
  });
}

}
