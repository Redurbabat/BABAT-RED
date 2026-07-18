import { useState, type CSSProperties } from "react";
import { CalendarPlus, Check, LayoutTemplate, Plus, X } from "lucide-react";
import type { Kategorie } from "../../../../database/schema";
import type { NeuesEvent } from "../services/KalenderService";
import {
  leseVorlagen,
  neueVorlagenId,
  speichereVorlagen,
  vorlageMetaLabel,
  vorlageZuEvent,
  VORLAGEN_DAUER,
  MAX_VORLAGEN,
  type KalenderVorlage,
} from "../services/VorlagenService";

/** Vorlagen-Leiste (Notion-Datenbank-Templates): häufige Termine als Vorlagen
 *  sichern (Titel/Startzeit/Dauer/Kategorie/Ort) und per Klick für ein gewähltes
 *  Datum als neuen Termin anlegen — über den vorhandenen Event-Anlage-Mutator. */

interface VorlagenLeisteProps {
  categories: Kategorie[];
  today: string;
  onAdd: (event: NeuesEvent) => void;
  showToast: (message: string) => void;
}

interface Entwurf {
  title: string;
  time: string;
  dauerMin: number;
  catId: string;
  ort: string;
}

function leererEntwurf(catId: string): Entwurf {
  return { title: "", time: "", dauerMin: 60, catId, ort: "" };
}

export function VorlagenLeiste({ categories, today, onAdd, showToast }: VorlagenLeisteProps) {
  const fallbackCat = categories[0]?.id || "k1";
  const [vorlagen, setVorlagen] = useState<KalenderVorlage[]>(() => leseVorlagen());
  const [zielDatum, setZielDatum] = useState(today);
  const [showForm, setShowForm] = useState(false);
  const [entwurf, setEntwurf] = useState<Entwurf>(() => leererEntwurf(fallbackCat));

  const categoryColor = (id: string) => categories.find((category) => category.id === id)?.color || "#c9a76a";
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name || "Ohne Kategorie";

  function persist(next: KalenderVorlage[]) {
    setVorlagen(next);
    speichereVorlagen(next);
  }

  function handleSaveVorlage() {
    const title = entwurf.title.trim();
    if (!title) {
      showToast("Bitte einen Titel für die Vorlage eingeben.");
      return;
    }
    if (vorlagen.length >= MAX_VORLAGEN) {
      showToast(`Maximal ${MAX_VORLAGEN} Vorlagen möglich.`);
      return;
    }
    persist([
      ...vorlagen,
      { id: neueVorlagenId(), title, time: entwurf.time, dauerMin: entwurf.dauerMin, catId: entwurf.catId, ort: entwurf.ort.trim() },
    ]);
    setEntwurf(leererEntwurf(fallbackCat));
    setShowForm(false);
    showToast("Vorlage gespeichert.");
  }

  function handleUse(vorlage: KalenderVorlage) {
    onAdd(vorlageZuEvent(vorlage, zielDatum));
  }

  function handleRemove(id: string) {
    persist(vorlagen.filter((vorlage) => vorlage.id !== id));
  }

  return (
    <section className="calendar-vorlagen" aria-label="Termin-Vorlagen">
      <div className="calendar-vorlagen-head">
        <span className="calendar-vorlagen-title"><LayoutTemplate size={14} /> Vorlagen</span>
        <label className="calendar-vorlagen-date">
          <span>Für</span>
          <input type="date" value={zielDatum} onChange={(event) => setZielDatum(event.target.value || today)} aria-label="Zieldatum für Vorlage" />
        </label>
        <button
          className={showForm ? "calendar-vorlagen-toggle active" : "calendar-vorlagen-toggle"}
          onClick={() => setShowForm((value) => !value)}
          aria-expanded={showForm}
        >
          <Plus size={13} /> Neue Vorlage
        </button>
      </div>

      <div className="calendar-vorlagen-chips">
        {vorlagen.map((vorlage) => (
          <div key={vorlage.id} className="calendar-vorlage-chip" style={{ "--event-color": categoryColor(vorlage.catId) } as CSSProperties}>
            <button className="calendar-vorlage-use" onClick={() => handleUse(vorlage)} title={`„${vorlage.title}“ am ${zielDatum} anlegen`}>
              <i />
              <span className="calendar-vorlage-name">{vorlage.title}</span>
              <em>{vorlageMetaLabel(vorlage)}</em>
              <CalendarPlus size={13} />
            </button>
            <button className="calendar-vorlage-del" onClick={() => handleRemove(vorlage.id)} aria-label={`Vorlage „${vorlage.title}“ löschen`} title="Vorlage löschen">
              <X size={12} />
            </button>
          </div>
        ))}
        {vorlagen.length === 0 && !showForm && (
          <p className="calendar-vorlagen-empty">Noch keine Vorlagen. Speichere häufige Termine für einen Klick-Start.</p>
        )}
      </div>

      {showForm && (
        <div className="calendar-vorlagen-form">
          <input
            className="calendar-vorlagen-input-title"
            value={entwurf.title}
            onChange={(event) => setEntwurf((current) => ({ ...current, title: event.target.value }))}
            placeholder="Titel (z. B. Standup)"
            aria-label="Vorlagen-Titel"
            maxLength={80}
          />
          <input
            type="time"
            value={entwurf.time}
            onChange={(event) => setEntwurf((current) => ({ ...current, time: event.target.value }))}
            aria-label="Startzeit (optional)"
          />
          <select value={entwurf.dauerMin} onChange={(event) => setEntwurf((current) => ({ ...current, dauerMin: Number(event.target.value) }))} aria-label="Dauer">
            {VORLAGEN_DAUER.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select value={entwurf.catId} onChange={(event) => setEntwurf((current) => ({ ...current, catId: event.target.value }))} aria-label="Kategorie">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <input
            value={entwurf.ort}
            onChange={(event) => setEntwurf((current) => ({ ...current, ort: event.target.value }))}
            placeholder="Ort (optional)"
            aria-label="Ort"
            maxLength={80}
          />
          <button className="calendar-vorlagen-save" onClick={handleSaveVorlage} title="Vorlage speichern">
            <Check size={14} /> Speichern
          </button>
        </div>
      )}

      {showForm && vorlagen.length > 0 && (
        <p className="calendar-vorlagen-hint">Aktive Kategorie: <b style={{ color: categoryColor(entwurf.catId) }}>{categoryName(entwurf.catId)}</b> · {vorlagen.length}/{MAX_VORLAGEN} Vorlagen belegt.</p>
      )}
    </section>
  );
}
