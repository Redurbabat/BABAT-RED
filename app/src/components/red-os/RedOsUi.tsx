import type React from "react";
import { forwardRef } from "react";

type Tone = "default" | "primary" | "ghost" | "danger";

type RedButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone;
  icon?: React.ReactNode;
};

export function RedButton({ tone = "default", icon, children, className = "", ...props }: RedButtonProps) {
  return (
    <button className={`red-ui-button ${tone} ${className}`.trim()} {...props}>
      {icon && <span className="red-ui-button-icon">{icon}</span>}
      {children}
    </button>
  );
}

export function RedIconButton({ children, className = "", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const title = props.title ?? (typeof props["aria-label"] === "string" ? props["aria-label"] : undefined);
  return (
    <button className={`red-ui-icon-button ${className}`.trim()} {...props} title={title}>
      {children}
    </button>
  );
}

export function RedPanel({
  title,
  eyebrow,
  children,
  className = "",
}: {
  title?: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`red-ui-panel ${className}`.trim()}>
      {(title || eyebrow) && (
        <header className="red-ui-panel-head">
          {eyebrow && <span>{eyebrow}</span>}
          {title && <strong>{title}</strong>}
        </header>
      )}
      {children}
    </section>
  );
}

export function RedBadge({ children, tone = "default" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`red-ui-badge ${tone}`}>{children}</span>;
}

export const RedSearchInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function RedSearchInput(props, ref) {
  return (
    <label className="red-ui-search">
      <span>⌕</span>
      <input ref={ref} {...props} />
    </label>
  );
});

export function RedTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="red-ui-tabs" role="tablist">
      {options.map((option) => (
        <button
          key={option.value}
          role="tab"
          aria-selected={value === option.value}
          className={value === option.value ? "active" : ""}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
