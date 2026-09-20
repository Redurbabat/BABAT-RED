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
  ArrowLeft,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import type { TabId } from "../redOsSpaces";
import type { QuickCaptureCommand } from "../../kernel/capture/QuickCaptureService";
import { getLastQuickCaptureAction, setLastQuickCaptureAction, type QuickCaptureActionId } from "../../kernel/capture/quickCapturePreferences";
import { useKernelStartup } from "../../kernel/startup/useKernelStartup";
import { localDate, todayLocalDate } from "../../shared/platform/dates";
import { lightHaptic } from "../../shared/platform/haptics";
import { BottomSheet } from "../../shared/ui/BottomSheet";
import { RedDisclosure } from "../../components/standard/RedDisclosure";
import { QUICK_CAPTURE_EVENT, TOPBAR_SLOT_CAPTURE, useTopbarSlot } from "./shellSlots";
import "./red-quick-capture.css";

interface RedQuickCaptureProps {
  onNavigate: (tab: TabId) => void;
}

const actions = [
  { id: "task", label: "Neue Aufgabe", icon: Plus },
  { id: "note", label: "Neue Notiz", icon: NotebookPen },
  { id: "event", label: "Neuer Termin", icon: CalendarPlus },
  { id: "expense", label: "Ausgabe", icon: ReceiptText },
  { id: "meal", label: "Mahlzeit", icon: Soup },
  { id: "weight", label: "Gewicht", icon: Scale },
  { id: "water", label: "Wasser", icon: GlassWater },
  { id: "workout", label: "Workout", icon: Dumbbell },
  { id: "file", label: "Foto / Dokument", icon: FilePlus2 },
  { id: "voice", label: "Sprachmemo", icon: Mic },
] as const;

const labels: Record<QuickCaptureActionId, string> = Object.fromEntries(actions.map((action) => [action.id, action.label])) as Record<QuickCaptureActionId, string>;
const primaryActions = new Set<QuickCaptureActionId>(["task", "note", "event", "file"]);

