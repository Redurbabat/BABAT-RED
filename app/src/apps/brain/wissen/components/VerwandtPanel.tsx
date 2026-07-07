import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { verwandteAusAnderenBereichen } from "../../wissensgraph/UniversumGraph";
import type { UniTyp } from "../../wissensgraph/UniversumGraph";
import type { TabId } from "../../../../app/redOsSpaces";

const TYP_ICO: Partial<Record<UniTyp, string>> = {
  ziel: "🎯", fach: "📚", karten: "🎴", gewohnheit: "✅",
  buch: "📖", rezept: "🍲", kontakt: "👤", ort: "📍",
};

/* 🌌 „Verwandt aus anderen Bereichen" (Brain Stufe 3) — zeigt unter
 * jeder Notiz die Quer-Verbindungen des Universum-Graphen als Liste:
 * Ziele, Fächer, Gewohnheiten, Bücher, Orte …, die über gemeinsame
 * #Tags mit dieser Notiz verbunden sind. Klick springt in den
 * jeweiligen Bereich. Erscheint nur, wenn es wirklich Treffer gibt. */
export function VerwandtPanel({ notizId, onNavigate }: {
  notizId: string;
  onNavigate?: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const verwandte = useMemo(() => verwandteAusAnderenBereichen(db, notizId), [db, notizId]);
  if (verwandte.length === 0 || !onNavigate) return null;

  return (
    <div style={{ borderTop: "1px solid var(--border-c)", marginTop: 14, paddingTop: 10 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
        🌌 Verwandt aus anderen Bereichen ({verwandte.length})
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {verwandte.map(({ knoten, ueber }) => (
          <button
            key={knoten.id}
            onClick={() => onNavigate(knoten.tab)}
            title={`Verbunden über ${ueber} — Bereich öffnen`}
            style={{ fontSize: 12, borderColor: knoten.farbe, display: "inline-flex", gap: 6, alignItems: "center" }}
          >
            <span>{TYP_ICO[knoten.typ] ?? "🔗"}</span>
            <span>{knoten.titel}</span>
            <small style={{ opacity: 0.6 }}>über {ueber}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
