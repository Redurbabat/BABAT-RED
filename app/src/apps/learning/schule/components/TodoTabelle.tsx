import { useState, useMemo, Fragment, type CSSProperties } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import { addTodo, toggleTodo, cyclePrio, deleteTodo } from "../services/SchuleService";
import {
  todoStatus, sortiereTodos, filtereTodos, gruppiereTodosNachPrio, todoKennzahlen,
  type TodoFeld, type TodoStatus, type TodoPrio,
} from "../services/TodoAnsicht";
import { ladeCsvHerunter } from "../../../../utils/portabel";
import type { TodoEintrag } from "../../../../database/schema";

/* ============================================================
 * ✅ To-Do-Tabelle — Notion-artige Datenbankansicht für Schul-To-Dos:
 * sortier- und filterbar nach Priorität/Status, gruppierbar, mit
 * Kennzahlen-Kopf und CSV-Export. Reine Logik in TodoAnsicht.ts (getestet).
 * Gold-Graphit-Palette; Mutatoren bleiben in SchuleService.
 * ============================================================ */

const PRIO_META: Record<TodoPrio, { label: string; farbe: string; punkt: string }> = {
  hoch: { label: "Hoch", farbe: "#b5675f", punkt: "🔴" },
  mittel: { label: "Mittel", farbe: "#c9a76a", punkt: "🟡" },
  niedrig: { label: "Niedrig", farbe: "#8fa5ae", punkt: "🟢" },
};
const STATUS_META: Record<TodoStatus, { label: string; farbe: string }> = {
  offen: { label: "Offen", farbe: "#8fa5ae" },
  erledigt: { label: "Erledigt", farbe: "#3fb950" },
};

