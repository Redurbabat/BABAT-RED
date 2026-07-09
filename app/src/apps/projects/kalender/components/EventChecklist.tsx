import { useState } from "react";
import { addChecklistItem, parseChecklist, toggleChecklistItem } from "../services/ChecklistService";

interface EventChecklistProps {
  notiz: string | undefined;
  onChange: (neueNotiz: string) => void;
}

/** Small inline checklist/subtask editor for a single event. The checklist is
 * stored as markdown lines inside the event's note field (ChecklistService). */
export function EventChecklist({ notiz, onChange }: EventChecklistProps) {
  const [neueAufgabe, setNeueAufgabe] = useState("");
  const items = parseChecklist(notiz);

  function handleAdd() {
    const text = neueAufgabe.trim();
    if (!text) return;
    onChange(addChecklistItem(notiz, text));
    setNeueAufgabe("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {items.length > 0 && (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          {items.map((item, index) => (
            <li key={index} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => onChange(toggleChecklistItem(notiz, index))}
              />
              <span
                style={{
                  fontSize: 13,
                  textDecoration: item.done ? "line-through" : "none",
                  opacity: item.done ? 0.6 : 1,
                }}
              >
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      )}
      <input
        type="text"
        value={neueAufgabe}
        onChange={(e) => setNeueAufgabe(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleAdd();
          }
        }}
        placeholder="+ Aufgabe hinzufügen"
        style={{
          fontSize: 12,
          padding: "4px 6px",
          border: "1px solid var(--border, #ccc)",
          borderRadius: 4,
          background: "transparent",
          color: "inherit",
        }}
      />
    </div>
  );
}
