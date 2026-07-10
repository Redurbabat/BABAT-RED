import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisNiveau, LexisWort, LexisWortart } from "../../../../database/schema";
import { addEigenesWort } from "../services/LexisService";
import { importiereEigeneListe, parseEigeneListe } from "../services/LexikonService";

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  eigenname: string;
  woerter: LexisWort[];
}

/** ➕ Eigenes Wort anlegen + 📥 Listen-Import (aus LexisView ausgelagert,
 * damit die Datei unter 500 Zeilen bleibt — Nutzer-Regel). */
export function LexisNeuesWort({ showToast, eigenname, woerter }: Props) {
  const [, update] = useDB();
  const [neuWort, setNeuWort] = useState("");
  const [neuUebers, setNeuUebers] = useState("");
  const [neuArt, setNeuArt] = useState<LexisWortart>("substantiv");
  const [neuNiveau, setNeuNiveau] = useState<LexisNiveau>("A1");
  const [neuThema, setNeuThema] = useState("");
  const [neuBsp, setNeuBsp] = useState("");
  const [neuBspUe, setNeuBspUe] = useState("");
  const [neuAussprache, setNeuAussprache] = useState(""); // 500er #59
  const [importText, setImportText] = useState("");

  const wortHinzufuegen = () => {
    if (!neuWort.trim() || !neuUebers.trim()) {
      showToast("Wort und Übersetzung ausfüllen.");
      return;
    }
    if (woerter.some((w) => w.wort.trim().toLowerCase() === neuWort.trim().toLowerCase())) {
      showToast(`„${neuWort.trim()}" gibt es schon im Wörterbuch.`);
      return;
    }
    update(addEigenesWort({
      wort: neuWort, uebers: neuUebers, art: neuArt, niveau: neuNiveau,
      thema: neuThema || "Eigene Wörter", bsp: neuBsp, bspUebers: neuBspUe,
      aussprache: neuAussprache,
    }));
    showToast(`✅ „${neuWort.trim()}" ins Wörterbuch aufgenommen.`);
    setNeuWort(""); setNeuUebers(""); setNeuBsp(""); setNeuBspUe(""); setNeuThema(""); setNeuAussprache("");
  };

  return (
    <div className="wow-card" style={{ padding: 16, display: "grid", gap: 10, maxWidth: 560 }}>
      <strong>➕ Eigenes Wort ins Wörterbuch</strong>
      <input value={neuWort} onChange={(e) => setNeuWort(e.target.value)} placeholder={`Wort (${eigenname})`} aria-label="Neues Wort" />
      <input value={neuUebers} onChange={(e) => setNeuUebers(e.target.value)} placeholder="Deutsche Übersetzung" aria-label="Übersetzung" />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <select value={neuArt} onChange={(e) => setNeuArt(e.target.value as LexisWortart)} aria-label="Wortart">
          {(["substantiv", "verb", "adjektiv", "adverb", "phrase", "zahl", "pronomen", "partikel"] as LexisWortart[])
            .map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={neuNiveau} onChange={(e) => setNeuNiveau(e.target.value as LexisNiveau)} aria-label="Niveau">
          {(["A1", "A2", "B1", "B2", "C1", "C2"] as LexisNiveau[]).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <input value={neuThema} onChange={(e) => setNeuThema(e.target.value)} placeholder="Thema (optional)" style={{ flex: 1, minWidth: 140 }} aria-label="Thema" />
      </div>
      {/* 500er #59: Aussprache auch für eigene Wörter */}
      <input value={neuAussprache} onChange={(e) => setNeuAussprache(e.target.value)}
        placeholder="Aussprache (optional, z. B. [ˈnaːn])" aria-label="Aussprache" data-e2e="neu-aussprache" />
      <input value={neuBsp} onChange={(e) => setNeuBsp(e.target.value)} placeholder="Beispielsatz (optional)" aria-label="Beispielsatz" />
      <input value={neuBspUe} onChange={(e) => setNeuBspUe(e.target.value)} placeholder="Beispiel-Übersetzung (optional)" aria-label="Beispiel-Übersetzung" />
      <button onClick={wortHinzufuegen} style={{ fontWeight: 600, justifySelf: "start" }}>Speichern</button>

      {/* 📥 Datei-/Listen-Import: eigene Quellen in Masse (additiv, duplikatsicher) */}
      <div style={{ marginTop: 10, paddingTop: 12, borderTop: "1px dashed rgba(148,163,184,0.35)" }}>
        <strong style={{ fontSize: 14 }}>📥 Liste importieren</strong>
        <p style={{ fontSize: 12, opacity: 0.7, margin: "4px 0 8px" }}>
          CSV/TSV (wort;übersetzung;thema) oder JSON-Array — Duplikate werden übersprungen.
        </p>
        <textarea value={importText} rows={4}
          onChange={(e) => setImportText(e.target.value)}
          aria-label="Import-Liste"
          placeholder={"av;Wasser;Essen\nnan;Brot;Essen"}
          style={{ width: "100%", fontFamily: "ui-monospace, monospace", fontSize: 12.5 }} />
        <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center", flexWrap: "wrap" }}>
          <button style={{ fontWeight: 600 }} onClick={() => {
            const liste = parseEigeneListe(importText);
            if (!liste.length) { showToast("Nichts erkannt — Format: wort;übersetzung je Zeile."); return; }
            const vorher = woerter.length;
            update(importiereEigeneListe(liste));
            const neu = woerter.length - vorher; // "woerter" ist dieselbe Array-Referenz wie in der DB (Store mutiert in place)
            showToast(`✅ ${neu} neue Wörter importiert (${liste.length - neu} Duplikate übersprungen).`);
            setImportText("");
          }}>⬆️ Importieren</button>
          <label style={{ fontSize: 12.5, cursor: "pointer", opacity: 0.85 }}>
            📄 Datei wählen…
            <input type="file" accept=".csv,.tsv,.txt,.json" style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                const r = new FileReader();
                r.onload = () => setImportText(String(r.result ?? ""));
                r.readAsText(f);
              }} />
          </label>
        </div>
      </div>
    </div>
  );
}
