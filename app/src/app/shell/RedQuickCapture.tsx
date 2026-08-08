import {
  CalendarPlus,
  Dumbbell,
  FilePlus2,
  GlassWater,
  Mic,
  NotebookPen,
  Plus,
  ReceiptText,
  Scale,
  Soup,
  X,
} from "lucide-react";
import { useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { TabId } from "../redOsSpaces";
import type { QuickCaptureCommand } from "../../kernel/capture/QuickCaptureService";
import { getLastQuickCaptureAction, setLastQuickCaptureAction, type QuickCaptureActionId } from "../../kernel/capture/quickCapturePreferences";
import { useKernelStartup } from "../../kernel/startup/useKernelStartup";
import { localDate, todayLocalDate } from "../../shared/platform/dates";
import { lightHaptic } from "../../shared/platform/haptics";
import { BottomSheet } from "../../shared/ui/BottomSheet";
import "./red-quick-capture.css";

interface RedQuickCaptureProps {
  onNavigate: (tab: TabId) => void;
}

const actions = [
  { id: "task", label: "Neue Aufgabe", icon: Plus },
  { id: "note", label: "Neue Notiz", icon: NotebookPen },
  { id: "event", label: "Neuer Termin", icon: CalendarPlus },
  { id: "expense", label: "Ausgabe", icon: ReceiptText },
  { id: "meal", label: "Mahlzeit", icon: Soup, tab: "ernaehrung" },
  { id: "weight", label: "Gewicht", icon: Scale },
  { id: "water", label: "Wasser", icon: GlassWater },
  { id: "workout", label: "Workout", icon: Dumbbell, tab: "fitness" },
  { id: "file", label: "Foto / Dokument", icon: FilePlus2, tab: "documents" },
  { id: "voice", label: "Sprachmemo", icon: Mic, tab: "audionotiz" },
] as const;

const labels: Record<QuickCaptureActionId, string> = Object.fromEntries(actions.map((action) => [action.id, action.label])) as Record<QuickCaptureActionId, string>;

export function RedQuickCapture({ onNavigate }: RedQuickCaptureProps) {
  const kernel = useKernelStartup();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<QuickCaptureActionId>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(() => todayLocalDate());
  const [time, setTime] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Sonstiges");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const longPressTimer = useRef<number | undefined>(undefined);

  const reset = () => {
    setSelected(undefined);
    setTitle("");
    setContent("");
    setAmount("");
    setTime("");
    setStatus("");
    setError("");
  };

  const close = () => {
    setOpen(false);
    reset();
  };

  const choose = (id: QuickCaptureActionId) => {
    const action = actions.find((candidate) => candidate.id === id);
    if (!action) return;
    setLastQuickCaptureAction(id);
    lightHaptic();
    if ("tab" in action) {
      onNavigate(action.tab as TabId);
      close();
      return;
    }
    setSelected(id);
    setError("");
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse") return;
    longPressTimer.current = window.setTimeout(() => {
      const last = getLastQuickCaptureAction();
      setOpen(true);
      if (last) choose(last);
    }, 550);
  };

  const clearLongPress = () => {
    if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected || kernel.status !== "ready") return;
    setSaving(true);
    setError("");
    try {
      let command: QuickCaptureCommand;
      if (selected === "task") command = { type: "task", title, dueAt: date || undefined };
      else if (selected === "note") command = { type: "note", title, content };
      else if (selected === "event") command = { type: "event", title, date, time: time || undefined };
      else if (selected === "expense") command = { type: "expense", amountMajor: Number(amount.replace(",", ".")), category, note: content, date };
      else if (selected === "weight") command = { type: "weight", kilograms: Number(amount.replace(",", ".")), date };
      else command = { type: "water", millilitres: Number(amount.replace(",", ".")), date };
      const { QuickCaptureService } = await import("../../kernel/capture/QuickCaptureService");
      const result = await new QuickCaptureService().capture(command);
      setStatus(result.message);
      lightHaptic();
      window.setTimeout(close, 650);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Eintrag konnte nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  };

  const titleAction = selected === "task" || selected === "note" || selected === "event";
  const numericAction = selected === "expense" || selected === "weight" || selected === "water";

  return (
    <>
      <button
        type="button"
        className="red-quick-capture-fab"
        aria-label="Schnellerfassung öffnen"
        title="Schnellerfassung"
        onClick={() => { setOpen(true); lightHaptic(); }}
        onPointerDown={onPointerDown}
        onPointerUp={clearLongPress}
        onPointerCancel={clearLongPress}
        onPointerLeave={clearLongPress}
      >
        <Plus size={24} />
      </button>

      <BottomSheet
        open={open}
        title={selected ? labels[selected] : "Schnellerfassung"}
        description={selected ? "Der Eintrag bleibt lokal auf deinem Gerät." : "Was möchtest du festhalten?"}
        onClose={close}
        className="red-capture-sheet"
      >
        {!selected ? (
          <div className="red-capture-grid">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button type="button" key={action.id} onClick={() => choose(action.id)}>
                  <Icon size={22} />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <form className="red-capture-form" onSubmit={submit}>
            {kernel.status !== "ready" && (
              <p className="red-capture-status" role="status">Die lokale Datenplattform wird vorbereitet. Deine alten Daten bleiben sicher.</p>
            )}
            {titleAction && (
              <label>
                <span>{selected === "note" ? "Titel der Notiz" : selected === "event" ? "Titel des Termins" : "Aufgabe"}</span>
                <input value={title} onChange={(event) => setTitle(event.target.value)} autoFocus required maxLength={240} />
              </label>
            )}
            {selected === "note" && (
              <label>
                <span>Inhalt</span>
                <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={6} maxLength={20_000} />
              </label>
            )}
            {(selected === "task" || selected === "event" || numericAction) && (
              <label>
                <span>Datum</span>
                <input type="date" value={date} onChange={(event) => setDate(localDate(event.target.value))} required />
              </label>
            )}
            {selected === "event" && (
              <label>
                <span>Uhrzeit (optional)</span>
                <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
              </label>
            )}
            {numericAction && (
              <label>
                <span>{selected === "expense" ? "Betrag in CHF" : selected === "weight" ? "Gewicht in kg" : "Wasser in ml"}</span>
                <input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} autoFocus required />
              </label>
            )}
            {selected === "expense" && (
              <>
                <label>
                  <span>Kategorie</span>
                  <input value={category} onChange={(event) => setCategory(event.target.value)} required />
                </label>
                <label>
                  <span>Notiz (optional)</span>
                  <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={3} />
                </label>
              </>
            )}
            {error && <p className="red-capture-error" role="alert">{error}</p>}
            {status && <p className="red-capture-success" role="status">{status}</p>}
            <div className="red-capture-actions">
              <button type="button" onClick={() => { setSelected(undefined); setError(""); }}><X size={18} /> Auswahl ändern</button>
              <button type="submit" className="primary" disabled={saving || kernel.status !== "ready"}>{saving ? "Speichert…" : "Lokal speichern"}</button>
            </div>
          </form>
        )}
      </BottomSheet>
    </>
  );
}
