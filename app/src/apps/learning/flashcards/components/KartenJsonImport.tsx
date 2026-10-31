import { useMemo, useRef, useState } from "react";
import { Button, Dialog } from "../../../../touch";
import { RedDisclosure } from "../../../../components/standard/RedDisclosure";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { liesDateiAlsText } from "../../../../utils/portabel";
import { importiereKartenJson, kartenJsonVorschau, KARTEN_JSON_MAX_BYTES, leseKartenJson } from "../services/KartenJsonImportService";

export function KartenJsonImport({ fachId, showToast }: { fachId: string; showToast: (message: string) => void }) {
  const [db] = useDB();
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLButtonElement>(null);
  const [preview, setPreview] = useState<{ text: string; fachId: string } | null>(null);
  const [fehler, setFehler] = useState("");
  const load = async (file: File) => {
    try {
      if (file.size > KARTEN_JSON_MAX_BYTES) throw new Error("Höchstens 2 MiB pro Datei.");
      const text = await liesDateiAlsText(file);
      leseKartenJson(text); // read-only validation; no changes before confirmation
      // Native file pickers can leave focus on <body>. Restore the trigger
      // before opening so the kit portal inherits this app theme and focus.
      pickerRef.current?.focus({ preventScroll: true });
      setFehler(""); setPreview({ text, fachId });
    } catch (error) {
      pickerRef.current?.focus({ preventScroll: true });
      setFehler(error instanceof Error ? error.message : "Datei konnte nicht gelesen werden.");
    }
  };
  const parsed = useMemo(() => preview ? leseKartenJson(preview.text) : null, [preview]);
  const counts = parsed ? kartenJsonVorschau(db, parsed.karten) : null;
  const fachName = preview?.fachId ? db.faecher.find(fach => fach.id === preview.fachId)?.name ?? "Fach nicht mehr vorhanden" : "Ohne Fach";
  return <RedDisclosure title="Karten-Set aus JSON importieren" hint="Lokale Vorschau vor dem Hinzufügen">
    <div className="red-touch-scope ui-touch-root" data-ui-theme={db.theme.mode === "hell" ? "light" : db.theme.mode === "auto" ? "system" : "dark"}>
      <p>Format: <code style={{ overflowWrap: "anywhere" }}>{`{"karten":[{"front":"Frage","back":"Antwort","emoji":"💡","tags":["Thema"]}]}`}</code>. Höchstens 2000 Karten / 2 MiB. Bestehende Karten und Lernstände werden nicht überschrieben.</p>
      <p>Ziel: {fachId ? db.faecher.find(fach => fach.id === fachId)?.name : "Ohne Fach (oben ein Fach wählen, um es zuzuordnen)"}</p>
      <input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={event => { const file = event.target.files?.[0]; if (file) void load(file); event.target.value = ""; }} />
      <Button ref={pickerRef} variant="tinted" onClick={() => inputRef.current?.click()}>JSON-Kartendatei wählen</Button>
      {fehler && <p role="alert">{fehler}</p>}
      <Dialog open={Boolean(preview)} onOpenChange={open => { if (!open) setPreview(null); }} title="Karten-Set übernehmen?"
        message={counts && parsed ? `${counts.neu} neue Karten · ${counts.uebersprungen} vorhanden/mehrfach · ${parsed.ungueltig} ungültige Einträge. Ziel: ${fachName}. ${counts.abweichend} abweichende Antworten werden nicht überschrieben.` : ""}
        actions={[{ label: "Abbrechen", role: "cancel" }, { label: "Neue Karten importieren", disabled: !counts?.neu, onSelect: () => {
          if (!preview) return;
          const imported = importiereKartenJson(preview.text, preview.fachId);
          if (!dbStore.updateBestaetigt(imported.mutator)) { setFehler("Import nicht gespeichert. Bitte freien lokalen Speicher und das gewählte Fach prüfen; bestehende Daten bleiben unverändert."); return; }
          showToast(`${imported.ergebnis.neu} neue Karten importiert · ${imported.ergebnis.uebersprungen} übersprungen.`);
        } }]}>
        <ul style={{ overflowWrap: "anywhere" }}>{parsed?.karten.slice(0, 3).map((card, index) => <li key={index}>{card.front.slice(0, 120)}</li>)}</ul>
      </Dialog>
    </div>
  </RedDisclosure>;
}
