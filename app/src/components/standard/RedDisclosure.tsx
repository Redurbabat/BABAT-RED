import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import "./RedDisclosure.css";

/** Secondary tools stay available without competing with the current task. */
export function RedDisclosure({ title, hint, children, className = "", onOpenChange }: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
  onOpenChange?: (open: boolean) => void;
}) {
  return <details className={`red-disclosure ${className}`} onToggle={onOpenChange ? (event) => onOpenChange(event.currentTarget.open) : undefined}>
    <summary><span><strong>{title}</strong>{hint && <small>{hint}</small>}</span><ChevronDown size={16} aria-hidden="true" /></summary>
    <div className="red-disclosure-content">{children}</div>
  </details>;
}
