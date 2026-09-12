import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { TabId } from "../redOsSpaces";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { KernelSearchService, type KernelSearchResult } from "../../kernel/search/KernelSearchService";
import { JarvisGateway, type JarvisErgebnis } from "../../kernel/jarvis/JarvisGateway";
import { registriereLokaleTools } from "../../kernel/jarvis/tools/lokaleTools";
import { JARVIS_VORSCHLAEGE, absichtFuer, type JarvisAbsicht } from "./jarvisIntents";
import "./red-jarvis.css";
import { RedJarvisDevices } from "./RedJarvisDevices";

/* ============================================================
 * ◉ JARVIS — ein Layer, keine App
 *
 * Master-Auftrag §11: permanent erreichbar, beim Öffnen ein Panel
 * mit Eingabe und Vorschlägen — kein kompliziertes Dashboard.
 *
 * Was RED hier kann, kann es wirklich:
 *   · erkannte Absicht  → über das JARVIS-Gateway ausgeführt
 *   · alles andere      → lokale Suche über den KernelSearchService
 *   · offene Frage      → auf Klick an die bestehende KI-Oberfläche
 *
 * Das Panel handelt NICHT selbst. Es schickt jede Absicht durch
 * `JarvisGateway` — dort hängen Schema-Prüfung, Berechtigung,
 * Rückfrage und Protokoll. Ein zweiter Weg daran vorbei wäre genau
 * die Lücke, die der Auftrag ausschliesst.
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
  | { art: "rueckfrage"; frage: string; absicht: JarvisAbsicht }
  | { art: "treffer"; treffer: KernelSearchResult[] };

export function RedJarvisPanel({ open, start = "", onClose, onNavigate }: RedJarvisPanelProps) {
  const [eingabe, setEingabe] = useState("");
  const [bereich, setBereich] = useState<"assistenz" | "geraete">("assistenz");
  const [zustand, setZustand] = useState<Zustand>({ art: "leer" });
  const trapRef = useFocusTrap<HTMLDivElement>(open);
  const feldRef = useRef<HTMLInputElement>(null);
  const suche = useMemo(() => new KernelSearchService(), []);
  const gateway = useMemo(() => { registriereLokaleTools(); return new JarvisGateway(); }, []);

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

  /** Schickt eine erkannte Absicht durch das Gateway und deutet die Antwort. */
  const ueberGateway = async (absicht: JarvisAbsicht, bestaetigt: boolean) => {
    const ergebnis: JarvisErgebnis = await gateway.fuehreAus({
      tool: absicht.wirkung.tool,
      eingabe: absicht.wirkung.eingabe,
      bestaetigt,
      kontext: { ausloeser: "nutzer", oeffne: (tab) => onNavigate(tab as TabId) },
    });
    if (ergebnis.art === "bestaetigung") {
      setZustand({ art: "rueckfrage", frage: ergebnis.frage, absicht });
      return;
    }
    if (ergebnis.art === "erledigt") {
      setZustand({ art: "antwort", text: absicht.antwort });
      window.setTimeout(onClose, 240);
      return;
    }
    setZustand({ art: "antwort", text: ergebnis.grund });
  };

  const ausfuehren = async (text: string) => {
    const absicht = absichtFuer(text);
    if (absicht) { await ueberGateway(absicht, false); return; }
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

        <nav className="red-jarvis-bereiche" aria-label="JARVIS-Bereich">
          <button type="button" aria-pressed={bereich === "assistenz"} onClick={() => setBereich("assistenz")}>Assistenz</button>
          <button type="button" aria-pressed={bereich === "geraete"} onClick={() => setBereich("geraete")}>Geräte und Freigaben</button>
        </nav>
        {bereich === "geraete" ? <RedJarvisDevices /> : <>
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

        {zustand.art === "rueckfrage" && (
          <section className="red-jarvis-rueckfrage" aria-label="Bestätigung">
            <p className="red-jarvis-status">{zustand.frage}</p>
            <div className="red-jarvis-wahl">
              <button type="button" className="red-jarvis-ja" onClick={() => { void ueberGateway(zustand.absicht, true); }}>
                Ja, machen
              </button>
              <button type="button" onClick={() => setZustand({ art: "leer" })}>Abbrechen</button>
            </div>
          </section>
        )}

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

        </>}
        <p className="red-jarvis-fuss">
          Die Assistenz arbeitet lokal. Gerätefreigaben brauchen deine eigene Auswahl. Tresor, Intima und das private Tagebuch werden nicht automatisch geteilt.
        </p>
      </div>
    </div>
  );
}
