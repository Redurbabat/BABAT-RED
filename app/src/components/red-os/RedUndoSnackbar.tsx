import { useEffect, useRef, useState } from "react";
import { Undo2, X } from "lucide-react";
import { useDB } from "../../hooks/useDB";
import {
  PAPIERKORB_EVENT, lesePapierkorb, stelleWiederHer, entferneAusKorb, KORB_TYPEN,
} from "../../apps/settings/papierkorb/services/PapierkorbService";

/* ============================================================
 * 🗑 RED Undo-Snackbar (Blueprint #47) — nach jedem Löschen, das in den
 * Papierkorb wandert, erscheint kurz „Rückgängig". Ein Klick holt den
 * zuletzt gelöschten Eintrag zurück (stelleWiederHer) und nimmt ihn aus
 * dem Korb. Auto-Ausblenden nach 6 s. Global in der Shell gemountet.
 * ============================================================ */

const DAUER = 6000;

export function RedUndoSnackbar() {
  const [, update] = useDB();
  const [sichtbar, setSichtbar] = useState(false);
  const [titel, setTitel] = useState("");
  const [typLabel, setTypLabel] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onAdd = (e: Event) => {
      const detail = (e as CustomEvent).detail as { typ?: keyof typeof KORB_TYPEN; titel?: string } | undefined;
      setTitel(detail?.titel ?? "Eintrag");
      setTypLabel(detail?.typ && KORB_TYPEN[detail.typ] ? KORB_TYPEN[detail.typ].label : "🗑");
      setSichtbar(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setSichtbar(false), DAUER);
    };
    window.addEventListener(PAPIERKORB_EVENT, onAdd);
    return () => { window.removeEventListener(PAPIERKORB_EVENT, onAdd); window.clearTimeout(timer.current); };
  }, []);

  const rueckgaengig = () => {
    const eintrag = lesePapierkorb()[0]; // der zuletzt gelöschte
    if (eintrag) {
      update(stelleWiederHer(eintrag));
      entferneAusKorb(0);
    }
    setSichtbar(false);
  };

  if (!sichtbar) return null;
  return (
    <div role="status" aria-live="polite" className="red-undo-snackbar">
      <span className="red-undo-text">{typLabel} „{titel}" gelöscht</span>
      <button className="red-undo-btn" onClick={rueckgaengig} aria-label="Löschen rückgängig machen">
        <Undo2 size={15} /> Rückgängig
      </button>
      <button className="red-undo-zu" onClick={() => setSichtbar(false)} aria-label="Schließen"><X size={14} /></button>
    </div>
  );
}
