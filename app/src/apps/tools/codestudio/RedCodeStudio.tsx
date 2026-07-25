import { ExternFrame } from "../../../components/standard/ExternFrame";

/* 💻 Code Studio — VS-Code-artiger Editor im Browser (Monaco), integrierte
 * Kimi-Sub-App. Ergänzt RED Code (echte Datei-Arbeit) um eine vertraute
 * Editor-Oberfläche; läuft isoliert als iframe-App.
 * Quelle: tools/extern-apps/codestudio. */
export function RedCodeStudio() {
  return (
    <section aria-labelledby="red-codestudio-titel">
      <h2 id="red-codestudio-titel" style={{ margin: "0 0 6px" }}>💻 Code Studio</h2>
      <ExternFrame
        slug="codestudio"
        titel="Code Studio"
        beschreibung="VS-Code-Nachbau im Browser: Explorer, Tabs, Monaco-Editor, Terminal-Look."
        hinweis="Spielwiese ohne Zugriff auf echte Dateien — dafür gibt es RED Code"
      />
    </section>
  );
}
