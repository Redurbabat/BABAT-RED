/* 🎛 Maßgeschneiderte Mini-Apps je Space. Ein Eintrag hier hat Vorrang vor
 * dem Modul-Mapping (spaceToTab) und dem generischen Workspace. */

export type CollField = {
  key: string;
  label: string;
  type: "text" | "number" | "rating" | "status";
  options?: string[];
};

export type CollectionConfig = {
  addLabel: string;
  fields: CollField[];
  sortByRating?: boolean;
};

export type CustomApp =
  | { kind: "collection"; config: CollectionConfig }
  | { kind: "crypto" }
  | { kind: "focus" };

const status = (key: string, label: string, options: string[]): CollField => ({ key, label, type: "status", options });
const text = (key: string, label: string): CollField => ({ key, label, type: "text" });
const num = (key: string, label: string): CollField => ({ key, label, type: "number" });
const rating: CollField = { key: "rating", label: "Bewertung", type: "rating" };

const coll = (addLabel: string, fields: CollField[]): CustomApp => ({ kind: "collection", config: { addLabel, fields } });

export const CUSTOM_APPS: Record<string, CustomApp> = {
  // Bibliotheken / Sammlungen
  "red-music": coll("Song hinzufügen", [text("title", "Titel"), text("artist", "Künstler"), rating, status("state", "Status", ["Playlist", "Gehört", "Favorit"])]),
  "red-movies": coll("Film hinzufügen", [text("title", "Titel"), num("year", "Jahr"), rating, status("state", "Status", ["Watchlist", "Gesehen"])]),
  "red-media": coll("Medium hinzufügen", [text("title", "Titel"), text("type", "Typ"), status("state", "Status", ["Neu", "Konsumiert"])]),
  "red-books": coll("Buch hinzufügen", [text("title", "Titel"), text("author", "Autor"), rating, status("state", "Status", ["Leseliste", "Lese gerade", "Gelesen"])]),
  "red-inventory": coll("Gegenstand hinzufügen", [text("title", "Gegenstand"), num("qty", "Menge"), text("place", "Ort")]),
  "red-devices": coll("Gerät hinzufügen", [text("title", "Gerät"), text("place", "Ort"), status("state", "Status", ["Aktiv", "Lager", "Defekt"])]),
  "red-garage": coll("Auto/Teil hinzufügen", [text("title", "Fahrzeug/Teil"), num("km", "km/Wert"), status("state", "Status", ["OK", "Service fällig", "Erledigt"])]),

  // Menschen / Netzwerk
  "red-social": coll("Kontakt/Account hinzufügen", [text("title", "Person/Account"), text("platform", "Plattform"), status("state", "Status", ["Kontakt", "Folge ich", "Idee"])]),
  "red-crm": coll("Lead hinzufügen", [text("title", "Firma/Person"), text("note", "Notiz"), status("state", "Status", ["Lead", "Kontakt", "Kunde"])]),

  // Wissen / Wissenschaft
  "red-nature": coll("Beobachtung hinzufügen", [text("title", "Ort/Art"), text("note", "Notiz")]),
  "red-culture": coll("Werk hinzufügen", [text("title", "Titel"), text("author", "Autor/Quelle"), rating]),
  "red-history": coll("Ereignis hinzufügen", [text("title", "Ereignis"), num("year", "Jahr"), text("note", "Notiz")]),
  "red-philosophy": coll("Idee hinzufügen", [text("title", "Idee/Denker"), text("note", "Notiz")]),
  "red-physics": coll("Konzept hinzufügen", [text("title", "Konzept"), rating, text("note", "Notiz")]),
  "red-quantum": coll("Konzept hinzufügen", [text("title", "Konzept"), rating, text("note", "Notiz")]),
  "red-biology": coll("Konzept hinzufügen", [text("title", "Konzept"), rating, text("note", "Notiz")]),
  "red-psychology": coll("Muster/Notiz hinzufügen", [text("title", "Thema"), text("note", "Notiz")]),
  "red-space": coll("Objekt hinzufügen", [text("title", "Objekt/Ereignis"), text("note", "Notiz")]),

  // Arbeit / Projekte
  "red-developer": coll("Aufgabe hinzufügen", [text("title", "Task/Repo"), status("state", "Status", ["Todo", "In Arbeit", "Fertig"])]),
  "red-labs": coll("Experiment hinzufügen", [text("title", "Experiment"), status("state", "Status", ["Idee", "Läuft", "Ausgewertet"])]),
  "red-business": coll("Vorhaben hinzufügen", [text("title", "Idee/Aufgabe"), status("state", "Status", ["Idee", "Laufend", "Fertig"])]),
  "red-economy": coll("Beobachtung hinzufügen", [text("title", "Thema"), text("note", "Notiz")]),
  "red-legal": coll("Dokument/Frist hinzufügen", [text("title", "Dokument/Frist"), text("note", "Notiz"), status("state", "Status", ["Offen", "Erledigt"])]),
  "red-workplace": coll("Aufgabe hinzufügen", [text("title", "Aufgabe"), status("state", "Status", ["Todo", "Läuft", "Fertig"])]),
  "red-vision": coll("Vision/Ziel hinzufügen", [text("title", "Vision/Ziel"), text("note", "Notiz")]),
  "red-robotics": coll("Projekt hinzufügen", [text("title", "Projekt/Teil"), status("state", "Status", ["Idee", "Bau", "Läuft"])]),
  "red-energy": coll("Verbrauch/Notiz hinzufügen", [text("title", "Quelle"), num("value", "Wert"), text("note", "Notiz")]),
  "red-cloud": coll("Dienst hinzufügen", [text("title", "Dienst/Datei"), text("note", "Notiz"), status("state", "Status", ["Aktiv", "Backup", "Archiv"])]),
  "red-future": coll("Zukunfts-Idee hinzufügen", [text("title", "Idee"), text("note", "Notiz")]),

  // Spezial-Apps
  "red-crypto": { kind: "crypto" },
  "red-focus": { kind: "focus" },
};

export function customApp(spaceId: string): CustomApp | undefined {
  return CUSTOM_APPS[spaceId];
}