export function TodoTabelle({ showToast }: { showToast: ReturnType<typeof useToast>["showToast"] }) {
  const [db, update] = useDB();

  const [text, setText] = useState("");
  const [neuPrio, setNeuPrio] = useState<TodoPrio>("mittel");

  const [suche, setSuche] = useState("");
  const [prioFilter, setPrioFilter] = useState<TodoPrio | "">("");
  const [statusFilter, setStatusFilter] = useState<TodoStatus | "">("");
  const [sortFeld, setSortFeld] = useState<TodoFeld>("prio");
  const [sortRichtung, setSortRichtung] = useState<"auf" | "ab">("auf");
  const [gruppiert, setGruppiert] = useState(false);

  const kennzahlen = useMemo(() => todoKennzahlen(db.todos), [db.todos]);

  const gefiltert = useMemo(() => {
    const f = filtereTodos(db.todos, { prio: prioFilter || undefined, status: statusFilter || undefined, suche });
    return sortiereTodos(f, sortFeld, sortRichtung);
  }, [db.todos, prioFilter, statusFilter, suche, sortFeld, sortRichtung]);

  const gruppen = useMemo(() => (gruppiert ? gruppiereTodosNachPrio(gefiltert) : null), [gruppiert, gefiltert]);

  function handleAdd() {
    if (!text.trim()) { showToast("Bitte Text eingeben."); return; }
    update(addTodo(text.trim(), neuPrio));
    setText("");
    showToast("To-Do eingetragen.");
  }

  function sortieren(feld: TodoFeld) {
    if (feld === sortFeld) setSortRichtung((r) => (r === "auf" ? "ab" : "auf"));
    else { setSortFeld(feld); setSortRichtung("auf"); }
  }
  const pfeil = (feld: TodoFeld) => (feld === sortFeld ? (sortRichtung === "auf" ? " ▲" : " ▼") : "");
  const ariaSort = (feld: TodoFeld): "ascending" | "descending" | "none" =>
    feld === sortFeld ? (sortRichtung === "auf" ? "ascending" : "descending") : "none";

  const exportCsv = () => ladeCsvHerunter(
    "red-schule-todos.csv",
    ["Text", "Priorität", "Status"],
    gefiltert.map((t) => [t.text, PRIO_META[t.prio].label, STATUS_META[todoStatus(t)].label]),
  );

  const zelleStil: CSSProperties = { padding: "8px 10px", fontSize: 13 };
  const kopfStil: CSSProperties = { ...zelleStil, cursor: "pointer", fontWeight: 700, fontSize: 11.5, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted-c)", userSelect: "none", textAlign: "left" };
  const sortKopf = (feld: TodoFeld, label: string) => (
    <th scope="col" aria-sort={ariaSort(feld)} style={kopfStil} tabIndex={0}
      onClick={() => sortieren(feld)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sortieren(feld); } }}
      title={`Nach ${label} sortieren`}>
      {label}{pfeil(feld)}
    </th>
  );
  const kennKachel = (wert: number, label: string, farbe: string) => (
    <div style={{ minWidth: 74, padding: "8px 12px", borderRadius: 8, background: "var(--panel-2)", borderLeft: `3px solid ${farbe}` }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: farbe }}>{wert}</div>
      <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{label}</div>
    </div>
  );

  const prioBadge = (t: TodoEintrag) => {
    const m = PRIO_META[t.prio];
    return (
      <button className="ghost" onClick={() => update(cyclePrio(t.id))}
        title="Priorität wechseln" aria-label={`Priorität ${m.label} — zum Wechseln klicken`}
        style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, border: `1px solid ${m.farbe}`, color: m.farbe, whiteSpace: "nowrap" }}>
        {m.punkt} {m.label}
      </button>
    );
  };
  const statusBadge = (t: TodoEintrag) => {
    const m = STATUS_META[todoStatus(t)];
    return <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 999, border: `1px solid ${m.farbe}`, color: m.farbe, whiteSpace: "nowrap" }}>{m.label}</span>;
  };

  const zeile = (t: TodoEintrag) => (
    <tr key={t.id} style={{ borderTop: "1px solid var(--border-c)", opacity: t.done ? 0.55 : 1 }}>
      <td style={{ ...zelleStil, width: 34 }}>
        <input type="checkbox" checked={t.done} onChange={() => update(toggleTodo(t.id))} aria-label={t.done ? "Als offen markieren" : "Als erledigt markieren"} />
      </td>
      <td style={{ ...zelleStil, fontWeight: 600, textDecoration: t.done ? "line-through" : undefined }}>{t.text}</td>
      <td style={zelleStil}>{prioBadge(t)}</td>
      <td style={zelleStil}>{statusBadge(t)}</td>
      <td style={{ ...zelleStil, textAlign: "right" }}>
        <button className="ghost" onClick={() => update(deleteTodo(t.id))} aria-label="To-Do löschen" title="To-Do löschen">✕</button>
      </td>
    </tr>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Eingabe */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input placeholder="Neues To-Do …" aria-label="Text des To-Dos" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }} style={{ minWidth: 200, flex: 1 }} />
        <select value={neuPrio} onChange={(e) => setNeuPrio(e.target.value as TodoPrio)} aria-label="Priorität">
          <option value="hoch">🔴 Hoch</option>
          <option value="mittel">🟡 Mittel</option>
          <option value="niedrig">🟢 Niedrig</option>
        </select>
        <button onClick={handleAdd}>＋ Eintragen</button>
      </div>

      {/* Kennzahlen */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {kennKachel(kennzahlen.hoch, "Hoch", "#b5675f")}
        {kennKachel(kennzahlen.offen, "Offen", "#8fa5ae")}
        {kennKachel(kennzahlen.erledigt, "Erledigt", "#3fb950")}
        <div style={{ flex: 1, minWidth: 120, alignSelf: "stretch", display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}>
          <div style={{ fontSize: 11, color: "var(--muted-c)" }}>Erledigt-Quote {kennzahlen.quote}%</div>
          <div role="progressbar" aria-label="Erledigt-Quote" aria-valuenow={kennzahlen.quote} aria-valuemin={0} aria-valuemax={100} style={{ height: 8, borderRadius: 99, background: "var(--panel-2)" }}>
            <div style={{ height: "100%", width: `${kennzahlen.quote}%`, borderRadius: 99, background: "#3fb950" }} />
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input placeholder="🔍 Suchen …" aria-label="To-Dos durchsuchen" value={suche} onChange={(e) => setSuche(e.target.value)} style={{ minWidth: 140 }} />
        <select value={prioFilter} onChange={(e) => setPrioFilter(e.target.value as TodoPrio | "")} aria-label="Nach Priorität filtern">
          <option value="">Alle Prioritäten</option>
          <option value="hoch">🔴 Hoch</option>
          <option value="mittel">🟡 Mittel</option>
          <option value="niedrig">🟢 Niedrig</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as TodoStatus | "")} aria-label="Nach Status filtern">
          <option value="">Alle Status</option>
          <option value="offen">Offen</option>
          <option value="erledigt">Erledigt</option>
        </select>
        <button className={gruppiert ? "" : "ghost"} aria-pressed={gruppiert} onClick={() => setGruppiert((g) => !g)} title="Nach Priorität gruppieren">🗂 Gruppieren</button>
        <button className="ghost" onClick={exportCsv} disabled={!gefiltert.length} title="Als CSV exportieren" aria-label="Als CSV exportieren">⬇️ CSV</button>
      </div>

      {/* Tabelle */}
      {db.todos.length === 0 ? (
        <div style={{ padding: 24, textAlign: "center", color: "var(--muted-c)", border: "1px dashed var(--border-c)", borderRadius: 10 }}>
          Noch keine To-Dos. Trage oben dein erstes ein — nach Priorität und Status behältst du hier den Überblick.
        </div>
      ) : gefiltert.length === 0 ? (
        <div style={{ padding: 20, textAlign: "center", color: "var(--muted-c)" }} role="status">Keine Treffer für diese Filter.</div>
      ) : (
        <div style={{ overflowX: "auto", border: "1px solid var(--border-c)", borderRadius: 10 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th scope="col" style={{ ...kopfStil, cursor: "default" }} aria-hidden="true"></th>
                {sortKopf("text", "Text")}
                {sortKopf("prio", "Priorität")}
                {sortKopf("status", "Status")}
                <th scope="col" style={{ ...kopfStil, cursor: "default", textAlign: "right" }}></th>
              </tr>
            </thead>
            <tbody>
              {gruppen
                ? gruppen.map((g) => (
                  <Fragment key={g.prio}>
                    <tr style={{ background: "var(--panel-2)" }}>
                      <td colSpan={5} style={{ ...zelleStil, fontWeight: 700, fontSize: 12, color: PRIO_META[g.prio].farbe }}>{PRIO_META[g.prio].punkt} {PRIO_META[g.prio].label} · {g.eintraege.length}</td>
                    </tr>
                    {g.eintraege.map(zeile)}
                  </Fragment>
                ))
                : gefiltert.map(zeile)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
