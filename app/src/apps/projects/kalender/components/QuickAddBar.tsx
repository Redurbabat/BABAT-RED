import { useState } from "react";
import { parseNaturalDate } from "../services/NaturalDateService";

interface QuickAddBarProps {
  today: string;
  onAdd: (title: string, dateIso: string) => void;
}

/** Schnelltermin: "Titel @ Datumsphrase" (z.B. "Zahnarzt @ nächsten Freitag"). */
export function QuickAddBar({ today, onAdd }: QuickAddBarProps) {
  const [value, setValue] = useState("");

  function submit() {
    const raw = value.trim();
    if (!raw) return;
    const atIdx = raw.lastIndexOf("@");
    const titleRaw = atIdx >= 0 ? raw.slice(0, atIdx).trim() : raw;
    const phrase = atIdx >= 0 ? raw.slice(atIdx + 1).trim() : "heute";
    const date = parseNaturalDate(phrase, new Date(today)) || today;
    if (!titleRaw) return;
    onAdd(titleRaw, date);
    setValue("");
  }

  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input
        placeholder='⚡ Schnelltermin: "Zahnarzt @ nächsten Freitag"'
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        style={{ flex: 1 }}
      />
      <button onClick={submit}>＋</button>
    </div>
  );
}
