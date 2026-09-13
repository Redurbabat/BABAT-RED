import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import "./RedDisclosure.css";

/** Secondary tools stay available without competing with the current task. */
export function RedDisclosure({ title, hint, children, className = "" }: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return <details className={`red-disclosure ${className}`}>
    <summary><span><strong>{title}</strong>{hint && <small>{hint}</small>}</span><ChevronDown size={16} aria-hidden="true" /></summary>
    <div className="red-disclosure-content">{children}</div>
  </details>;
}