export function RedQuickCapture({ onNavigate }: RedQuickCaptureProps) {
  const kernel = useKernelStartup();
  const topbarSlot = useTopbarSlot(TOPBAR_SLOT_CAPTURE);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<QuickCaptureActionId>();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(() => todayLocalDate());
  const [time, setTime] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Sonstiges");
  const [file, setFile] = useState<File>();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const longPressTimer = useRef<number | undefined>(undefined);
  const choicesRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => { window.clearTimeout(longPressTimer.current); }, []);

  const reset = () => {
    setSelected(undefined);
    setTitle("");
    setContent("");
    setAmount("");
    setTime("");
    setFile(undefined);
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

  /* Signal von aussen (Command Palette, Kürzel): öffnen, optional mit Aktion. */
  useEffect(() => {
    const onOpen = (event: Event) => {
      const gewuenscht = (event as CustomEvent<QuickCaptureActionId | undefined>).detail;
      setOpen(true);
      if (gewuenscht && actions.some((action) => action.id === gewuenscht)) {
        setLastQuickCaptureAction(gewuenscht);
        setSelected(gewuenscht);
        setError("");
      }
    };
    window.addEventListener(QUICK_CAPTURE_EVENT, onOpen);
    return () => window.removeEventListener(QUICK_CAPTURE_EVENT, onOpen);
  }, []);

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
      else if (selected === "meal") command = { type: "meal", title, date, time: time || undefined };
      else if (selected === "weight") command = { type: "weight", kilograms: Number(amount.replace(",", ".")), date };
      else if (selected === "water") command = { type: "water", millilitres: Number(amount.replace(",", ".")), date };
      else if (selected === "workout") command = { type: "workout", title, date, time: time || undefined };
      else {
        if (!file) throw new Error("Bitte zuerst eine Datei auswählen.");
        command = { type: selected, file };
      }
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

  const titleAction = selected === "task" || selected === "note" || selected === "event" || selected === "meal" || selected === "workout";
  const numericAction = selected === "expense" || selected === "weight" || selected === "water";
  const datedAction = titleAction || numericAction;
  const renderAction = (action: typeof actions[number]) => {
    const Icon = action.icon;
    return <button type="button" key={action.id} data-capture-action={action.id} onClick={() => choose(action.id)}>
      <Icon size={22} aria-hidden="true" /><span>{action.label}</span>
    </button>;
  };

  /* Ein Auslöser je Umgebung: in der Topbar (Desktop) oder schwebend (Mobile).
   * Immer nur einer davon ist sichtbar — die Topbar ist unter 841px ausgeblendet. */
  const trigger = (platzierung: "topbar" | "floating") => (
    <button
      type="button"
      className="red-quick-capture-fab"
      data-placement={platzierung}
      aria-label="Schnellerfassung öffnen"
      title="Schnellerfassung"
      onClick={() => { setOpen(true); lightHaptic(); }}
      onPointerDown={onPointerDown}
      onPointerUp={clearLongPress}
      onPointerCancel={clearLongPress}
      onPointerLeave={clearLongPress}
    >
      <Plus size={platzierung === "topbar" ? 18 : 24} />
    </button>
  );

  return (
    <>
      {topbarSlot ? createPortal(trigger("topbar"), topbarSlot) : null}
      {trigger("floating")}

      <BottomSheet
        open={open}
        title={selected ? labels[selected] : "Schnellerfassung"}
        description={selected ? "Der Eintrag bleibt lokal auf deinem Gerät." : "Was möchtest du festhalten?"}
        onClose={close}
        className="red-capture-sheet"
      >
        <div ref={choicesRef} hidden={!!selected} className="red-capture-choices">
          <div className="red-capture-grid">
            {actions.filter((action) => primaryActions.has(action.id)).map(renderAction)}
          </div>
          <RedDisclosure title="Weitere Einträge" hint="Ausgabe, Körper und Sprachmemo">
            <div className="red-capture-grid">{actions.filter((action) => !primaryActions.has(action.id)).map(renderAction)}</div>
          </RedDisclosure>
        </div>
        {selected && (
          <form key={selected} className="red-capture-form" onSubmit={submit}>
            {kernel.status !== "ready" && (
              <p className="red-capture-status" role="status">Die lokale Datenplattform wird vorbereitet. Deine alten Daten bleiben sicher.</p>
            )}
            {titleAction && (
              <label>
                <span>{selected === "note" ? "Titel der Notiz" : selected === "event" ? "Titel des Termins" : selected === "meal" ? "Mahlzeit" : selected === "workout" ? "Workout" : "Aufgabe"}</span>
                <input value={title} onChange={(event) => setTitle(event.target.value)} autoFocus required maxLength={240} />
              </label>
            )}
            {selected === "note" && (
              <label>
                <span>Inhalt</span>
                <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={6} maxLength={20_000} />
              </label>
            )}
            {datedAction && selected !== "note" && (
              <label>
                <span>Datum</span>
                <input type="date" value={date} onChange={(event) => setDate(localDate(event.target.value))} required />
              </label>
            )}
            {(selected === "event" || selected === "meal" || selected === "workout") && (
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
            {(selected === "file" || selected === "voice") && (
              <label>
                <span>{selected === "voice" ? "Audioaufnahme oder Audiodatei" : "Foto oder Dokument"}</span>
                <input
                  type="file"
                  accept={selected === "voice" ? "audio/*" : "image/*,.pdf,.txt,.md,.doc,.docx,.xls,.xlsx"}
                  capture={selected === "voice" ? true : undefined}
                  onChange={(event) => setFile(event.target.files?.[0])}
                  required
                  autoFocus
                />
                {file && <small>{file.name} · {Math.max(1, Math.round(file.size / 1024))} KB</small>}
              </label>
            )}
            {error && <p className="red-capture-error" role="alert">{error}</p>}
            {status && <p className="red-capture-success" role="status">{status}</p>}
            <div className="red-capture-actions">
              <button type="button" onClick={() => {
                setSelected(undefined); setError("");
                window.requestAnimationFrame(() => choicesRef.current?.querySelector<HTMLButtonElement>(`[data-capture-action="${selected}"]`)?.focus());
              }}><ArrowLeft size={18} aria-hidden="true" /> Auswahl ändern</button>
              <button type="submit" className="primary" disabled={saving || kernel.status !== "ready"}>{saving ? "Speichert…" : "Lokal speichern"}</button>
            </div>
          </form>
        )}
      </BottomSheet>
    </>
  );
}
