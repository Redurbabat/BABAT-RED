import type { CSSProperties } from "react";
import { optionFuer, zellRoh, zellText } from "../services/dbEngine";
import { DB_GOLD, DB_GRUEN, type DbSpalte } from "../services/dbTypes";

/* ============================================================
 * 🗃 DbZelle — rendert EINE Zelle je Eigenschaftstyp (Badge, Statuspunkt,
 * Fortschrittsbalken, Sterne, Checkbox, Tags, Datum). Von Tabelle, Board,
 * Galerie und Kalender geteilt — eine Optik überall.
 * ============================================================ */

const mutedSpan = <span style={{ opacity: 0.4 }}>—</span>;

export function DbZelle<T>({ row, sp, onToggle }: {
  row: T;
  sp: DbSpalte<T>;
  /** Nur für checkbox: macht die Zelle klickbar. */
  onToggle?: () => void;
}) {
  const roh = zellRoh(row, sp);
  const leer = roh === null || roh === undefined || roh === "";

  switch (sp.typ) {
    case "select": {
      if (leer) return mutedSpan;
      const opt = optionFuer(sp, roh);
      return (
        <span style={{ background: DB_GOLD, color: "#1a1613", borderRadius: 6, padding: "1px 7px", fontSize: 11, fontWeight: 600, whiteSpace: "nowrap" }}>
          {opt?.label ?? String(roh)}
        </span>
      );
    }
    case "status": {
      if (leer) return mutedSpan;
      const opt = optionFuer(sp, roh);
      const farbe = opt?.farbe ?? DB_GOLD;
      return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>
          <span style={{ width: 8, height: 8, borderRadius: 999, background: farbe, flex: "none" }} />
          <span style={{ color: farbe, fontWeight: 600 }}>{opt?.label ?? String(roh)}</span>
        </span>
      );
    }
    case "checkbox": {
      const an = !!roh;
      const inhalt = an ? "✓" : "○";
      if (onToggle) {
        return (
          <button type="button" onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-pressed={an}
            aria-label={sp.label} title={sp.label}
            style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: an ? DB_GRUEN : "var(--muted-c)", padding: 0 }}>
            {inhalt}
          </button>
        );
      }
      return <span style={{ color: an ? DB_GRUEN : "var(--muted-c)" }}>{inhalt}</span>;
    }
    case "fortschritt": {
      const pct = Math.max(0, Math.min(100, Math.round(Number(roh) || 0)));
      return (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>
          <span aria-hidden="true" style={{ width: 54, background: "var(--border-c, #33343a)", borderRadius: 99, height: 7, flex: "none", overflow: "hidden" }}>
            <span style={{ display: "block", background: pct >= 100 ? DB_GRUEN : DB_GOLD, width: `${pct}%`, height: 7 }} />
          </span>
          <span style={{ fontWeight: 600, minWidth: 34 }}>{pct}%</span>
        </span>
      );
    }
    case "rating": {
      if (leer) return mutedSpan;
      const n = Math.max(0, Math.min(5, Math.round(Number(roh) || 0)));
      return <span style={{ color: DB_GOLD, letterSpacing: 1 }} title={`${n}/5`}>{"★".repeat(n)}<span style={{ opacity: 0.25 }}>{"★".repeat(5 - n)}</span></span>;
    }
    case "tags": {
      const arr = Array.isArray(roh) ? roh.map(String) : [];
      if (!arr.length) return mutedSpan;
      return (
        <span style={{ display: "inline-flex", gap: 4, flexWrap: "wrap" }}>
          {arr.map((t) => (
            <span key={t} style={{ fontSize: 10.5, background: "var(--panel-2)", border: "1px solid var(--border-c)", borderRadius: 5, padding: "1px 5px" }}>{t}</span>
          ))}
        </span>
      );
    }
    case "datum": {
      if (leer) return mutedSpan;
      return <span style={{ opacity: 0.85, whiteSpace: "nowrap" }}>{zellText(row, sp)}</span>;
    }
    case "geld":
    case "zahl": {
      if (leer) return mutedSpan;
      return <span style={numStil}>{zellText(row, sp)}</span>;
    }
    default:
      return leer ? mutedSpan : <span>{zellText(row, sp)}</span>;
  }
}

const numStil: CSSProperties = { fontVariantNumeric: "tabular-nums" };
