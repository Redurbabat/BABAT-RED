import { X } from "lucide-react";
import { useEffect, useEffectEvent, useId, type ReactNode } from "react";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import "./shared-ui.css";

export interface BottomSheetProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({ open, title, description, onClose, children, className = "" }: BottomSheetProps) {
  const trapRef = useFocusTrap<HTMLDivElement>(open);
  const id = useId();
  const closeFromKeyboard = useEffectEvent(onClose);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFromKeyboard();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="red-sheet-backdrop" onMouseDown={onClose}>
      <div
        ref={trapRef}
        className={`red-bottom-sheet ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="red-sheet-handle" aria-hidden="true" />
        <header className="red-sheet-header">
          <div>
            <h2 id={`${id}-title`}>{title}</h2>
            {description && <p id={`${id}-description`}>{description}</p>}
          </div>
          <button type="button" className="red-sheet-close" onClick={onClose} aria-label={`${title} schließen`}>
            <X size={20} />
          </button>
        </header>
        <div className="red-sheet-content">{children}</div>
      </div>
    </div>
  );
}
