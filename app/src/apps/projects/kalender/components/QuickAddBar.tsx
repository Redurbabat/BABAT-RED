import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { parseNaturalDate } from "../services/NaturalDateService";

interface QuickAddBarProps {
  today: string;
  onAdd: (title: string, dateIso: string) => void;
}

export function QuickAddBar({ today, onAdd }: QuickAddBarProps) {
  const [value, setValue] = useState("");

  function submit() {
    const raw = value.trim();
    if (!raw) return;
    const atIndex = raw.lastIndexOf("@");
    const title = atIndex >= 0 ? raw.slice(0, atIndex).trim() : raw;
    const phrase = atIndex >= 0 ? raw.slice(atIndex + 1).trim() : "heute";
    const date = parseNaturalDate(phrase, new Date(`${today}T12:00:00`)) || today;
    if (!title) return;
    onAdd(title, date);
    setValue("");
  }

  return (
    <div className="calendar-quick-add">
      <Sparkles size={16} aria-hidden />
      <input
        aria-label="Schnelltermin erfassen"
        placeholder='Schnell planen, z. B. „Zahnarzt @ nächsten Freitag“'
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") submit();
        }}
      />
      <button className="calendar-icon-action" onClick={submit} aria-label="Schnelltermin speichern" title="Schnelltermin speichern"><ArrowRight size={16} /></button>
    </div>
  );
}
