import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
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
  const restoreTarget = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    restoreTarget.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      requestAnimationFrame(() => restoreTarget.current?.focus());
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="red-sheet-backdrop" onMouseDown={onClose}>
      <div
        ref={trapRef}
        className={`red-bottom-sheet ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="red-sheet-title"
        aria-describedby={description ? "red-sheet-description" : undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="red-sheet-handle" aria-hidden="true" />
        <header className="red-sheet-header">
          <div>
            <h2 id="red-sheet-title">{title}</h2>
            {description && <p id="red-sheet-description">{description}</p>}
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
