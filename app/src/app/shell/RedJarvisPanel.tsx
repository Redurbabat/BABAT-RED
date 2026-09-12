import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { TabId } from "../redOsSpaces";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { KernelSearchService, type KernelSearchResult } from "../../kernel/search/KernelSearchService";
import { openQuickCapture } from "./shellSlots";
import { JARVIS_VORSCHLAEGE, absichtFuer } from "./jarvisIntents";
import "./red-jarvis.css";

/* ============================================================
 * ◉ JARVIS — ein Layer, keine App
 *
 * Master-Auftrag §11: permanent erreichbar, beim Öffnen ein Panel
 * mit Eingabe und Vorschlägen — kein kompliziertes Dashboard.
 *
 * Was RED hier kann, kann es wirklich:
 *   · erkannte Absicht  → Seite öffnen oder Schnellerfassung
 *   · alles andere      → lokale Suche über den KernelSearchService
 *   · offene Frage      → auf Klick an die bestehende KI-Oberfläche
 *
 * Was RED hier NICHT tut: so tun, als verstünde es mehr als es
 * versteht, oder am Berechtigungs-Gateway vorbei handeln.
 * ============================================================ */

interface RedJarvisPanelProps {
  open: boolean;
  /** Vorbelegter Text, wenn JARVIS aus dem Inhalt heraus geöffnet wird. */
  start?: string;
  onClose: () => void;
  onNavigate: (tab: TabId) => void;
}

type Zustand =
  | { art: "leer" }
  | { art: "laedt" }
  | { art: "antwort"; text: string }
  | { art: "treffer"; treffer: KernelSearchResult[] };

export function RedJarvisPanel({ open, start = "", onClose, onNavigate }: RedJarvisPanelProps) {
  const [eingabe, setEingabe] = useState("");
  const [zustand, setZustand] = useState<Zustand>({ art: "leer" });
  const trapRef = useFocusTrap<HTMLDivElement>(open);
  const feldRef = useRef<HTMLInputElement>(null);
  const suche = useMemo(() => new KernelSearchService(), []);

  useEffect(() => {
    if (!open) return;
    setEingabe(start);
    setZustand({ art: "leer" });
    const timer = window.setTimeout(() => feldRef.current?.focus(), 40);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(timer); window.removeEventListener("keydown", onKey); };
  }, [open, start, onClose]);

  if (!open) return null;

  const ausfuehren = async (text: string) => {
    const absicht = absichtFuer(text);
    if (absicht) {
      setZustand({ art: "antwort", text: absicht.antwort });
      window.setTimeout(() => {
        if (absicht.wirkung.art === "oeffnen") { onNavigate(absicht.wirkung.tab); onClose(); }
        else if (absicht.wirkung.art === "erfassen") { openQuickCapture(absicht.wirkung.aktion); onClose(); }
      }, 260);
      return;
    }
    setZustand({ art: "laedt" });
    try {
      const treffer = await suche.search(text, 5);
      setZustand({ art: "treffer", treffer: treffer.slice(0, 12) });
    } catch {
      setZustand({ art: "treffer", treffer: [] });
    }
  };

  return (
    <div className="red-jarvis-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        ref={trapRef}
        className="red-jarvis"
        role="dialog"
        aria-modal="true"
        aria-label="JARVIS"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="red-jarvis-kopf">
          <strong><Sparkles size={15} aria-hidden="true" /> JARVIS</strong>
          <button type="button" onClick={onClose} aria-label="JARVIS schließen"><X size={16} /></button>
        </header>

        <form
          className="red-jarvis-form"
          onSubmit={(event) => { event.preventDefault(); void ausfuehren(eingabe); }}
        >
          <label htmlFor="red-jarvis-eingabe">Was möchtest du machen?</label>
          <div className="red-jarvis-feld">
            <input
              id="red-jarvis-eingabe"
              ref={feldRef}
              value={eingabe}
              autoComplete="off"
              placeholder="Frag oder sag, was du brauchst …"
              onChange={(event) => { setEingabe(event.target.value); setZustand({ art: "leer" }); }}
            />
            <button type="submit" aria-label="Ausführen" disabled={eingabe.trim().length < 2}>
              <ArrowRight size={16} />
            </button>
          </div>
        </form>

        {zustand.art === "leer" && (
          <section className="red-jarvis-vorschlaege" aria-label="Vorschläge">
            <p>Vorschläge</p>
            {JARVIS_VORSCHLAEGE.map((vorschlag) => (
              <button type="button" key={vorschlag} onClick={() => { setEingabe(vorschlag); void ausfuehren(vorschlag); }}>
                {vorschlag}
              </button>
            ))}
          </section>
        )}

        {zustand.art === "laedt" && <p className="red-jarvis-status" role="status">Ich sehe in deinen Daten nach …</p>}

        {zustand.art === "antwort" && <p className="red-jarvis-status" role="status">{zustand.text}</p>}

        {zustand.art === "treffer" && (
          <section className="red-jarvis-treffer" aria-label="Gefunden">
            {zustand.treffer.length === 0 ? (
              <p className="red-jarvis-status">
                Das verstehe ich noch nicht als Befehl, und in deinen lokalen Daten finde ich dazu nichts.
              </p>
            ) : (
              <>
                <p className="red-jarvis-status">Gefunden in deinen Daten:</p>
                {zustand.treffer.map((treffer) => (
                  <button
                    type="button"
                    key={treffer.id}
                    onClick={() => { if (treffer.legacyTab) onNavigate(treffer.legacyTab); onClose(); }}
                  >
                    <Search size={14} aria-hidden="true" />
                    <strong>{treffer.title}</strong>
                    <small>{treffer.group}</small>
                  </button>
                ))}
              </>
            )}
            <button
              type="button"
              className="red-jarvis-weiter"
              onClick={() => { onNavigate("aichat" as TabId); onClose(); }}
            >
              Frage an die RED KI weitergeben <ArrowRight size={14} aria-hidden="true" />
            </button>
          </section>
        )}

        <p className="red-jarvis-fuss">
          JARVIS arbeitet lokal. Tresor, Intima und das private Tagebuch bleiben ausgeschlossen.
        </p>
      </div>
    </div>
  );
}
